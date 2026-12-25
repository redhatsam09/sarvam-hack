# thamo. — For Maa and Baba

**Stop. Check. Call family first.**

A family scam shield for Indian parents: practise fake scam calls before the
real one comes, check a scary message before paying, and bring family in
before money or an OTP is lost. All text on screen is English. The voice
speaks English, Hindi or Bengali.

<p align="center">
  <img src="docs/screenshots/home.png" width="320" alt="Thamo home screen: Stop. Check. Call family first.">
</p>

Built for the **Sarvam Year-End Hackathon, 25–30 December 2026**,
**Resolution 06 — Call Family More**. The resolution behind it is simple:
my parents will never lose money to a scam call.

## The problem

Most scam calls that work on parents do not work because the parent is
careless. They work because of hurry and fear. A voice says the account
will be blocked today, or a parcel has been seized, or a son is in trouble
and needs money now. It speaks the parent's own language. It says: do not
tell anyone, do not hang up, decide now.

Blocking one number does not fix this. The next call comes from a new
number. What helps is a habit that holds up under panic: hang up, check,
call family on a saved number. Thamo is built around teaching that habit
before the real call, and making it easy to follow during one.

It is made for someone like a Bengali-speaking mother in her 60s who gets a
"digital arrest" call while alone at home — and for her son in another city,
who wants to know she is getting harder to fool without reading her
messages.

## What it does

### 1. Check — "Is this a scam?"

Paste the message, say out loud what the caller said, or add a photo of the
message. Thamo answers in plain words:

- **Red:** "Stop. This looks like a scam — you have done nothing wrong."
- **Yellow:** "Be careful" — some signs are there, check with family first.
- **Green:** "No known scam signs. Still check it yourself." Thamo never
  tells anyone a message is safe. It cannot know that.

Under the verdict: what looks wrong, what to do now, the exact words to say
if they call again, a Listen button that speaks the verdict in Hindi or
Bengali, a WhatsApp button to warn family, and a button to call **1930**,
the national cybercrime helpline.

<p align="center">
  <img src="docs/screenshots/check.png" width="260" alt="Check screen: paste a message to check it">
  <img src="docs/screenshots/verdict.png" width="260" alt="Red verdict screen: Stop. This looks like a scam">
</p>

### 2. Practice — fake calls, no real money

Five practice scams, based on the calls parents actually get:

1. "Digital arrest" — fake police call
2. Fake bank call asking for OTP
3. "Your parcel is stuck, pay now"
4. "Double your money" group
5. "Maa, it's me, send money"

Tap Listen and the caller lines are spoken in the chosen voice language — English, Hindi
or Bengali — while the screen stays in English. At each step the parent
chooses what to do. A risky choice gets a calm explanation, not a scolding.
At the end there is a score out of 100, the signs to watch for, and, once a scenario has been tried before, a
"first try → now" line so progress is visible.

Practice always starts with a consent screen ("This is practice. Nobody
real is calling."), the practice screens have a Stop practice button, and
it never asks for a real OTP or PIN.

<p align="center">
  <img src="docs/screenshots/practice.png" width="300" alt="Practice screen listing the five practice scams">
</p>

### 3. Family — see progress, not messages

The family page shows practice scores over time, what happened today, and
recent activity — checks done, practice finished, warnings saved. There is
also a "Listen to today" button that speaks the day's summary in Hindi or
Bengali.

Family can see scores and checks. They cannot see her messages. The pasted
message itself is not saved; only the verdict headline goes into the
activity list, on the same device.

One honest note: in this version, saving a warning for family saves it on
the phone. Nobody is messaged automatically. To tell family right away, the
parent taps the WhatsApp button and chooses who to send to, or just calls
them. Real alert delivery is on the roadmap below.

<p align="center">
  <img src="docs/screenshots/family.png" width="300" alt="Family page with practice score and today's summary">
</p>

## How it works

```mermaid
flowchart TD
    A["Parent pastes a message,<br/>speaks about a call,<br/>or adds a photo"] --> B["If spoken or a photo, it<br/>becomes text first<br/>Saaras or Sarvam Vision, live mode"]
    B --> C["Rules engine checks<br/>for scam signs<br/>works with no key, offline"]
    C --> D{"Sarvam key set?"}
    D -- "Yes, live mode" --> E["Prism gives a second-check<br/>risk score, 105B explains<br/>the trick in plain English"]
    D -- "No, demo mode" --> F["Rules verdict only<br/>labelled as demo<br/>nothing faked"]
    E --> G["Verdict on screen<br/>red, yellow or green<br/>text always English"]
    F --> G
    G --> H["Listen button speaks it<br/>in Hindi or Bengali"]
    G --> I["Save for family, or<br/>share on WhatsApp"]
```

The rules engine decides the verdict. It looks for combinations of signs —
for example an OTP ask together with hurry and secrecy — because no single
word means a scam. A genuine bank SMS that only contains an OTP does not
trigger a warning. Sarvam Prism and 105B add a second opinion and a plain
explanation on top; they never overrule the rules, and if they fail, the
rules verdict still shows.

```mermaid
flowchart LR
    Browser["Browser<br/>plain HTML, CSS, JavaScript<br/>no build step"] --> Server["Node server, server.js<br/>no dependencies<br/>API key stays here"]
    Server --> Rules["Rules engine<br/>lib/rules.js"]
    Server --> Sarvam["Sarvam APIs<br/>only when a key is set"]
    Browser --> Storage["localStorage<br/>scores and activity<br/>on this device"]
```

## Sarvam products used

| Product | Model ID | What it does in Thamo | Demo mode fallback |
|---|---|---|---|
| Saaras v4 | `saaras:v4` | Turns the parent's spoken description of a call into text, code-mixed English/Hindi/Bengali | No transcription; the app says so and asks the parent to type or tap an example |
| Bulbul v4 Flash | `bulbul:v4-flash` | Speaks caller lines, verdicts and the family summary in English, Hindi or Bengali | The browser's own voice speaks; labelled "Demo voice" |
| Sarvam Prism | `sarvam-prism` | Second check: a scam-risk score shown as "X out of 100" | Not shown; rules verdict only |
| Sarvam 105B | `sarvam-105b-conversations` | Explains the trick in at most three short English sentences | Not shown; the rules reasons still explain the verdict |
| Mayura | `mayura:v1` | Translates the English family summary so it can be spoken in Hindi or Bengali (spoken only, never displayed) | Summary stays in English |
| Document AI (Sarvam Vision) | `sarvam-vision` | Reads the text from a photo of a suspicious message | App asks the parent to paste the message text instead |

Model IDs are pinned in each request on purpose (Vision is the exception: its async job endpoint takes no model field, so `sarvam-vision` is listed for reference). For Bulbul, leaving the model out silently
routes to an older version, so `bulbul:v4-flash` is set explicitly in
`server.js`.

## Language contract

This is a fixed rule in the app, and tests enforce it:

| | English | Hindi | Bengali |
|---|---|---|---|
| Text on screen | Always | Never | Never |
| Voice (caller lines, verdicts, summaries) | Yes | Yes | Yes |
| Speaking to the app (speech-to-text) | Yes | Yes | Yes |

The "Hear voice in" selector changes only the voice. The screen keeps
showing English and says "Text stays English" so nobody is confused about
which is which. Written verdicts, practice choices and explanations are
English in every mode; a non-English reply from the language model is
dropped rather than displayed.

The screen is also built for older eyes and hands: a Large text toggle,
big tap targets, high contrast, and a bottom navigation bar with labels,
not icons alone.

## Quick start

You need **Node 18 or newer**. There is nothing to install — the server has
zero dependencies, so it runs anywhere Node runs.

```bash
git clone https://github.com/redhatsam09/thamo.git
cd thamo
npm start
```

Then open **http://localhost:4173**.

### Demo mode (no key)

With no key, Thamo runs in demo mode and says so on screen. Check and
Practice work fully: the rules engine gives the verdict, and the browser's
own voice speaks. Voice typing, photo reading, the Prism second check, the
105B explanation and summary translation need live mode. Demo output is
never dressed up as live output.

### Live mode (with a Sarvam key)

Get a key from https://indus.sarvam.ai/api-keys, then start the server with
it in the environment:

```bash
SARVAM_API_KEY=your_key_here npm start
```

The key is read by the server only. It is never sent to the browser — a
test checks that no key-handling code appears in any file the browser
receives.
Do not commit a real key. `.env.example` lists the variable names, but the
server does not load a `.env` file by itself; pass the key in the
environment as above, or export it in your shell first.

To use a different port: `PORT=8080 npm start`.

## API endpoints

All endpoints are served by `server.js`. In requests, `lang` is the voice
language only: `en`, `hi` or `bn`. Written responses are English.

| Method | Endpoint | Request | Response |
|---|---|---|---|
| GET | `/api/health` | — | `{ ok, mode: "mock" or "live", products, textLanguage, voiceLanguages }` |
| POST | `/api/check` | `{ text, lang, kind }` | `{ mode, verdict, sarvam }` — verdict has level, headline, reasons, action and words to say; `sarvam` holds the Prism score and 105B explanation in live mode, `null` in demo |
| POST | `/api/tts` | `{ text, lang }` | `{ mode, audioBase64, browserFallback }` — Bulbul audio in live mode, browser-voice fallback otherwise |
| POST | `/api/stt` | `{ audioBase64, mime, lang }` | `{ mode, transcript }` — Saaras transcript in live mode, empty with an honest note in demo |
| POST | `/api/translate` | `{ text, target, source }` | `{ mode, translatedText }` — Mayura translation for spoken summaries |
| POST | `/api/vision` | `{ imageBase64, mime, lang }` | `{ mode, extractedText }` — text read from a message photo in live mode |

Every handler fails calmly: if a Sarvam call errors or times out, the
endpoint returns a labelled fallback instead of an error page, and the
parent still gets the rules verdict and the advice to call family.

## Project structure

```
thamo/
├── .github/workflows/   CI: npm test on every push
├── .gitignore
├── server.js            Node server: static files + /api/* routes, Sarvam calls
├── package.json         start/test scripts, Node >= 18, zero dependencies
├── .env.example         variable names only, never a real key
├── LICENSE              MIT
├── CONTRIBUTING.md      safety rules a contributor must not break
├── lib/
│   ├── rules.js         scam rules engine: signs, verdicts, digit redaction
│   └── scoring.js       practice scoring (server copy, kept identical)
├── public/
│   ├── index.html       app shell: Home, Check, Practice, Family
│   ├── styles.css       all styling, large-text mode
│   ├── app.js           screen logic, voice, localStorage state
│   ├── data.js          the 5 practice scenarios, English text + en/hi/bn voice lines
│   ├── i18n.js          English UI strings + voice language list
│   └── scoring.js       practice scoring (browser copy, kept identical)
├── tests/
│   ├── rules.test.js    eval set, language contract, never-say-safe
│   ├── scoring.test.js  score bounds, behaviour, copy-sync check
│   └── server.test.js   API shapes, honest demo labelling, key-leak check
├── docs/
│   └── screenshots/     home.png, check.png, verdict.png, practice.png, family.png
└── README.md
```

## Testing

```bash
npm test
```

30 tests, all offline, no API key needed. They cover:

- **Eval set:** 10 labelled scam messages (English, Hinglish, Banglish and
  Bengali script) — none may come back green, at least 8 must be red.
  10 benign hard cases (a genuine OTP SMS, a bank debit alert, a delivery
  notice, a family message, and similar) — none may come back red.
- The never-say-safe rule for every voice language.
- The language contract: UI and display text English only, voice lines in
  English/Hindi/Bengali, no other language in the picker.
- Practice scoring: bounds, early hang-up beating late hang-up, heavy
  penalty for sharing an OTP and paying, and the browser/server scoring
  copies staying identical.
- API behaviour in demo mode, honest labelling, path-traversal blocking,
  and no API key material in frontend files.

Honest limits of this: the eval set is small and hand-written by me, so it
checks that the rules behave as intended — it is not an accuracy number,
and I am not claiming one. Testing with real parents, with their consent,
is planned during build week; whatever it shows, including failures, will
be added here.

## Safety and privacy

- **Thamo never says a message is safe.** The lowest verdict is "No known
  scam signs. Still check it yourself."
- **No call interception.** Thamo cannot listen to, block or record phone
  calls, and does not claim to. It teaches one habit and points to family
  and 1930.
- **No OTP or PIN is asked for or stored** — not in practice, not in
  Check. Before message text is sent to Prism or 105B, long digit
  sequences are removed, so an OTP pasted by mistake does not travel.
- **What stays on the device:** practice scores, activity headlines and
  settings, in the browser's localStorage. The pasted message is not saved
  there. There are no accounts.
- **What leaves the device, in live mode only:** the text being checked,
  the voice clip, the message photo, and text sent for speech or
  translation go to Sarvam through this app's
  own server, because that is what those features need. In demo mode,
  nothing is sent to Sarvam; the WhatsApp button still opens WhatsApp with
  the warning text if the parent taps it.
- Practice scripts describe what a victim hears, in plain terms. They are
  not instructions for running a scam.
- If money has already gone or an OTP was shared: call the bank first,
  then **1930**, or report at https://cybercrime.gov.in.

## Limitations

- Live Sarvam calls are written from the Sarvam docs, but as of this
  writing they have not yet been exercised end to end with a real key.
  First job in build week: smoke-test Saaras and Bulbul in Bengali, check
  the Prism score behaves sensibly, and confirm the Vision result shape.
- Photo reading (Sarvam Vision) is a stretch feature. It runs as an async
  job and can time out; pasting the text always works and is the main path.
- Family warnings are saved on the phone, not delivered. The WhatsApp
  button opens a share link the parent sends themselves.
- The family members shown are a sample family (Maa, Baba and a son),
  not real accounts.
- Everything is on one device. Scores do not sync to a family member's
  phone yet.
- The rules engine knows the patterns I taught it, in English, Hinglish,
  Banglish and some Bengali script. A new script, a different language, or
  a clever paraphrase can get past it — which is why the green verdict
  still says "check it yourself" and the habit matters more than the tool.
- Hindi and Bengali voice lines want a native-speaker polish pass. In demo
  mode the browser voice may sound rough, especially in Bengali.

## Roadmap

- Test with real parents during build week and fix what they stumble on
  first, before adding anything new.
- Native-speaker polish for Hindi and Bengali voice lines.
- A family code-word setup: agree a word only family knows, for
  "it's me, send money" calls.
- Real family alert delivery, with the parent's clear consent, instead of
  save-on-phone plus a manual WhatsApp share.
- More practice scenarios from new scam patterns, and voice in more Indian
  languages — text stays English.
- Make it installable on the home screen so it is one tap away during a
  scary call.

## Hackathon note

Built for the Sarvam Year-End Hackathon (25–30 December 2026), Resolution
06 — Call Family More. The idea in one line: practise before the real call,
pause during it, call family before money moves.

## License

[MIT](LICENSE). Use it, change it, put it in front of your own parents.

## Author

Sayandeep Dutta — https://github.com/redhatsam09
