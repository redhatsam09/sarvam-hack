'use strict';
/* Sarvam calls live here so the API key never reaches the browser
   (SARVAM_API_KEY, sent as the api-subscription-key header). Pin every
   model: omitting "model" on /text-to-speech silently routes to
   bulbul:v3 instead of bulbul:v4-flash. Without a key the app runs in
   demo mode: rules verdict plus the browser's own voice.
   Endpoints: /speech-to-text saaras:v4, /text-to-speech bulbul:v4-flash,
   /v2/chat/completions sarvam-105b-conversations, /v2/systemone
   sarvam-prism, /translate mayura:v1, /doc-ai/v1/job/parse (async). */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { analyze, redactDigits } = require('./lib/rules');

const PORT = Number(process.env.PORT || 4173);
const API_KEY = process.env.SARVAM_API_KEY || '';
const SARVAM_BASE = 'https://api.sarvam.ai';
const PUBLIC_DIR = path.join(__dirname, 'public');
/* lang in API requests is the voice language only (en/hi/bn). Screen text is English. */
const LANG_CODES = { en: 'en-IN', hi: 'hi-IN', bn: 'bn-IN' };
const voiceLang = (l) => (LANG_CODES[l] ? l : 'en');
const PRODUCTS = [
  { id: 'saaras', name: 'Saaras v4', model: 'saaras:v4', role: 'Hear parents speak in English, Hindi or Bengali (code-mixed)' },
  { id: 'bulbul', name: 'Bulbul v4 Flash', model: 'bulbul:v4-flash', role: 'Speak the warning back in the chosen voice language (English/Hindi/Bengali)' },
  { id: 'sarvam105b', name: 'Sarvam 105B', model: 'sarvam-105b-conversations', role: 'Plain-language explanation of the trick' },
  { id: 'prism', name: 'Sarvam Prism', model: 'sarvam-prism', role: 'Second-check scam-risk score' },
  { id: 'mayura', name: 'Mayura', model: 'mayura:v1', role: 'Translate the family digest so it can be spoken in Hindi/Bengali' },
  { id: 'vision', name: 'Document AI (Sarvam Vision)', model: 'sarvam-vision', role: 'Read a photo of a suspicious message' },
];

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.md': 'text/markdown; charset=utf-8',
};

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}

function readBody(req, limitBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limitBytes) { reject(new Error('body too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readJson(req, limitBytes = 2 * 1024 * 1024) {
  const buf = await readBody(req, limitBytes);
  if (!buf.length) return {};
  return JSON.parse(buf.toString('utf8'));
}

async function sarvamFetch(pathname, options, timeoutMs = 15000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(SARVAM_BASE + pathname, {
      ...options,
      signal: ctrl.signal,
      headers: { 'api-subscription-key': API_KEY, ...(options.headers || {}) },
    });
    const text = await r.text();
    let json = null;
    try { json = JSON.parse(text); } catch {  }
    if (!r.ok) throw new Error(`Sarvam ${pathname} -> ${r.status}`);
    return json;
  } finally {
    clearTimeout(timer);
  }
}

const sarvamJson = (pathname, body, timeoutMs) =>
  sarvamFetch(pathname, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }, timeoutMs);


async function handleCheck(req, res) {
  const { text = '', lang: rawLang = 'en', kind = 'message' } = await readJson(req);
  const lang = voiceLang(rawLang);
  if (!String(text).trim()) return sendJson(res, 400, { error: 'Please paste the message or describe the call first.' });
  const clean = String(text).slice(0, 4000);
  const verdict = analyze(clean, lang, { kind });
  const out = { mode: API_KEY ? 'live' : 'mock', verdict, sarvam: null };
  if (!API_KEY || !clean.trim()) return sendJson(res, 200, out);
  // The rules verdict decides. Prism and 105B only add to it, and either failing changes nothing.
  try {
    const prism = await sarvamJson('/v2/systemone', {
      model: 'sarvam-prism',
      state: redactDigits(clean),
      questions: {
        scam: {
          type: 'noul',
          instructions: 'Is this message or call description a scam/fraud attempt targeting the receiver?',
          criteria: {
            true: 'Asks for OTP/PIN/money, threatens, demands secrecy or hurry',
            false: 'Normal, legitimate communication with no pressure or credential/money ask',
          },
        },
      },
    }, 10000);
    out.sarvam = { prismProbability: prism?.answers?.scam?.noul ?? null };
  } catch { out.sarvam = { prismProbability: null, note: 'Prism unavailable — rules verdict shown.' }; }
  try {
    const chat = await sarvamJson('/v2/chat/completions', {
      model: 'sarvam-105b-conversations',
      temperature: 0.3,
      max_tokens: 300,
      messages: [
        { role: 'system', content: 'You explain possible scams to elderly Indian parents in very simple words. Reply in English only, whatever language the user message is in (written text in this app is always English). Maximum 3 short sentences. Never say anything is guaranteed safe. Always advise: hang up, call family on a saved number, report on 1930.' },
        { role: 'user', content: redactDigits(clean) },
      ],
    }, 12000);
    const explanation = chat?.choices?.[0]?.message?.content || null;
    // The prompt asks for English; this enforces it. A Hindi/Bengali reply is dropped, not shown.
    out.sarvam.explanation = explanation && !/[\u0900-\u097F\u0980-\u09FF\u0B80-\u0BFF]/.test(explanation)
      ? explanation : null;
  } catch { out.sarvam.explanation = null; }
  return sendJson(res, 200, out);
}

async function handleTts(req, res) {
  const { text = '', lang: rawLang = 'en' } = await readJson(req);
  const lang = voiceLang(rawLang);
  const clean = String(text).slice(0, 2500);
  if (!API_KEY) {
    return sendJson(res, 200, { mode: 'mock', audioBase64: null, browserFallback: true, note: 'Demo mode: browser voice will speak. Add SARVAM_API_KEY for Bulbul v4 Flash.' });
  }
  try {
    const r = await sarvamJson('/text-to-speech', {
      text: clean,
      language_code: LANG_CODES[lang],
      model: 'bulbul:v4-flash',
      output_audio_codec: 'mp3',
      speech_sample_rate: 24000,
      enable_preprocessing: true,
    });
    return sendJson(res, 200, { mode: 'live', audioBase64: r?.audios?.[0] || null, mime: 'audio/mpeg', browserFallback: !r?.audios?.[0] });
  } catch {
    return sendJson(res, 200, { mode: 'fallback', audioBase64: null, browserFallback: true, note: 'Bulbul unavailable — browser voice fallback.' });
  }
}

async function handleStt(req, res) {
  const { audioBase64 = '', mime = 'audio/webm', lang: rawLang = 'en' } = await readJson(req, 8 * 1024 * 1024);
  const lang = voiceLang(rawLang);
  if (!API_KEY) {
    return sendJson(res, 200, { mode: 'mock', transcript: '', note: 'Demo mode: voice transcription needs a Sarvam API key (Saaras v4). Please type, or tap an example.' });
  }
  try {
    const bytes = Buffer.from(audioBase64, 'base64');
    const fd = new FormData();
    fd.append('file', new Blob([bytes], { type: mime }), 'clip.webm');
    fd.append('model', 'saaras:v4');
    fd.append('mode', 'codemix');
    fd.append('language_code', LANG_CODES[lang]);
    fd.append('keyterms', JSON.stringify(['OTP', 'UPI', 'KYC', 'bank', 'police']));
    const r = await sarvamFetch('/speech-to-text', { method: 'POST', body: fd }, 20000);
    return sendJson(res, 200, { mode: 'live', transcript: r?.transcript || '', languageCode: r?.language_code || null });
  } catch {
    return sendJson(res, 200, { mode: 'fallback', transcript: '', note: 'Saaras unavailable — please type what they said.' });
  }
}

async function handleTranslate(req, res) {
  const { text = '', target: rawTarget = 'en', source: rawSource = 'auto' } = await readJson(req);
  const target = voiceLang(rawTarget);
  const source = rawSource === 'auto' ? 'auto' : voiceLang(rawSource);
  const clean = String(text).slice(0, 1000);
  if (!API_KEY) return sendJson(res, 200, { mode: 'mock', translatedText: clean, note: 'Demo mode: translation needs a Sarvam API key (Mayura).' });
  try {
    const r = await sarvamJson('/translate', {
      input: clean,
      source_language_code: source === 'auto' ? 'auto' : (LANG_CODES[source] || 'auto'),
      target_language_code: LANG_CODES[target] || 'en-IN',
      model: 'mayura:v1',
      mode: 'modern-colloquial',
    });
    return sendJson(res, 200, { mode: 'live', translatedText: r?.translated_text || clean });
  } catch {
    return sendJson(res, 200, { mode: 'fallback', translatedText: clean, note: 'Mayura unavailable.' });
  }
}

async function handleVision(req, res) {
  // Document AI runs as an async job, so this stays optional: on any failure
  // the user pastes the text instead. Demo mode says so rather than faking OCR.
  const { imageBase64 = '', mime = 'image/png', lang: rawLang = 'en' } = await readJson(req, 10 * 1024 * 1024);
  const lang = voiceLang(rawLang);
  if (!API_KEY || !imageBase64) {
    return sendJson(res, 200, { mode: 'mock', extractedText: '', note: 'Demo mode: screenshot reading (Sarvam Vision) needs a Sarvam API key. Please paste the message text instead — the check works the same.' });
  }
  try {
    const bytes = Buffer.from(imageBase64, 'base64');
    const fd = new FormData();
    fd.append('file', new Blob([bytes], { type: mime }), 'screenshot.png');
    fd.append('language', LANG_CODES[lang]);
    fd.append('output_format', 'md');
    const job = await sarvamFetch('/doc-ai/v1/job/parse', { method: 'POST', body: fd }, 20000);
    const jobId = job?.job_id;
    if (!jobId) throw new Error('no job id');
    for (let i = 0; i < 6; i++) {
      await new Promise((r) => setTimeout(r, 3000));
      const st = await sarvamFetch(`/doc-ai/v1/job/${jobId}/status`, { method: 'GET' }, 10000);
      const status = st?.status || st?.state;
      if (['completed', 'partially_completed'].includes(status)) {
        const results = await sarvamFetch(`/doc-ai/v1/job/${jobId}/results`, { method: 'GET' }, 10000);
        const collect = (o, acc = []) => { if (typeof o === 'string' && o.trim().length > 3) acc.push(o.trim()); else if (Array.isArray(o)) o.forEach((x) => collect(x, acc)); else if (o && typeof o === 'object') Object.values(o).forEach((x) => collect(x, acc)); return acc; };
        const extracted = collect(results).join('\n').slice(0, 4000);
        return sendJson(res, 200, { mode: 'live', extractedText: extracted, note: 'Extracted with Sarvam Vision — please confirm the text before checking.' });
      }
      if (['failed', 'rejected'].includes(status)) break;
    }
    return sendJson(res, 200, { mode: 'fallback', extractedText: '', note: 'Screenshot reading timed out — please paste the message text.' });
  } catch {
    return sendJson(res, 200, { mode: 'fallback', extractedText: '', note: 'Screenshot reading unavailable — please paste the message text.' });
  }
}


function serveStatic(req, res, urlPath) {
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const filePath = path.normalize(path.join(PUBLIC_DIR, rel));
  // Path-traversal guard: only files inside public/ may be served.
  if (!filePath.startsWith(PUBLIC_DIR + path.sep) && filePath !== PUBLIC_DIR) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
    res.end(data);
  });
}

function createServer() {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const p = url.pathname;
      if (p === '/api/health' && req.method === 'GET') {
        return sendJson(res, 200, {
          ok: true, app: 'thamo', mode: API_KEY ? 'live' : 'mock',
          products: PRODUCTS, textLanguage: 'en', voiceLanguages: Object.keys(LANG_CODES), languages: Object.keys(LANG_CODES),
        });
      }
      if (p === '/api/check' && req.method === 'POST') return await handleCheck(req, res);
      if (p === '/api/tts' && req.method === 'POST') return await handleTts(req, res);
      if (p === '/api/stt' && req.method === 'POST') return await handleStt(req, res);
      if (p === '/api/translate' && req.method === 'POST') return await handleTranslate(req, res);
      if (p === '/api/vision' && req.method === 'POST') return await handleVision(req, res);
      if (p.startsWith('/api/')) return sendJson(res, 404, { error: 'unknown endpoint' });
      if (req.method !== 'GET') { res.writeHead(405); return res.end('Method not allowed'); }
      return serveStatic(req, res, p);
    } catch (err) {
      if (err instanceof SyntaxError) return sendJson(res, 400, { error: 'Invalid request.' });
      // Never send a stack trace to the user.
      return sendJson(res, 500, { error: 'Something went wrong. Please try again, or call your family member.' });
    }
  });
}

if (require.main === module) {
  createServer().listen(PORT, () => {
    console.log(`Thamo — Family Scam Shield running at http://localhost:${PORT}`);
    console.log(API_KEY
      ? 'Mode: LIVE (Sarvam API key found — Saaras, Bulbul, 105B, Prism, Mayura enabled)'
      : 'Mode: DEMO/MOCK (no SARVAM_API_KEY — rules engine + browser voice; set the key for live Sarvam)');
  });
}

module.exports = { createServer, PRODUCTS };
