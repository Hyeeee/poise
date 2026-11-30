// The VC prototype: home and grants. Everything renders from state S; clicks are handled in one place by data-act.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const view = $('#view');

const S = {
  home: { dealTab:'All', dealPage:0, rankTab:'All', rankPer:'Daily', fundTab:'Fundraising', newsPage:0, gTab:'Latest', irPage:0, years:{ 2023:true, 2024:true }, area:null, openRank:'socar', feed:0, feedOpen:false },
  g: { f:{}, open:{ sector:true }, hideClosed:true, hideViewed:false, sort:'Recent', src:{ BizInfo:true, 'K-Startup':true, Others:true }, q:'', sel:null, page:0, kwPer:'Daily', kwPage:0, tgTab:'All', tgSort:'Closing soon', tgPage:0, dismissed:new Set(), viewed:[], applied:['g19','g20','g21','g22'], doc:null },
  saved: { g1:['c1'], g8:['c2'], g2:['c1'], g26:['c3'] },
  notes: { g1:'Ask Busan Creative Center if remote teams can apply.', g8:'Need 2 more patents listed before applying.' },
  tags: { g1:['priority'], g2:['office'] },
  cols: [ { id:'c1', name:'Office options', icon:3, color:0, pub:false }, { id:'c2', name:'R&D funding', icon:2, color:1, pub:true }, { id:'c3', name:'Mobility', icon:4, color:5, pub:false } ],
  colSel: 'c1',
  savedFilters: SAVED_FILTERS.slice(),
};

/* ---------- helpers ---------- */
const logo = (id, size) => { const c = CO[id]; const ini = c.name.replace(/[^A-Za-z0-9]/g, '').slice(0, id === '42dot' ? 2 : 1); return `<span class="logo-c" style="background:${COLORS[c.c]}${size ? `;width:${size}px;height:${size}px` : ''}">${id === '42dot' ? '42' : ini}</span>`; };
const spark = (arr, up) => { const w = 64, h = 24, mx = Math.max(...arr), mn = Math.min(...arr); const pts = arr.map((v, i) => [i * w / (arr.length - 1), h - 3 - (v - mn) / (mx - mn || 1) * (h - 6)]); const col = up ? 'var(--up)' : 'var(--dn)'; return `<svg class="spark" viewBox="0 0 ${w} ${h}"><path d="M${pts.map(p => p.join(',')).join('L')}" fill="none" stroke="${col}" stroke-width="1.5"/></svg>`; };
const dchip = g => { const d = g.dday; const cls = d < 0 ? 'dx' : d <= 10 ? 'dr' : d <= 20 ? 'dy' : 'dg'; return `<span class="chip d ${cls}">${d < 0 ? 'Closed' : 'D-' + d}</span>`; };
const orgChip = o => `<span class="chip"><i class="o" style="background:${ORGS[o] || '#888'}"></i>${esc(o)}</span>`;
const gChips = g => `<div class="chips">${dchip(g)}<span class="chip tag">${esc(g.tag)}</span>${orgChip(g.org)}</div>`;
const G = id => GRANTS.find(g => g.id === id);
const ICON = { save:'<svg viewBox="0 0 16 16"><path d="M2 4.5A1.5 1.5 0 013.5 3h3l1.5 1.5h4.5A1.5 1.5 0 0114 6v5.5a1.5 1.5 0 01-1.5 1.5h-9A1.5 1.5 0 012 11.5z" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8 6.5v4M6 8.5h4" stroke="currentColor" stroke-width="1.3"/></svg>', saved:'<svg viewBox="0 0 16 16"><path d="M2 4.5A1.5 1.5 0 013.5 3h3l1.5 1.5h4.5A1.5 1.5 0 0114 6v5.5a1.5 1.5 0 01-1.5 1.5h-9A1.5 1.5 0 012 11.5z" fill="currentColor"/></svg>', x:'<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.4"/></svg>', chev:'<svg viewBox="0 0 7 10"><path d="M1.5 1l4 4-4 4"/></svg>', dots:'<svg width="14" height="14" viewBox="0 0 16 16"><circle cx="8" cy="3" r="1.3" fill="currentColor"/><circle cx="8" cy="8" r="1.3" fill="currentColor"/><circle cx="8" cy="13" r="1.3" fill="currentColor"/></svg>', down:'<svg width="8" height="6" viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>' };
const sel = (key, val, opts) => `<span class="sel"><button data-act="sel" data-key="${key}">${val} ${ICON.down}</button><div class="dd-p">${opts.map(o => `<button class="${o === val ? 'on' : ''}" data-act="pick" data-key="${key}" data-val="${o}">${o}</button>`).join('')}</div></span>`;

function toast(msg, undo) {
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `<span>${msg}</span>${undo ? '<button>Undo</button>' : ''}`;
  $('#toasts').append(t);
  if (undo) t.querySelector('button').onclick = () => { undo(); kill(); };
  const kill = () => { t.classList.add('out'); setTimeout(() => t.remove(), 250); };
  setTimeout(kill, undo ? 5000 : 2600);
}
const closePops = except => { $$('.dd.open, .sel.open').forEach(d => d !== except && d.classList.remove('open')); $$('.dd-p.open').forEach(p => p !== except && p.classList.remove('open')); $('.pop-save')?.remove(); };

/* ---------- ticker ---------- */
function renderTicker() {
  const one = TICKER.map(t => `<div class="tk" data-act="round" data-val="${t.r}"><div><small>${t.r}</small><b>${t.n} items</b><i class="${t.yoy >= 0 ? 'up' : 'dn'}">${t.yoy >= 0 ? '+' : ''}${t.yoy}% YoY</i></div>${spark(t.yoy >= 0 ? [2,4,3,5,4,6,7,9] : [9,7,8,6,6,4,5,3], t.yoy >= 0)}</div>`).join('');
  $('#tkTrack').innerHTML = one + one;
}

/* ---------- home ---------- */
function chartSVG() {
  const W = 600, H = 170, pad = 6, ys = Object.keys(INV).filter(y => S.home.years[y]);
  const mul = S.home.area ? AREA_SPLIT[S.home.area] : 1;
  const all = ys.flatMap(y => INV[y].map(v => v * mul)); const mx = Math.max(...all, .01) * 1.1, mn = Math.min(...all, 0) * .9;
  const X = i => pad + i * (W - pad * 2) / 11, Y = v => H - 18 - (v - mn) / (mx - mn) * (H - 30);
  const line = (y, col, fill) => { const p = INV[y].map((v, i) => [X(i), Y(v * mul)]); const d = 'M' + p.map(q => q.join(',')).join('L');
    return (fill ? `<path d="${d}L${X(11)},${H - 18}L${X(0)},${H - 18}Z" fill="url(#gf${y})" opacity=".9"/>` : '') + `<path class="ln" d="${d}" fill="none" stroke="${col}" stroke-width="${y == 2024 ? 2 : 1.5}" ${y == 2023 ? 'stroke-dasharray="0"' : ''}/>`; };
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" id="chartSvg">
    <defs><linearGradient id="gf2023" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b93a1" stop-opacity=".35"/><stop offset="1" stop-color="#8b93a1" stop-opacity="0"/></linearGradient><linearGradient id="gf2024" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef5350" stop-opacity=".18"/><stop offset="1" stop-color="#ef5350" stop-opacity="0"/></linearGradient></defs>
    <line x1="0" x2="${W}" y1="${H - 18}" y2="${H - 18}" stroke="var(--line2)"/>
    ${months.map((m, i) => i % 2 === 0 ? `<text x="${X(i)}" y="${H - 3}" fill="var(--tx3)" font-size="10" text-anchor="${i ? 'middle' : 'start'}">${m}</text>` : '').join('')}
    ${S.home.years[2023] ? line(2023, '#8b93a1', true) : ''}${S.home.years[2024] ? line(2024, '#ef5350', true) : ''}
    <line id="hov" y1="4" y2="${H - 18}" stroke="var(--tx3)" stroke-dasharray="3 3" opacity="0"/>
    ${ys.map(y => `<circle id="hd${y}" r="4.5" fill="${y == 2024 ? '#ef5350' : '#8b93a1'}" stroke="var(--panel)" stroke-width="2" opacity="0"/>`).join('')}
    <rect width="${W}" height="${H}" fill="transparent" id="chartHit"/>
  </svg><div class="tip" id="tip"></div>`;
}
function bindChart() {
  const svg = $('#chartSvg'); if (!svg) return; const tip = $('#tip'); const W = 600, H = 170, pad = 6;
  const ys = Object.keys(INV).filter(y => S.home.years[y]); const mul = S.home.area ? AREA_SPLIT[S.home.area] : 1;
  const all = ys.flatMap(y => INV[y].map(v => v * mul)); const mx = Math.max(...all, .01) * 1.1, mn = Math.min(...all, 0) * .9;
  const X = i => pad + i * (W - pad * 2) / 11, Y = v => H - 18 - (v - mn) / (mx - mn) * (H - 30);
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  $('#chartHit').onmousemove = e => {
    const r = svg.getBoundingClientRect(); const fx = (e.clientX - r.left) / r.width * W; const i = Math.max(0, Math.min(11, Math.round((fx - pad) / ((W - pad * 2) / 11))));
    $('#hov').setAttribute('x1', X(i)); $('#hov').setAttribute('x2', X(i)); $('#hov').setAttribute('opacity', 1);
    let top = H;
    ys.forEach(y => { const c = $('#hd' + y); c.setAttribute('cx', X(i)); c.setAttribute('cy', Y(INV[y][i] * mul)); c.setAttribute('opacity', 1); top = Math.min(top, Y(INV[y][i] * mul)); });
    tip.innerHTML = `<b>${months[i]}</b>${ys.map(y => `<div><span style="color:${y == 2024 ? '#ef7f7d' : '#a7aebb'}">${y}</span> $${(INV[y][i] * mul).toFixed(2)}B</div>`).join('')}`;
    tip.style.left = (X(i) / W * r.width) + 'px'; tip.style.top = (top / H * r.height) + 'px'; tip.classList.add('on');
  };
  $('#chartHit').onmouseleave = () => { tip.classList.remove('on'); $('#hov').setAttribute('opacity', 0); ys.forEach(y => $('#hd' + y).setAttribute('opacity', 0)); };
}
const invTotal = () => { const mul = S.home.area ? AREA_SPLIT[S.home.area] : 1; const t = INV[2024].reduce((a, b) => a + b, 0) * mul; const p = INV[2023].reduce((a, b) => a + b, 0) * mul; return { t, ch: Math.round((t / p - 1) * 100), cases: Math.round(324 * mul) }; };

function dealsHTML() {
  const t = S.home.dealTab; const list = DEALS.filter(d => t === 'All' || d.round === t); const pages = Math.max(1, Math.ceil(list.length / 5)); S.home.dealPage %= pages;
  const rows = list.slice(S.home.dealPage * 5, S.home.dealPage * 5 + 5);
  return `<div class="fade-swap">${rows.length ? rows.map(d => { const c = CO[d.co]; return `<div class="deal"><div class="d">${d.d}<a href="#home" data-act="toast" data-val="Press release opened in a new tab">Press Release</a></div>${logo(d.co)}<div class="nm"><b>${c.name}</b><span>${c.sub}</span><p>${c.desc}</p></div><div class="kv"><small>Industry</small><b>${c.ind}</b></div><div class="kv"><small>Funding Round</small><b>${d.round}</b></div><div class="kv"><small>Amount Raised</small><b>${d.amt}</b></div><div class="kv"><small>Investor</small><b>${d.inv}</b></div><button class="btn" data-act="co" data-id="${d.co}">View Profile</button></div>`; }).join('') : `<div class="empty">No ${t} deals this week. Try another round.</div>`}</div>
    <div class="pager"><button data-act="dealNext"><svg width="12" height="12" viewBox="0 0 16 16"><path d="M13 8a5 5 0 11-1.5-3.5M13 2v3h-3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>View Next Page <em>${S.home.dealPage + 1} / ${pages}</em></button></div>`;
}
function rankHTML() {
  const t = S.home.rankTab; let list = COMPANIES.slice(0, 10).filter(c => t === 'All' || c.type === t);
  if (S.home.rankPer !== 'Daily') list = [...list].sort((a, b) => (S.home.rankPer === 'Weekly' ? a.name.length - b.name.length : b.raised.length - a.raised.length));
  return `<div class="rank fade-swap">${list.length ? list.map((c, i) => { const up = c.trend.at(-1) >= c.trend[0]; return `<div class="rk ${S.home.openRank === c.id ? 'open' : ''}" data-act="rk" data-id="${c.id}"><span>${i + 1}</span>${logo(c.id)}<div><b>${c.name}${c.newT ? '<span class="new">NEW</span>' : ''}</b><small>${c.sub}</small></div>${spark(c.trend, up)}<div class="rk-news"><em>News</em><span>${c.news}</span><span>1 day ago</span></div></div>`; }).join('') : '<div class="empty">No companies in this group today.</div>'}</div>`;
}
function newsHTML() {
  const pages = Math.ceil(NEWS.length / 4); const rows = NEWS.slice(S.home.newsPage * 4, S.home.newsPage * 4 + 4);
  return `<div class="news fade-swap">${rows.map(n => `<div class="nw" data-act="co" data-id="${n.co}"><small>${n.d}</small><h4>${n.t}</h4><p>${n.p}</p><div class="chips"><span class="chip"><i class="o" style="background:${COLORS[CO[n.co].c]}"></i>${CO[n.co].name}</span><span class="chip tag">${n.tag}</span></div></div>`).join('')}</div>
    <div class="pager"><button data-act="newsNext"><svg width="12" height="12" viewBox="0 0 16 16"><path d="M13 8a5 5 0 11-1.5-3.5M13 2v3h-3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>View Next Page <em>${S.home.newsPage + 1} / ${pages}</em></button></div>`;
}
function homeGrantsHTML() {
  const list = GRANTS.filter(g => g.dday >= 0).sort((a, b) => S.home.gTab === 'Latest' ? b.posted.localeCompare(a.posted) : b.pop - a.pop).slice(0, 4);
  return `<div class="glist2 fade-swap">${list.map(g => `<div class="gi" data-act="openGrant" data-id="${g.id}"><h4>${esc(g.title)}</h4><small>Posted on ${g.posted} · Application deadline ${g.due} · Views ${g.views}</small>${gChips(g)}</div>`).join('')}</div>`;
}
function irHTML() {
  const rows = IR.slice(S.home.irPage * 4, S.home.irPage * 4 + 4);
  return `<div class="ir fade-swap">${rows.map(r => `<div class="ir-c" data-act="co" data-id="${r.co}"><div class="hd">${logo(r.co, 26)}<b>${CO[r.co].name}</b></div><p>Raising ${r.round} · $${r.goal}M target</p><div class="bar"><i style="width:${r.pct}%"></i></div><div class="meta"><span>${r.pct}% committed</span><span>${r.days} days left</span></div></div>`).join('')}</div>`;
}
function fundHTML() {
  return `<div class="rank fade-swap">${TOPFUND[S.home.fundTab].map(([id, a, s], i) => `<div class="fund" data-act="co" data-id="${id}"><span>${i + 1}</span>${logo(id)}<div><b>${CO[id].name}</b><br><small class="dim">${CO[id].sub}</small></div><div class="r"><b>${a}</b><small>${s}</small></div></div>`).join('')}</div>`;
}
function renderHome() {
  const h = S.home, it = invTotal();
  view.innerHTML = `<div class="home">
  <div class="col">
    <section class="card inv">
      <div><div style="display:flex;align-items:center"><h3>Investment in Korean Startups${h.area ? ` <span class="chip tag" style="margin-left:6px;cursor:pointer" data-act="area" data-val="${h.area}">${h.area} ✕</span>` : ''}</h3><button class="mut" style="margin-left:auto;font-size:11.5px" data-act="toast" data-val="Downloaded investment_2024.csv">Download ↓</button></div>
        <div class="big" id="big">$${it.t.toFixed(2)} billion <small class="${it.ch >= 0 ? 'up' : 'dn'}">${it.ch >= 0 ? '+' : ''}${it.ch}% YoY</small></div><small class="dim">Total ${it.cases} cases</small>
        <div class="chart" id="chart">${chartSVG()}</div>
        <div class="legend"><button class="${h.years[2023] ? 'on' : ''}" data-act="year" data-val="2023"><i style="background:#8b93a1"></i>2023</button><button class="${h.years[2024] ? 'on' : ''}" data-act="year" data-val="2024"><i style="background:#ef5350"></i>2024</button></div>
      </div>
      <div><h3>Top 6 Investment Areas</h3><small class="dim">Click an area to filter the chart</small><div style="margin-top:8px">${AREAS.map(a => `<div class="area ${h.area === a.n ? 'on' : ''}" data-act="area" data-val="${a.n}"><i class="dot" style="background:${a.c}"></i><b>${a.n}</b><span>${a.deals} deals</span><small class="${a.ch >= 0 ? 'up' : 'dn'}">${a.ch >= 0 ? '▲' : '▼'} ${Math.abs(a.ch).toFixed(1)}%</small></div>`).join('')}</div></div>
    </section>
    <section class="card"><div class="feed"><span class="fd-t" id="fdT">${FEED[h.feed][0]}</span><div class="fd-m" id="fdM"><div>${logo(FEED[h.feed][1], 20)}<a href="#home" data-act="co" data-id="${FEED[h.feed][1]}">${CO[FEED[h.feed][1]].name}</a> ${FEED[h.feed][2]}</div></div><button class="tgl" data-act="feed" aria-label="Show recent activity">${ICON.down}</button></div>
      <div class="feed-list ${h.feedOpen ? 'open' : ''}">${FEED.map(f => `<div><span>${f[0]}</span><span><a href="#home" data-act="co" data-id="${f[1]}" style="color:var(--acc2)">${CO[f[1]].name}</a> ${f[2]}</span></div>`).join('')}</div></section>
    <section class="card"><div class="card-h"><h2>Based on Your Interest</h2><a class="more" href="#home" data-act="toast" data-val="Opening all investment deals">View All Investment Deals ›</a></div>
      <div class="tabs">${['All', ...ROUNDS].map(r => `<button class="${h.dealTab === r ? 'on' : ''}" data-act="dealTab" data-val="${r}">${r}</button>`).join('')}</div>
      <div id="deals">${dealsHTML()}</div></section>
    <section class="card"><div class="card-h"><h2>Companies in IR</h2><span class="more"><button class="icon-b" data-act="irPrev">‹</button><button class="icon-b" data-act="irNext">›</button></span></div><div id="ir">${irHTML()}</div></section>
    <section class="card"><div class="card-h"><h2>Suggested for You</h2></div><div id="news">${newsHTML()}</div></section>
    <section class="card"><div class="card-h"><h2>Grants</h2><a class="more" href="#grants/explore">View All Grant Programs ›</a></div>
      <div class="gstat"><button data-act="gstat" data-val="open"><small>Currently available</small><b>2,238 cases</b></button><button data-act="gstat" data-val="soon"><small>Due to close this month</small><b>1,107 cases</b></button><button data-act="gstat" data-val="new"><small>Newly registered</small><b>168 cases</b></button></div>
      <div class="pills">${['Latest','Popularity'].map(t => `<button class="${h.gTab === t ? 'on' : ''}" data-act="gTab" data-val="${t}">${t === 'Latest' ? 'Latest Registration' : t}</button>`).join('')}</div>
      <div id="hg">${homeGrantsHTML()}</div></section>
  </div>
  <div class="col">
    <section class="card"><div class="card-h"><h2>Top Viewed Companies</h2>${sel('rankPer', h.rankPer, ['Daily','Weekly','Monthly'])}</div>
      <div class="tabs">${['All','Startup','Accelerator','Venture Capital','Private Equity Firm'].map(r => `<button class="${h.rankTab === r ? 'on' : ''}" data-act="rankTab" data-val="${r}">${r}</button>`).join('')}</div>
      <div id="rank">${rankHTML()}</div></section>
    <section class="card"><div class="card-h"><h2>Top Fundraising</h2>${sel('fundPer', 'Daily', ['Daily','Weekly','Monthly'])}<a class="more" href="#home" data-act="toast" data-val="Opening the full ranking">View All ›</a></div>
      <div class="tabs">${['Fundraising','Capital Deployment'].map(r => `<button class="${h.fundTab === r ? 'on' : ''}" data-act="fundTab" data-val="${r}">${r}</button>`).join('')}</div>
      <div id="fund">${fundHTML()}</div></section>
  </div></div>`;
  bindChart();
}
let feedTimer;
function startFeed() {
  clearInterval(feedTimer);
  feedTimer = setInterval(() => {
    const m = $('#fdM'); if (!m) return; S.home.feed = (S.home.feed + 1) % FEED.length; const f = FEED[S.home.feed];
    const old = m.firstElementChild; const nw = document.createElement('div'); nw.className = 'in'; nw.innerHTML = `${logo(f[1], 20)}<a href="#home" data-act="co" data-id="${f[1]}">${CO[f[1]].name}</a> ${f[2]}`;
    m.append(nw); requestAnimationFrame(() => { old.classList.add('out'); nw.classList.remove('in'); }); setTimeout(() => old.remove(), 500); $('#fdT').textContent = f[0];
  }, 3200);
}

/* ---------- company drawer ---------- */
function openCompany(id) {
  const c = CO[id]; const deals = DEALS.filter(d => d.co === id);
  const related = COMPANIES.filter(x => x.ind === c.ind && x.id !== id).slice(0, 3);
  const grants = GRANTS.filter(g => g.dday >= 0 && (g.sector.split(' ')[0] === c.ind.split(' ')[0] || g.tag.includes(c.ind.split(' ')[0]))).slice(0, 3);
  const gs = grants.length ? grants : GRANTS.filter(g => g.dday >= 0).slice(5, 8);
  const rounds = [['Seed',8],['Series A',22],['Series B',46],['Series C',70],['Series D',100]];
  $('#dwIn').innerHTML = `<div class="dw-top"><span>Company profile</span><button class="icon-b x" data-act="closeDrawer" aria-label="Close">${ICON.x}</button></div>
    <div class="co-h">${logo(id)}<div><h2>${c.name}</h2><p>${c.desc}</p></div><button class="btn" style="margin-left:auto" data-act="follow" data-id="${id}">+ Follow</button></div>
    <div class="kvs"><div><small>Industry</small><b>${c.ind}</b></div><div><small>Latest round</small><b>${c.round}</b></div><div><small>Total raised</small><b>${c.raised}</b></div><div><small>Employees</small><b>${c.emp}</b></div></div>
    <div class="sec"><h3>Funding history <small>$M, cumulative</small></h3><div class="rounds">${rounds.map(([r, v], i) => `<div><i style="height:${v * .8}px;animation-delay:${i * 60}ms"></i>${r}</div>`).join('')}</div></div>
    <div class="sec"><h3>Investors</h3>${c.inv.split(' +')[0] ? [c.inv.split(' +')[0], 'Kakao Ventures', 'Altos Ventures'].map(n => `<div class="row-l"><span class="logo-c" style="background:#3a4250;width:24px;height:24px;font-size:10px">${n[0]}</span><b>${n}</b><small>Lead · ${c.round}</small></div>`).join('') : ''}</div>
    <div class="sec"><h3>Deals <small>${deals.length || 1}</small></h3>${(deals.length ? deals : [{ d:'Jan 12, 2024', round:c.round, amt:c.raised }]).map(d => `<div class="row-l"><b>${d.round} · ${d.amt}</b><small>${d.d}</small></div>`).join('')}</div>
    <div class="sec"><h3>Grants that fit ${c.name} <small>from Grants</small></h3>${gs.map(g => `<div class="row-l" data-act="openGrant" data-id="${g.id}">${dchip(g)}<b>${esc(g.title)}</b></div>`).join('')}</div>
    <div class="sec"><h3>Similar companies</h3>${(related.length ? related : COMPANIES.slice(0, 3).filter(x => x.id !== id)).map(r => `<div class="row-l" data-act="co" data-id="${r.id}">${logo(r.id, 24)}<b>${r.name}</b><small>${r.round}</small></div>`).join('')}</div>`;
  $('#drawer').scrollTop = 0; $('#drawer').classList.add('on'); $('#scrim').classList.add('on');
}
const closeDrawer = () => { $('#drawer').classList.remove('on'); $('#scrim').classList.remove('on'); };

/* ---------- grants: filtering ---------- */
const fCount = () => Object.values(S.g.f).reduce((a, v) => a + v.length, 0);
function filtered() {
  const g = S.g, q = g.q.trim().toLowerCase();
  let list = GRANTS.filter(x => !g.dismissed.has(x.id) && g.src[x.source]);
  if (g.hideClosed) list = list.filter(x => x.dday >= 0);
  if (g.hideViewed) list = list.filter(x => !g.viewed.includes(x.id) || x.id === g.sel);
  for (const [k, vals] of Object.entries(g.f)) if (vals.length) list = list.filter(x => vals.includes(x[k]));
  if (q) { const terms = q.split(/\s+and\s+/); list = list.filter(x => terms.every(t => (x.title + ' ' + x.tag + ' ' + x.org + ' ' + x.sector + ' ' + x.region).toLowerCase().includes(t.trim()))); }
  if (g.sort === 'Recent') list.sort((a, b) => b.posted.localeCompare(a.posted) || a.id.localeCompare(b.id));
  if (g.sort === 'Closing soon') list.sort((a, b) => (a.dday < 0) - (b.dday < 0) || a.dday - b.dday);
  if (g.sort === 'Most viewed') list.sort((a, b) => b.views - a.views);
  return list;
}
const BASE_TOTAL = { BizInfo:54210, 'K-Startup':35478, Others:80335 };
function totalText(n) {
  if (!fCount() && !S.g.q && S.g.src.BizInfo && S.g.src['K-Startup'] && S.g.src.Others && S.g.hideClosed && !S.g.hideViewed) return '170,023';
  const scale = Object.entries(S.g.src).reduce((a, [k, on]) => a + (on ? BASE_TOTAL[k] : 0), 0) / 170023;
  return Math.max(n, Math.round(n * 5669 * scale * (S.g.q ? .02 : 1) / Math.max(1, fCount() * 3))).toLocaleString();
}

function filterHTML() {
  const g = S.g;
  return `<aside class="card filter"><div class="fh"><h3>Filter</h3><button data-act="fReset">Reset ↺</button></div>
    <button class="fbtn" data-act="fSave" ${fCount() ? '' : 'disabled'}><svg width="13" height="13" viewBox="0 0 16 16"><path d="M3 2h8l2 2v10H3z" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>Save Filters<span class="ar">›</span></button>
    <span class="sel" style="display:block"><button class="fbtn" data-act="sel" data-key="loadF"><svg width="13" height="13" viewBox="0 0 16 16"><path d="M2 3h12l-5 6v5l-2-1V9z" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>Load Saved Filters<span class="ar">›</span></button><div class="dd-p" style="width:100%">${S.savedFilters.map((s, i) => `<button data-act="loadF" data-val="${i}">${esc(s.name)}</button>`).join('')}</div></span>
    ${Object.entries(G_FILTERS).map(([grp, secs]) => `<div class="fgrp"><small>${grp}${grp === 'Program Details' ? '<em>Saveable</em>' : ''}</small>${Object.entries(secs).map(([k, [label, opts]]) => { const on = g.f[k] || []; return `<div class="fsec ${g.open[k] ? 'open' : ''}"><button data-act="fOpen" data-key="${k}">${label}${on.length ? `<span class="n">${on.length}</span>` : ''}${ICON.chev}</button><div class="opts-l"><div>${opts.map(o => `<label class="ck"><input type="checkbox" data-act="fck" data-key="${k}" data-val="${o}" ${on.includes(o) ? 'checked' : ''}>${o}<small>${GRANTS.filter(x => x[k] === o).length}</small></label>`).join('')}</div></div></div>`; }).join('')}</div>`).join('')}
  </aside>`;
}
function listHTML() {
  const g = S.g, list = filtered(); const per = 8; const pages = Math.max(1, Math.ceil(list.length / per)); g.page = Math.min(g.page, pages - 1);
  const rows = list.slice(g.page * per, g.page * per + per);
  const chips = Object.entries(g.f).flatMap(([k, vs]) => vs.map(v => `<span class="chip" data-act="fck" data-key="${k}" data-val="${v}">${v} ✕</span>`));
  if (g.q) chips.unshift(`<span class="chip" data-act="clearQ">“${esc(g.q)}” ✕</span>`);
  const sugg = GRANTS.filter(x => x.dday >= 0 && !g.dismissed.has(x.id) && x.id !== g.sel).sort((a, b) => b.pop - a.pop).slice(0, 5);
  const row = x => `<div class="g ${g.sel === x.id ? 'sel' : ''} ${g.viewed.includes(x.id) ? 'viewed' : ''}" data-act="openGrant" data-id="${x.id}"><div class="main"><h4><span>${esc(x.title)}</span>${x.ad ? '<i class="ad">AD</i>' : ''}${x.nw ? '<i class="new">NEW</i>' : ''}</h4><div class="meta">Posted on ${x.posted} · Application deadline ${x.due} · Views ${x.views}</div>${gChips(x)}</div>${x.ad ? '<small class="dim" style="align-self:flex-start;font-size:11px">Advertising inquiries ↗</small>' : `<div class="acts ${S.saved[x.id]?.length ? 'keep' : ''}"><button class="sq-b ${S.saved[x.id]?.length ? 'on' : ''}" data-act="save" data-id="${x.id}">${S.saved[x.id]?.length ? ICON.saved : ICON.save}${S.saved[x.id]?.length ? 'Saved' : 'Save'}</button><button class="sq-b" data-act="dismiss" data-id="${x.id}">${ICON.x}Dismiss</button></div>`}</div>`;
  return `<section class="card glist"><div class="gl-h"><h2>Total Grants Available <em>${totalText(list.length)}</em></h2>${sel('sort', g.sort, ['Recent','Closing soon','Most viewed'])}<div class="r"><label class="cb"><input type="checkbox" data-act="hideClosed" ${g.hideClosed ? 'checked' : ''}>Hide Closed</label><label class="cb"><input type="checkbox" data-act="hideViewed" ${g.hideViewed ? 'checked' : ''}>Hide Viewed</label></div></div>
    <div class="src">${[['BizInfo','#ef4444'],['K-Startup','#e5e7eb'],['Others','#9ca3af']].map(([s, c]) => `<button class="${g.src[s] ? '' : 'off'}" data-act="src" data-val="${s}"><i class="sq" style="background:${c}"></i>${s} <b>${BASE_TOTAL[s].toLocaleString()}</b></button>`).join('')}<button class="btn" data-act="toast" data-val="Grant registration form opened">Register</button></div>
    ${chips.length ? `<div class="actf">${chips.join('')}</div>` : ''}
    <div id="rows" class="fade-swap">${rows.length ? rows.slice(0, 5).map(row).join('') + (g.page === 0 && !g.q && !fCount() ? `<div class="sugg"><h3>Suggestions Based on Your Activity</h3><div class="sugg-row">${sugg.map(x => `<div class="sg" data-act="openGrant" data-id="${x.id}"><b>${esc(x.title)}</b><div class="chips">${dchip(x)}<span class="chip tag">${esc(x.tag)}</span></div></div>`).join('')}</div></div>` : '') + rows.slice(5).map(row).join('')
      : `<div class="empty"><p>No grants match these filters.</p><button class="btn" data-act="fReset">Clear filters</button></div>`}</div>
    <div class="pager">${pages > 1 ? Array.from({ length: pages }, (_, i) => `<button data-act="page" data-val="${i}" style="${i === g.page ? 'color:var(--acc2);font-weight:600' : ''}">${i + 1}</button>`).join('') : ''}</div></section>`;
}
function sideHTML() {
  const g = S.g, kw = TRENDING[g.kwPer].slice(g.kwPage * 5, g.kwPage * 5 + 5);
  const cats = { All: () => true, Space: x => x.support === 'Office Space', Employment: x => x.goal === 'Hiring', Loans: x => x.support === 'Loan', Education: x => x.support === 'Mentoring', 'R&D funding': x => x.goal === 'R&D' };
  let tg = GRANTS.filter(x => x.dday >= 0 && cats[g.tgTab](x)); tg.sort((a, b) => g.tgSort === 'Closing soon' ? a.dday - b.dday : b.pop - a.pop);
  const tgp = Math.max(1, Math.ceil(tg.length / 5)); g.tgPage %= tgp; tg = tg.slice(g.tgPage * 5, g.tgPage * 5 + 5);
  return `<div class="side-r"><section class="card"><div class="card-h"><h2>Trending Keywords</h2></div><div class="tabs">${Object.keys(TRENDING).map(p => `<button class="${g.kwPer === p ? 'on' : ''}" data-act="kwPer" data-val="${p}">${p}</button>`).join('')}</div>
      <div class="fade-swap" style="padding:6px 0">${kw.map(([k, d], i) => `<div class="kw" data-act="kw" data-val="${k}"><span>${g.kwPage * 5 + i + 1}</span><b>${k}</b><small class="${d > 0 ? 'up' : d < 0 ? 'dn' : 'dim'}">${d > 0 ? '▲ ' + d : d < 0 ? '▼ ' + -d : '–'}</small></div>`).join('')}</div>
      <div class="mini-p"><button data-act="kwPage" data-val="-1">‹</button>View more ${g.kwPage + 1} / 2<button data-act="kwPage" data-val="1">›</button></div></section>
    <section class="card"><div class="card-h"><h2>Top Grants</h2>${sel('tgSort', g.tgSort, ['Closing soon','Most viewed'])}</div><div class="tabs">${Object.keys(cats).map(c => `<button class="${g.tgTab === c ? 'on' : ''}" data-act="tgTab" data-val="${c}">${c}</button>`).join('')}</div>
      <div class="fade-swap" style="padding:6px 0">${tg.length ? tg.map((x, i) => `<div class="tg" data-act="openGrant" data-id="${x.id}"><span>${g.tgPage * 5 + i + 1}</span><div><b>${esc(x.title)}</b><div class="chips">${dchip(x)}<span class="chip tag">${esc(x.tag)}</span></div></div></div>`).join('') : '<div class="empty">Nothing open in this category.</div>'}</div>
      <div class="mini-p"><button data-act="tgPage" data-val="-1">‹</button>View More ${g.tgPage + 1} / ${tgp}<button data-act="tgPage" data-val="1">›</button></div></section></div>`;
}
const DOCS = [['PDF','#ef4444','Program notice','1.2 MB'],['HWP','#3b82f6','Application form','240 KB'],['XLS','#22c55e','Budget template','88 KB']];
function detailHTML() {
  const x = G(S.g.sel); if (!x) return '';
  const saved = S.saved[x.id]?.length, applied = S.g.applied.includes(x.id);
  const reg = x.region === 'Nationwide' ? 'South Korea' : `the ${x.region} area`;
  return `<section class="card detail" id="detail"><div class="dt-top"><button data-act="closeGrant">‹ Close</button><span class="sp"></span><button data-act="copyLink">⧉ Copy link</button><button data-act="toast" data-val="Opened in a new tab">↗ Open in new tab</button></div>
    <div class="dt-body"><div class="dt-h"><div style="flex:1;min-width:0"><h2>${esc(x.title)}</h2><div class="meta dim" style="font-size:11.5px;margin-bottom:8px">Posted on ${x.posted} · Application deadline ${x.due} · Views ${x.views + 1}</div>${gChips(x)}</div>
      <div class="acts"><button class="sq-b ${saved ? 'on' : ''}" data-act="save" data-id="${x.id}">${saved ? ICON.saved : ICON.save}${saved ? 'Saved' : 'Save'}</button><button class="sq-b" data-act="dismiss" data-id="${x.id}">${ICON.x}Dismiss</button></div></div>
      <div class="period"><div class="p1">Application Period<b>${x.posted} to ${x.due}</b></div><div class="status ${x.dday < 0 ? 'closed' : ''}"><i></i>${x.dday < 0 ? 'Applications are closed for this round.' : `Applications are currently open. ${x.dday} days remaining until the deadline.`}</div></div>
      <div class="dt-sec"><h3>Eligibility</h3><ul><li>${x.stage === 'Pre startup' ? 'Teams preparing to register a business' : `Startups ${x.stage.toLowerCase()} since founding`} in ${x.sector}, planning to grow or relocate in ${reg}.</li><li>Applicant type ${x.applicant.toLowerCase()}, with a registered business in South Korea.</li><li>Teams seeking ${x.support.toLowerCase()} support through local programs.</li></ul>
      <h3>Not eligible for support</h3><ul><li>Companies with no intent to operate in ${reg}.</li><li>Businesses in restricted sectors (gambling, adult entertainment, weapons) as defined by SME regulations.</li><li>Startups with overdue taxes or records of grant misuse in the past 3 years.</li></ul>
      <h3>Support details</h3><ul><li>${x.support}, ${x.max.replace('Up to','up to').replace('Over','over')} per team.</li><li>Business services with access to legal, accounting, branding and marketing consultations.</li><li>Priority invitations to pitch days, networking events and demo showcases hosted by ${esc(x.org)}.</li></ul>
      <h3>Documents</h3><div class="docs">${DOCS.map(([t, c, n, s], i) => `<div class="doc" data-act="doc" data-val="${i}"><span class="ft" style="background:${c}">${t}</span>${n}<small>${S.g.doc === i ? 'Hide preview' : 'Preview · ' + s}</small></div>${S.g.doc === i ? `<div class="preview"><h5>${n}</h5><small>${esc(x.title)}</small><div class="ln" style="width:92%"></div><div class="ln" style="width:80%"></div><div class="ln" style="width:86%"></div><div class="ln" style="width:60%"></div><div class="ln" style="width:90%"></div><div class="ln" style="width:72%"></div></div>` : ''}`).join('')}</div></div></div>
    <div class="dt-foot"><button class="btn pri" data-act="apply" data-id="${x.id}" ${x.dday < 0 || applied ? 'disabled style="opacity:.55"' : ''}>${applied ? 'Applied ✓' : x.dday < 0 ? 'Closed' : 'Apply'}</button><button class="btn" data-act="copyLink">Share</button></div></section>`;
}
function renderExplore() {
  const g = S.g;
  $('#gBody').innerHTML = `<div class="explore ${g.sel ? 'split' : ''}">${filterHTML()}<div id="gl">${listHTML()}</div>${g.sel ? detailHTML() : sideHTML()}</div>`;
}
function refreshList() { $('#gl').innerHTML = listHTML(); const f = $('.filter'); const st = f.scrollTop; f.outerHTML = filterHTML(); $('.filter').scrollTop = st; }

/* ---------- grants: activity + collections ---------- */
const aItem = x => `<div class="ai" data-act="openGrant" data-id="${x.id}"><h4>${esc(x.title)}</h4><small>Posted on ${x.posted} · Application deadline ${x.due} · Views ${x.views}</small>${gChips(x)}</div>`;
function renderActivity() {
  const viewed = S.g.viewed.map(G).filter(Boolean).reverse(); const vd = viewed.length ? viewed : [G('g15'), G('g16'), G('g17'), G('g18')];
  const dis = [...S.g.dismissed].map(G);
  $('#gBody').innerHTML = `<div class="act-w fade-swap">
    <section class="card"><div class="card-h"><h2>Saved Filters</h2>${sel('sfSort', 'Latest', ['Latest','Name'])}</div><div class="two">${S.savedFilters.map((s, i) => `<div class="sf"><div class="sf-h"><svg width="14" height="14" viewBox="0 0 16 16"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M11 11l3.5 3.5" stroke="currentColor" stroke-width="1.6"/></svg><b>${esc(s.name)}</b><span class="sel dots"><button class="icon-b" data-act="sel" data-key="sf${i}">${ICON.dots}</button><div class="dd-p" style="left:auto;right:0"><button data-act="loadF" data-val="${i}">Apply in Explore</button><button data-act="delF" data-val="${i}">Delete</button></div></span></div><dl>${Object.entries(s.f).map(([k, v]) => `<dt>${Object.values(G_FILTERS).flatMap(Object.entries).find(([kk]) => kk === k)[1][0]}</dt><dd>${v.join(' / ')}</dd>`).join('')}</dl><button class="btn" data-act="loadF" data-val="${i}">Apply filter</button></div>`).join('') || '<div class="empty">No saved filters yet.</div>'}</div></section>
    <section class="card"><div class="card-h"><h2>Recently Viewed Programs</h2>${sel('rvSort', 'Latest', ['Latest','Closing soon'])}</div><div class="two">${vd.slice(0, 6).map(aItem).join('')}</div></section>
    <section class="card"><div class="card-h"><h2>Submitted Applications</h2></div><div class="two">${S.g.applied.map(G).map(aItem).join('')}</div></section>
    <section class="card"><div class="card-h"><h2>Dismissed Grants</h2><small class="dim">Hidden from Explore</small></div>${dis.length ? `<div class="two">${dis.map(x => `<div class="ai"><h4>${esc(x.title)}</h4><small>Dismissed this session</small><button class="btn" data-act="restore" data-id="${x.id}">Restore</button></div>`).join('')}</div>` : '<div class="empty">Nothing dismissed. Dismissed grants show up here so you can bring them back.</div>'}</section>
  </div>`;
}
const colIcon = c => `<span class="ci" style="background:${CCOLORS[c.color]}33">${ICONS[c.icon]}</span>`;
function renderCollections() {
  const c = S.cols.find(x => x.id === S.colSel) || S.cols[0]; if (c) S.colSel = c.id;
  const items = c ? GRANTS.filter(g => S.saved[g.id]?.includes(c.id)) : [];
  const soon = items.filter(g => g.dday >= 0 && g.dday <= 14).length;
  $('#gBody').innerHTML = `<div class="cols-g fade-swap"><aside class="card cl-list">${S.cols.map(x => `<div class="cl ${x.id === S.colSel ? 'on' : ''}" data-act="col" data-id="${x.id}">${colIcon(x)}<b>${esc(x.name)}</b><small>${GRANTS.filter(g => S.saved[g.id]?.includes(x.id)).length}</small></div>`).join('')}<button class="btn ghost cl-new" data-act="newCol">+ New collection</button></aside>
    <section class="card">${c ? `<div class="cl-h">${colIcon(c).replace('ci"', 'ci" ')}<div><h2>${esc(c.name)}</h2><p>${c.pub ? 'Public · visible to everyone' : 'Private · only visible to managers and editors'}</p></div><div class="r"><button class="btn" data-act="togglePub">${c.pub ? 'Make private' : 'Make public'}</button><button class="btn" data-act="copyLink">Share</button></div></div>
      <div class="dl-sum"><div><small>Saved grants</small><b>${items.length}</b></div><div><small>Closing in 2 weeks</small><b class="${soon ? 'dn' : ''}">${soon}</b></div><div><small>Applied</small><b>${items.filter(g => S.g.applied.includes(g.id)).length}</b></div></div>
      ${items.length ? items.map(x => `<div class="cg"><div><h4 data-act="openGrant" data-id="${x.id}">${esc(x.title)}</h4><small>Application deadline ${x.due} · ${esc(x.org)}</small>${gChips(x)}<div class="tags">${(S.tags[x.id] || []).map(t => `<span class="chip tag" data-act="rmTag" data-id="${x.id}" data-val="${t}">#${t}</span>`).join('')}<input placeholder="+ add tag" data-act="tagIn" data-id="${x.id}"></div></div><div><textarea class="note" data-id="${x.id}" placeholder="Add a note for your team">${esc(S.notes[x.id] || '')}</textarea><button class="btn ghost" style="height:26px;font-size:11px;margin-top:6px;color:var(--tx3)" data-act="unsave" data-id="${x.id}">Remove from collection</button></div></div>`).join('') : '<div class="empty">No grants here yet. Save grants from Explore to plan your applications.</div>'}` : '<div class="empty">Create a collection to start.</div>'}</section></div>`;
}
function renderGrants(tab) {
  if (!$('#gBody')) view.innerHTML = `<div class="g-head"><h1>Grants</h1><label class="g-search"><svg viewBox="0 0 16 16" width="13" height="13"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M11 11l3.5 3.5" stroke="currentColor" stroke-width="1.6"/></svg><input id="gq" placeholder='Try searching "Green Tech AND Seoul"' value="${esc(S.g.q)}"><kbd>/</kbd></label><div class="tabs" id="gTabs"></div></div><div id="gBody"></div>`;
  $('#gTabs').innerHTML = [['explore','Explore'],['activity','Activity'],['collections','Collections']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="go" data-val="#grants/${k}">${l}</button>`).join('');
  ({ explore: renderExplore, activity: renderActivity, collections: renderCollections })[tab]();
}

/* ---------- actions ---------- */
function openGrant(id) {
  if (!location.hash.startsWith('#grants/explore')) { S.g.sel = id; location.hash = '#grants/explore'; closeDrawer(); markViewed(id); return; }
  S.g.sel = S.g.sel === id && !$('#detail') ? id : id; S.g.doc = null; markViewed(id); renderExplore();
  requestAnimationFrame(() => $('.g.sel')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
}
function markViewed(id) { S.g.viewed = S.g.viewed.filter(v => v !== id).concat(id); }
function savePopover(btn, id) {
  closePops(); const r = btn.getBoundingClientRect(); const p = document.createElement('div'); p.className = 'pop-save';
  const has = S.saved[id] || [];
  p.innerHTML = `<small>Save to collection</small>${S.cols.map(c => `<button data-act="toggleSave" data-id="${id}" data-val="${c.id}">${colIcon(c)}${esc(c.name)}<span class="ck2">${has.includes(c.id) ? '✓' : ''}</span></button>`).join('')}<button class="nw2" data-act="newCol" data-id="${id}">+ New collection</button>`;
  document.body.append(p); const w = 230; p.style.left = Math.min(window.innerWidth - w - 10, r.right - w + window.scrollX) + 'px'; p.style.top = (r.bottom + 6 + window.scrollY) + 'px';
}
function rerenderGrantViews() { const h = location.hash; if (h.startsWith('#grants/explore')) renderExplore(); else if (h.startsWith('#grants/collections')) renderCollections(); else if (h.startsWith('#grants/activity')) renderActivity(); }
function modalCollection(saveId) {
  let icon = 0, color = 0, pub = true;
  const draw = () => { $('#mdIn').innerHTML = `<h3>Create New Collection</h3><input class="field" id="cname" placeholder="Enter collection name" maxlength="40">
    <label>Icon</label><div class="opts">${ICONS.map((ic, i) => `<button class="opt ${i === icon ? 'on' : ''}" data-i="${i}">${ic}</button>`).join('')}</div>
    <label>Color</label><div class="opts">${CCOLORS.map((c, i) => `<button class="opt ${i === color ? 'on' : ''}" data-c="${i}"><i class="sw" style="background:${c}"></i></button>`).join('')}</div>
    <label>Privacy</label><label class="radio"><input type="radio" name="pv" ${pub ? 'checked' : ''} data-p="1">Public <small>Visible to everyone</small></label><label class="radio"><input type="radio" name="pv" ${pub ? '' : 'checked'} data-p="0">Private <small>Only visible to managers and editors</small></label>
    <div class="md-act"><button class="btn" id="mCancel">Cancel</button><button class="btn pri" id="mOk">Create</button></div>`; };
  draw(); $('#modal').classList.add('on'); const nm = () => $('#cname'); nm().focus();
  $('#mdIn').onclick = e => { const b = e.target.closest('[data-i],[data-c],[data-p]'); const keep = nm().value;
    if (b?.dataset.i) { icon = +b.dataset.i; draw(); nm().value = keep; } if (b?.dataset.c) { color = +b.dataset.c; draw(); nm().value = keep; } if (b?.dataset.p) pub = b.dataset.p === '1';
    if (e.target.id === 'mCancel') closeModal();
    if (e.target.id === 'mOk') { const name = nm().value.trim(); if (!name) { nm().focus(); nm().style.borderColor = 'var(--dn)'; return; }
      const c = { id: 'c' + Date.now(), name, icon, color, pub }; S.cols.push(c); S.colSel = c.id;
      if (saveId) { S.saved[saveId] = [...(S.saved[saveId] || []), c.id]; toast(`Saved to ${esc(name)}`); } else toast(`Created ${esc(name)}`);
      closeModal(); rerenderGrantViews(); } };
}
function modalSaveFilter() {
  $('#mdIn').innerHTML = `<h3>Save Filters</h3><input class="field" id="fname" placeholder="Name this filter, like Green Tech">
    <label>Includes</label><div class="chips">${Object.values(S.g.f).flat().map(v => `<span class="chip tag">${v}</span>`).join('')}</div>
    <div class="md-act"><button class="btn" id="mCancel">Cancel</button><button class="btn pri" id="mOk">Save</button></div>`;
  $('#modal').classList.add('on'); $('#fname').focus();
  $('#mdIn').onclick = e => { if (e.target.id === 'mCancel') closeModal(); if (e.target.id === 'mOk') { const n = $('#fname').value.trim() || 'My filter'; S.savedFilters.unshift({ name: n, f: JSON.parse(JSON.stringify(S.g.f)) }); closeModal(); toast(`Saved filter “${esc(n)}”. Find it in Activity.`); refreshList(); } };
}
const closeModal = () => $('#modal').classList.remove('on');

document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]');
  const dd = e.target.closest('.dd');
  if (e.target.closest('.dd > .mi')) { const open = dd.classList.contains('open'); closePops(); dd.classList.toggle('open', !open); return; }
  if (e.target.closest('#avatar')) { const p = $('#avP'); const o = p.classList.contains('open'); closePops(); p.classList.toggle('open', !o); return; }
  if (!e.target.closest('.pop-save, .sel, .search')) closePops();
  if (!t) { if (e.target.closest('.dd-p a')) closePops(); return; }
  const { act, id, val, key } = t.dataset; const h = S.home, g = S.g;
  if (t.tagName === 'A' && t.dataset.act) e.preventDefault();
  switch (act) {
    case 'toast': toast(val); closePops(); break;
    case 'go': location.hash = val; break;
    case 'sel': { const s = t.closest('.sel'); const o = s.classList.contains('open'); closePops(); s.classList.toggle('open', !o); break; }
    case 'pick': closePops();
      if (key === 'rankPer') { h.rankPer = val; renderHome(); }
      else if (key === 'sort') { g.sort = val; g.page = 0; refreshList(); }
      else if (key === 'tgSort') { g.tgSort = val; g.tgPage = 0; renderExplore(); }
      else { t.closest('.sel').querySelector('button').firstChild.textContent = val + ' '; toast(`Sorted by ${val.toLowerCase()}`); }
      break;
    case 'round': location.hash = '#home'; h.dealTab = val; h.dealPage = 0; renderHome(); $('#deals').scrollIntoView({ behavior: 'smooth', block: 'center' }); break;
    case 'year': { const y = val; if (h.years[y] && Object.values(h.years).filter(Boolean).length === 1) return toast('Keep at least one year on the chart'); h.years[y] = !h.years[y]; $('#chart').innerHTML = chartSVG(); bindChart(); $$('.legend button').forEach(b => b.classList.toggle('on', h.years[b.dataset.val])); break; }
    case 'area': h.area = h.area === val ? null : val; renderHome(); break;
    case 'feed': h.feedOpen = !h.feedOpen; $('.feed-list').classList.toggle('open', h.feedOpen); t.style.transform = h.feedOpen ? 'rotate(180deg)' : ''; break;
    case 'dealTab': h.dealTab = val; h.dealPage = 0; $$('.tabs button[data-act=dealTab]').forEach(b => b.classList.toggle('on', b === t)); $('#deals').innerHTML = dealsHTML(); break;
    case 'dealNext': h.dealPage++; $('#deals').innerHTML = dealsHTML(); break;
    case 'newsNext': h.newsPage = (h.newsPage + 1) % Math.ceil(NEWS.length / 4); $('#news').innerHTML = newsHTML(); break;
    case 'irNext': h.irPage = (h.irPage + 1) % 2; $('#ir').innerHTML = irHTML(); break;
    case 'irPrev': h.irPage = (h.irPage + 1) % 2; $('#ir').innerHTML = irHTML(); break;
    case 'rankTab': h.rankTab = val; $$('[data-act=rankTab]').forEach(b => b.classList.toggle('on', b === t)); $('#rank').innerHTML = rankHTML(); break;
    case 'rk': if (e.target.closest('.rk-news')) { openCompany(id); break; } if (h.openRank === id) { openCompany(id); break; } h.openRank = id; $$('.rk').forEach(r => r.classList.toggle('open', r.dataset.id === id)); break;
    case 'fundTab': h.fundTab = val; $$('[data-act=fundTab]').forEach(b => b.classList.toggle('on', b === t)); $('#fund').innerHTML = fundHTML(); break;
    case 'gTab': h.gTab = val; $$('[data-act=gTab]').forEach(b => b.classList.toggle('on', b === t)); $('#hg').innerHTML = homeGrantsHTML(); break;
    case 'gstat': g.f = val === 'soon' ? { deadline:['Within 7 days','Within 14 days','Within 30 days'] } : val === 'new' ? { published:['Last 7 days'] } : {}; g.sort = val === 'soon' ? 'Closing soon' : 'Recent'; g.sel = null; location.hash = '#grants/explore'; break;
    case 'co': e.stopPropagation(); openCompany(id); break;
    case 'follow': t.textContent = t.textContent.includes('Following') ? '+ Follow' : 'Following ✓'; toast(t.textContent.includes('Following') ? `Following ${CO[id].name}. New deals will show on your homepage.` : 'Unfollowed'); break;
    case 'closeDrawer': closeDrawer(); break;
    case 'openGrant': if (e.target.closest('[data-act=save],[data-act=dismiss]')) break; openGrant(id); break;
    case 'closeGrant': g.sel = null; renderExplore(); break;
    case 'fOpen': g.open[key] = !g.open[key]; t.parentElement.classList.toggle('open', g.open[key]); break;
    case 'fck': if (t.tagName === 'INPUT') break; { const a = g.f[key] || []; g.f[key] = a.filter(v => v !== val); g.page = 0; refreshList(); } break;
    case 'clearQ': g.q = ''; $('#gq').value = ''; refreshList(); break;
    case 'fReset': g.f = {}; g.q = ''; if ($('#gq')) $('#gq').value = ''; g.page = 0; g.src = { BizInfo:true, 'K-Startup':true, Others:true }; refreshList(); toast('Filters cleared'); break;
    case 'fSave': modalSaveFilter(); break;
    case 'loadF': { closePops(); const s = S.savedFilters[+val]; g.f = JSON.parse(JSON.stringify(s.f)); Object.keys(s.f).forEach(k => g.open[k] = true); g.page = 0; g.sel = null; if (location.hash !== '#grants/explore') location.hash = '#grants/explore'; else renderExplore(); toast(`Loaded “${esc(s.name)}”`); break; }
    case 'delF': { closePops(); const [s] = S.savedFilters.splice(+val, 1); renderActivity(); toast(`Deleted “${esc(s.name)}”`, () => { S.savedFilters.splice(+val, 0, s); renderActivity(); }); break; }
    case 'src': g.src[val] = !g.src[val]; if (!Object.values(g.src).some(Boolean)) { g.src[val] = true; toast('Keep at least one source on'); } g.page = 0; refreshList(); break;
    case 'page': g.page = +val; refreshList(); $('.glist').scrollIntoView({ behavior: 'smooth' }); break;
    case 'save': e.stopPropagation(); savePopover(t, id); break;
    case 'toggleSave': { const a = S.saved[id] || []; const on = a.includes(val); S.saved[id] = on ? a.filter(v => v !== val) : [...a, val]; const c = S.cols.find(x => x.id === val); closePops(); toast(on ? `Removed from ${esc(c.name)}` : `Saved to ${esc(c.name)}`, () => { S.saved[id] = a; rerenderGrantViews(); }); rerenderGrantViews(); break; }
    case 'newCol': closePops(); modalCollection(id); break;
    case 'dismiss': { e.stopPropagation(); const row = t.closest('.g'); const go = () => { g.dismissed.add(id); if (g.sel === id) g.sel = null; renderExplore(); };
      if (row) { row.classList.add('gone'); setTimeout(go, 280); } else go();
      toast('Grant dismissed. It won’t show in Explore.', () => { g.dismissed.delete(id); renderExplore(); }); break; }
    case 'restore': g.dismissed.delete(id); renderActivity(); toast('Restored to Explore'); break;
    case 'kwPer': g.kwPer = val; g.kwPage = 0; renderExplore(); break;
    case 'kwPage': g.kwPage = (g.kwPage + 2 + +val) % 2; renderExplore(); break;
    case 'kw': g.q = KW_MATCH[val] || val; $('#gq').value = g.q; g.page = 0; g.sel = null; renderExplore(); toast(`Searching “${esc(g.q)}”`); break;
    case 'tgTab': g.tgTab = val; g.tgPage = 0; renderExplore(); break;
    case 'tgPage': { g.tgPage = Math.max(0, g.tgPage + +val); renderExplore(); break; }
    case 'doc': g.doc = g.doc === +val ? null : +val; { const b = $('.dt-body').scrollTop; $('#detail').outerHTML = detailHTML(); $('.dt-body').scrollTop = b; $('#detail').style.animation = 'none'; } break;
    case 'copyLink': navigator.clipboard?.writeText(location.href).catch(() => {}); toast('Link copied'); break;
    case 'apply': if (!g.applied.includes(id)) { g.applied.unshift(id); const b = $('.dt-body').scrollTop; $('#detail').outerHTML = detailHTML(); $('.dt-body').scrollTop = b; $('#detail').style.animation = 'none'; toast('Application started. Track it in Activity.', () => { g.applied = g.applied.filter(v => v !== id); renderExplore(); }); } break;
    case 'hideClosed': case 'hideViewed': break;
    case 'col': S.colSel = id; renderCollections(); break;
    case 'togglePub': { const c = S.cols.find(x => x.id === S.colSel); c.pub = !c.pub; renderCollections(); toast(c.pub ? 'Collection is now public' : 'Collection is now private'); break; }
    case 'unsave': { const before = S.saved[id]; S.saved[id] = (S.saved[id] || []).filter(v => v !== S.colSel); renderCollections(); toast('Removed from collection', () => { S.saved[id] = before; renderCollections(); }); break; }
    case 'rmTag': S.tags[id] = (S.tags[id] || []).filter(v => v !== val); renderCollections(); break;
  }
});
document.addEventListener('change', e => {
  const t = e.target, g = S.g;
  if (t.dataset.act === 'fck') { const a = g.f[t.dataset.key] || []; g.f[t.dataset.key] = t.checked ? [...a, t.dataset.val] : a.filter(v => v !== t.dataset.val); g.page = 0; refreshList(); }
  if (t.dataset.act === 'hideClosed') { g.hideClosed = t.checked; g.page = 0; refreshList(); }
  if (t.dataset.act === 'hideViewed') { g.hideViewed = t.checked; g.page = 0; refreshList(); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'gq') { S.g.q = t.value; S.g.page = 0; clearTimeout(t._d); t._d = setTimeout(() => { refreshList(); t.focus(); }, 180); }
  if (t.classList.contains('note')) S.notes[t.dataset.id] = t.value;
  if (t.id === 'q') drawSearch();
});
document.addEventListener('keydown', e => {
  if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); ($('#gq') || $('#q')).focus(); }
  if (e.key === 'Escape') { closePops(); closeDrawer(); closeModal(); $('#searchP').classList.remove('open'); if (S.g.sel && location.hash.startsWith('#grants/explore') && !$('#modal.on')) { S.g.sel = null; renderExplore(); } document.activeElement.blur(); }
  if (e.target.dataset?.act === 'tagIn' && e.key === 'Enter' && e.target.value.trim()) { const id = e.target.dataset.id; S.tags[id] = [...(S.tags[id] || []), e.target.value.trim().replace(/^#/, '')]; renderCollections(); $(`[data-act=tagIn][data-id=${id}]`).focus(); }
  if (e.target.id === 'q' && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter')) {
    const rs = $$('.sp-res'); if (!rs.length) return; let i = rs.findIndex(r => r.classList.contains('kb'));
    if (e.key === 'Enter') { (rs[i] || rs[0]).click(); return; } e.preventDefault(); i = (i + (e.key === 'ArrowDown' ? 1 : -1) + rs.length) % rs.length; rs.forEach((r, j) => r.classList.toggle('kb', j === i));
  }
});

/* ---------- global search ---------- */
const RECENT = ['Kakao Bank', 'AI Startup Korea', 'Series B mobility'];
function drawSearch() {
  const q = $('#q').value.trim().toLowerCase(), p = $('#searchP');
  if (!q) { p.innerHTML = `<div class="sp-h"><span>Recent searches</span><button class="dim" data-act="toast" data-val="Recent searches cleared">Clear</button></div><div class="sp-row">${RECENT.map(r => `<button class="sp-chip" data-q="${r}">${r}</button>`).join('')}</div><div class="sp-h"><span>Popular terms</span></div><div class="sp-row">${['Fintech','Series A','Climate','Webtoon','Robotaxi'].map(r => `<button class="sp-chip" data-q="${r}">${r}</button>`).join('')}</div><div class="sp-h"><span>Trending firms</span></div>${['toss','42dot','socar'].map(id => `<div class="sp-res" data-co="${id}">${logo(id, 24)}${CO[id].name}<small>${CO[id].ind}</small></div>`).join('')}`; }
  else {
    const hl = s => esc(s).replace(new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>');
    const cos = COMPANIES.filter(c => (c.name + ' ' + c.ind + ' ' + c.sub).toLowerCase().includes(q)).slice(0, 5);
    const gs = GRANTS.filter(x => x.title.toLowerCase().includes(q) || x.tag.toLowerCase().includes(q)).slice(0, 3);
    p.innerHTML = (cos.length ? `<div class="sp-h"><span>Companies</span></div>${cos.map(c => `<div class="sp-res" data-co="${c.id}">${logo(c.id, 24)}<span>${hl(c.name)}</span><small>${c.ind}</small></div>`).join('')}` : '') + (gs.length ? `<div class="sp-h" style="margin-top:8px"><span>Grants</span></div>${gs.map(x => `<div class="sp-res" data-g="${x.id}">${dchip(x)}<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${hl(x.title)}</span></div>`).join('')}` : '') || `<div class="empty">No results for “${esc(q)}”</div>`;
  }
  p.classList.add('open');
}
$('#q').addEventListener('focus', drawSearch);
$('#searchP').addEventListener('click', e => {
  const c = e.target.closest('[data-q]'); if (c) { $('#q').value = c.dataset.q; drawSearch(); $('#q').focus(); return; }
  const co = e.target.closest('[data-co]'); if (co) { $('#searchP').classList.remove('open'); openCompany(co.dataset.co); }
  const gg = e.target.closest('[data-g]'); if (gg) { $('#searchP').classList.remove('open'); openGrant(gg.dataset.g); }
});
document.addEventListener('mousedown', e => { if (!e.target.closest('.search')) $('#searchP').classList.remove('open'); });
$('#scrim').onclick = closeDrawer;
$('#modal').addEventListener('mousedown', e => { if (e.target.id === 'modal') closeModal(); });

/* ---------- router ---------- */
function route() {
  const h = location.hash || '#home'; closePops(); closeDrawer();
  const grants = h.startsWith('#grants'); document.body.classList.toggle('on-grants', grants);
  if (grants) { const tab = h.split('/')[1] || 'explore'; if (!$('#gBody')) view.innerHTML = ''; renderGrants(['explore','activity','collections'].includes(tab) ? tab : 'explore'); clearInterval(feedTimer); }
  else { view.innerHTML = ''; renderHome(); startFeed(); }
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
renderTicker(); route();
