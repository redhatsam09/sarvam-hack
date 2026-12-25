'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
delete process.env.SARVAM_API_KEY; // before requiring server, which reads the key at load
const { createServer } = require('../server');

let server, base;
before(async () => {
  server = createServer();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

async function post(p, body) {
  const r = await fetch(base + p, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { status: r.status, json: await r.json() };
}

test('health: ok, mock mode without key, products listed with pinned models', async () => {
  const r = await fetch(base + '/api/health');
  const j = await r.json();
  assert.strictEqual(r.status, 200);
  assert.strictEqual(j.ok, true);
  assert.strictEqual(j.mode, 'mock');
  assert.strictEqual(j.textLanguage, 'en');
  assert.deepStrictEqual(j.voiceLanguages, ['en', 'hi', 'bn']);
  const models = j.products.map((p) => p.model);
  for (const m of ['saaras:v4', 'bulbul:v4-flash', 'sarvam-105b-conversations', 'sarvam-prism', 'mayura:v1']) {
    assert.ok(models.includes(m), `missing ${m}`);
  }
});

test('homepage serves Thamo app shell', async () => {
  const r = await fetch(base + '/');
  const html = await r.text();
  assert.strictEqual(r.status, 200);
  assert.match(html, /Thamo/);
  assert.match(html, /app\.js/);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /Hear voice in/);
  assert.match(html, /Text stays English/);
  assert.match(html, /data-voice="hi"/);
  assert.match(html, /data-voice="bn"/);
  for (const name of ['English', 'Hindi', 'Bengali']) assert.match(html, new RegExp('>' + name + '<'));
  assert.ok(!/data-voice="ta"/.test(html), 'Tamil must not be in the picker');
  assert.ok(!/[\u0900-\u097F\u0980-\u09FF\u0B80-\u0BFF]/.test(html), 'homepage HTML must contain no Indic script');
});

test('check: scam text -> red verdict in mock mode, labelled', async () => {
  const { status, json } = await post('/api/check', {
    text: 'Your account will be blocked today. Share the OTP now. Do not tell anyone.',
    lang: 'bn',
  });
  assert.strictEqual(status, 200);
  assert.strictEqual(json.mode, 'mock');
  assert.strictEqual(json.verdict.level, 'red');
  assert.ok(json.verdict.reasons.length >= 2);
  assert.strictEqual(json.verdict.headline, 'Stop. This looks like a scam — you have done nothing wrong.');
  assert.ok(!/[\u0900-\u097F\u0980-\u09FF]/.test(json.verdict.action));
  assert.strictEqual(json.verdict.voice.lang, 'bn');
  assert.ok(/[\u0980-\u09FF]/.test(json.verdict.voice.headline), 'spoken verdict should be Bengali');
});

test('check: benign text -> green, never promises safety', async () => {
  const { json } = await post('/api/check', { text: 'Maa, I reached home safely. Call when free.', lang: 'en' });
  assert.strictEqual(json.verdict.level, 'green');
  assert.ok(!/\bsafe\b/i.test(json.verdict.headline));
});

test('tts/stt/translate/vision mock shapes are honest and labelled', async () => {
  const tts = await post('/api/tts', { text: 'Stop. Check. Call family first.', lang: 'bn' });
  assert.strictEqual(tts.json.mode, 'mock');
  assert.strictEqual(tts.json.browserFallback, true);
  assert.strictEqual(tts.json.audioBase64, null);

  const stt = await post('/api/stt', { audioBase64: '', lang: 'bn' });
  assert.strictEqual(stt.json.mode, 'mock');
  assert.strictEqual(stt.json.transcript, '');
  assert.match(stt.json.note, /Demo mode/);

  const tr = await post('/api/translate', { text: 'hello', target: 'bn' });
  assert.strictEqual(tr.json.mode, 'mock');

  const vis = await post('/api/vision', { imageBase64: '', lang: 'bn' });
  assert.strictEqual(vis.json.mode, 'mock');
  assert.strictEqual(vis.json.extractedText, '');
});

test('unknown API endpoint -> 404 JSON, no stack trace', async () => {
  const { status, json } = await post('/api/nope', {});
  assert.strictEqual(status, 404);
  assert.ok(!JSON.stringify(json).includes('at '));
});

test('path traversal blocked', async () => {
  const r = await fetch(base + '/../server.js');
  const body = await r.text();
  assert.ok(!body.includes('SARVAM_API_KEY'), 'server source leaked');
});

test('no API key material in any served frontend file', () => {
  const pub = path.join(__dirname, '..', 'public');
  for (const f of fs.readdirSync(pub)) {
    const content = fs.readFileSync(path.join(pub, f), 'utf8');
    assert.ok(!/api-subscription-key|SARVAM_API_KEY\s*=/.test(content), `${f} leaks key handling`);
  }
});

test('language contract: UI strings English only, voice languages en/hi/bn', () => {
  const INDIC = /[\u0900-\u097F\u0980-\u09FF\u0B80-\u0BFF]/;
  const src = fs.readFileSync(path.join(__dirname, '..', 'public', 'i18n.js'), 'utf8');
  const sandbox = { window: {} };
  new Function('window', src)(sandbox.window);
  const ui = sandbox.window.THAMO_UI;
  assert.ok(ui && Object.keys(ui).length >= 60, 'English UI strings present');
  for (const [k, v] of Object.entries(ui)) {
    assert.ok(typeof v === 'string' && v.trim().length > 0, `ui.${k} empty`);
    assert.ok(!INDIC.test(v), `ui.${k} must be English text: ${v}`);
  }
  assert.deepStrictEqual(
    sandbox.window.THAMO_VOICE_LANGUAGES.map((l) => l.code), ['en', 'hi', 'bn']);
  assert.deepStrictEqual(
    sandbox.window.THAMO_VOICE_LANGUAGES.map((l) => l.name), ['English', 'Hindi', 'Bengali']);
  for (const f of ['index.html', 'app.js', 'i18n.js', 'styles.css', 'scoring.js']) {
    const content = fs.readFileSync(path.join(__dirname, '..', 'public', f), 'utf8');
    assert.ok(!INDIC.test(content), `${f} contains non-English script`);
  }
});

test('5 scenarios: English display text, en/hi/bn voice lines', () => {
  const INDIC = /[\u0900-\u097F\u0980-\u09FF\u0B80-\u0BFF]/;
  const src = fs.readFileSync(path.join(__dirname, '..', 'public', 'data.js'), 'utf8');
  const sandbox = { window: {} };
  new Function('window', src)(sandbox.window);
  const scenarios = sandbox.window.THAMO_SCENARIOS;
  assert.strictEqual(scenarios.length, 5);
  for (const sc of scenarios) {
    assert.ok(typeof sc.title === 'string' && !INDIC.test(sc.title), sc.id);
    assert.ok(sc.redFlags.length >= 3 && sc.redFlags.every((f) => !INDIC.test(f)), sc.id);
    for (const line of [sc.opening, sc.debrief]) {
      assert.ok(line.en && line.hi && line.bn, sc.id);
      assert.ok(!INDIC.test(line.en) && INDIC.test(line.hi) && INDIC.test(line.bn), sc.id);
    }
    assert.strictEqual(sc.steps.length, 3, sc.id);
    for (const step of sc.steps) {
      assert.ok(step.pressure.en && step.pressure.hi && step.pressure.bn, sc.id);
      assert.strictEqual(step.options.length, 3, sc.id);
      assert.ok(step.options.some((o) => o.kind === 'good'), `${sc.id} needs a good option`);
      for (const o of step.options) {
        assert.ok(typeof o.text === 'string' && !INDIC.test(o.text), sc.id);
        assert.ok(typeof o.feedback === 'string' && !INDIC.test(o.feedback), sc.id);
      }
    }
  }
});
