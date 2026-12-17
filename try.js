// Open studio walkthrough (/?demo or /try). A coach card leads each visitor through Poise
// step by step, so nobody needs to explain it out loud:
//   sit down → save a reference → work (a note screen + the mini window) → slouch until the
//   light turns red → sit back up → try Break mode → thanks. When the visitor leaves, it resets.
// It drives the normal app through window.__poise (set up at the end of app.js).
const P = window.__poise;
const $ = id => document.getElementById(id);

// ---------- Styles ----------
const css = `
body.demo #empty-camera, body.demo #bar-prompt, body.demo #ref-prompt, body.demo #ask-form, body.demo #welcome { display: none !important; }
.coach { position: fixed; z-index: 90; left: 50%; transform: translateX(-50%); font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #141412;
  background: linear-gradient(150deg, rgba(255,255,250,.82), rgba(255,255,248,.6)); -webkit-backdrop-filter: blur(26px) saturate(1.35); backdrop-filter: blur(26px) saturate(1.35);
  box-shadow: 0 1px 0 rgba(255,255,255,.8) inset, 0 24px 60px -28px rgba(60,66,52,.45); transition: opacity .35s, top .45s cubic-bezier(.22,.7,.2,1), bottom .45s cubic-bezier(.22,.7,.2,1); }
.coach.card { bottom: max(48px, 7vh); top: auto; width: min(640px, calc(100vw - 48px)); border-radius: 30px; padding: 32px 36px; }
.coach.bar { top: 20px; bottom: auto; width: min(760px, calc(100vw - 48px)); border-radius: 22px; padding: 18px 24px; }
.coach .step { font-size: 14px; color: rgba(20,20,18,.5); margin: 0 0 10px; font-variant-numeric: tabular-nums; }
.coach h2 { margin: 0; font-weight: 500; letter-spacing: -.025em; line-height: 1.1; font-size: 40px; }
.coach.bar h2 { font-size: 26px; }
.coach .sub { margin: 10px 0 0; font-size: 18px; line-height: 1.4; color: rgba(20,20,18,.62); }
.coach.bar .sub { font-size: 16px; margin-top: 6px; }
.coach .row { display: flex; align-items: center; gap: 16px; margin-top: 22px; }
.coach.bar .row { margin-top: 12px; }
.coach .row button { font: 500 17px/1 Inter, -apple-system, sans-serif !important; border: 0 !important; border-radius: 999px !important; padding: 15px 28px !important; height: auto !important; min-height: 48px; width: auto !important; background: #141412 !important; color: #fbfbf9 !important; cursor: pointer; box-shadow: none !important; }
.coach .row button:disabled { opacity: .5; }
.coach button:focus-visible { outline: 3px solid #7fae8e; outline-offset: 3px; }
.coach .count { font-size: 64px; font-weight: 500; letter-spacing: -.04em; line-height: 1; font-variant-numeric: tabular-nums; }
.coach .meter { flex: 1; height: 6px; border-radius: 99px; background: rgba(20,20,18,.1); overflow: hidden; }
.coach .meter i { display: block; height: 100%; width: 0; border-radius: inherit; background: linear-gradient(90deg, #e9e6dc, #c97b6c); transition: width .2s linear; }
.coach .lamp { width: 22px; height: 22px; border-radius: 50%; flex: none; background: #f3f1ea; box-shadow: 0 0 0 1px rgba(20,20,18,.12) inset, 0 0 18px 2px rgba(243,241,234,.9); transition: background .4s, box-shadow .4s; }
.coach .lamp[data-s="amber"] { background: #e8b458; box-shadow: 0 0 0 1px rgba(20,20,18,.1) inset, 0 0 20px 3px rgba(232,180,88,.7); }
.coach .lamp[data-s="red"] { background: #d9645a; box-shadow: 0 0 0 1px rgba(20,20,18,.1) inset, 0 0 22px 4px rgba(217,100,90,.7); }
.coach .lampnote { font-size: 15px; color: rgba(20,20,18,.6); }
.coach .dots { display: flex; gap: 6px; margin-left: auto; }
.coach .dots i { width: 7px; height: 7px; border-radius: 50%; background: rgba(20,20,18,.15); }
.coach .dots i.on { background: #141412; }
.worksheet { position: fixed; inset: 0; z-index: 80; display: grid; place-items: center; padding: 120px 24px 40px;
  background: linear-gradient(180deg, #f1f0eb, #e9e8e1); font-family: Inter, -apple-system, sans-serif; color: #141412; }
.worksheet[hidden] { display: none; }
.worksheet .page { width: min(760px, 100%); height: min(62vh, 640px); background: #fff; border-radius: 18px; box-shadow: 0 30px 80px -40px rgba(40,44,36,.35), 0 0 0 1px rgba(20,20,18,.06);
  padding: 40px 48px; display: flex; flex-direction: column; gap: 14px; }
.worksheet .doc { font-size: 14px; color: rgba(20,20,18,.45); }
.worksheet h3 { margin: 0; font-size: 30px; font-weight: 600; letter-spacing: -.02em; }
.worksheet textarea { flex: 1; border: 0; resize: none; outline: none; font: 400 19px/1.6 Inter, -apple-system, sans-serif; color: #141412; background: none; }
.worksheet textarea::placeholder { color: rgba(20,20,18,.35); }
@media (prefers-reduced-motion: reduce) { .coach { transition: none; } }
`;
document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
document.body.classList.add('demo');

// ---------- Elements ----------
const coach = document.createElement('div');
coach.className = 'coach card';
coach.setAttribute('role', 'status');
coach.setAttribute('aria-live', 'polite');
document.body.append(coach);

const sheet = document.createElement('div');
sheet.className = 'worksheet';
sheet.hidden = true;
sheet.innerHTML = `<div class="page"><span class="doc">Notes</span><h3>Untitled note</h3>
  <textarea id="try-note" placeholder="Type anything. A to-do list, a message to a friend, what you had for lunch."></textarea></div>`;
document.body.append(sheet);

// ---------- Steps ----------
// n = step number shown to the visitor (1 to 5). layout: 'card' (big, bottom) or 'bar' (small, top).
const TOTAL = 5;
const dots = n => `<span class="dots">${Array.from({ length: TOTAL }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
function show({ n = 0, layout = 'card', title, sub = '', row = '' }) {
  coach.className = 'coach ' + layout;
  coach.innerHTML = `${n ? `<p class="step">Step ${n} of ${TOTAL}</p>` : ''}<h2>${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}${row ? `<div class="row">${row}</div>` : ''}`;
}
const lampRow = note => `<span class="lamp" id="try-lamp"></span><span class="lampnote" id="try-lampnote">${note}</span>${dots(step.n || 0)}`;

let stepId = 'wait', step = {}, since = performance.now(), mark = 0;
let needAbsence = false, goneSince = 0, hereSince = 0;

const STEPS = {
  wait: {
    enter() {
      show({ title: 'Have a seat.', sub: 'Sit in front of this laptop to try Poise. It will walk you through everything.',
        row: P.active() ? '' : '<button id="try-start">Start camera</button>' });
      const b = $('try-start');
      if (b) b.onclick = async () => { b.disabled = true; b.textContent = 'Starting…'; await startCamera(); STEPS.wait.enter(); };
    },
    tick(now) {
      if (!P.active()) return;
      if (needAbsence) { if (!P.present()) needAbsence = false; return; }
      if (P.present() && hereSince && now - hereSince > 1500) go('ref');
    },
  },
  ref: {
    n: 1,
    enter() { mark = 0; show({ n: 1, title: 'Sit how you usually sit.', sub: 'Get comfortable and look at the screen. Poise will remember this as your posture.', row: `<span class="count" id="try-count">3</span>${dots(1)}` }); },
    tick(now) {
      if (!P.present()) { since = now; return; }
      const left = 3 - Math.floor((now - since) / 1000);
      const c = $('try-count'); if (c) c.textContent = Math.max(1, left);
      if (left <= 0 && !mark) { mark = 1; if (P.calibrate()) go('work'); else { mark = 0; since = now; } }
    },
  },
  work: {
    n: 2,
    enter() {
      show({ n: 2, title: 'Now work like you normally would.', sub: 'Poise steps aside into a small window and keeps watching while you work.', row: `<button id="try-work">Start working</button>${dots(2)}` });
      $('try-work').onclick = async () => {
        // The mini window can only open from a click, so this button opens it.
        try { await P.openPip(); } catch {}
        sheet.hidden = false;
        setTimeout(() => $('try-note')?.focus(), 50);
        go('typing');
      };
    },
    tick() {},
  },
  typing: {
    n: 2,
    enter() { show({ n: 2, layout: 'bar', title: 'Type anything for a few seconds.', sub: 'The small window shows your posture while you work. The light bar stays white.', row: lampRow('Light is white') }); },
    tick(now) { lamp(); if (now - since > 9000) go('drift'); },
  },
  drift: {
    n: 3,
    enter() { show({ n: 3, layout: 'bar', title: 'Now slouch or lean in, and hold it.', sub: 'Keep the pose for about 5 seconds and watch the light bar turn red.', row: `${'<span class="meter"><i id="try-meter"></i></span>'}${lampRow('')}` }); mark = 0; },
    tick(now) {
      lamp();
      const d = P.driftMs(), m = $('try-meter');
      if (m) m.style.width = Math.min(100, d / P.redMs() * 100) + '%';
      const note = $('try-lampnote');
      if (note) note.textContent = !d ? 'Lean toward the screen or slump down' : P.state() === 'white' ? 'Hold it…' : 'The light is turning red';
      if (P.state() === 'red') { if (!mark) mark = now; if (now - mark > 1200) go('back'); } else mark = 0;
    },
  },
  back: {
    n: 4,
    enter() { mark = 0; show({ n: 4, layout: 'bar', title: 'Sit back up.', sub: 'As soon as your posture is back, the light goes back to white.', row: lampRow('Light is red') }); },
    tick(now) {
      lamp();
      const ok = P.state() === 'white' && !P.driftMs();
      const note = $('try-lampnote'); if (note) note.textContent = ok ? 'Back to white' : 'Sit up straight';
      if (ok) { if (!mark) mark = now; if (now - mark > 1800) go('brk'); } else mark = 0;
    },
  },
  brk: {
    n: 5,
    enter() {
      sheet.hidden = true; P.closePip();
      show({ n: 5, title: 'Last one. Take a break.', sub: 'When a focus session ends, Poise moves you a little. Stretch, breathe or play a short game.', row: `<button id="try-break">Try Break mode</button>${dots(5)}` });
      $('try-break').onclick = () => { P.breakTourAgain(); P.setScreen('break'); go('inbreak'); };
    },
    tick() {},
  },
  inbreak: {
    n: 5,
    enter() { show({ n: 5, layout: 'bar', title: 'Follow along.', sub: 'Tap End break whenever you are done.' }); },
    tick(now) { if (now - since > 1500 && P.screen() === 'work' && $('report').hidden) go('done'); },
  },
  done: {
    enter() { show({ title: 'That’s Poise.', sub: 'Thanks for trying it. You can stand up whenever you like.' }); },
    tick(now) { if (now - since > 12000) reset(); },
  },
};

function lamp() {
  const l = $('try-lamp'); if (!l) return;
  const s = P.state(); l.dataset.s = s === 'red' ? 'red' : s === 'amber' ? 'amber' : 'white';
}

function go(id) {
  stepId = id; step = STEPS[id]; since = performance.now(); mark = 0;
  step.enter();
}

// Visitor left: put everything back the way it was for the next person.
function reset() {
  sheet.hidden = true; $('try-note').value = '';
  P.closePip();
  if (!$('report').hidden) $('report-break')?.click();
  if (P.screen() === 'break') P.setScreen('work');
  P.clearRef();
  needAbsence = P.present();      // if someone is still sitting there, wait until they get up
  go('wait');
}

async function startCamera() {
  if (!P.active()) {
    if (!$('studio') || $('studio').hidden) await P.begin(true, true);
    P.noTour();
    try { await P.start(); } catch {}
  }
}

// ---------- Loop ----------
function loop() {
  const now = performance.now();
  const here = P.active() && P.present();
  if (here) { goneSince = 0; if (!hereSince) hereSince = now; }
  else { hereSince = 0; if (!goneSince) goneSince = now; }
  // Nobody in view for a while (longer during the break, when people step back): start over.
  const limit = stepId === 'inbreak' ? 15000 : 8000;
  if (stepId !== 'wait' && goneSince && now - goneSince > limit) reset();
  else step.tick(now);
  requestAnimationFrame(loop);
}

// Open straight into the studio and try the camera right away (works without a click once the
// browser has been allowed to use the camera on this laptop). If it can't, the card shows a button.
go('wait');
requestAnimationFrame(loop);
startCamera().finally(() => { if (stepId === 'wait') STEPS.wait.enter(); });
