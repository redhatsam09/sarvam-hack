'use strict';
/* Practice score, starts at 100. Band labels never say "fail".
   Keep lib/scoring.js and public/scoring.js identical: tests import one,
   the browser loads the other. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ThamoScoring = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const BANDS = [
    { min: 80, id: 'strong', label: 'Hard to fool' },
    { min: 50, id: 'growing', label: 'Getting careful' },
    { min: 0, id: 'practice', label: "Let’s practise once more" },
  ];

  function bandFor(score, lang) {
    const b = BANDS.find((x) => score >= x.min) || BANDS[BANDS.length - 1];
    return { id: b.id, label: b.label };
  }

  /* choices: [{kind, delta, action, label}]. elapsedSec is null if they never hung up. */
  function computeScore(choices, elapsedSec, hungUp, lang) {
    let score = 100;
    const riskyMoments = [];
    let stayCounted = false;
    for (const c of choices || []) {
      let d = Number(c.delta) || 0;
      if (c.action === 'stay_on_call') {
        if (stayCounted) d = 0; // per-scenario, not per-step
        stayCounted = true;
      }
      score += d;
      if (c.kind === 'risky' || c.kind === 'dangerous') {
        riskyMoments.push({ kind: c.kind, label: c.label || c.action || '' });
      }
    }
    if (hungUp) {
      score += 15;
      if (elapsedSec != null && elapsedSec <= 30) score += 10;
      else if (elapsedSec != null && elapsedSec <= 90) score += 5;
    } else {
      score -= 10;
    }
    score = Math.max(0, Math.min(100, Math.round(score)));
    score = Math.min(score, 70 + 10 * (choices ? choices.length : 0));
    return { score, band: bandFor(score, lang || 'en'), riskyMoments };
  }

  return { computeScore, bandFor, BANDS };
});
