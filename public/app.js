'use strict';
/* Written text is English. state.voiceLang only changes what is spoken and listened for. */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const LANG_TTS = { en: 'en-IN', hi: 'hi-IN', bn: 'bn-IN' };
const VOICE_NAMES = { en: 'English', hi: 'Hindi', bn: 'Bengali' };
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;

function safeParse(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; }
  catch { return fallback; }
}
const state = {
  voiceLang: ['en','hi','bn'].includes(localStorage.getItem('thamo_voice_lang')) ? localStorage.getItem('thamo_voice_lang') : 'en',
  xl: localStorage.getItem('thamo_xl') === '1',
  mode: 'mock',
  scores: (() => { const v = safeParse('thamo_scores', {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; })(),
  firstScores: (() => { const v = safeParse('thamo_first', {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; })(),
  history: (() => { const v = safeParse('thamo_history', []); return Array.isArray(v) ? v : []; })(),
  // Drop activity saved by an older build in a non-English script; the screen is English now.
  activity: (Array.isArray(safeParse('thamo_activity', [])) ? safeParse('thamo_activity', []) : []).filter(
    (a) => a && typeof a.text === 'string' && !/[\u0900-\u097F\u0980-\u09FF\u0B80-\u0BFF]/.test(a.text)),
};
const t = () => window.THAMO_UI;
const voiceLine = (obj) => (obj && (obj[state.voiceLang] || obj.en)) || '';
function save() {
  localStorage.setItem('thamo_voice_lang', state.voiceLang);
  localStorage.removeItem('thamo_lang');
  localStorage.setItem('thamo_xl', state.xl ? '1' : '0');
  localStorage.setItem('thamo_scores', JSON.stringify(state.scores));
  localStorage.setItem('thamo_first', JSON.stringify(state.firstScores));
  localStorage.setItem('thamo_history', JSON.stringify(state.history.slice(-30)));
  localStorage.setItem('thamo_activity', JSON.stringify(state.activity.slice(-30)));
}
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function avgScore() {
  const vals = Object.values(state.scores);
  return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
}
function addActivity(kind, level, text) {
  state.activity.unshift({ kind, level, text, at: new Date().toISOString() });
  save();
}
function scoreBlock(avg, label) {
  const s = t();
  return `<div class="score-block">
    <p class="score-eyebrow">${esc(label || s.yourScore)}</p>
    <div class="score-line"><span class="score-big">${avg}</span><span class="score-of">/ 100</span>
    <span class="score-band">${esc(window.ThamoScoring.bandFor(avg).label)}</span></div>
    <div class="score-bar" role="img" aria-label="${esc(s.scoreWord)} ${avg} of 100"><i style="width:${avg}%"></i></div>
    <div class="score-ticks"><span>0</span><span>50</span><span>100</span></div>
  </div>`;
}

function go(view, focus = true) {
  if (view !== 'practice') document.body.classList.remove('playing');
  $$('.view').forEach((v) => v.classList.toggle('hidden', v.dataset.view !== view));
  $$('.bottomnav button').forEach((b) => {
    const active = b.dataset.go === view;
    b.classList.toggle('active', active);
    if (active) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  if (view === 'practice') renderPracticeHome();
  if (view === 'family') renderFamily();
  if (view === 'home') renderHome();
  window.scrollTo({ top: 0 });
  if (focus) {
    const heading = $(`[data-view="${view}"] h1`);
    if (heading) heading.focus({ preventScroll: true });
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-go]');
  if (b) go(b.dataset.go);
});

function renderStrings() {
  const s = t();
  document.documentElement.lang = 'en';
  document.documentElement.classList.toggle('xl', state.xl);
  $$('[data-voice]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.voice === state.voiceLang)));
  $('#voiceLangLabel').textContent = s.voiceLanguage;
  const tsBtn = $('#textSizeBtn');
  tsBtn.setAttribute('aria-pressed', String(state.xl));
  tsBtn.textContent = state.xl ? 'Normal text' : 'Large text';
  const set = (id, val) => { const el = $(id); if (el) el.textContent = val; };
  set('#tagline', s.tagline); set('#heroTitle', s.heroTitle); set('#heroSub', s.heroSub);
  set('#panicTitle', s.panicTitle); set('#panicSub', s.panicSub); set('#checkNowBtn', s.checkNow);
  set('#practiceTitle', s.practiceTitle);
  set('#familyTitle', s.familyTitle); set('#familySub', s.familySub);
  set('#whatHappened', s.whatHappened); set('#callBanner', s.callBanner);
  $('#speakBtn').innerHTML = `${icon('mic')}${esc(s.speak)}`;
  set('#exampleBtn', s.tryExample);
  set('#checkLabel', s.checkLabel); set('#screenshotLabel', s.screenshot);
  set('#doCheckBtn', s.checkThis);
  set('#practiceListTitle', s.practiceTitle); set('#practiceListSub', s.practiceSub);
  set('#familyViewTitle', s.familyTitle); set('#digestTitle', s.digest); set('#activityTitle', s.recentActivity);
  set('#membersTitle', s.members);
  $('#callMaaBtn').innerHTML = `${icon('message')}${esc(s.callMaa)}`;
  $('#reportBtn').innerHTML = `${icon('phone')}${esc(s.report1930)}`;
  set('#resetBtn', s.resetDemo);
  $('#listenDigestBtn').innerHTML = `${icon('speaker')}${esc(s.listenDigest)}`;
  $('#checkText').placeholder = s.pastePlaceholder;
  $$('[data-nav]').forEach((el) => { el.textContent = s[el.dataset.nav]; });
  $('#modeBadge').textContent = state.mode === 'live' ? s.liveBadge : s.demoBadge;
  if (state.mode !== 'live' && !$('#visionNote').textContent) $('#visionNote').textContent = s.voiceNote;
  renderHome();
}
function renderHome() {
  const done = Object.keys(state.scores).length;
  const avg = avgScore();
  $('#practiceProgress').textContent =
    `${done} of ${window.THAMO_SCENARIOS.length} ${t().practiceProgress}` +
    (avg != null ? ` · ${t().scoreWord} ${avg}` : ` · ${t().aboutTwoMinutes.toLowerCase()} each`);
}
$$('[data-voice]').forEach((b) => b.addEventListener('click', () => {
  state.voiceLang = b.dataset.voice; save(); renderStrings(); renderFamily();
  if ($('#practicePlay').classList.contains('hidden')) renderPracticeHome();
}));
$('#textSizeBtn').addEventListener('click', () => { state.xl = !state.xl; save(); renderStrings(); });

async function speak(text) {
  try {
    const r = await fetch('/api/tts', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang: state.voiceLang }),
    });
    const data = await r.json();
    if (data.audioBase64) {
      const audio = new Audio(`data:${data.mime || 'audio/mpeg'};base64,${data.audioBase64}`);
      await audio.play();
      return;
    }
  } catch { /* fall through to the browser voice */ }
  if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = LANG_TTS[state.voiceLang]; u.rate = 0.92;
    speechSynthesis.speak(u);
  }
}

$('#exampleBtn').addEventListener('click', () => { $('#checkText').value = t().exampleScam; $('#emptyWarn').classList.add('hidden'); });

let recorder = null, chunks = [];
$('#speakBtn').addEventListener('click', async () => {
  const btn = $('#speakBtn');
  if (state.mode !== 'live' && !(recorder && recorder.state === 'recording')) { $('#visionNote').textContent = t().voiceNote; return; }
  if (recorder && recorder.state === 'recording') { recorder.stop(); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recorder = new MediaRecorder(stream); chunks = [];
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = async () => {
      stream.getTracks().forEach((tr) => tr.stop());
      btn.innerHTML = `${icon('mic')}${esc(t().speak)}`;
      const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
      const base64 = await new Promise((res) => {
        const fr = new FileReader();
        fr.onload = () => res(String(fr.result).split(',')[1] || '');
        fr.readAsDataURL(blob);
      });
      const r = await fetch('/api/stt', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioBase64: base64, mime: blob.type, lang: state.voiceLang }),
      });
      const data = await r.json();
      if (data.transcript) $('#checkText').value = data.transcript;
      else $('#visionNote').textContent = data.note || t().voiceNote;
    };
    recorder.start();
    btn.innerHTML = `${icon('stop')}${esc(t().stopRecording)}`;
  } catch { $('#visionNote').textContent = t().voiceNote; }
});

$('#screenshotInput').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const base64 = await new Promise((res) => {
    const fr = new FileReader();
    fr.onload = () => res(String(fr.result).split(',')[1] || '');
    fr.readAsDataURL(file);
  });
  $('#visionNote').textContent = t().checking;
  try {
    const r = await fetch('/api/vision', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64: base64, mime: file.type, lang: state.voiceLang }),
    });
    const data = await r.json();
    $('#visionNote').textContent = data.note || '';
    if (data.extractedText) $('#checkText').value = data.extractedText;
  } catch { $('#visionNote').textContent = t().voiceNote; }
});

async function runCheck() {
  const s = t();
  const text = $('#checkText').value.trim();
  if (!text) {
    const w = $('#emptyWarn'); w.textContent = s.emptyWarn; w.classList.remove('hidden');
    $('#checkText').focus();
    return;
  }
  $('#emptyWarn').classList.add('hidden');
  const btn = $('#doCheckBtn'), box = $('#verdict');
  btn.disabled = true; btn.setAttribute('aria-busy', 'true');
  btn.innerHTML = `<span class="spinner" aria-hidden="true"></span>${esc(s.checking)}`;
  let data;
  try {
    const r = await fetch('/api/check', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang: state.voiceLang, kind: 'message' }),
    });
    if (!r.ok) throw new Error('check failed');
    data = await r.json();
  } catch {
    btn.disabled = false; btn.removeAttribute('aria-busy'); btn.textContent = s.checkThis;
    box.innerHTML = `<div class="verdict yellow">
      <p class="eyebrow">${icon('alert')}${esc(s.verdictYellow)}</p>
      <h2 tabindex="-1">${esc(s.errorTitle)}</h2><p>${esc(s.errorSub)}</p>
      <button class="btn primary" id="retryBtn">${esc(s.tryAgain)}</button></div>`;
    $('#retryBtn').addEventListener('click', runCheck);
    box.querySelector('h2').focus({ preventScroll: true });
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  btn.disabled = false; btn.removeAttribute('aria-busy'); btn.textContent = s.checkThis;
  const v = data.verdict;
  const eyebrow = v.level === 'red' ? s.verdictRed : v.level === 'yellow' ? s.verdictYellow : s.verdictGreen;
  const eyebrowIcon = v.level === 'green' ? 'tick' : 'alert';
  const reasons = v.reasons.length
    ? `<h3>${esc(s.whyThink)}</h3><ul>${v.reasons.map((r) => `<li>${icon('alert')}<span>${esc(r.text)}</span></li>`).join('')}</ul>`
    : `<p>${esc(v.level === 'yellow' ? s.reassure : s.noSigns)}</p>`;
  const prism = data.sarvam && data.sarvam.prismProbability != null
    ? `<p class="second-check"><span>${esc(s.secondCheck)}</span><b>${Math.round(data.sarvam.prismProbability * 100)} out of 100</b></p>` : '';
  const explanation = data.sarvam && data.sarvam.explanation ? `<p>${esc(data.sarvam.explanation)}</p>` : '';
  box.innerHTML = `
    <div class="verdict ${v.level}">
      <p class="eyebrow">${icon(eyebrowIcon)}${esc(eyebrow)}</p>
      <h2 tabindex="-1">${esc(v.headline)}</h2>
      <h3>${esc(s.doNow)}</h3><p>${esc(v.action.split(' If you already paid')[0])}</p>
      <a class="btn ${v.level === 'green' ? 'secondary' : 'primary'} big" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(v.headline + ' ' + v.action)}">${icon('message')}${esc(s.sendWhatsApp)}</a>
      <div class="row">
        <button class="btn secondary" id="listenBtn">${icon('speaker')}${esc(s.listen)} · ${esc(VOICE_NAMES[state.voiceLang])}</button>
        <button class="btn secondary" id="alertBtn">${esc(s.alertFamily)}</button>
      </div>
      ${v.action.includes('If you already paid') ? `<p style="margin-top:16px"><strong>If you already paid or shared an OTP:</strong> call your bank first, then 1930.</p>` : ''}
      ${v.level === 'green' ? '' : `<p style="margin-top:16px">${esc(s.sayThis)}</p><p class="say-this">${esc(v.sayThis)}</p>`}
      ${reasons}${explanation}${prism}
      <a class="btn tertiary" href="tel:1930">${icon('phone')}${esc(s.report1930)}</a>
      <a class="btn tertiary" href="https://cybercrime.gov.in" target="_blank" rel="noopener">cybercrime.gov.in</a>
      <button class="btn tertiary" id="anotherBtn">${esc(s.checkAnother)}</button>
      <p class="alert-done hidden" id="alertDone" role="status"></p>
    </div>`;
  addActivity('check', v.level, v.headline);
  box.querySelector('h2').focus({ preventScroll: true });
  window.scrollTo({ top: Math.max(0, box.offsetTop - 12), behavior: 'smooth' });
  $('#listenBtn').addEventListener('click', async () => {
    if (v.voice && v.voice.lang === state.voiceLang) { speak(`${v.voice.headline} ${v.voice.action}`); return; }
    try {
      const r = await fetch('/api/check', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, lang: state.voiceLang }) });
      const fresh = (await r.json()).verdict;
      speak(`${fresh.voice.headline} ${fresh.voice.action}`);
    } catch { speak(`${v.headline} ${v.action}`); }
  });
  $('#alertBtn').addEventListener('click', () => {
    addActivity('alert', v.level, s.familyAlerted);
    const done = $('#alertDone');
    done.textContent = `${s.familyAlerted} ${s.familyAlertedSub}`;
    done.classList.remove('hidden');
    $('#alertBtn').disabled = true;
  });
  $('#anotherBtn').addEventListener('click', () => { $('#checkText').value = ''; box.innerHTML = ''; $('#checkText').focus(); });
}
$('#doCheckBtn').addEventListener('click', runCheck);

function renderPracticeHome() {
  document.body.classList.remove('playing');
  const s = t(), avg = avgScore();
  $('#practiceHome').classList.remove('hidden');
  $('#practicePlay').classList.add('hidden');
  $('#scoreSummary').innerHTML = avg == null
    ? `<p class="view-sub">${esc(s.noActivity)}</p>`
    : scoreBlock(avg);
  $('#scenarioList').innerHTML = window.THAMO_SCENARIOS.map((sc, i) => `
    <button class="list-row" data-scenario="${sc.id}">
      <span class="scenario-num">${String(i + 1).padStart(2, '0')}</span>
      <span class="row-main"><strong>${esc(sc.title)}</strong>
      <small>${state.scores[sc.id] != null
        ? `<span class="done-line">${esc(s.completed)} · ${esc(s.scoreWord)} ${state.scores[sc.id]}</span>`
        : esc(s.aboutTwoMinutes)}</small></span>
      ${icon('chevron')}
    </button>`).join('');
  $$('#scenarioList [data-scenario]').forEach((b) =>
    b.addEventListener('click', () => startScenario(b.dataset.scenario)));
}

let play = null;
function startScenario(id) {
  document.body.classList.add('playing');
  const sc = window.THAMO_SCENARIOS.find((x) => x.id === id);
  play = { sc, step: 0, choices: [], startedAt: Date.now(), hungUp: false, consented: false };
  $('#practiceHome').classList.add('hidden');
  const box = $('#practicePlay');
  box.classList.remove('hidden');
  const s = t();
  box.innerHTML = `
    <div class="practice-meta"><span class="practice-pill">${esc(s.practiceLabel)}</span></div>
    <h1 class="view-title" tabindex="-1">${esc(s.practiceConsentTitle)}</h1>
    <div class="consent"><p>${esc(s.practiceConsent)}</p>
    <button class="btn primary big" id="consentBtn">${esc(s.understandStart)}</button>
    <button class="btn stop" id="consentStop">${icon('stop')}${esc(s.stopPractice)}</button></div>`;
  box.querySelector('h1').focus({ preventScroll: true });
  $('#consentStop').addEventListener('click', renderPracticeHome);
  $('#consentBtn').addEventListener('click', () => { play.consented = true; play.startedAt = Date.now(); renderStep(); });
}
function renderStep() {
  const s = t(), { sc, step } = play, box = $('#practicePlay');
  const currentStep = sc.steps[Math.min(step, sc.steps.length - 1)];
  const pressure = step === 0 ? `${sc.opening.en} ${currentStep.pressure.en}` : currentStep.pressure.en;
  const spokenPressure = step === 0
    ? `${voiceLine(sc.opening)} ${voiceLine(currentStep.pressure)}`
    : voiceLine(currentStep.pressure);
  const current = currentStep;
  const showOptions = step < sc.steps.length;
  const total = sc.steps.length;
  box.innerHTML = `
    <div class="practice-meta"><span class="practice-pill">${esc(s.practiceLabel)}</span>
      <span class="step-count">${esc(s.stepOf)} ${Math.min(step + 1, total)} ${esc(s.ofWord)} ${total}</span></div>
    <div class="progress-track" aria-hidden="true"><i style="width:${(Math.min(step + 1, total) / total) * 100}%"></i></div>
    <div class="call-card">
      <p class="caller">${icon('phone')}${esc(sc.title)}</p>
      <p class="speech">${esc(pressure)}</p>
      <button class="btn secondary" id="listenStep">${icon('speaker')}${esc(s.listen)} · ${esc(VOICE_NAMES[state.voiceLang])}</button>
    </div>
    ${showOptions ? `<h2 class="options-title">${esc(s.whatWillYouDo)}</h2>
      <div class="group" style="margin-top:0">
      ${[...current.options].sort(() => Math.random() - 0.5) /* shuffled so the good answer is not always first */.map((o) => `<button class="option-btn" data-opt="${current.options.indexOf(o)}">${esc(o.text)}</button>`).join('')}
      </div>` : ''}
    <div id="feedback"></div>
    <button class="btn stop" id="stopBtn">${icon('stop')}${esc(s.stopPractice)}</button>`;
  $('#listenStep').addEventListener('click', () => speak(spokenPressure));
  $('#stopBtn').addEventListener('click', renderPracticeHome);
  $$('#practicePlay [data-opt]').forEach((b) => b.addEventListener('click', () => chooseOption(current.options[Number(b.dataset.opt)])));
}
function chooseOption(opt) {
  const s = t();
  play.choices.push({ kind: opt.kind, delta: opt.delta, action: opt.action, label: opt.text });
  if (opt.action === 'hangup') play.hungUp = true;
  const good = opt.kind === 'good';
  const fb = $('#feedback');
  $$('#practicePlay [data-opt]').forEach((b) => { b.disabled = true; });
  const isLast = play.step >= play.sc.steps.length - 1 || (opt.action === 'hangup' && opt.kind === 'good');
  fb.innerHTML = `
    <div class="feedback ${good ? 'good' : 'bad'}">
      <strong>${esc(good ? s.goodChoice : s.riskyChoice)}</strong>
      <p>${esc(opt.feedback)}</p>
    </div>
    <button class="btn primary big" id="nextBtn">${esc(isLast ? s.seeScore : s.next)}</button>`;
  $('#nextBtn').focus({ preventScroll: true });
  window.scrollTo({ top: Math.max(0, fb.offsetTop - 160), behavior: 'smooth' });
  $('#nextBtn').addEventListener('click', () => {
    if (isLast) finishScenario();
    else { play.step += 1; renderStep(); window.scrollTo({ top: 0 }); }
  });
}
function finishScenario() {
  document.body.classList.remove('playing');
  const s = t(), sc = play.sc;
  const elapsed = Math.round((Date.now() - play.startedAt) / 1000);
  const result = window.ThamoScoring.computeScore(play.choices, elapsed, play.hungUp, 'en');
  if (state.firstScores[sc.id] == null) state.firstScores[sc.id] = result.score;
  state.scores[sc.id] = Math.max(state.scores[sc.id] || 0, result.score);
  state.history.push({ score: avgScore(), at: new Date().toISOString() });
  save();
  addActivity('practice', result.score >= 80 ? 'green' : result.score >= 50 ? 'yellow' : 'red',
    `${sc.title} — ${s.scoreWord} ${result.score}`);
  const first = state.firstScores[sc.id];
  $('#practicePlay').innerHTML = `
    <div class="practice-meta"><span class="practice-pill">${esc(s.practiceLabel)}</span></div>
    ${scoreBlock(result.score)}
    ${first !== result.score ? `<p class="note">${esc(s.beforeAfter)}: ${first} → ${result.score}</p>` : ''}
    <h2 class="section-title">${esc(s.redFlags)}</h2>
    <ul class="debrief-list">${sc.redFlags.map((f) => `<li>${icon('alert')}<span>${esc(f)}</span></li>`).join('')}</ul>
    <p>${esc(sc.debrief.en)}</p>
    <div class="stack">
      <button class="btn secondary" id="listenDebrief">${icon('speaker')}${esc(s.listen)} · ${esc(VOICE_NAMES[state.voiceLang])}</button>
      <button class="btn primary big" id="shareBtn">${esc(s.shareFamily)}</button>
      <button class="btn secondary big" id="againBtn">${esc(s.practiceAgain)}</button>
      <button class="btn tertiary" id="homeBtn">${esc(s.goHome)}</button>
    </div>`;
  window.scrollTo({ top: 0 });
  $('#listenDebrief').addEventListener('click', () => speak(voiceLine(sc.debrief)));
  $('#shareBtn').addEventListener('click', (e) => {
    addActivity('alert', 'green', `${s.shareFamily}: ${result.score}`);
    e.target.textContent = s.familyAlerted; e.target.disabled = true;
  });
  $('#againBtn').addEventListener('click', () => startScenario(sc.id));
  $('#homeBtn').addEventListener('click', () => go('home'));
}

function renderFamily() {
  const s = t(), avg = avgScore();
  const hist = state.history.slice(-7);
  $('#parentCard').innerHTML = `
    <div class="parent-head"><h2>Maa</h2></div>
    ${avg == null
      ? `<div class="group"><div class="empty"><p>${esc(s.noActivity)}</p>
         <button class="btn primary" data-go="practice">${esc(s.startPractice)}</button></div></div>`
      : `${scoreBlock(avg, "Maa’s practice score")}
         <p class="trend-label">${esc(s.trend)}: ${hist.map((h) => h.score).join(" → ")}</p>`}`;
  const today = state.activity.filter((a) => new Date(a.at).toDateString() === new Date().toDateString());
  const checks = today.filter((a) => a.kind === 'check').length;
  const practices = today.filter((a) => a.kind === 'practice').length;
  const parts = [];
  if (checks) parts.push(`${checks} message${checks > 1 ? 's' : ''} checked`);
  if (practices) parts.push(`${practices} practice call${practices > 1 ? 's' : ''} done`);
  $('#digestText').innerHTML = parts.length
    ? `<p>Today: ${esc(parts.join(', '))}. Details are in Recent activity below.</p>`
    : `<p>${esc(s.emptyDigest)}</p>`;
  $('#activityList').innerHTML = state.activity.length
    ? state.activity.slice(0, 10).map((a) => `
        <div class="activity-item"><span class="dot ${esc(a.level || 'yellow')}" aria-hidden="true"></span>
        <span>${esc(a.text)}<small>${new Date(a.at).toLocaleString()}</small></span></div>`).join('')
    : `<div class="empty"><p>No activity yet.</p></div>`;
  $('#membersList').innerHTML = `
    <div class="member"><strong>Sayandeep</strong><small>${esc(s.getsAlerts)}</small></div>
    <div class="member"><strong>Baba</strong><small>${esc(s.getsAlerts)}</small></div>
    <div class="member"><strong>Maa</strong><small>Practice scores are hers</small></div>
    <div class="member"><small style="text-align:left">${esc(s.familySub)}</small></div>`;
}
$('#resetBtn').addEventListener('click', () => {
  if (!window.confirm(t().resetConfirm)) return;
  state.scores = {}; state.firstScores = {}; state.history = []; state.activity = [];
  save(); renderFamily(); renderHome();
});

$('#listenDigestBtn').addEventListener('click', async () => {
  const s = t();
  const text = $('#digestText').innerText;
  if (state.voiceLang === 'en') { $('#digestNote').textContent = ''; speak(text); return; }
  $('#digestNote').textContent = `${s.speakingDigest} ${VOICE_NAMES[state.voiceLang]}…`;
  try {
    const r = await fetch('/api/translate', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, target: state.voiceLang, source: 'en' }) });
    const data = await r.json();
    if (data.mode !== 'live') $('#digestNote').textContent = s.demoVoiceNote;
    speak(data.translatedText || text);
  } catch { $('#digestNote').textContent = s.voiceNote; speak(text); }
});

(async function boot() {
  try {
    const r = await fetch('/api/health');
    const data = await r.json();
    state.mode = data.mode || 'mock';
  } catch { state.mode = 'mock'; }
  renderStrings();
  go('home', false);
})();
