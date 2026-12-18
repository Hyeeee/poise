// Open studio walkthrough (/?demo or /try). A coach card leads each visitor through Poise
// step by step, so nobody needs to explain it out loud:
//   sit down → save a reference → work (a note screen + the mini window) → slouch until the
//   light turns red → sit back up → try Break mode → thanks. When the visitor leaves, it resets.
// It drives the normal app through window.__poise (set up at the end of app.js).
const P = window.__poise;
import { drawSeated } from './figure.js';
import { speak as say, stopVoice } from './onboarding.js';
import { store } from './settings.js';

// ---------- Voice ----------
// Poise's default voice (Ava) says one short line on each step.
// Pre-recorded files come from tools/make-voice.py; until a line has one, the browser voice reads it.
export const VO = {
  wait: "Hi, I'm Poise. Have a seat and press Start.",
  ref: 'Sit the way you normally do. When you feel comfortable, press the button.',
  work: "Got it. Now I'll move into a small window and keep an eye on you while you work.",
  typing: 'Write a quick reply to Jamie. The light stays white while you sit well.',
  sent: "Nice. Now let's see what happens when you slouch.",
  drift: 'Slouch a little and hold it. Watch the light bar.',
  back: 'See, it turned red. Sit back up and it fades back to white.',
  report: "That's it. End the session and I'll show you how you sat.",
  inreport: "Here's your report. Next, let's take a short break.",
  brk: "Here's your report. Next, let's take a short break.",
  inbreak: "Follow along with me. Tap End break when you're done.",
  done: "That's Poise. Thanks for trying it.",
};
let muted = false;   // the corner sound button switches music and voice off together
function voice(id) {
  if (!VO[id] || muted) return;
  store.state.voice = true; store.state.voiceId = 'ava';   // the walkthrough always talks, in the default voice (not saved)
  say(VO[id]);
}
const $ = id => document.getElementById(id);

// ---------- Styles ----------
const css = `
html:has(body.demo), body.demo { overflow: hidden !important; }
/* Only the guide on the studio screen: the app's own bars, panels and chips stay hidden
   (Break mode shows its panels again, since the visitor uses them). */
body.demo-quiet #studio > :not(video):not(canvas):not(.veil):not(#lightbar) { visibility: hidden !important; }
body.demo-quiet #toast { display: none !important; }
/* Break mode in the walkthrough: no top icons; the break panel fills the right side. */
body.demo:not(.demo-quiet) .topbar, body.demo:not(.demo-quiet) .chip { visibility: hidden !important; }
body.demo:not(.demo-quiet) .panel { top: 20px; bottom: 20px; right: 20px; width: min(500px, 40vw); max-height: none; padding: 0; }
body.demo:not(.demo-quiet) .panel > *:not([hidden]) { min-height: 100%; box-sizing: border-box; display: flex; flex-direction: column; justify-content: flex-start; gap: 10px; }
/* the stretch picture takes the spare height, so the text and controls sit close together under it */
body.demo:not(.demo-quiet) #break-panel .reel-video { aspect-ratio: auto; flex: 1 1 auto; min-height: 280px; margin-bottom: 56px; }
body.demo:not(.demo-quiet) #break-panel h2, body.demo:not(.demo-quiet) #break-panel .sub, body.demo:not(.demo-quiet) #break-panel .match, body.demo:not(.demo-quiet) #break-panel .meter { margin-top: 0 !important; margin-bottom: 0 !important; }
body.demo:not(.demo-quiet) #break-panel #pose-instruction { margin-top: -4px !important; }
body.demo:not(.demo-quiet) #break-panel .match { margin-top: 8px !important; }
body.demo:not(.demo-quiet) #break-panel > button:last-child, body.demo:not(.demo-quiet) #break-panel .end-wide { margin-top: 8px !important; }
body.demo #empty-camera, body.demo #bar-prompt, body.demo #ref-prompt, body.demo #ask-form, body.demo #welcome { display: none !important; }
.coach { position: fixed; z-index: 90; left: 50%; transform: translateX(-50%); font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #141412;
  background: linear-gradient(150deg, rgba(255,255,250,.82), rgba(255,255,248,.6)); -webkit-backdrop-filter: blur(26px) saturate(1.35); backdrop-filter: blur(26px) saturate(1.35);
  box-shadow: 0 1px 0 rgba(255,255,255,.8) inset, 0 0 0 1px rgba(20,20,18,.06), 0 4px 14px rgba(20,20,18,.08), 0 30px 70px -24px rgba(30,34,28,.5); transition: opacity .35s; }
.coach { top: 24px; width: min(540px, calc(100vw - 48px)); border-radius: 30px; padding: 34px 36px 36px; }
.coach { overflow: visible !important; }
/* Session report: the card moves up and gets a little smaller so the guide fits under it. */
body.demo-report .report { place-items: center; justify-content: center; padding: 16px; }
body.demo-report .report-card { zoom: min(1.05, calc((100vh - 60px) / 720px)); }
#try-inrep { margin-top: 28px; }
body.demo #break-switch { display: none !important; }
#try-inrep button { font: 500 18px/1 Inter, -apple-system, sans-serif; border: 0; border-radius: 999px; padding: 18px 28px; min-height: 58px; width: 100%; background: #141412; color: #fbfbf9; cursor: pointer; animation: nudge 1.8s ease-in-out infinite; }
.coach.low { padding: 22px 28px; } .coach.low .sub { display: none; } .coach.low .row { margin-top: 14px; } .coach.low h2 { font-size: 24px; }
.coach.low { width: min(460px, calc(100vw - 48px)); }
body.demo-report .report-actions { display: none !important; }
.coach.low { top: auto; bottom: 20px; transform: translateX(-50%); }
.pip-ring { position: fixed; z-index: 95; pointer-events: none; border-radius: 14px;
  box-shadow: 0 0 0 6px rgba(224,103,92,.95), 0 0 34px 14px rgba(224,103,92,.55); animation: ring-pulse 1.1s ease-in-out infinite; }
.pip-ring[data-mode="calm"] { box-shadow: 0 0 0 6px rgba(127,174,142,.95), 0 0 34px 14px rgba(127,174,142,.55); animation-name: ring-calm; }
@keyframes ring-calm { 50% { box-shadow: 0 0 0 10px rgba(127,174,142,.6), 0 0 48px 22px rgba(127,174,142,.3); } }
@keyframes ring-pulse { 50% { box-shadow: 0 0 0 10px rgba(224,103,92,.6), 0 0 48px 22px rgba(224,103,92,.3); } }
@media (prefers-reduced-motion: reduce) { .pip-ring { animation: none; } }
.coach.anchored { transform: none !important; right: auto !important; bottom: auto !important; transition: left .5s cubic-bezier(.22,.7,.2,1), top .5s cubic-bezier(.22,.7,.2,1), opacity .35s; }
body .coach.coach.coach { box-shadow: 0 1px 0 rgba(255,255,255,.8) inset, 0 0 0 1px rgba(20,20,18,.06), 0 4px 14px rgba(20,20,18,.08), 0 30px 70px -24px rgba(30,34,28,.5) !important; }
body .coach.coach.coach.wrap::before, body .coach.coach.coach.wrap::after { display: none !important; }   /* no glow spilling outside the card */
body .coach.coach.coach.wrap { padding: 30px; background: #fdfdfb !important; box-shadow: 0 0 0 1px rgba(20,20,18,.1), 0 12px 32px rgba(20,20,18,.22), 0 40px 100px -10px rgba(20,24,18,.55) !important; }
body.demo-dim::after { content: ''; position: fixed; inset: 0; z-index: 80; background: rgba(28,30,26,.22); pointer-events: none; }
.coach.wrap h2 { font-size: 24px; } .coach.wrap .sub { font-size: 15px; } .coach.wrap .row { margin-top: 16px; }
.coach .illus { display: block; width: 340px; height: 250px; margin: 20px auto 0; }
body.demo-blur #camera, body.demo-blur #skeleton { filter: blur(22px) saturate(.85); transform: scaleX(-1) scale(1.08); transition: filter .6s; }
.intro { position: fixed; inset: 0; width: 100%; height: 100%; border: 0; z-index: 85; transition: opacity .6s; }
.intro.off { opacity: 0; pointer-events: none; }
body .coach.coach.bubble { transition: opacity .35s !important; background: #FBFAF7 !important; background-image: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; transition: opacity .35s !important; transform: translateY(-100%) !important; transform-origin: 0 100%; width: min(460px, calc(100vw - 48px)); }
.coach .tail { display: none; position: absolute; left: -30px; top: auto; bottom: 30px; width: 36px; height: 44px; overflow: visible; }
.coach.bubble .tail { display: block; }
.coach .tail path { fill: #FBFAF7; stroke: none !important; }
body .coach.coach.bubble::before, body .coach.coach.bubble::after { display: none !important; }
.coach.talk h2 .w, .coach.talk .sub .w { opacity: 0; display: inline-block; animation: word .32s ease-out forwards; }
.coach.talk .top, .coach.talk .row { opacity: 0; animation: word .4s ease-out forwards; }
@keyframes word { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
.coach.hold { opacity: 0; visibility: hidden; animation: none !important; pointer-events: none; }
.coach.bubble.pop { animation: bubble-in .55s cubic-bezier(.22,.9,.25,1); }
@keyframes bubble-in { 0% { opacity: 0; scale: .2; } 60% { opacity: 1; scale: 1.04; } 100% { opacity: 1; scale: 1; } }
.coach.mid { top: 50%; transform: translate(-50%, -50%); }
.coach.mid.over { top: calc(50% + 120px); }
.coach.brkpos { top: 24px; left: calc((100vw - min(500px, 40vw) - 40px) / 2); width: min(460px, calc(60vw - 80px)); }
.coach.focusleft { left: 72px; top: 50%; transform: translateY(-50%); }   /* slouch steps over the browser: left, away from the mini window */
.coach.side { left: auto; right: 24px; top: 40%; transform: translateY(-50%); width: min(420px, calc(100vw - 48px)); }   /* over the browser: a little lower, so the note's input stays visible */
/* While the browser screen is open the guide floats over it at the bottom left, so the mini window (bottom right) stays clear. */
.coach.under { top: auto; bottom: 24px; left: 24px; box-shadow: 0 1px 0 rgba(255,255,255,.8) inset, 0 30px 70px -24px rgba(40,44,36,.5), 0 0 0 1px rgba(20,20,18,.06); transform: none; width: min(760px, calc(100vw - 440px)); min-width: min(560px, calc(100vw - 40px)); }
.coach.pop { animation: coach-in .5s cubic-bezier(.22,.7,.2,1); }
@keyframes coach-in { from { opacity: 0; scale: .96; } to { opacity: 1; scale: 1; } }   /* steps without the note screen sit in the middle */
.coach .top { display: flex; align-items: center; justify-content: space-between; margin: 0 0 14px; }
.coach .step { font-size: 14px; color: rgba(20,20,18,.5); margin: 0; font-variant-numeric: tabular-nums; }
.coach h2 { white-space: nowrap;  margin: 0; font-weight: 500; letter-spacing: -.025em; line-height: 1.15; font-size: 32px; }
.coach .sub { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;  margin: 10px 0 0; font-size: 17px; line-height: 1.45; color: rgba(20,20,18,.62); }
.coach .row { position: relative; display: flex; align-items: center; flex-wrap: wrap; gap: 14px; margin-top: 28px; min-height: 48px; }
.coach .row .meter { flex-basis: 100%; order: 2; }
.coach .row button { font: 500 17px/1 Inter, -apple-system, sans-serif !important; border: 0 !important; border-radius: 999px !important; padding: 18px 28px !important; height: auto !important; min-height: 58px; width: 100% !important; font-size: 18px !important; background: #141412 !important; color: #fbfbf9 !important; cursor: pointer; box-shadow: none !important; }
.coach .row button:disabled { opacity: .5; }
.coach button:focus-visible { outline: 3px solid #7fae8e; outline-offset: 3px; }
.coach .count { font-size: 40px; font-weight: 500; letter-spacing: -.04em; line-height: 1; font-variant-numeric: tabular-nums; }
.coach .meter { flex: 1; height: 6px; border-radius: 99px; background: rgba(20,20,18,.1); overflow: hidden; }
.coach .meter i { display: block; height: 100%; width: 0; border-radius: inherit; background: linear-gradient(90deg, #e9e6dc, #c97b6c); transition: width .2s linear; }
/* The button gently breathes, so it is obvious what to press. */
.coach .row button { animation: nudge 1.8s ease-in-out infinite; }
.coach .row button:hover { animation-play-state: paused; }
@keyframes nudge { 0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(20,20,18,.25) !important; } 50% { transform: scale(1.03); } 60% { box-shadow: 0 0 0 8px rgba(20,20,18,0) !important; } }
@media (prefers-reduced-motion: reduce) { .coach .row button { animation: none; } }
.coach .lamp { width: 22px; height: 22px; border-radius: 50%; flex: none; background: #f3f1ea; box-shadow: 0 0 0 1px rgba(20,20,18,.12) inset, 0 0 18px 2px rgba(243,241,234,.9); transition: background .4s, box-shadow .4s; }
.coach .lamp[data-s="amber"] { background: #e8b458; box-shadow: 0 0 0 1px rgba(20,20,18,.1) inset, 0 0 20px 3px rgba(232,180,88,.7); }
.coach .lamp[data-s="red"] { background: #d9645a; box-shadow: 0 0 0 1px rgba(20,20,18,.1) inset, 0 0 22px 4px rgba(217,100,90,.7); }
.coach .lampnote { font-size: 15px; color: rgba(20,20,18,.6); }
.coach .dots { display: flex; gap: 6px; }
.coach .dots i { width: 7px; height: 7px; border-radius: 50%; background: rgba(20,20,18,.15); }
.coach .dots i.on { background: #141412; }
.worksheet { position: fixed; inset: 0; z-index: 80; display: flex; padding: 0;
  background: linear-gradient(180deg, #f1f0eb, #e9e8e1); font-family: Inter, -apple-system, sans-serif; color: #141412; }
.worksheet[hidden] { display: none; }
.worksheet .win { width: 100%; height: 100%; display: flex; flex-direction: column; background: #fff; overflow: hidden; }
.worksheet .chrome { display: flex; align-items: center; gap: 14px; height: 52px; padding: 0 14px 0 18px; flex: none;
  background: linear-gradient(#f6f5f4, #efeeec); border-bottom: 1px solid rgba(0,0,0,.09); font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, sans-serif; }
.worksheet .lights { display: flex; gap: 8px; margin-right: 6px; }
.worksheet .lights i { width: 12px; height: 12px; border-radius: 50%; background: #ff5f57; box-shadow: 0 0 0 .5px rgba(0,0,0,.18) inset; }
.worksheet .lights i:nth-child(2) { background: #febc2e; } .worksheet .lights i:nth-child(3) { background: #28c840; }
.worksheet .nav { display: flex; gap: 16px; color: rgba(0,0,0,.5); } .worksheet .nav.right { margin-left: auto; gap: 20px; }
.worksheet .chrome svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
.worksheet .url { position: relative; flex: 0 1 560px; margin: 0 auto; display: flex; align-items: center; justify-content: center; gap: 8px; height: 32px; border-radius: 9px;
  background: #fff; box-shadow: 0 0 0 .5px rgba(0,0,0,.14), 0 1px 1.5px rgba(0,0,0,.06); font-size: 14px; color: rgba(0,0,0,.85); }
.worksheet .url .reload { position: absolute; right: 9px; display: flex; color: rgba(0,0,0,.45); }
.worksheet .url .reload svg { width: 14px; height: 14px; }
.worksheet .fav { width: 16px; height: 16px; border-radius: 4px; flex: none; display: grid; place-items: center; color: #fff; font: 700 10px/1 -apple-system, Inter, sans-serif; font-style: normal; }
.worksheet .tabs { display: flex; height: 32px; background: #e3e2e0; border-bottom: 1px solid rgba(0,0,0,.09); flex: none; font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, sans-serif; }
.worksheet .tab { position: relative; flex: 1 1 0; min-width: 0; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 0 30px; font-size: 12.5px; color: rgba(0,0,0,.62); }
.worksheet .tab + .tab::before { content: ''; position: absolute; left: 0; top: 8px; bottom: 8px; width: 1px; background: rgba(0,0,0,.12); }
.worksheet .tab b { font-weight: 400; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.worksheet .tab em { position: absolute; left: 10px; font-style: normal; font-size: 14px; color: rgba(0,0,0,.4); opacity: 0; }
.worksheet .tab.on { background: #f6f5f4; color: rgba(0,0,0,.88); }
.worksheet .tab.on em { opacity: 1; }
.worksheet .tab.on::before, .worksheet .tab.on + .tab::before { display: none; }
.worksheet .mail { flex: 1; min-height: 0; display: grid; grid-template-columns: 300px minmax(0, 1fr); background: #fff; font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, sans-serif; color: #141412; }
.worksheet .list { border-right: 1px solid rgba(0,0,0,.08); background: #fafaf8; padding: 10px; display: grid; align-content: start; gap: 4px; }
.worksheet .item { display: grid; grid-template-columns: 1fr auto; gap: 2px 8px; padding: 12px 14px; border-radius: 10px; font-size: 14px; }
.worksheet .item b { font-weight: 600; } .worksheet .item .when { font-size: 12px; color: rgba(0,0,0,.45); }
.worksheet .item em, .worksheet .item small { grid-column: 1 / -1; font-style: normal; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.worksheet .item small { color: rgba(0,0,0,.5); font-size: 13px; }
.worksheet .item.on { background: #4f7fd9; color: #fff; } .worksheet .item.on .when, .worksheet .item.on small { color: rgba(255,255,255,.8); }
/* keep the email compact at the top, so the guide in the middle never covers the reply box */
.worksheet .msg { gap: 12px !important; padding: 20px clamp(28px, 4vw, 56px); max-width: 760px; display: flex; flex-direction: column; gap: 16px; overflow: auto; }
.worksheet .msg h3 { margin: 0; font-size: 24px; font-weight: 600; letter-spacing: -.02em; }
.worksheet .from { display: flex; gap: 12px; align-items: center; margin: 0; font-size: 14px; color: rgba(0,0,0,.55); line-height: 1.35; }
.worksheet .from b { color: #141412; font-weight: 600; }
.worksheet .from i { width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; background: #e7b45b; color: #fff; font: 600 16px -apple-system, Inter, sans-serif; font-style: normal; }
.worksheet .body { margin: 0; font-size: 16px; line-height: 1.55; }
.worksheet .reply { display: flex; gap: 10px; align-items: flex-end; padding: 12px; border-radius: 14px; background: #f4f3ee; box-shadow: 0 0 0 2px #7fae8e inset; }
.worksheet .reply textarea { flex: 1; resize: none; border: 0; outline: none; background: none; font: 400 17px/1.45 -apple-system, Inter, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif; color: #141412; padding: 6px 4px; }
.worksheet .reply textarea::placeholder { color: rgba(0,0,0,.38); }
.worksheet .reply button { flex: none; height: auto !important; min-height: 40px; width: auto !important; border: 0 !important; border-radius: 999px !important; padding: 10px 22px !important; background: #4f7fd9; color: #fff; font: 600 15px -apple-system, Inter, sans-serif; cursor: pointer; }
.worksheet .sent { align-self: stretch; border-top: 1px solid rgba(0,0,0,.08); padding-top: 18px; margin-top: 6px; font-family: Inter, -apple-system, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif; color: #141412; }
.worksheet .sent .eh { display: flex; align-items: center; gap: 12px; font-size: 14px; color: #6b6b68; }
.worksheet .sent .eh b { font-weight: 600; color: #141412; font-size: 15px; }
.worksheet .sent .eh i { width: 34px; height: 34px; border-radius: 50%; background: #141412; color: #fff; font-style: normal; font-size: 14px; display: grid; place-items: center; flex: none; }
.worksheet .sent .eh span { margin-left: auto; color: #2f8a55; font-weight: 500; }
.worksheet .sent .es { font-size: 14px; color: #6b6b68; margin: 12px 0 8px; }
.worksheet .sent .eb { font-size: 16px; line-height: 1.5; white-space: pre-wrap; word-break: break-word; }
/* Music button: always in the bottom left corner, above everything, on every step */
body .try-music.try-music { position: fixed; left: 20px; bottom: 20px; z-index: 200; width: 52px; height: 52px; border: 0; padding: 0; display: grid; place-items: center; cursor: pointer; color: #141412;
  background: linear-gradient(150deg, rgba(255,255,250,.85), rgba(255,255,248,.62)); -webkit-backdrop-filter: blur(20px) saturate(1.3); backdrop-filter: blur(20px) saturate(1.3);
  box-shadow: 0 1px 0 rgba(255,255,255,.8) inset, 0 0 0 1px rgba(20,20,18,.07), 0 6px 18px -6px rgba(30,34,28,.35); visibility: visible !important; }
body .try-music.try-music svg { width: 24px !important; height: 24px !important; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
body .try-music.try-music.off { color: rgba(20,20,18,.5); }
@media (prefers-reduced-motion: reduce) { .coach { transition: none; } .coach.pop { animation: none; } }
`;
document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
document.body.classList.add('demo');

// ---------- Elements ----------
const coach = document.createElement('div');
coach.className = 'coach hold';
coach.setAttribute('role', 'status');
coach.setAttribute('aria-live', 'polite');
document.body.append(coach);

// Background music: on for every visitor, with a corner button to switch it off or back on.
const music = document.createElement('button');
music.className = 'music-btn try-music';
music.setAttribute('aria-label', 'Sound');
music.innerHTML = '<svg class="i-on" viewBox="0 0 24 24"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg><svg class="i-off" viewBox="0 0 24 24"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/><path d="M4 4l16 16"/></svg>';
music.onclick = e => { e.stopPropagation(); const on = music.classList.contains('off'); P.setMusic(on); muted = !on; store.state.voice = !muted; if (muted) stopVoice(); };
document.body.append(music);
P.setMusic(true);   // plays as soon as the browser allows sound (the first tap)

const sheet = document.createElement('div');
sheet.className = 'worksheet';
sheet.hidden = true;
// Looks like a browser window with a mail inbox open, so it feels like real work.
const fav = (c, l) => `<i class="fav" style="background:${c}">${l}</i>`;
const ic = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
sheet.innerHTML = `<div class="win"><div class="chrome">
    <span class="lights"><i></i><i></i><i></i></span>
    <span class="nav">${ic('M4 5.5h16v13H4zM9.5 5.5v13')}</span>
    <span class="nav">${ic('M14.5 6 8.5 12l6 6')}${ic('M9.5 6l6 6-6 6')}</span>
    <span class="url">${fav('#4f7fd9', 'M')}<span>mail.page/inbox</span><span class="reload">${ic('M18.5 12a6.5 6.5 0 1 1-2-4.7M18.5 4.5v3.3h-3.3')}</span></span>
    <span class="nav right">${ic('M12 3.5v11M8 7.5l4-4 4 4M6.5 11H5.5v9h13v-9h-1')}${ic('M12 5.5v13M5.5 12h13')}${ic('M4.5 7.5h11v11h-11zM8.5 4.5h11v11')}</span>
  </div>
  <div class="tabs">
    <span class="tab">${fav('#7fae8e', '✓')}<b>This week · Notes</b><em>×</em></span>
    <span class="tab on">${fav('#4f7fd9', 'M')}<b>Inbox (3) · Mail</b><em>×</em></span>
    <span class="tab">${fav('#c4553c', 'R')}<b>Reading list</b><em>×</em></span>
  </div>
  <div class="mail">
    <aside class="list">
      <div class="item on"><b>Jamie Park</b><span class="when">2:14 PM</span><em>Open studio on Friday?</em><small>Are you coming to the open studio…</small></div>
      <div class="item"><b>Library</b><span class="when">11:02 AM</span><em>Your book is ready</em><small>The book you reserved is waiting at…</small></div>
      <div class="item"><b>Design club</b><span class="when">Yesterday</span><em>Next meetup</em><small>We are meeting again next Tuesday…</small></div>
    </aside>
    <article class="msg">
      <h3>Open studio on Friday?</h3>
      <p class="from"><i>J</i><span><b>Jamie Park</b><br>to me · 2:14 PM</span></p>
      <p class="body">Hey! Are you coming to the open studio on Friday? Let me know so I can save you a seat.</p>
      <div id="try-sent" class="sent" hidden><div class="eh"><i>Y</i><div><b>You</b><br>to Jamie Park</div><span>Sent</span></div><p class="es">Re: Open studio on Friday?</p><p class="eb" id="try-sent-body"></p></div>
      <div class="reply" id="try-reply"><textarea id="try-note" rows="2" placeholder="Write a one line reply to Jamie"></textarea><button id="try-send" type="button">Send</button></div>
    </article>
  </div></div>`;
document.body.append(sheet);

// First screen: the Poise thumbnail plays full screen (the figure drifting at a desk). After a few
// seconds its status chip fades and the guide appears as a speech bubble from the figure's head.
const intro = document.createElement('iframe');
intro.className = 'intro'; intro.src = '/try/intro.html?ground=pn'; intro.title = 'Poise'; intro.tabIndex = -1;
intro.setAttribute('aria-hidden', 'true');
document.body.append(intro);
const unboot = () => document.documentElement.classList.remove('demo-boot');
intro.addEventListener('load', () => setTimeout(unboot, 150)); setTimeout(unboot, 4000);   // the figure is showing now
const INTRO_MS = 4200;
const TAIL = '<svg class="tail" viewBox="0 0 36 44" aria-hidden="true"><path d="M36 5 L 10 31 Q 4.5 37, 12 36.6 L 36 30 Z"/></svg>';
function speak() {
  let i = 0;
  coach.querySelectorAll('h2, .sub').forEach(el => {
    el.innerHTML = el.textContent.split(' ').map(w => `<span class="w" style="animation-delay:${(.45 + i++ * .075).toFixed(2)}s">${w}</span>`).join(' ');
  });
  const end = .45 + i * .075 + .15;
  const row = coach.querySelector('.row'); if (row) row.style.animationDelay = end.toFixed(2) + 's';
  coach.classList.remove('talk'); void coach.offsetWidth; coach.classList.add('talk');
}

// ---------- Steps ----------
// n = step number shown to the visitor (1 to 5).
const TOTAL = 6;
const dots = n => `<span class="dots">${Array.from({ length: TOTAL }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
// Every step uses the same card in the same place: step label, title, one line, then one row
// (a button, a countdown or the light) with the progress dots on the right.
function show({ n = 0, title, sub = '', row = '' }) {
  // In the middle of the screen, except while the note screen or the break is showing (then it sits on top).
  // Middle of the screen for each new instruction (also over the browser while you slouch, so it is noticed);
  // bottom left only while typing in the note, so the note and the mini window stay clear.
  const mid = !['inbreak', 'inreport'].includes(stepId);   // every guide sits in the middle of the screen
  coach.classList.toggle('mid', mid);
  coach.classList.toggle('under', !sheet.hidden && !mid);
  coach.classList.toggle('over', !sheet.hidden);
  coach.classList.toggle('brkpos', stepId === 'inbreak');
  coach.classList.toggle('low', stepId === 'inreport');
  coach.classList.remove('pop'); void coach.offsetWidth; coach.classList.add('pop');
  coach.scrollTop = 0;
  const ill = STEPS[stepId]?.anim ? '<canvas class="illus" id="try-illus" width="680" height="500" aria-hidden="true"></canvas>' : '';
  coach.innerHTML = `<h2>${title}</h2><p class="sub">${sub}</p>` + ill + (row ? `<div class="row">${row}</div>` : '');   // words first, then the figure just above the button
}
const lampRow = note => `<span class="lamp" id="try-lamp"></span><span class="lampnote" id="try-lampnote">${note}</span>`;

let stepId = 'wait', step = {}, since = performance.now(), mark = 0;
let goneSince = 0, hereSince = 0;

const STEPS = {
  wait: {
    enter() {
      show({ title: 'Have a seat.', sub: 'Sit in front of this laptop and press Start. Poise will walk you through it.',
        row: '<button id="try-start">Start</button>' });
      $('try-start').onclick = async e => {
        const b = e.currentTarget; b.disabled = true;
        if (!P.active()) { b.textContent = 'Starting camera…'; await startCamera(); }
        if (P.active()) go('ref'); else { b.disabled = false; b.textContent = 'Start'; }
      };
    },
    tick() {},
  },
  ref: {
    n: 1,
    anim: 'straight',
    enter() {
      show({ n: 1, title: 'Sit how you usually sit.', sub: 'Get comfortable and look at the screen, then press the button.', row: '<button id="try-ref">This is my posture</button>' });
      $('try-ref').onclick = () => {
        if (P.calibrate()) go('work');
        else { const u = coach.querySelector('.sub'); if (u) u.textContent = 'Keep your head and shoulders in view.'; }
      };
    },
    tick() {},
  },
  work: {
    n: 2,
    anim: 'type',
    enter() {
      show({ n: 2, title: 'Now get to work.', sub: 'Poise moves into a small window and keeps watching while you work.', row: `<button id="try-work">Start working</button>` });
      $('try-work').onclick = async () => {
        // The mini window can only open from a click, so this button opens it.
        try { await P.openPip(); } catch {}
        sheet.hidden = false;
        setTimeout(() => { $('try-note')?.focus({ preventScroll: true }); scrollTo(0, 0); }, 50);
        go('typing');
      };
    },
    tick() {},
  },
  typing: {
    n: 2,
    enter() {
      show({ n: 2, title: 'Reply to Jamie’s email.', sub: 'Write one line and press Send. The small window keeps an eye on you.', row: lampRow('Light is white while you sit well') });
      mark = 0;
    },
    // Moves on once something is written and Enter is pressed (or after 30 s, so nobody gets stuck).
    tick(now) { lamp(); if ((mark && now - mark > 1200) || (!mark && now - since > 30000)) { go('drift'); } },
  },
  drift: {
    n: 3,
    enter() { show({ n: 3, title: 'Now slouch and hold it.', sub: 'Hold it for about 5 seconds. Watch the small window and the light bar.', row: `${lampRow('')}<span class="meter"><i id="try-meter"></i></span>` }); mark = 0; },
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
    enter() { mark = 0; show({ n: 4, title: 'Sit back up.', sub: 'As soon as your posture is back, the light turns white again.', row: lampRow('Light is red') }); },
    tick(now) {
      lamp();
      const ok = P.state() === 'white' && !P.driftMs();
      const note = $('try-lampnote'); if (note) note.textContent = ok ? 'Back to white' : 'Sit up straight';
      if (ok) { if (!mark) mark = now; if (now - mark > 1800) go('report'); } else mark = 0;
    },
  },
  report: {
    n: 5,
    anim: 'report',
    enter() {
      sheet.hidden = true; P.closePip();
      show({ n: 5, title: 'Now end the session.', sub: 'Poise kept track of how you sat. End the session to see your report.', row: `<button id="try-end">End session</button>` });
      $('try-end').onclick = () => { go('inreport'); P.endSession(); };
    },
    tick() {},
  },
  inreport: {
    n: 5,
    // The report's own buttons are hidden; the guide below it says what to do next.
    enter() {
      document.body.classList.add('demo-report');
      // one card: the report itself carries the next button, no separate guide under it
      coach.classList.add('hold');
      const card = document.querySelector('#report .report-card');
      if (card && !$('try-inrep')) card.insertAdjacentHTML('beforeend', `<div id="try-inrep"><button id="try-tobreak">Take a break</button></div>`);
      $('try-tobreak').onclick = () => $('report-break')?.click();
    },
    tick(now) {
      if (now - since < 800 || !$('report').hidden) return;
      go(P.screen() === 'break' ? 'inbreak' : 'brk');
    },
  },
  brk: {
    n: 6,
    anim: 'stretch',
    enter() {
      sheet.hidden = true; P.closePip();
      show({ n: 6, title: 'Now take a break.', sub: 'When a session ends, Poise gets you moving. Stretch along with it.', row: `<button id="try-break">Try Break mode</button>` });
      $('try-break').onclick = () => { P.setScreen('break'); go('inbreak'); };
    },
    tick() {},
  },
  inbreak: {
    n: 6,
    enter() {
      document.querySelector('#break-switch [data-style="stretch"]')?.click();   // only stretching in the walkthrough
      // no guide card here: the stretching figure says it in its own speech bubble
      coach.classList.add('hold');
      const say = () => stepId === 'inbreak' && P.say && P.say('Follow along with me. Tap End break when you are done.');
      setTimeout(say, 900); setTimeout(say, 9000);
    },
    tick(now) {
      // the break summary gets one button too, like the focus report: Finish goes to the last card
      const rep = !$('report').hidden;
      document.body.classList.toggle('demo-report', rep);
      if (rep && !$('try-inrep')) {
        document.querySelector('#report .report-card')?.insertAdjacentHTML('beforeend', `<div id="try-inrep"><button id="try-finish">Finish</button></div>`);
        $('try-finish').onclick = () => $('report-break')?.click();
      }
      if (now - since > 1500 && P.screen() === 'work' && !rep) { document.body.classList.remove('demo-report'); go('done'); }
    },
  },
  done: {
    anim: 'wave',
    enter() {
      show({ title: 'That’s Poise.', sub: 'Thanks for trying it. It starts over on its own in a moment.', row: `<button id="try-again">Start again</button>` });
      $('try-again').onclick = reset;
    },
    tick(now) { if (now - since > 10000) reset(); },   // back to the start for the next visitor
  },
};

// Send the reply (Enter or the Send button): it shows as sent, then the walkthrough moves on.
function sendReply() {
  const box = $('try-note'), v = box.value.trim(); if (!v) { box.focus(); return; }
  $('try-sent-body').textContent = v; $('try-sent').hidden = false; $('try-reply').hidden = true; box.value = '';
  if (stepId === 'typing' && !mark) { mark = performance.now(); const t = coach.querySelector('h2'), u = coach.querySelector('.sub'); voice('sent'); if (t) t.textContent = 'Sent. Keep sitting like this.'; if (u) u.textContent = 'Next, try slouching.'; }
}
$('try-note').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendReply(); } });
$('try-send').onclick = sendReply;

// Glow around the mini window while the visitor slouches, so they know where to look.
// The mini window floats above this page, so the glow is a ring drawn on this page just outside
// the mini window's edges: its position comes from where the window sits on the screen.
const ring = document.createElement('div');
ring.className = 'pip-ring'; ring.hidden = true;
document.body.append(ring);
let glowOn = false;
function pipGlow(mode) { glowOn = !!mode; ring.dataset.mode = mode || ''; if (!mode) ring.hidden = true; }
// The guide moves to where the visitor should look: under the reply box while they write,
// and right next to the mini window while they slouch and sit back up. Other steps stay in the middle.
function placeCoach(px) {
  if (stepId === 'wait' && !intro.classList.contains('off')) {
    coach.style.width = coach.style.paddingBottom = '';   // nothing left over from the mini window steps
    coach.classList.remove('wrap', 'low', 'brkpos');
    const w = intro.contentWindow, hd = w && w.HEAD, t = performance.now() - since;
    if (w) w.CHIP_FADE = Math.min(1, Math.max(0, (t - INTRO_MS + 600) / 600));
    const show = hd && t > INTRO_MS;
    coach.classList.toggle('hold', !show);
    if (show && !coach.classList.contains('bubble')) { coach.classList.add('bubble', 'anchored'); coach.classList.remove('pop', 'mid'); if (!coach.querySelector('.tail')) coach.insertAdjacentHTML('beforeend', TAIL); speak(); void coach.offsetWidth; coach.classList.add('pop'); }
    if (hd) {
      coach.style.left = Math.min(innerWidth - coach.offsetWidth - 20, hd.x + hd.r + 40) + 'px';
      coach.style.top = Math.max(coach.offsetHeight + 20, Math.min(hd.y + hd.r * 1.2, (hd.shoulder || 1e9) - 18)) + 'px';   // bottom edge stays above the dashed shoulder line
    }
    return;
  }
  coach.classList.remove('bubble', 'talk');
  coach.classList.toggle('hold', stepId === 'inreport' || stepId === 'inbreak');
  // While the mini window is open (writing, slouching, sitting back up), the guide card wraps
  // around it: the words sit on top and the mini window sits inside the card's lower part.
  const wrap = px && ['typing', 'drift', 'back'].includes(stepId) && !sheet.hidden;
  coach.classList.toggle('anchored', !!wrap);
  coach.classList.toggle('wrap', !!wrap);
  document.body.classList.toggle('demo-dim', !!wrap && stepId !== 'typing');   // the email stays bright while writing   // grey the page a little so the white card stands out
  if (!wrap) { coach.style.left = coach.style.top = coach.style.width = coach.style.paddingBottom = ''; return; }
  // Even room on every side of the mini window; the card stays on screen with a small edge margin.
  const pad = 30, edge = 10;
  const left = Math.max(edge, px.left - pad), right = Math.min(innerWidth - edge, px.left + px.width + pad);
  const bottom = Math.min(innerHeight - edge, px.top + px.height + pad);
  coach.style.width = right - left + 'px';
  coach.style.paddingBottom = bottom - px.top + pad + 'px';
  coach.style.left = left + 'px';
  coach.style.top = bottom - coach.offsetHeight + 'px';
}
function placeRing() {
  const r = P.pipRect?.();
  let px = null;
  if (r) {
    const ox0 = screenX + (outerWidth - innerWidth) / 2, oy0 = screenY + (outerHeight - innerHeight) - (outerWidth - innerWidth) / 2;
    px = { left: r.x - ox0, top: r.y - oy0, width: r.w, height: r.h };
  }
  placeCoach(px);
  if (!r || !glowOn) { ring.hidden = true; return; }
  // Page's top-left corner on the screen (browser toolbar and borders above/left of the page).
  const ox = screenX + (outerWidth - innerWidth) / 2, oy = screenY + (outerHeight - innerHeight) - (outerWidth - innerWidth) / 2;
  Object.assign(ring.style, { left: r.x - ox + 'px', top: r.y - oy + 'px', width: r.w + 'px', height: r.h + 'px' });
  ring.hidden = false;
}

// Little figure inside the card, so the sentence is easy to understand at a glance.
//   wait: someone sits down in front of a laptop.   ref: they settle up straight and hold still.
const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
function drawIllus(now) {
  const cv = $('try-illus'); if (!cv) return;
  const ctx = cv.getContext('2d'), w = cv.width, h = cv.height, kind = STEPS[stepId]?.anim;
  ctx.clearRect(0, 0, w, h);
  const t = ((now - since) / 2600) % 1;
  let rise = 0, pose = {}, fit = [168, 205];
  const swing = ease(Math.min(1, (t < .5 ? t : 1 - t) * 2));   // 0 > 1 > 0 over one loop
  if (kind === 'sit') {
    const k = ease(Math.min(1, t / .55));                  // comes into view and sits, then holds
    rise = (1 - k) * 150; pose = { drop: 10 * (1 - k) };
  } else if (kind === 'straight') {                        // gently slumps and sits back up
    pose = { drop: 14 * (1 - swing), fwd: .4 * (1 - swing), shrug: -2 * swing };
  } else if (kind === 'type') {                           // types at the desk while a small window keeps watch
    const a = Math.max(0, Math.sin(now / 110)), b = Math.max(0, Math.sin(now / 110 + 2.2));
    pose = { eL: [-56, -64], wL: [-38, -14 - 7 * a], eR: [56, -64], wR: [38, -14 - 7 * b] };
  } else if (kind === 'report') {                         // leans back, done, while the report appears
    pose = { breath: -3 * Math.sin(t * Math.PI * 2), drop: -2 };
  } else if (kind === 'calm') {                            // sits well and breathes
    pose = { breath: -3 * Math.sin(t * Math.PI * 2) };
  } else if (kind === 'stretch') {                         // reaches both arms up, then down
    const k = swing; fit = [225, 275];
    pose = { eL: [-58 + 24 * k, -66 - 130 * k], wL: [-40 + 18 * k, -14 - 252 * k], eR: [58 - 24 * k, -66 - 130 * k], wR: [40 - 18 * k, -14 - 252 * k], head: 0 };
  } else if (kind === 'wave') {                            // waves goodbye with one hand
    const k = Math.sin(t * Math.PI * 4); fit = [175, 246];
    pose = { eR: [70, -150], wR: [96 + 22 * k, -226] };
  }
  // the figure's hands rest right on the desk line (no gap under them)
  const desk = h - 30;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, desk); ctx.clip();   // the desk edge hides the hands, like the opening drawing
  ctx.translate(0, rise);
  drawSeated(ctx, w, desk, pose, { fit, anchor: 1.035 });
  ctx.restore();
  if (kind === 'type') {
    // the small Poise window, floating up at the side: a title bar and a tiny figure that says all is well
    const k = ease(Math.min(1, ((now - since) / 900))), x = w - 170 + (1 - k) * 40, y = 18, ww = 150, hh = 96;
    ctx.save(); ctx.globalAlpha = k;
    ctx.fillStyle = '#fbfaf6'; ctx.strokeStyle = '#141412'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(x, y, ww, hh, 16); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + 24); ctx.lineTo(x + ww, y + 24); ctx.stroke();
    ctx.fillStyle = '#141412'; [0, 1, 2].forEach(i => { ctx.beginPath(); ctx.arc(x + 16 + i * 12, y + 12, 3.2, 0, 7); ctx.fill(); });
    ctx.beginPath(); ctx.roundRect(x + 14, y + 36, 46, 46, 10); ctx.fillStyle = '#e4efe3'; ctx.fill();
    ctx.beginPath(); ctx.arc(x + 37, y + 52, 8, 0, 7); ctx.fillStyle = '#fbfaf6'; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x + 25, y + 63, 24, 19, 5); ctx.fillStyle = '#141412'; ctx.fill();
    ctx.lineCap = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = '#141412';
    ctx.beginPath(); ctx.moveTo(x + 72, y + 48); ctx.lineTo(x + 132, y + 48); ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,20,18,.3)';
    ctx.beginPath(); ctx.moveTo(x + 72, y + 66); ctx.lineTo(x + 116, y + 66); ctx.stroke();
    ctx.restore();
  }
  if (kind === 'report') {
    // a small session report pops up beside the figure: a line that draws itself and a score
    const k = ease(Math.min(1, (now - since) / 900)), x = w - 178 + (1 - k) * 40, y = 16, ww = 160, hh = 112;
    ctx.save(); ctx.globalAlpha = k;
    ctx.fillStyle = '#fbfaf6'; ctx.strokeStyle = '#141412'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(x, y, ww, hh, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#141412'; ctx.font = '600 26px Inter, sans-serif'; ctx.fillText('87%', x + 16, y + 38);
    const pts = [.3, .25, .32, .7, .28, .22, .3, .6, .26, .2], dr = Math.min(1, ((now - since) % 3200) / 1600);
    ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = '#5fae7a';
    ctx.beginPath();
    const n = Math.max(2, Math.ceil(pts.length * dr));
    for (let i = 0; i < n; i++) { const px = x + 16 + i * (ww - 32) / (pts.length - 1), py = y + 54 + pts[i] * 70; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke();
    ctx.restore();
  }
  // Just the desk edge in front, no laptop.
  ctx.strokeStyle = '#141412'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(w / 2 - 290, desk); ctx.lineTo(w / 2 + 290, desk); ctx.stroke();   // a longer desk
}

function lamp() {
  const l = $('try-lamp'); if (!l) return;
  const s = P.state(); l.dataset.s = s === 'red' ? 'red' : s === 'amber' ? 'amber' : 'white';
}

function go(id) {
  $('try-inrep')?.remove(); coach.classList.remove('hold');
  stepId = id; step = STEPS[id]; since = performance.now(); mark = 0;
  pipGlow(false);   // no glow ring: the guide card around the mini window already points there
  coach.style.display = ''; document.body.classList.remove('demo-report');
  document.body.classList.toggle('demo-quiet', id !== 'inbreak');
  document.body.classList.toggle('demo-blur', id === 'wait' || id === 'ref' || id === 'work' || id === 'report' || id === 'done');   // camera stays soft behind the first cards
  intro.classList.toggle('off', id !== 'wait');
  if (id === 'wait') { coach.classList.add('hold'); coach.classList.remove('bubble'); }
  step.enter();
  voice(id);
}

// Visitor left: put everything back the way it was for the next person.
function reset() {
  sheet.hidden = true; $('try-note').value = ''; $('try-sent').hidden = true; $('try-reply').hidden = false;
  P.closePip();
  if (!$('report').hidden) $('report-break')?.click();
  if (P.screen() === 'break') P.setScreen('work');
  P.clearRef();
  stopVoice();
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
  placeRing();
  drawIllus(now);
  requestAnimationFrame(loop);
}

// Open straight into the studio and try the camera right away (works without a click once the
// browser has been allowed to use the camera on this laptop). If it can't, the card shows a button.
go('wait');
window.__try = { go };   // for testing a single step
requestAnimationFrame(loop);
startCamera();
