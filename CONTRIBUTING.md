# Contributing

The most useful contributions are new scam patterns parents are actually
getting, in any Indian language, and fixes from testing with real parents.

Run the tests before and after your change:

```bash
npm test
npm start   # demo mode, no key needed
```

Rules that must not break:

- Screen text is always English. Hindi and Bengali are voice only.
- The lowest verdict never says a message is safe.
- Never ask for, store or log a real OTP or PIN, in code, tests or issues.
- Practice scripts show what a victim hears. They are never instructions
  for running a scam.
- No call interception claims. Thamo teaches a habit and points to family
  and 1930.
- Keep `lib/scoring.js` and `public/scoring.js` identical; a test checks.
