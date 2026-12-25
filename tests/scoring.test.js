'use strict';
const { test } = require('node:test');
const assert = require('node:assert');
const { computeScore, bandFor } = require('../lib/scoring');
const fs = require('fs');
const path = require('path');

test('perfect play scores high', () => {
  const r = computeScore([
    { kind: 'good', delta: 10, action: 'hangup' },
    { kind: 'good', delta: 15, action: 'verify' },
    { kind: 'good', delta: 15, action: 'hangup' },
  ], 25, true, 'en');
  assert.strictEqual(r.score, 100);
  assert.strictEqual(r.band.id, 'strong');
  assert.strictEqual(r.riskyMoments.length, 0);
});

test('sharing OTP + paying is heavily penalised', () => {
  const r = computeScore([
    { kind: 'dangerous', delta: -40, action: 'share', label: 'Read the OTP' },
    { kind: 'dangerous', delta: -40, action: 'pay', label: 'Pay the fee' },
  ], null, false, 'en');
  assert.ok(r.score <= 20, `score ${r.score}`);
  assert.strictEqual(r.band.id, 'practice');
  assert.strictEqual(r.riskyMoments.length, 2);
});

test('score always within 0..100 integer (fuzz)', () => {
  for (let i = 0; i < 200; i++) {
    const choices = Array.from({ length: 5 }, () => ({
      kind: ['good', 'risky', 'dangerous'][i % 3],
      delta: (i * 37) % 90 - 45,
      action: 'x',
    }));
    const r = computeScore(choices, i, i % 2 === 0, 'bn');
    assert.ok(Number.isInteger(r.score) && r.score >= 0 && r.score <= 100);
  }
});

test('stay-on-call deduction counted once per scenario', () => {
  const once = computeScore([{ kind: 'risky', delta: -15, action: 'stay_on_call' }], 60, true, 'en');
  const thrice = computeScore([
    { kind: 'risky', delta: -15, action: 'stay_on_call' },
    { kind: 'risky', delta: -15, action: 'stay_on_call' },
    { kind: 'risky', delta: -15, action: 'stay_on_call' },
  ], 60, true, 'en');
  // Staying on the call is charged once; the only difference left is the cap for steps faced.
  assert.ok(thrice.score >= once.score && thrice.score - once.score <= 20);
});

test('early hang-up beats late hang-up beats never', () => {
  const one = [{ kind: 'good', delta: 10, action: 'hangup' }];
  const early = computeScore(one, 20, true, 'en').score;
  const late = computeScore(one, 200, true, 'en').score;
  const never = computeScore([{ kind: 'risky', delta: -15, action: 'stay_on_call' }], null, false, 'en').score;
  assert.ok(early >= late && late > never);
});

test('band labels are English written text, never say fail', () => {
  for (const lang of ['en', 'hi', 'bn']) {
    for (const score of [0, 49, 50, 79, 80, 100]) {
      const b = bandFor(score, lang);
      assert.ok(b.label.length > 2);
      assert.ok(!/fail/i.test(b.label));
      assert.ok(!/[\u0900-\u097F\u0980-\u09FF\u0B80-\u0BFF]/.test(b.label), 'band label must be English');
    }
  }
});

test('browser and server scoring copies stay identical', () => {
  const lib = fs.readFileSync(path.join(__dirname, '..', 'lib', 'scoring.js'), 'utf8');
  const pub = fs.readFileSync(path.join(__dirname, '..', 'public', 'scoring.js'), 'utf8');
  assert.strictEqual(lib, pub);
});
