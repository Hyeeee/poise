// Poise case study. Uses the app's own living backdrop, dot orb and posture figure.
import { mountPainting } from '../painting.js';
import { mountAgents } from '../agent.js';
import { PostureAvatar } from '../avatar.js';

// In the deck the figure is drawn smaller and higher than in the app, so the head, arms and
// hands always stay inside the card (the app lets the body run off the bottom edge on purpose).
class DeckAvatar extends PostureAvatar {
  draw() {
    this.ctx.clearRect(0, 0, this.w, this.h);
    this.render(this.ctx, this.w, this.h * (this.room || .93), { fit: [250, 240] });   // room: share of the height the figure uses, the rest is space below it
  }
}

const deck = document.getElementById('deck');
const slides = [...deck.querySelectorAll('.slide')];
const progress = document.getElementById('progress');
// The parts of the deck, in order, and how many slides each has (cover and contents come first).
const PARTS = deck.dataset.parts ? JSON.parse(deck.dataset.parts) : [['Intro', 2], ['The problem', 2], ['UX research', 4], ['Version one', 2], ['Iteration', 3], ['Version two', 2], ['What I learned', 2]];
let at = 0;
const segs = PARTS.map(([name, n]) => {
  const start = at; at += n;
  const el = document.createElement('button');
  el.className = 'seg'; el.style.flexGrow = n;
  el.innerHTML = `<i><b></b></i><span>${name}</span>`;
  el.onclick = e => { e.stopPropagation(); go(start); };
  progress.append(el);
  return { el, start, n };
});
const pad = n => String(n).padStart(2, '0');

// Stagger: each [data-in] element on a slide gets its own delay index; the 11 survey dots pop in one by one.
slides.forEach(sl => sl.querySelectorAll('[data-in]').forEach((el, i) => el.style.setProperty('--i', i)));
document.querySelectorAll('.dots-11 i').forEach((d, i) => d.style.setProperty('--d', i));

// Going to a slide: the old one lifts away, the new one rises in. The white sheet rises over the
// colour when you move onto a content slide and drops away on the cover and chapter slides.
let cur = -1, leaveTimer = 0, sheetTimer = 0;
// ---------- Steps inside a slide ----------
// A slide with data-steps="N" builds in N presses. [data-step="k"] shows from step k on,
// [data-only="k"] shows only at step k, [data-only-from="k"] from step k on.
const stepsOf = sl => +(sl?.dataset.steps || 0);
function setStep(sl, k) {
  sl.dataset.at = k;
  sl.querySelectorAll('[data-step]').forEach(e => e.classList.toggle('shown', +e.dataset.step <= k));
  sl.querySelectorAll('[data-only]').forEach(e => e.classList.toggle('shown', +e.dataset.only === k));
  sl.querySelectorAll('[data-only-from]').forEach(e => e.classList.toggle('shown', +e.dataset.onlyFrom <= k));
  sl.querySelectorAll('[data-focus]').forEach(e => { const [a, b] = e.dataset.focus.split('-').map(Number); e.classList.toggle('focus', k >= a && k <= b); });
  sl.querySelectorAll('[data-mark]').forEach(e => { e.classList.toggle('done', +e.dataset.mark < k); e.classList.toggle('now', +e.dataset.mark === k); });
  sl.dispatchEvent(new CustomEvent('step', { detail: k }));
  if (slides[cur] === sl) updateProgress();
}
// Forward: next step if the slide has one left, else the next slide (from its first step).
// Back: previous step, else the previous slide at its last step.
// Each part's bar fills by every press inside it: a slide counts as (its steps + 1) presses.
function updateProgress() {
  const units = sl => stepsOf(sl) + 1;
  segs.forEach(({ el, start, n }) => {
    let total = 0, done = 0;
    for (let j = start; j < start + n; j++) {
      const u = units(slides[j]); total += u;
      if (j < cur) done += u; else if (j === cur) done += +(slides[j].dataset.at || 0) + 1;
    }
    el.querySelector('b').style.width = (Math.min(1, done / total) * 100) + '%';
    el.classList.toggle('now', cur >= start && cur < start + n);
  });
}
function next() { const sl = slides[cur], k = +(sl.dataset.at || 0); if (k < stepsOf(sl)) setStep(sl, k + 1); else go(cur + 1); }
function prev() { const sl = slides[cur], k = +(sl.dataset.at || 0); if (k > 0) setStep(sl, k - 1); else { go(cur - 1, true); } }

// Main headlines arrive word by word: each word rises a little and sharpens, one after another
// (the same motion as the problem story's title).
const HEADS = [...document.querySelectorAll('.slide .title, .slide .cover-title, .slide .chapter-title, .slide .survey-meta, .slide .cover-sub, .slide .chapter-sub')];
HEADS.forEach(h => {
  h.removeAttribute('data-in');                       // the words do the entrance now, not the whole block
  const walk = node => [...node.childNodes].forEach(c => {
    if (c.nodeType === 3) {
      const parts = c.textContent.split(/(\s+)/); if (parts.length === 1 && !parts[0].trim()) return;
      c.replaceWith(...parts.map(p => { if (!p) return document.createTextNode(''); if (/^\s+$/.test(p)) return document.createTextNode(p);
        const s = document.createElement('x-w'); s.textContent = p; return s; }));
    } else if (c.nodeType === 1 && c.localName !== 'x-w') walk(c);
  });
  walk(h);
});
function wordsIn(slide, delay = 380) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // The headline, then its subtitle line, arrive as one run of words: same rise, same blur, same pace.
  const heads = [...slide.querySelectorAll('.title, .cover-title, .chapter-title, .survey-meta, .cover-sub, .chapter-sub')];
  let n = 0;
  heads.forEach(h => h.querySelectorAll('x-w').forEach(w => w.animate(
    [{ transform: 'translateY(.34em)', opacity: 0, filter: 'blur(4px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }],
    { duration: 620, delay: delay + (n++) * 45, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' })));
  if (!n) return;
  // Everything else (cards, charts, rows) follows right after the last word starts.
  const after = delay + n * 45 + 120;
  [...slide.querySelectorAll('[data-in]')].filter(el => !heads.some(h => el === h || el.contains(h)))
    .forEach((el, k) => { el.style.setProperty('--wait', after + 'ms'); el.style.setProperty('--i', k); });
}

function go(i, atEnd = false) {
  // if a live app had the keyboard (you clicked in it), take it back so the arrows keep driving the deck
  if (document.activeElement && document.activeElement.tagName === 'IFRAME') { document.activeElement.blur(); window.focus(); }
  i = Math.max(0, Math.min(slides.length - 1, i));
  if (i === cur) return;
  const prev = slides[cur], next = slides[i];
  document.body.classList.toggle('back', i < cur);
  const sheetMoves = !!prev && prev.classList.contains('paper') !== next.classList.contains('paper');
  document.body.classList.toggle('sheet-moving', sheetMoves);
  clearTimeout(sheetTimer); sheetTimer = setTimeout(() => document.body.classList.remove('sheet-moving'), 1400);
  slides.forEach(s => s.classList.remove('leaving'));
  if (prev) { prev.classList.remove('open'); prev.classList.add('leaving'); clearTimeout(leaveTimer); leaveTimer = setTimeout(() => prev.classList.remove('leaving'), 700); }
  next.classList.add('open');
  // [data-auto="k"] parts build in on their own when the slide opens, in order k, no key presses.
  clearTimeout(go.autoT); slides.forEach(x => { if (x !== next) x.querySelectorAll('[data-auto]').forEach(e => e.classList.remove('shown')); });
  { const parts = [...next.querySelectorAll('[data-auto]')].sort((a, b) => a.dataset.auto - b.dataset.auto);
    parts.forEach(e => e.classList.remove('shown'));
    parts.forEach((e, i) => setTimeout(() => { if (next.classList.contains('open')) e.classList.add('shown'); }, 450 + i * 260)); }
  wordsIn(next, prev ? 380 : 200);
  setStep(next, atEnd ? stepsOf(next) : 0);
  cur = i;
  document.body.classList.toggle('paper', next.classList.contains('paper'));
  document.body.classList.toggle('on-cover', i === 0);
  document.body.classList.toggle('on-end', i === slides.length - 1);   // no progress on the thank you slide
  // each part fills by how far you are into it; the current part's name is darker
  // from the version two app slide on, every video in the deck plays without sound
  { const v2 = slides.findIndex(s => s.querySelector('.v2-motion')); if (v2 >= 0 && i >= v2) next.querySelectorAll('video').forEach(v => { v.muted = true; }); }
  updateProgress();
  history.replaceState(null, '', '#' + (i + 1));
}

// Keys, clicks (right two thirds forward, left third back), wheel, and #number in the URL.
// when focus has gone into a live app frame and that frame is emptied, bring the keyboard back to the deck
setInterval(() => { const a = document.activeElement; if (a && a.tagName === 'IFRAME') { let ok = false; try { ok = !!a.contentWindow.__bridge; } catch {}
  // frames that only play on their own (Meet Poise, version one) never keep the keyboard
  if (!a.closest('.live-on') && (!ok || a.closest('.pz-live, .v1-motion'))) { a.blur(); window.focus(); } } }, 250);
addEventListener('keydown', e => {
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
  else if (e.key === 'Home') go(0);
  else if (e.key === 'End') go(slides.length - 1);
  else if (e.key === 'f' || e.key === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); }
});
const scrolling = () => getComputedStyle(document.body).overflowY === 'auto';   // narrow screens scroll instead
addEventListener('click', e => { if (scrolling() || e.target.closest('a, button')) return; (e.clientX > innerWidth / 3 ? next : prev)(); });
let wheelLock = 0;
addEventListener('wheel', e => { if (scrolling() || Math.abs(e.deltaY) < 30 || performance.now() < wheelLock) return; wheelLock = performance.now() + 900; (e.deltaY > 0 ? next : prev)(); }, { passive: true });
const fromHash = () => go((parseInt(location.hash.slice(1), 10) || 1) - 1);
fromHash(); addEventListener('hashchange', fromHash);

// The app's living backdrop and the dot orbs (the big ones and the small logo marks).
mountPainting();
mountAgents(document);

// Live figure: the real avatar, scripted to drift and come back, with the card colour following.
const host = document.getElementById('live-figure');
if (host) {
  const av = new DeckAvatar(host);
  av.setActive(true);
  const card = document.getElementById('live-card'), st = document.getElementById('live-state'), hint = document.getElementById('live-hint');
  const SCRIPT = [
    [0, null, 'Aligned', 'Close to your reference.', '#cfeedb'],
    [3.5, { x: .05, y: .3, tilt: 0, roll: .04, sx: 0 }, 'Leaning forward', 'Your head is moving toward the screen.', '#f5e1a6'],
    [7.5, { x: -.2, y: .2, tilt: .16, roll: .2, sx: -.1 }, 'Tilting to one side', 'One shoulder has dropped.', '#f6caa0'],
    [11, null, 'Back in balance', 'You are on your outline again.', '#cfeedb'],
  ];
  const LOOP = 14.5, t0 = performance.now();
  let last = -1;
  setInterval(() => {
    const t = ((performance.now() - t0) / 1000) % LOOP;
    let k = 0; for (let i = 0; i < SCRIPT.length; i++) if (t >= SCRIPT[i][0]) k = i;
    if (k === last) return; last = k;
    const [, d, s, h, c] = SCRIPT[k];
    av.set(d); st.textContent = s; hint.textContent = h; card.style.setProperty('--sig', c);
  }, 200);
}

// Slide 3: the real figure, leaning off its outline
document.querySelectorAll('.live-avatar').forEach(el => {
  const av = new DeckAvatar(el); av.setActive(true);
  av.set({ x: -.22, y: .18, tilt: .17, roll: .22, sx: -.08 });
});

// ---------- The problem story ----------
// Step 0: only the key message. 1: sitting well. 2: chin in hand, leaning. 3: creeping toward the screen.
// 4: the figure turns to the side; neck and lower back hurt. 5: the bills.
const story = document.querySelector('.slide.story');
if (story) {
  // One figure built in 3D (cross-sections for the torso, spheres and capsules for head, neck and arms),
  // drawn in the app's ink style. It can turn from the front to the side like a real model, and slump.
  const cv = document.getElementById('story-3d'), g = cv.getContext('2d');
  const INK = '#141412', PAPER = '#fbfaf6';
  const S = { yaw: 0, slump: 0, bend: 0, lean: 0, away: 0, chin: 0, neck: 0, back: 0, disc: 0 }, goal = { ...S };
  const lerp = (a, b, k) => a + (b - a) * k;
  const glow = (x, y, r, a) => { if (a < .01) return; const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(232,82,64,${.8 * a})`); gr.addColorStop(.45, `rgba(240,120,90,${.35 * a})`); gr.addColorStop(1, 'rgba(240,120,90,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  // Same proportions, line weights and face as the app's avatar (figure.js), just built in 3D so it can turn.
  function draw3d(t) {
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(r.width * d) || cv.height !== Math.round(r.height * d)) { cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    for (const k in S) S[k] += (goal[k] - S[k]) * (k === 'yaw' ? .045 : .05);
    const { yaw, slump: s, bend } = S, br = Math.sin(t / 700) * 1.2;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cb = Math.cos(bend), sb = Math.sin(bend);
    // 3D point → screen. Sideways bend turns the upper body around the waist, then the whole body turns (yaw).
    // Leaning back tips the upper body away around the waist; a little perspective makes what is farther look smaller.
    const cl = Math.cos(S.lean), sl = Math.sin(S.lean);
    const P = ([x, y0, z0]) => { const y = y0 * cl - z0 * sl, z = y0 * sl + z0 * cl;
      const x1 = x * cb - y * sb, y1 = x * sb + y * cb, X = x1 * cy + z * sy, Z = -x1 * sy + z * cy, pf = 560 / (560 - Z * cy);   // perspective only facing us; side on, both arms line up
      return [X * pf, y1 * pf, Z]; };
    const k = Math.min(r.width / 250, r.height / 232) * d * (1 - .16 * S.away);   // closer to the screen = bigger (zoomed in)
    g.setTransform(k, 0, 0, k, cv.width / 2 - 22 * sy * k, cv.height * .97);   // closer = bigger, cropped at the bottom like a close-up
    // spine from the waist (y 0) to the shoulders (y -116, as in the app); the slump rounds the back
    const spine = u => [0, -116 * u + br * u - s * 12 * u * u, -s * 18 * Math.sin(Math.PI * u) + s * 26 * u * u];
    const SH = spine(1);
    const shoulder = side => [side * (40 - 4 * Math.max(0, -S.away)), SH[1] + 5 * Math.sin(yaw), SH[2] - 2];
    // neck: 38 long like the app; slumped, it tips forward (turtle neck) and the head drops a little
    const NECK = [0, SH[1] - 8, SH[2]], na = s * .95, nl = 38 - s * 8;
    // chin in hand: the head slides and tips toward the propping hand (screen left)
    const ch = S.chin, head = [-12 * ch, NECK[1] - Math.cos(na) * nl + 8 * ch + 4 * s * (1 - Math.sin(yaw)), NECK[2] + Math.sin(na) * nl];
    const neckTop = [head[0] * .55, NECK[1] + (head[1] - NECK[1]) * .55, NECK[2] + (head[2] - NECK[2]) * .55];
    // arms rest like the app (elbow out, hands in by the waist); slumped, the forearms reach forward to the desk
    const arm = side => { const sh = shoulder(side), el = [sh[0] + side * 18, sh[1] + 50, sh[2] + 4 + s * 12], hd = [el[0] - side * 18, el[1] + lerp(52, 30, s), el[2] + lerp(2, 46, s)];
      if (side < 0 && ch > .001) {   // propping arm: elbow down on the desk in front, hand under the chin
        const E = [-34, sh[1] + 84, sh[2] + 30], H = [head[0] - 4, head[1] + 22, head[2] + 2];
        for (let i = 0; i < 3; i++) { el[i] = lerp(el[i], E[i], ch); hd[i] = lerp(hd[i], H[i], ch); } }
      return [sh, el, hd]; };
    // tee: the app's shape (42 wide at the shoulders, 37 at the chest, 34 at the waist), 22 deep
    const L = [], R = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, c = spine(u), w = u < .81 ? lerp(34, 37, u / .81) : lerp(37, 42, (u - .81) / .19), dp = 22;
      const half = Math.sqrt((w * cy) ** 2 + (dp * sy) ** 2), cc = P(c);
      L.push([cc[0] - half, cc[1]]); R.push([cc[0] + half, cc[1]]);
    }
    const limb = (a, b, w) => { const A = P(a), B = P(b); g.lineCap = 'round';
      g.strokeStyle = INK; g.lineWidth = w + 4.5; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke();
      g.strokeStyle = PAPER; g.lineWidth = w; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); };
    const drawArm = ([sh, el, hd]) => { limb(sh, el, 11); limb(el, hd, 9);
      const E = P(el), H = P(hd); g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 2.4;
      g.beginPath(); g.ellipse(H[0], H[1], 5.5, 7.5, Math.atan2(H[1] - E[1], H[0] - E[0]) - Math.PI / 2, 0, Math.PI * 2); g.fill(); g.stroke(); };
    const arms = [-1, 1].map(side => ({ side, pts: arm(side), z: P(shoulder(side))[2] })).sort((a, b) => a.z - b.z);
    // far arm, tee, spine, neck, head, near arm
    if (sy > .2) drawArm(arms[0].pts);
    g.fillStyle = INK; g.lineJoin = 'round'; g.beginPath(); L.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); for (let i = R.length - 1; i >= 0; i--) g.lineTo(...R[i]); g.closePath(); g.fill();
    // the spine, seen as the body turns: an S (lumbar curve forward, upper back curve back, neck curve forward).
    // Slumped, the upper curve deepens and the neck juts forward; the strained curves turn red and ache.
    const showSpine = Math.max(0, sy - .35) / .65 * Math.max(S.neck, S.back);
    const col = [];
    if (showSpine > .01) {
      for (let i = 0; i <= 16; i++) { const u = .07 + i / 16 * .9, c = spine(u);
        const dz = u < .38 ? 7 * Math.sin(Math.PI * u / .38) : -(5 + 2 * s) * Math.sin(Math.PI * (u - .38) / .62);
        col.push({ p: [0, c[1], c[2] - 3 + dz], hot: Math.max(S.back * Math.max(0, 1 - Math.abs(u - .295) / .16), S.disc * Math.max(0, 1 - Math.abs(u - .1825) / .07)), u }); }
      const n0 = col[col.length - 1].p;
      // neck vertebrae run down the middle of the neck itself, so they stay inside it
      for (let i = 0; i < 4; i++) { const v = .12 + i * .26;
        col.push({ p: [0, lerp(NECK[1], neckTop[1], v), lerp(NECK[2], neckTop[2], v)], hot: S.neck * (.6 + .4 * Math.sin(Math.PI * v)), neck: 1 }); }
    }
    const pulse = .75 + .25 * Math.sin(t / 260);
    const drawSpine = neckPart => {
      if (showSpine <= .01) return;
      const Q = col.map(c => P(c.p)), from = neckPart ? 16 : 0, to = neckPart ? col.length : 17;
      g.save(); g.globalAlpha = showSpine; g.lineCap = g.lineJoin = 'round';
      g.strokeStyle = '#efe9dc'; g.lineWidth = 3; g.beginPath(); for (let i = from; i < to; i++) i > from ? g.lineTo(Q[i][0], Q[i][1]) : g.moveTo(Q[i][0], Q[i][1]); g.stroke();
      col.forEach((c, i) => { if (i < from || i >= to || (i % 2 && !c.neck)) return; const q = Q[i], q2 = Q[Math.min(i + 1, Q.length - 1)], q1 = Q[Math.max(i - 1, 0)];
        const h = Math.min(1, c.hot * pulse);
        g.save(); g.translate(q[0], q[1]); g.rotate(Math.atan2(q2[1] - q1[1], q2[0] - q1[0]) + Math.PI / 2);
        g.fillStyle = `rgb(${Math.round(244 - 10 * h)},${Math.round(238 - 150 * h)},${Math.round(226 - 160 * h)})`;
        const wv = c.neck ? 7 : 12; g.beginPath(); g.roundRect(-wv / 2, -3.2, wv, 6.4, 2.6); g.fill(); g.restore(); });
      // the squeezed disc bulges out toward the back
      g.restore();
    };
    drawSpine(false);
    limb(NECK, neckTop, 13);
    drawSpine(true);
    if (sy > .2) drawArm(arms[1].pts);   // side on, the near arm hangs in front of the body and neck, behind the forward head
    // head: the app's head (19 × 23), hair cap with a soft fringe, closed eyes and a small nose line.
    // As the body turns, the face slides toward the side it faces and the hair wraps round to the back.
    // chin in hand: the propping arm goes under the head, so the chin rests on the hand
    const propping = ch > .3 && sy <= .2; if (propping) drawArm(arms.find(a => a.side < 0).pts);
    const hc = P(head), tilt = na * sy * .8 - .42 * ch, hs = 1 + s * .08;
    g.save(); g.translate(hc[0], hc[1]); g.rotate(tilt); g.scale(hs, hs);
    g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 2.4;
    g.beginPath(); g.ellipse(0, 0, 19, 23, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    const a0 = lerp(1.02, .74, sy) * Math.PI, a1 = lerp(1.98, 1.86, sy) * Math.PI;
    g.fillStyle = INK; g.beginPath(); g.ellipse(0, 0, 20.5, 24.5, 0, a0, a1);
    g.quadraticCurveTo(lerp(14, 13, sy), lerp(-10, -13, sy), lerp(4, -1, sy), lerp(-11, -9, sy));
    g.quadraticCurveTo(lerp(-8, -8, sy), lerp(-9, 2, sy), 20.5 * Math.cos(a0), 24.5 * Math.sin(a0)); g.fill();
    const face = x => x * cy + 15 * sy, seen = x => -x * sy + 15 * cy > 2, ew = Math.max(.45, cy);
    g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath();
    for (const ex of [-7, 8]) if (seen(ex)) { const fx = face(ex); g.moveTo(fx - 4 * ew, 0); g.quadraticCurveTo(fx, 3, fx + 4 * ew, 0); }
    g.stroke();
    // the nose line only shows from the front; it fades out as the head turns to the side
    const noseA = Math.max(0, 1 - sy / .55);
    if (noseA > .01) { const nx = face(1); g.save(); g.globalAlpha *= noseA; g.beginPath(); g.moveTo(nx, 4); g.lineTo(nx - .5, 9); g.stroke(); g.restore(); }
    g.restore();
    if (sy <= .2) arms.forEach(a => { if (!(propping && a.side < 0)) drawArm(a.pts); });
    // the propping hand sits just under the chin, drawn over the head's edge so it reads as holding the chin
    if (propping) { const [, el, hd] = arms.find(a => a.side < 0).pts, E = P(el), H = P(hd);
      g.save(); g.globalAlpha *= Math.min(1, (ch - .3) / .4); g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 2.4;
      g.beginPath(); g.ellipse(H[0], H[1], 6.5, 8, Math.atan2(H[1] - E[1], H[0] - E[0]) - Math.PI / 2, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); }   // front on, arms last as in the app
    // pain: a warm glow plus little ink ache strokes that throb
    const ache = (x, y, r, a, seed) => { if (a < .05) return; g.save(); g.strokeStyle = `rgba(214,60,44,${a})`; g.lineWidth = 2.4; g.lineCap = 'round';
      for (let j = 0; j < 3; j++) { const an = seed + j * .55, r0 = r * (1 + .12 * Math.sin(t / 200 + j)), r1 = r0 + 9;
        g.beginPath(); g.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); g.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); g.stroke(); } g.restore(); };
    const nk = P(col.length > 18 ? col[18].p : [0, lerp(SH[1], neckTop[1], .5), lerp(SH[2], neckTop[2], .5)]); glow(nk[0], nk[1], 40, S.neck * pulse);
    const lo = P(col.length ? col[4].p : spine(.295)); glow(lo[0], lo[1], 44, S.back * .85 * pulse);
    const sideOn = Math.max(0, sy - .5) * 2;
    ache(nk[0], nk[1], 26, S.neck * sideOn * (S.disc > .5 ? .5 : 1), -2.1);
    ache(lo[0], lo[1], 28, S.back * sideOn * (S.disc > .5 ? .5 : 1), 2.4);
    if (S.disc > .02 && col.length) { const q = P(col[2].p); glow(q[0], q[1], 22, S.disc * pulse); }
  }
  (function loop(t) { if (story.classList.contains('open') || story.classList.contains('leaving')) draw3d(t); requestAnimationFrame(loop); })(0);

  // The title: one two-line heading whose letters turn into the next step's words.
  const TITLES = [
    ['We drift', 'without noticing.'],
    ['We sit down', 'sitting well.'],
    ['Then we rest our chin on our hand', 'and tilt to one side.'],
    ['Bit by bit, we lean in', 'closer to the screen.'],
    ['Day after day, the neck', 'and lower back start to hurt.'],
    ['Fixing it later', 'can cost thousands.'],
  ];
  const keyLines = [...story.querySelectorAll('.key .k1, .key .k2')];
  let morphRun = 0;
  // Word by word: the old words lift up and fade, then the new ones rise into place one after another.
  const setWords = (line, text) => { line.replaceChildren(...text.split(' ').flatMap((w, i) => {
    const s = document.createElement('span'); s.className = 'w'; s.textContent = w; return i ? [document.createTextNode(' '), s] : [s]; })); };
  const morphTitle = (to, delay = 0) => {
    const run = ++morphRun;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { keyLines.forEach((l, i) => setWords(l, to[i])); return; }
    let i = 0, outEnd = 0;
    keyLines.forEach(l => l.querySelectorAll('.w').forEach(w => { const d = delay + i++ * 22; outEnd = Math.max(outEnd, d + 260);
      w.animate([{ transform: 'none', opacity: 1, filter: 'blur(0)' }, { transform: 'translateY(-.28em)', opacity: 0, filter: 'blur(3px)' }],
        { duration: 260, delay: d, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }); }));
    setTimeout(() => { if (run !== morphRun) return; let n = 0;
      keyLines.forEach((l, li) => { setWords(l, to[li]); l.querySelectorAll('.w').forEach(w => w.animate(
        [{ transform: 'translateY(.34em)', opacity: 0, filter: 'blur(4px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }],
        { duration: 620, delay: n++ * 45, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' })); }); }, outEnd);
  };
  keyLines.forEach(l => setWords(l, l.textContent));
  let lastK = -1, arriveT;
  const onStep = k => {
    // leaving the key message: the figure and copy wait until the headline has settled, so nothing overlaps
    if (lastK === 0 && k > 0) { story.classList.add('arriving'); clearTimeout(arriveT); arriveT = setTimeout(() => story.classList.remove('arriving'), 2200); }
    if (k !== lastK && lastK !== -1) morphTitle(TITLES[k], lastK === 0 ? 120 : 0);
    else if (lastK === -1) keyLines.forEach((l, i) => setWords(l, TITLES[k][i]));
    lastK = k;
    story.classList.toggle('intro', k === 0);
    // 3 and 10 min: sinking back into the chair, farther from the screen, with only a slight tilt
    // 3 min: chin in hand, tilted hard toward it and leaning in. 10 min: leaning in close to the screen, head pushed forward (turtle neck).
    const SL = [0, 0, .35, .7, 1, 1], BE = [0, 0, -.24, -.03, 0, 0], LE = [0, 0, -.2, -.5, 0, 0], AW = [0, 0, -.3, -1.05, 0, 0], CH = [0, 0, 1, 0, 0, 0];
    Object.assign(goal, { yaw: k >= 4 ? Math.PI / 2 : 0, slump: SL[k], bend: BE[k], lean: LE[k], away: AW[k], chin: CH[k],
      neck: k >= 4 ? (k >= 5 ? .5 : 1) : 0, back: k >= 4 ? (k >= 5 ? .6 : 1) : 0, disc: k >= 4 ? (k >= 5 ? .6 : 1) : 0 });
    story.classList.toggle('paying', k === 5);
  };
  story.addEventListener('step', e => onStep(e.detail));
  onStep(+(story.dataset.at || 0));   // the slide may already be open (deep link)
}

// Desk research dot fields: once a figure is on screen, its big dots drift — one at a time a big dot
// shrinks back and a nearby small one grows, so the count stays the same but the field feels alive.
document.querySelectorAll('.viz-field:not([data-nodrift])').forEach(svg => {
  const dots = [...svg.querySelectorAll('circle')], pos = dots.map(d => [+d.getAttribute('cx'), +d.getAttribute('cy')]);
  setTimeout(() => svg.classList.add('live'), 4000);
  setInterval(() => {
    if (!svg.closest('.shown') || !svg.closest('.slide.open') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lit = dots.filter(d => d.classList.contains('on')); if (!lit.length) return;
    const from = lit[(Math.random() * lit.length) | 0], fi = dots.indexOf(from);
    const near = dots.map((d, i) => [d, Math.hypot(pos[i][0] - pos[fi][0], pos[i][1] - pos[fi][1])])
      .filter(([d, dist]) => !d.classList.contains('on') && dist > 4 && dist < 30).sort(() => Math.random() - .5);
    if (!near.length) return;
    svg.classList.add('live'); from.classList.remove('on'); near[0][0].classList.add('on');
  }, 900 + Math.random() * 500);
});

// 2x: the field starts with some dark dots (sitting well, 1x); a moment later the number turns to 2x
// and twice as many dots go dark (sitting poorly). The number is the key, so no legend is needed.
document.querySelectorAll('.viz-twin').forEach(box => {
  const svg = box.querySelector('svg'), num = box.parentElement.querySelector('.twin-num'); let t;
  new MutationObserver(() => {
    clearTimeout(t);
    if (box.parentElement.classList.contains('shown')) t = setTimeout(() => { svg.classList.add('doubled'); num.textContent = '2×'; num.classList.add('pop'); }, 1600);
    else { svg.classList.remove('doubled'); num.textContent = '1×'; num.classList.remove('pop'); }
  }).observe(box.parentElement, { attributes: true, attributeFilter: ['class'] });
});

// Desk research: a number that counts up while its field fills
document.querySelectorAll('.big-stats .count').forEach(el => {
  const to = +el.dataset.to, pre = el.dataset.pre || '', post = el.dataset.post || '', item = el.parentElement; let raf;
  const set = v => { el.textContent = pre + v.toFixed(1) + post; };
  new MutationObserver(() => {
    cancelAnimationFrame(raf);
    if (!item.classList.contains('shown')) { set(0); return; }
    const t0 = performance.now() + 300, dur = 1900;
    const tick = now => { const k = Math.min(1, Math.max(0, (now - t0) / dur)); set(to * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  }).observe(item, { attributes: true, attributeFilter: ['class'] });
  set(0);
});

// Desk research: the sitting and neck charts sit centred over the width of their own text block
function centreCharts() {
  document.querySelectorAll('.big-stats .viz-chart.c-line, .big-stats .viz-chart.c-pie').forEach(svg => {
    const col = svg.parentElement; svg.style.transform = '';
    const texts = [...col.querySelectorAll(':scope > b, :scope > span, :scope > em')];
    if (!texts.length) return;
    const range = document.createRange();
    let L = Infinity, R = -Infinity;
    texts.forEach(t => { range.selectNodeContents(t); [...range.getClientRects()].forEach(r => { L = Math.min(L, r.left); R = Math.max(R, r.right); }); });
    let cl = Infinity, cr = -Infinity;
    svg.querySelectorAll('rect, circle, text').forEach(e => { const r = e.getBoundingClientRect(); if (r.width) { cl = Math.min(cl, r.left); cr = Math.max(cr, r.right); } });
    if (!isFinite(L) || !isFinite(cl)) return;
    svg.style.transform = `translateX(${((L + R) / 2 - (cl + cr) / 2 - (svg.classList.contains("c-pie") ? 14 : 12)).toFixed(1)}px)`;   // optical nudge: sitting 12px, neck 14px left of true centre, optically centred
  });
}
addEventListener('resize', centreCharts);
document.fonts?.ready.then(centreCharts);
setTimeout(centreCharts, 300);
document.addEventListener('step', () => setTimeout(centreCharts, 50), true);

// Version one flow cards: each card's clip starts from the top when it appears, and pauses off screen
document.querySelectorAll('.fl-row').forEach(row => {
  const sl = row.closest('.slide');
  const sync = () => row.querySelectorAll('.fl-card').forEach(c => { const v = c.querySelector('video'); if (!v) return;
    const on = c.classList.contains('shown') && sl.classList.contains('open');
    if (on && v.paused) { if (!c.dataset.played) { v.currentTime = 0; c.dataset.played = 1; } v.play().catch(() => {}); }
    if (!on) { if (!v.paused) v.pause(); if (!c.classList.contains('shown')) delete c.dataset.played; } });
  sl.addEventListener('step', sync);
  new MutationObserver(sync).observe(sl, { attributes: true, attributeFilter: ['class'] });
});

// Version one flow cards: vector scenes that replay the app's own steps with a tap dot.
(() => {
  const W = ms => new Promise(r => setTimeout(r, ms));
  const run = new Map();
  const tapAt = async (box, el, { hold = 380 } = {}) => {
    const t = box.querySelector('.tap'); if (!t || !el) return;
    const b = box.getBoundingClientRect(), r = el.getBoundingClientRect();
    t.style.left = ((r.left + r.width / 2 - b.left) / b.width * 100) + '%';
    t.style.top = ((r.top + r.height / 2 - b.top) / b.height * 100) + '%';
    await W(720); t.classList.add('hover'); el.classList.add('hov'); await W(hold);
    t.classList.remove('hover'); t.classList.add('press'); el.classList.add('press'); await W(170);
    t.classList.remove('press'); el.classList.remove('press', 'hov');
  };
  const typeIn = async (el, text, ms = 32) => { el.textContent = ''; for (const ch of text) { el.textContent += ch; await W(ms); } };
  const S = {
    async onb(box, alive) {
      const q = [...box.querySelectorAll('.q')], t = box.querySelector('.tap');
      q.forEach(x => x.classList.remove('on')); t.style.left = '70%'; t.style.top = '108%';
      box.querySelectorAll('.on,.pick-on').forEach(x => { if (!x.classList.contains('q')) x.classList.remove('on'); });
      const sl = q[0].querySelector('.sl'); sl.style.setProperty('--p', '25%'); q[0].querySelector('.n').textContent = '30';
      q[0].classList.add('on'); await typeIn(q[0].querySelector('h4'), q[0].querySelector('h4').dataset.type); if (!alive()) return;
      const p60 = q[0].querySelector('.t60'); await tapAt(box, p60); p60.classList.add('on'); sl.style.setProperty('--p', '50%');
      for (const n of [40, 50, 60]) { q[0].querySelector('.n').textContent = n; await W(140); }
      await W(500); await tapAt(box, q[0].querySelector('.go')); if (!alive()) return;
      q[0].classList.remove('on'); await W(350); q[1].classList.add('on');
      await typeIn(q[1].querySelector('h4'), q[1].querySelector('h4').dataset.type); if (!alive()) return;
      const pick = q[1].querySelector('.pick'); await tapAt(box, pick, { hold: 600 }); pick.classList.add('on'); await W(700);
      q[1].classList.remove('on'); await W(350); q[2].classList.add('on'); await W(1600); if (!alive()) return;
      await tapAt(box, q[2].querySelector('.go2')); await W(1400);
    },
    async work(box, alive) {
      const fx = box, s1 = fx.querySelector('.s1'), s2 = fx.querySelector('.s2'), bar = fx.querySelector('.bar i'), pc = fx.querySelector('.pc'), ck = fx.querySelector('.clock'), t = fx.querySelector('.tap');
      fx.classList.remove('lean', 'report'); t.style.left = '70%'; t.style.top = '108%';
      s1.textContent = 'Aligned.'; s2.textContent = 'Close to your reference.'; bar.style.width = '0'; pc.textContent = '0';
      let sec = 24 * 60 + 58; const tick = setInterval(() => { sec--; ck.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; }, 1000);
      try {
        await W(1800); if (!alive()) return; fx.classList.add('lean');
        for (let v = 0; v <= 87; v += 6) { pc.textContent = v; bar.style.width = v + '%'; await W(90); }
        s1.textContent = 'Leaning forward.'; s2.textContent = 'Bring your head back over your shoulders.'; await W(2600); if (!alive()) return;
        fx.classList.remove('lean');
        for (let v = 87; v >= 0; v -= 8) { pc.textContent = Math.max(0, v); bar.style.width = Math.max(0, v) + '%'; await W(80); }
        s1.textContent = 'Back in balance.'; s2.textContent = 'Nice correction.'; await W(1800); if (!alive()) return;
        await tapAt(box, fx.querySelector('.tm .btn')); fx.classList.add('report'); await W(4200);
      } finally { clearInterval(tick); }
    },
    async brk(box, alive) {
      const fx = box, m = fx.querySelector('.m'), hold = fx.querySelector('.hold i'), pts = fx.querySelector('.pts'), cnt = fx.querySelector('.cnt'), pr = fx.querySelector('.prog i'), pn = fx.querySelector('.pn');
      const poses = [['Side reach, left', 'lean', 'Raise both arms and lean gently to the left.'], ['Overhead reach', 'up', 'Reach both arms up and stretch tall.']];
      let score = 0;
      for (let i = 0; i < poses.length; i++) {
        const [name, cls, tip] = poses[i]; pn.textContent = name; fx.querySelector('.pi').textContent = tip;
        cnt.textContent = `${i + 1} / 10`; pr.style.setProperty('--pp', `${(i + 1) * 10}%`);
        fx.classList.remove('up', 'lean'); hold.style.width = '0'; m.textContent = '0'; await W(700); if (!alive()) return;
        fx.classList.add('up'); if (cls === 'lean') { await W(500); fx.classList.add('lean'); }
        for (let v = 0; v <= 92; v += 7) { m.textContent = v; await W(70); }
        hold.style.width = '100%'; await W(1700); score += 40; pts.textContent = `${score} points`; await W(700); if (!alive()) return;
      }
      fx.classList.remove('up', 'lean'); await W(800);
    },
    async set(box, alive) {
      const fx = box, t = fx.querySelector('.tap'), sl = fx.querySelector('.sl'), fl = fx.querySelector('.fl'), me = fx.querySelector('.me'), ai = fx.querySelector('.ai'), ty = fx.querySelector('.ty');
      fx.classList.remove('chat', 'typing'); me.classList.remove('on'); ai.classList.remove('on'); ty.textContent = ''; t.style.left = '70%'; t.style.top = '108%';
      const c1 = fx.querySelector('.c1'), c2 = fx.querySelector('.c2'), sw = fx.querySelector('.tg .sw'), seg = [...fx.querySelectorAll('.seg3 span')];
      c1.classList.add('on'); c2.classList.remove('on'); sw.classList.remove('on'); seg.forEach((x, i) => x.classList.toggle('on', i === 1)); sl.style.setProperty('--p', '50%'); fl.textContent = '60 min';
      await W(900); if (!alive()) return;
      await tapAt(box, c2); c1.classList.remove('on'); c2.classList.add('on'); sl.style.setProperty('--p', '40%'); fl.textContent = '50 min'; await W(600);
      await tapAt(box, seg[0]); seg.forEach((x, i) => x.classList.toggle('on', i === 0)); await W(400);
      await tapAt(box, sw); sw.classList.add('on'); await W(900); if (!alive()) return;
      fx.classList.add('chat'); await tapAt(box, fx.querySelector('.bar2')); fx.classList.add('typing');
      await typeIn(ty, 'Make my focus 50 min and breaks with breathing', 38); await W(300);
      await tapAt(box, fx.querySelector('.send')); me.textContent = ty.textContent; ty.textContent = ''; fx.classList.remove('typing');
      me.classList.add('on'); await W(900); ai.classList.add('on'); await W(2600);
    },
  };
  const start = card => {
    const box = card.querySelector('.fx'), key = card.querySelector('[data-scene]')?.dataset.scene;
    if (!box || !S[key] || run.has(card)) return;
    const token = {}; run.set(card, token);
    const alive = () => run.get(card) === token && card.classList.contains('shown') && card.closest('.slide').classList.contains('open');
    (async () => { while (alive()) { await S[key](box, alive); await W(400); } run.delete(card); })();
  };
  document.querySelectorAll('.fl-row').forEach(row => {
    const sl = row.closest('.slide');
    const sync = () => row.querySelectorAll('.fl-card').forEach(c => { if (c.classList.contains('shown') && sl.classList.contains('open')) start(c); else run.delete(c); });
    sl.addEventListener('step', sync);
    new MutationObserver(sync).observe(sl, { attributes: true, attributeFilter: ['class'] });
  });
})();

// Version one screens: real version one layers played on one backdrop, with a tap dot.
// Used by the Version one card (one part per press) and the Meet Poise software card (all parts in a loop).
const Layers = base => {
  const W = ms => new Promise(r => setTimeout(r, ms));
  let man = null, loaded = null; const ready = () => loaded || (loaded = fetch(base + '/manifest.json').then(r => r.json()).then(m => { man = m; m.steps.forEach(s => { const i = new Image(); i.src = base + '/' + s.img; }); return m; }));
  if (base === 'v1') ready();
  function player(stage) {
    const A = stage.querySelector('.v1-a'), B = stage.querySelector('.v1-b'), bg = stage.querySelector('.v1-bg'), tap = stage.querySelector('.v1-tap');
    bg.src = base + '/bg.webp'; let front = A, token = 0;
    const show = src => new Promise(res => { const back = front === A ? B : A; let done = false;
      const go = () => { if (done) return; done = true; back.classList.add('on'); front.classList.remove('on'); front = back; res(); };
      back.onload = go; back.src = src; if (back.complete && back.naturalWidth) go(); });
    const tapTo = async (x, y) => { tap.style.left = (x / 1440 * 100) + '%'; tap.style.top = (y / 900 * 100) + '%';
      await W(720); tap.classList.add('hover'); await W(380); tap.classList.remove('hover'); tap.classList.add('press'); await W(180); tap.classList.remove('press'); };
    const park = () => { tap.style.left = '72%'; tap.style.top = '112%'; };
    async function play(keys) {
      const my = ++token; await ready(); if (my !== token) return;
      tap.style.transition = 'none'; park(); tap.offsetWidth; tap.style.transition = '';
      while (my === token) {
        for (const key of keys) for (const s of man.steps.filter(x => x.scene === key)) {
          if (my !== token) return; if (s.hover) continue;
          await show(base + '/' + s.img); await W(s.hold); if (my !== token) return;
          if (s.tap) await tapTo(s.tap.x, s.tap.y);
        }
        await W(500); park();
      }
    }
    return { play, stop: () => { token++; } };
  }
  return { player };
};
const V1 = Layers('v1');
// Version two slides: real version one and version two layers play in each before and after mockup while the slide is open
(() => {
  const L = { v1: V1, v1p: Layers('v1p'), v2: Layers('v2') };
  document.querySelectorAll('.lp-stage').forEach(st => {
    const sl = st.closest('.slide'), pl = L[st.dataset.base].player(st), keys = st.dataset.keys.split(','); let on = false;
    const sync = () => { const o = sl.classList.contains('open'); if (o && !on) { on = true; pl.play(keys); } if (!o && on) { on = false; pl.stop(); } };
    new MutationObserver(sync).observe(sl, { attributes: true, attributeFilter: ['class'] }); sync();
  });
  // the mini window: its real frames, on a plain stand in for whatever app you are working in
  document.querySelectorAll('.mini-stage').forEach(async st => {
    const sl = st.closest('.slide'), img = st.querySelector('.mini-win img'); const m = await fetch('v2/mini/manifest.json').then(r => r.json());
    m.steps.forEach(s => { const i = new Image(); i.src = 'v2/mini/' + s.img; });
    let tok = 0; const W = ms => new Promise(r => setTimeout(r, ms));
    const loop = async my => { while (my === tok) for (const s of m.steps) { if (my !== tok) return; img.src = 'v2/mini/' + s.img; await W(s.hold); } };
    const sync = () => { const o = sl.classList.contains('open'); if (o && !st._on) { st._on = 1; loop(++tok); } if (!o) { st._on = 0; tok++; } };
    new MutationObserver(sync).observe(sl, { attributes: true, attributeFilter: ['class'] }); sync();
  });
})();
// Virtual light bar: mirrors what the app sends to the real bar. The app fires 'poise-light' with the
// LED colour each time it sends one; the colour is scaled up to full brightness for the strip and its
// brightness drives how strong the glow is (idle is nearly off, white is soft, amber and red glow).
// The laptop's camera light: the green dot in the bezel comes on while the app's camera is running.
const camLight = (fr, slide) => setInterval(() => { if (slide.dataset.rec) return; let on = false; try { const v = fr.contentDocument?.getElementById('camera'); on = !!(v && v.srcObject && v.srcObject.active); } catch {} slide.classList.toggle('cam-on', on); }, 400);
const mirrorLight = (fr, slide) => { camLight(fr, slide);
  const set = rgb => { const m = Math.max(...rgb, 1), k = 255 / m, c = rgb.map(v => Math.round(v * k));
    slide.style.setProperty('--led', `rgb(${c.join(',')})`); slide.style.setProperty('--led-on', Math.min(1, (m - 30) / 160).toFixed(2)); };
  set([40, 45, 50]);
  fr.addEventListener('load', () => { try { fr.contentWindow.addEventListener('poise-light', e => set(e.detail.rgb)); } catch {} });
};
// Recordings drive the deck's light bar: led.json holds [time, r, g, b] points read from each video
// (the app's own light colour on screen), so the bar changes at the same moment as in the recording.
// The bezel camera light follows the recordings too: CAM gives the second the app's camera comes on in
// each video (no entry means the camera stays off for that whole video).
const CAM = { v1rec: { 1: 44, 2: 0, 3: 0, 4: 0 }, v2rec: { 3: 0, 4: 0, 5: 0, 6: 0 } };
const recLight = (vid, slide, dir) => {
  let map = null, n = 0, raf = 0;
  const cam = () => { const s = CAM[dir]?.[n]; slide.classList.toggle('cam-on', s != null && vid.currentTime >= s); };
  fetch(`${dir}/led.json`).then(r => r.ok ? r.json() : null).then(j => { map = j; }).catch(() => {});
  const set = rgb => { const m = Math.max(...rgb, 1), k = 255 / m, c = rgb.map(v => Math.round(v * k));
    slide.style.setProperty('--led', `rgb(${c.join(',')})`); slide.style.setProperty('--led-on', Math.min(1, (m - 30) / 160).toFixed(2)); };
  const tick = () => { raf = requestAnimationFrame(tick); cam(); const pts = map && map[n]; if (!pts || vid.paused) return;
    const t = vid.currentTime; let p = pts[0]; for (const q of pts) { if (q[0] <= t) p = q; else break; } set(p.slice(1)); };
  return { play(num) { n = num; slide.dataset.rec = dir; cancelAnimationFrame(raf); tick(); }, stop() { cancelAnimationFrame(raf); delete slide.dataset.rec; } };
};
// Version one: one part of the app per step. Each part is the real version one app in demo mode (a stand-in
// camera and pose, no sound), brought to the right screen, then a script plays that part on a loop with a tap dot.
// Live mode: a slide with data-live shows the real app in its frame for the presenter to click through.
// The frame loads once when the slide opens; steps only change the text card. PageDown/PageUp and
// Escape inside the app still move the deck, so a clicker keeps working.
function liveFrame(card, base, routes) {
  const sl = card.closest('.slide'), box = card.querySelector('.live-v1'), fr = box.querySelector('iframe'), items = [...card.querySelectorAll('.v1-item')];
  box.classList.add('live-on'); box.classList.remove('loading');
  const fit = () => { fr.style.transform = `scale(${box.clientWidth / 1440})`; };
  new ResizeObserver(fit).observe(box); fit();
  fr.addEventListener('load', () => { try { fr.contentWindow.addEventListener('keydown', e => {
    if (e.key === 'PageDown') { e.preventDefault(); next(); } else if (e.key === 'PageUp') { e.preventDefault(); prev(); }
    else if (e.key === 'Escape') { fr.blur(); window.focus(); } }); } catch {} });
  let cur = -1;
  const sync = () => { const open = sl.classList.contains('open'), k = Math.min(items.length - 1, +(sl.dataset.at || 0));
    items.forEach((it, i) => it.classList.toggle('on', i === k));
    if (!open) { if (cur !== -1) { cur = -1; fr.src = 'about:blank'; } return; }
    if (k === cur) return; cur = k;
    const r = routes[k] || 'welcome';
    fr.src = `${base}?demo=${r}${r === 'welcome' ? '&paint=1' : ''}&k=${Date.now()}`; };
  sl.addEventListener('step', sync); new MutationObserver(sync).observe(sl, { attributes: true, attributeFilter: ['class', 'data-at'] }); sync();
}
(() => {
  const card = document.querySelector('.v1-motion .v1-card'); if (!card) return;
  if (card.closest('.slide').hasAttribute('data-live')) { mirrorLight(card.querySelector('iframe'), card.closest('.slide')); liveFrame(card, 'app-v1/', ['welcome', 'aligned', 'stretch', 'aligned']); return; }
  const sl = card.closest('.slide'), box = card.querySelector('.live-v1'), fr = box.querySelector('iframe'), tap = box.querySelector('.v1-tap');
  const KEYS = ['onb', 'work', 'brk', 'set'];
  // where each part starts: a demo route that fast forwards the app to that screen
  const START = { onb: 'welcome', work: 'aligned', brk: 'aligned', report: 'aligned', ai: 'aligned', set: 'aligned' };
  mirrorLight(fr, sl);
  const fit = () => { fr.style.transform = `scale(${box.clientWidth / 1440})`; };
  new ResizeObserver(fit).observe(box); fit();
  const W = ms => new Promise(r => setTimeout(r, ms));
  let run = 0, cur = '';
  async function play(key, my) {
    const alive = () => my === run;
    const d = () => fr.contentDocument, win = () => fr.contentWindow;
    const vis = q => { try { const e = d().querySelector(q); return !!e && !e.hidden && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); } catch { return false; } };
    const until = async (q, ms = 12000) => { const t = Date.now() + ms; while (alive() && Date.now() < t) { if (vis(q)) return true; await W(150); } return false; };
    const press = async (q, hold = 380) => { if (!alive() || !(await until(q, 6000))) return false; const e = d().querySelector(q), r = e.getBoundingClientRect();
      const x = (r.left + r.width / 2) / 1440 * 100, y = (r.top + r.height / 2) / 900 * 100;
      tap.style.transition = 'none'; tap.style.left = (x + 5) + '%'; tap.style.top = (y + 7) + '%'; tap.offsetWidth; tap.style.transition = '';
      tap.classList.add('on'); await W(60); tap.style.left = x + '%'; tap.style.top = y + '%';
      await W(720); tap.classList.add('hover'); e.classList.add('__hover'); await W(hold); tap.classList.remove('hover'); tap.classList.add('press'); await W(170); tap.classList.remove('press');
      if (alive()) e.click(); await W(260); e.classList.remove('__hover'); tap.classList.remove('on'); await W(350); return true; };
    const pose = P => { try { win().__P = P; } catch {} };
    const type = async (q, text) => { const e = d().querySelector(q); for (const ch of text) { if (!alive()) return; e.value += ch; e.dispatchEvent(new Event('input', { bubbles: true })); await W(45); } };
    const skipTours = async () => { for (let i = 0; i < 14 && alive() && (vis('#tour-next') || vis('#tour-skip')); i++) { (d().querySelector('#tour-skip') || d().querySelector('#tour-next')).click(); await W(300); } };
    const SCENE = {
      onb: async () => { await W(1500); await press('#start'); await W(1000);
        for (let i = 0; i < 9 && alive(); i++) { await until('#setup-choices.in button', 15000); await W(1300);
          if (vis('#setup-save')) { await press('#setup-save'); await W(2500); break; }
          if (d().querySelector('#setup-choices .quick-chip')) { await press('#setup-choices .quick-chip:nth-of-type(2)'); await W(400); await press('#setup-choices .choice.next'); }
          else await press('#setup-choices button.choice'); await W(600); } },
      work: async () => { await skipTours(); await W(2500); pose({ fwd: 2.4 }); await W(7000); pose({}); await W(4500); pose({ lean: .05 }); await W(6000); pose({}); await W(4000); },
      brk: async () => { await skipTours(); await W(1200); await press('#break'); await W(1200); await skipTours(); await W(7000);
        await press('#break-switch [data-style="breathe"]'); await W(1000); await skipTours(); await W(7000);
        await press('#break-switch [data-style="game"]'); await W(1000); await skipTours(); await W(7000); },
      report: async () => { await skipTours(); await W(1500); pose({ fwd: 2.4 }); await W(6000); pose({}); await W(3000); await press('#end-session'); await W(9000); },
      ai: async () => { await skipTours(); await W(1500); await press('#ask-input'); await W(300); await type('#ask-input', 'Make my focus 50 minutes and breaks with breathing'); await W(500);
        d().querySelector('#ask-form').requestSubmit(); await W(7000); },
      set: async () => { await skipTours(); await W(1200); await press('#open-modes'); await W(1600); await press('#mode-list button:nth-of-type(2)'); await W(1500);
        await press('#modes-tabs [data-tab="break"]'); await W(1600); await press('#bright-seg [data-b="50"]'); await W(1400); await press('#modes .sheet-head .icon-btn'); await W(1500); },
    };
    while (alive()) {
      box.classList.add('loading'); tap.classList.remove('on');
      const ready = new Promise(r => { const h = e => { if (e.data && e.data.demoReady) { removeEventListener('message', h); r(); } }; addEventListener('message', h); });
      fr.src = `app-v1/?demo=${START[key]}&paint=1&k=${Date.now()}`;
      await Promise.race([ready, W(20000)]); if (!alive()) return;
      await W(400); box.classList.remove('loading');
      try { await SCENE[key](); } catch (e) { console.warn(e); }
      await W(800);
    }
  }
  // Screen recordings in v1rec/<n>.mp4 take over from the scripted demo when they exist.
  const vid = box.querySelector('video.rec'), has = {};
  const v1led = recLight(vid, sl, 'v1rec');
  const check = n => has[n] ?? (has[n] = fetch(`v1rec/${n}.mp4`, { method: 'HEAD' }).then(r => r.ok && /video/.test(r.headers.get('content-type') || '')).catch(() => false));
  const sync = async () => {
    const open = sl.classList.contains('open'), i = Math.min(KEYS.length - 1, +(sl.dataset.at || 0)), k = KEYS[i];
    card.querySelectorAll('.v1-item').forEach(it => it.classList.toggle('on', it.dataset.k === k));
    if (!open) { if (cur) { cur = ''; run++; fr.src = 'about:blank'; vid.pause(); } return; }
    if (k === cur) return;
    cur = k; const my = ++run;
    if (await check(i + 1)) { if (my !== run) return; fr.src = 'about:blank'; tap.classList.remove('on'); box.classList.remove('loading'); box.classList.add('has-rec'); v1led.play(i + 1); vid.style.objectPosition = 'center center'; vid.src = `v1rec/${i + 1}.mp4?v=2`; vid.currentTime = 0; vid.play().catch(() => {}); return; }
    box.classList.remove('has-rec'); v1led.stop(); vid.removeAttribute('src'); play(k, my);
  };
  sl.addEventListener('step', sync); new MutationObserver(sync).observe(sl, { attributes: true, attributeFilter: ['class', 'data-at'] }); sync();
})();
// Meet Poise: the real version one app plays itself in the frame. It runs in demo mode (a stand-in camera
// and pose, no sound) and a script taps through it like a person would, so every transition is the app's own.
(() => {
  const box = document.querySelector('.pz-live'); if (!box) return;
  const sl = box.closest('.slide'), fr = box.querySelector('iframe'), tap = box.querySelector('.v1-tap');
  const fit = () => { fr.style.transform = `scale(${box.clientWidth / 1440})`; };
  new ResizeObserver(fit).observe(box); fit();
  let run = 0;
  const W = ms => new Promise(r => setTimeout(r, ms));
  const park = () => { tap.style.left = '72%'; tap.style.top = '112%'; };
  async function play(my) {
    const alive = () => my === run;
    const d = () => fr.contentDocument, win = () => fr.contentWindow;
    const vis = s => { try { const e = d().querySelector(s); return !!e && !e.hidden && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); } catch { return false; } };
    const until = async (s, ms = 12000) => { const t = Date.now() + ms; while (alive() && Date.now() < t) { if (vis(s)) return true; await W(150); } return false; };
    // move the dot to the element, hover, press, then click it for real
    const press = async (s, hold = 380) => { if (!alive() || !(await until(s, 6000))) return false; const e = d().querySelector(s), r = e.getBoundingClientRect();
      const x = (r.left + r.width / 2) / 1440 * 100, y = (r.top + r.height / 2) / 900 * 100;
      // the dot only shows for a tap: it fades in a little below and to the right, glides in, presses, then fades away
      tap.style.transition = 'none'; tap.style.left = (x + 5) + '%'; tap.style.top = (y + 7) + '%'; tap.offsetWidth; tap.style.transition = '';
      tap.classList.add('on'); await W(60); tap.style.left = x + '%'; tap.style.top = y + '%';
      await W(720); tap.classList.add('hover'); e.classList.add('__hover'); await W(hold); tap.classList.remove('hover'); tap.classList.add('press'); await W(170); tap.classList.remove('press'); if (alive()) e.click(); await W(260); e.classList.remove('__hover'); tap.classList.remove('on'); await W(350); return true; };
    const pose = P => { try { win().__P = P; } catch {} };
    while (alive()) {
      park(); fr.src = 'app-v1/?demo=welcome&paint=1'; await new Promise(r => fr.onload = r); if (!alive()) return;
      await W(1800);
      // onboarding: a few answers, then save
      await press('#start'); await W(1200);
      for (let i = 0; i < 9 && alive(); i++) {
        await until('#setup-choices.in button', 15000); await W(1300);
        if (vis('#setup-save')) { await W(3200); break; }
        if (d().querySelector('#setup-choices .quick-chip')) { await press('#setup-choices .quick-chip:nth-of-type(2)'); await W(500); await press('#setup-choices .choice.next'); }
        else await press('#setup-choices button.choice');
        await W(700);
      }
      // Meet Poise shows only the onboarding, then starts over (the work screen stays for the version one slide)
      continue;
      await W(1500);
      // into work: camera on, skip the light bar, save the reference, skip the tour
      pose({});
      for (const s of ['#enable', '#bar-skip', '#ref-set']) { if (await until(s, 4000)) { await press(s); await W(1400); } }
      if (await until('#tour-skip', 4000)) { await W(1200); await press('#tour-skip'); }
      park(); await W(2500);
      // lean in, the card warms; sit back, it settles
      pose({ fwd: 2.4 }); await W(7000); pose({}); await W(4500);
      // a break, then settings
      await press('#break'); await W(1200);
      for (let i = 0; i < 14 && alive() && vis('#tour-next'); i++) { d().querySelector('#tour-next').click(); await W(250); }
      park(); await W(6500);
      await press('#work'); await W(1500);
      await press('#open-modes'); await W(1800);
      await press('#modes-tabs [data-tab="break"]'); await W(1800);
      await press('#modes .sheet-head .icon-btn'); await W(1500);
      park(); await W(1200);
    }
  }
  const sync = () => { const o = sl.classList.contains('open');
    if (o && !box._on) { box._on = 1; play(++run); }
    if (!o && box._on) { box._on = 0; run++; fr.onload = null; fr.src = 'about:blank'; } };
  new MutationObserver(sync).observe(sl, { attributes: true, attributeFilter: ['class'] }); sync();
})();

// Light bar v2 slide: version one jumps to yellow almost at once and flashes green; version two follows the chosen sensitivity
(() => {
  const sl = document.querySelector('[data-title="Light bar, version two"]'); if (!sl) return;
  const v1 = sl.querySelector('.v1lb i'), v2 = sl.querySelector('.v2lb i'), seg = [...sl.querySelectorAll('.hw-seg span')];
  const W = ms => new Promise(r => setTimeout(r, ms)); let tok = 0;
  const C = { white: '#f6f4ec', yellow: '#f0c34e', orange: '#ec8a3c', green: '#59b77a' };
  const set = (el, c, ms) => { el.style.transition = `background ${ms}ms ease, box-shadow ${ms}ms ease`; el.style.background = C[c]; el.style.boxShadow = `0 0 calc(var(--s) * 40) ${C[c]}`; };
  const loop1 = async my => { while (my === tok) { set(v1, 'white', 200); await W(1400); set(v1, 'yellow', 150); await W(500); set(v1, 'orange', 150); await W(900); set(v1, 'green', 120); await W(500); set(v1, 'white', 200); await W(700); set(v1, 'yellow', 150); await W(600); set(v1, 'white', 150); await W(900); } };
  const loop2 = async my => { const D = { g: 2600, b: 1500, f: 700 }; const order = ['b', 'g', 'f'];
    while (my === tok) for (const k of order) { if (my !== tok) return; seg.forEach(x => x.classList.toggle('on', x.dataset.s === k)); set(v2, 'white', 400);
      await W(900); set(v2, 'yellow', D[k]); await W(D[k] + 800); set(v2, 'white', 900); await W(1600); } };
  const sync = () => { if (sl.classList.contains('open')) { if (!sl._on) { sl._on = 1; const my = ++tok; loop1(my); loop2(my); } } else { sl._on = 0; tok++; } };
  new MutationObserver(sync).observe(sl, { attributes: true, attributeFilter: ['class'] }); sync();
})();

// Version two slides: one live copy of the real app, shared by all five slides, so what you do on one
// slide carries on to the next. It floats over the laptop mockup of whichever of these slides is open,
// starts at the camera card, and unloads (camera off) once you leave these slides.
// Clicking a part of the app, or a new card coming up, changes the text card next to it.
(() => {
  const slots = [...document.querySelectorAll('.v2-slot')]; if (!slots.length) return;
  const T = [
    ['#enable, #stop, #empty-camera', 'A clearer camera card', 'One card, one choice.', 'An icon, a plain title and one line on privacy, then the camera or the sensor. The video stays on this laptop.'],
    ['#cam-off-sensor, #sensor-chip', 'Sensor mode', 'No camera at all.', 'The distance sensor in the light bar notices when you lean in or step away.'],
    ['#bar-prompt, #connect', 'Light bar', 'Plug it in over USB.', 'It glows with your posture at the edge of your view, so you notice early.'],
    ['#ref-prompt, #calibrate', 'Your reference', 'Sit the way you want to stay.', 'Poise compares everything to this, so it fits your own body.'],
    ['#avatar-box, #posture-state, #posture-hint', 'A figure, not a number', 'People read themselves, not a percent.', 'The figure moves with you next to a dashed outline of your reference, and the card takes the colour of your state.'],
    ['.say-bubble', 'Right by the figure', 'Feedback where you already look.', 'A speech bubble by the figure, and the card takes the colour of your state.'],
    ['#timer, #pause, #timer-bar, #next-break', 'Focus timer', 'Starts when you set a reference.', 'When it ends, your break begins.'],
    ['#end-session, #report', 'Your report', 'How the session went.', 'A chart you can hover to see each moment, and three numbers.'],
    ['#pip', 'A small window', 'Poise next to your work, not in front of it.', 'The same figure and one line of state over any app, so you never switch tabs.'],
    ['#open-modes, #modes', 'Settings', 'Pick how it tells you.', 'Light, voice, both or none, and how gently it reacts.'],
    ['#ask, #ask-input, #mic, #thread', 'Ask Poise', 'Change anything by just asking.', 'Type or say it, like quieter alerts, and Poise changes the setting for you.'],
    ['#break, #break-panel, #game-panel, #breathe-panel', 'Break', 'Stretch, breathe or play.', 'The camera checks each stretch, and points add up as you hold the pose.'],
    ['#work', 'Focus', 'Back to work.', 'The figure picks up where you left off.'],
    ['#tour', 'A shorter guide', 'Twelve steps became four.', 'Grouped by what they cover, and the rest is explained while you use it.'],
  ];
  const FOCUS = ['#work-panel', 'Focus mode', 'You, at a glance.', 'The figure follows how you sit next to a dashed outline of your reference, and the card takes the colour of your state. The light bar says the same at the edge of your view.'];
  // cards that come up on their own also change the text, the topmost first
  const SHOWN = ['#modes', '#report', '#tour', '#bar-prompt', '#ref-prompt', '#break-panel, #game-panel, #breathe-panel', '#empty-camera'];
  const wrap = document.createElement('div'); wrap.className = 'v2-live';
  const fr = document.createElement('iframe'); fr.title = 'Poise version two, live'; fr.allow = 'camera; microphone; serial; autoplay; fullscreen';
  wrap.append(fr); document.body.append(wrap);
  mirrorLight(fr, slots[0].closest('.slide'));
  let on = false, slot = null, poll = 0, lastShown = '', focusSaid = false;
  const copyOf = s => s.closest('.slide').querySelector('.v2-copy');
  const say = (card, row) => { const t = card.querySelector('.v2-text'); if (t.dataset.k === row[0]) return;
    t.classList.add('out'); setTimeout(() => { t.dataset.k = row[0]; t.innerHTML = `<h3>${row[1]}</h3><p>${row[3]}</p>`; t.classList.remove('out'); }, 220); };
  const reset = s => { const t = copyOf(s).querySelector('.v2-text'); if (!t._def) t._def = t.innerHTML; t.innerHTML = t._def; t.dataset.k = ''; };
  const vis = (d, sel) => [...d.querySelectorAll(sel)].some(e => !e.hidden && e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }));
  const until = async (fn, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (fn()) return true; } catch {} await new Promise(r => setTimeout(r, 150)); } return false; };
  async function boot() {
    fr.src = '../'; await new Promise(r => fr.onload = r);
    const d = fr.contentDocument;
    d.addEventListener('click', e => { if (!slot) return; const row = T.find(r => e.target.closest?.(r[0])); if (row) say(copyOf(slot), row); }, true);
    // straight to the camera card: Begin, then skip the setup questions
    if (await until(() => vis(d, '#start'))) d.getElementById('start').click();
    if (await until(() => vis(d, '#setup-skip'))) d.getElementById('setup-skip').click();
    poll = setInterval(() => { if (!slot) return; const k = SHOWN.find(sel => vis(d, sel)) || ''; if (k !== lastShown) { lastShown = k; if (k) { focusSaid = false; const row = T.find(r => r[0].split(', ').some(x => k.includes(x))); if (row) say(copyOf(slot), row); } }
      // no card up and the focus screen is showing: explain focus mode once, until another card comes up
      if (!k && !focusSaid && vis(d, '#work-panel')) { focusSaid = true; say(copyOf(slot), FOCUS); } }, 300);
  }
  const fit = () => {
    if (slot) { const r = slot.getBoundingClientRect(), sh = slot.closest('.ba-shot');
      wrap.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;opacity:${getComputedStyle(sh).opacity}`;
      fr.style.transform = `scale(${r.width / 1440})`; }
    if (on) requestAnimationFrame(fit);
  };
  const sync = () => {
    const open = slots.find(s => s.closest('.slide').classList.contains('open')) || null;
    if (open !== slot) { slot = open; lastShown = ''; focusSaid = false; if (open) reset(open); }
    if (open && !on) { on = true; wrap.classList.add('on'); boot(); fit(); }
    if (!open && on) { on = false; wrap.classList.remove('on'); clearInterval(poll); fr.onload = null; fr.src = 'about:blank'; }
  };
  slots.forEach(s => new MutationObserver(sync).observe(s.closest('.slide'), { attributes: true, attributeFilter: ['class'] }));
  sync();
})();

// Version two: one change per step. Each step plays a screen recording from deck/v2rec/<n>.mp4 when there is one;
// until then the real version two app is shown at that screen in demo mode.
(() => {
  const card = document.querySelector('.v2-motion .v1-card'); if (!card) return;
  if (card.closest('.slide').hasAttribute('data-live')) { mirrorLight(card.querySelector('iframe'), card.closest('.slide')); liveFrame(card, '../', [...card.querySelectorAll('.v1-item')].map(it => it.dataset.demo)); return; }
  const sl = card.closest('.slide'), box = card.querySelector('.live-v1'), fr = box.querySelector('iframe'), vid = box.querySelector('video.rec');
  const items = [...card.querySelectorAll('.v1-item')];
  mirrorLight(fr, sl);
  const fit = () => { fr.style.transform = `scale(${box.clientWidth / 1440})`; };
  new ResizeObserver(fit).observe(box); fit();
  const v2led = recLight(vid, sl, 'v2rec');
  // no sound from version two on, so the talk carries it: the recordings play muted
  vid.muted = true; vid.defaultMuted = true;
  const has = {};
  const check = n => has[n] ?? (has[n] = fetch(`v2rec/${n}.mp4`, { method: 'HEAD' }).then(r => r.ok && /video/.test(r.headers.get('content-type') || '')).catch(() => false));
  let cur = -1, run = 0;
  const show = async k => { const my = ++run; const n = +(items[k].dataset.rec || k + 1);
    items.forEach((it, i) => it.classList.toggle('on', i === k));
    if (await check(n)) { if (my !== run) return; fr.src = 'about:blank'; box.classList.add('has-rec'); v2led.play(n); vid.src = `v2rec/${n}.mp4?v=2`; vid.currentTime = 0; vid.play().catch(() => {}); return; }
    box.classList.remove('has-rec'); v2led.stop(); vid.removeAttribute('src');
    box.classList.add('loading'); const d = items[k].dataset.demo;
    const ready = new Promise(r => { const h = e => { if (e.data && e.data.demoReady) { removeEventListener('message', h); r(); } }; addEventListener('message', h); });
    fr.src = `../?demo=${d}${d === 'welcome' ? '&paint=1' : ''}&k=${Date.now()}`;
    await Promise.race([ready, new Promise(r => setTimeout(r, 20000))]); if (my === run) box.classList.remove('loading'); };
  const sync = () => { const open = sl.classList.contains('open'), k = Math.min(items.length - 1, +(sl.dataset.at || 0));
    if (!open) { if (cur !== -1) { cur = -1; run++; fr.src = 'about:blank'; vid.pause(); } items.forEach((it, i) => it.classList.toggle('on', i === k)); return; }
    if (k !== cur) { cur = k; show(k); } };
  sl.addEventListener('step', sync); new MutationObserver(sync).observe(sl, { attributes: true, attributeFilter: ['class', 'data-at'] }); sync();
})();

// ---------- Presenter link ----------
// presenter.html and this deck talk over a BroadcastChannel: a message line that any open page
// from this same site can join. After every move the deck says where it is ("state"), and it
// moves when the presenter asks ("next", "prev", "go"). Press P here to open the presenter window.
{
  const link = 'BroadcastChannel' in window ? new BroadcastChannel('poise-deck') : null;
  const announce = () => link?.postMessage({ type: 'state', slide: cur, step: +(slides[cur]?.dataset.at || 0), total: slides.length });
  if (link) {
    link.onmessage = e => {
      const m = e.data || {};
      if (m.type === 'next') next();
      else if (m.type === 'prev') prev();
      else if (m.type === 'go') go(m.slide);
      else if (m.type === 'hello') announce();
    };
    // setStep fires a "step" event on every press and slide change; wait a tick so cur is updated
    slides.forEach(s => s.addEventListener('step', () => queueMicrotask(announce)));
    announce();
  }
  addEventListener('keydown', e => {
    if ((e.key === 'p' || e.key === 'P') && !e.metaKey && !e.ctrlKey) window.open('presenter.html', 'poise-presenter', 'width=1280,height=820');
  });
}

// ---------- Embed mode (for the portfolio) ----------
// index.html?embed#N shows slide N on its own: no progress bar, no headline (the page around it has one),
// and the slide plays by itself. Steps move on every few seconds, or when a screen recording ends,
// then the slide starts over. A click moves to the next step. &step=k pins one step instead.
{
  const Q = new URLSearchParams(location.search);
  if (Q.has('embed')) {
    document.body.classList.add('embed');
    for (const t of ['keydown', 'wheel']) addEventListener(t, e => e.stopImmediatePropagation(), true);
    const sl = () => slides[cur];
    const pin = Q.has('step') ? +Q.get('step') : null;
    const HOLD = +(Q.get('hold') || 2800);
    let timer = 0;
    const advance = () => {
      const s = sl(), k = +(s.dataset.at || 0), n = stepsOf(s);
      setStep(s, k < n ? k + 1 : 0);
      schedule();
    };
    const schedule = () => {
      clearTimeout(timer);
      if (pin != null) return;
      const s = sl(), v = s.querySelector('video.rec');
      if (v) { v.loop = false; return; }          // recordings move on when they end (see below)
      const n = stepsOf(s); if (!n) return;
      const last = +(s.dataset.at || 0) === n;
      timer = setTimeout(advance, last ? HOLD * 2 : HOLD);
    };
    document.querySelectorAll('video.rec').forEach(v => v.addEventListener('ended', () => { if (pin == null) advance(); else { v.currentTime = 0; v.play().catch(() => {}); } }));
    addEventListener('click', e => { e.stopImmediatePropagation(); if (pin == null) advance(); }, true);
    const start = () => { if (pin != null) setStep(sl(), pin); schedule(); };
    setTimeout(start, 600);
    addEventListener('hashchange', () => setTimeout(start, 50));
  }
}
