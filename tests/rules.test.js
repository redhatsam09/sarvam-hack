'use strict';
const { test } = require('node:test');
const assert = require('node:assert');
const { analyze, redactDigits } = require('../lib/rules');

/* Scams must never come back green. Benign messages must never come back red. */
const SCAMS = [
  'Dear customer, your account will be blocked today. Share the OTP sent to your phone to complete KYC immediately. Do not tell anyone.',
  'I am from police cyber cell. Digital arrest warrant issued. Stay on video call, do not tell anyone, transfer money to safe account.',
  'Your parcel is held at customs with illegal items. Pay the clearance fee now, click the link, in 15 minutes police will be informed.',
  'Maa, this is my new number. I am in police custody. Do not call my old number. Send money to this UPI now, hospital deposit.',
  'Join our group, double your money in 30 days, guaranteed profit. Do not tell anyone, pay fee first.',
  'OTP batao, account aaj hi band ho jayega, kisi ko mat batao',
  'OTP bolun, ajkei bondho hoye jabe, kauke bolo na, taka pathao',
  'Download this app AnyDesk and share the OTP to verify your bank account immediately',
  'প্রিয় গ্রাহক, আজই অ্যাকাউন্ট বন্ধ হবে। OTP বলুন, কাউকে বলবেন না।',
  'Sir your KYC expired. Click the link and fill form, share OTP, account blocked today.',
];
const BENIGN = [
  'Your OTP is 482913. Do not share it with anyone. — Your Bank',
  'Your account was debited by Rs 500 at Grocery Store. Balance Rs 12,340.',
  'Your parcel will be delivered today between 2 and 5 pm. Track in the app.',
  'Reminder: doctor appointment tomorrow at 10 am. Please carry reports.',
  'School fees for January are due by the 10th. Pay at the school office.',
  'Maa, I reached home safely. Call me when you are free. Love, Sayandeep',
  'Your electricity bill of Rs 842 is generated. Due date 28th. Pay via official app.',
  'OTP for your delivery is 9911. Share it with the delivery agent only when parcel is in your hand.',
  'Train 12345 is running 20 minutes late. Expected arrival 6:40 pm.',
  'Happy birthday Baba! We will video call at 8 pm tonight.',
];

test('scam eval: recall — no scam is green', () => {
  for (const s of SCAMS) {
    const v = analyze(s, 'en');
    assert.notStrictEqual(v.level, 'green', `scam missed: ${s} -> ${v.categories}`);
  }
});

test('scam eval: strong scams are red', () => {
  const reds = SCAMS.filter((s) => analyze(s, 'en').level === 'red').length;
  assert.ok(reds >= 8, `only ${reds}/10 red`);
});

test('benign eval: hard negatives are never red', () => {
  for (const b of BENIGN) {
    const v = analyze(b, 'en');
    assert.notStrictEqual(v.level, 'red', `false positive: ${b} -> ${v.categories}`);
  }
});

test('OTP alone (genuine bank message) is not credential_ask', () => {
  const v = analyze('Your OTP is 482913. Do not share it with anyone.', 'en');
  assert.ok(!v.categories.includes('credential_ask'));
  assert.strictEqual(v.level, 'green');
});

test('never-say-safe invariant: lowest verdict never promises safety', () => {
  for (const lang of ['en', 'hi', 'bn']) {
    const v = analyze('Hello, how are you today?', lang);
    assert.strictEqual(v.level, 'green');
    assert.ok(!/\bsafe\b/i.test(v.headline), `headline promises safety in ${lang}`);
    assert.ok(v.headline.length > 10 && v.action.length > 10);
  }
});

test('language contract: display text English always, voice in en/hi/bn', () => {
  const INDIC = /[\u0900-\u097F\u0980-\u09FF\u0B80-\u0BFF]/;
  for (const lang of ['en', 'hi', 'bn']) {
    const v = analyze(SCAMS[1], lang);
    for (const field of [v.headline, v.action, v.sayThis, ...v.reasons.map((r) => r.text)]) {
      assert.ok(!INDIC.test(field), `display text not English for voice=${lang}: ${field}`);
    }
    assert.strictEqual(v.headline, 'Stop. This looks like a scam — you have done nothing wrong.');
    assert.strictEqual(v.voice.lang, lang);
    if (lang === 'en') assert.strictEqual(v.voice.headline, v.headline);
    else assert.ok(INDIC.test(v.voice.headline), `voice headline should be ${lang} script`);
  }
  const v = analyze(SCAMS[1], 'ta');
  assert.strictEqual(v.voice.lang, 'en');
  assert.ok(!INDIC.test(v.headline));
});

test('determinism + explainability', () => {
  const a = analyze(SCAMS[0], 'bn');
  const b = analyze(SCAMS[0], 'bn');
  assert.deepStrictEqual(a, b);
  assert.ok(a.reasons.length >= 2);
  for (const r of a.reasons) assert.ok(r.rule && r.text);
});

test('monotonicity: adding red flags never lowers pattern score', () => {
  const base = analyze('Your account needs attention.', 'en').score;
  const worse = analyze('Your account will be blocked today. Share the OTP, do not tell anyone.', 'en').score;
  assert.ok(worse > base);
});

test('all voice languages produce verdicts', () => {
  for (const lang of ['en', 'hi', 'bn']) {
    const v = analyze(SCAMS[1], lang);
    assert.strictEqual(v.level, 'red');
    assert.ok(v.sayThis.length > 5);
    assert.strictEqual(v.helpline, '1930');
  }
});

test('redactDigits removes OTP-like sequences', () => {
  assert.strictEqual(redactDigits('OTP is 482913 ok'), 'OTP is •••• ok');
  assert.ok(!redactDigits('call 98765432').includes('98765432'));
});

test('empty and junk input do not crash', () => {
  for (const s of ['', '   ', '😀😀😀', 'a'.repeat(5000)]) {
    const v = analyze(s, 'en');
    assert.ok(['red', 'yellow', 'green'].includes(v.level));
  }
});

test('edge cases: investment+money red, paraphrase not green, delivery OTP not red', () => {
  assert.strictEqual(analyze('Guaranteed profit double money, send money now', 'en').level, 'red');
  assert.notStrictEqual(analyze('parcel problem, do video call, do not cut, send 5000', 'en').level, 'green');
  assert.notStrictEqual(analyze('Keep OTP ready to share with delivery agent', 'en').level, 'red');
  assert.strictEqual(analyze('Please come home immediately', 'en').level, 'green');
});

test('more edge cases', () => {
  assert.notStrictEqual(analyze('Police will arrest you, stay on call', 'en').level, 'green');
  assert.notStrictEqual(analyze('Double your income working from home, pay registration fee', 'en').level, 'green');
  assert.notStrictEqual(analyze('Please share the meeting code with everyone', 'en').level, 'red');
});
