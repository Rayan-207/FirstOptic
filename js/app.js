import { PRODUCTS, STORES, TINTS, ORDER_TEL, TEST, EMAIL, SOCIAL, byId } from './data.js';
import { T } from './i18n.js';
import { frameSVG, lensOutline, lensCx, SHAPES } from './outline.js';

/* ---------- state ---------- */
const LANGS = ['fr', 'ar', 'en'], $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const mem = { get(k, d) { try { return JSON.parse(localStorage.getItem('fo.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('fo.' + k, JSON.stringify(v)); } catch { } } };
let L = Math.max(0, LANGS.indexOf(mem.get('lang', 'fr'))), bag = mem.get('bag', []).filter(b => byId(b.id)?.v[b.v]);
const pick = {}, filt = { q: '', type: '', gender: '', shape: '', mat: '', lens: '', sort: 'pop' }, form = mem.get('book', {});
let hero = null, viewer = null, tryon = null, route = '';
const t = k => T[k]?.[L] ?? k, tr = a => a[L], esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const money = n => L === 1 ? `${n} د.ت` : L === 2 ? `TND ${n}` : `${n} DT`;
const calm = matchMedia('(prefers-reduced-motion:reduce)'), vi = p => p.v[pick[p.id] || 0], tint = c => TINTS[c.tint];
const tel = n => n.replace(/(\d\d)(?=\d)/g, '$1 '), wa = (n, m) => `https://wa.me/216${n}?text=${encodeURIComponent((TEST ? "[TEST du site, ne pas traiter]\n" : "") + m)}`;
const hm = h => `${String(Math.floor(h)).padStart(2, '0')}:${h % 1 ? '30' : '00'}`;
const swatch = c => c.kind === 'tortoise' ? 'radial-gradient(circle at 30% 30%,#d98a34 0 16%,#3a1607 17% 34%,#b4601c 35% 52%,#1c0a04 53% 70%,#b4601c 71%)' : c.kind === 'metal' ? `linear-gradient(135deg,#fff8,${c.sw} 45%,#0003),${c.sw}` : c.sw;

/* 3D is fetched only when something needs it, and never on data-saver or 2G */
const slow = navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || '');
const hasGL = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
let mod3d; const three = () => mod3d ??= hasGL ? import('./frames3d.js').catch(e => { console.info('3D unavailable', e); mod3d = null; throw e; }) : Promise.reject(new Error('no webgl'));

/* ---------- pieces ---------- */
const logo = () => `<b>First</b><svg viewBox="2 6 172 76" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="7"><circle cx="24" cy="40" r="17.5"/><circle cx="71" cy="40" r="17.5"/><path d="M53.5 40V80M103 14V58M93 26h20M126 26V58"/><circle cx="126" cy="14" r="4.6" fill="currentColor" stroke="none"/><path d="M168.5 27.5a17.5 17.5 0 1 0 0 25"/><g fill="currentColor" stroke="none"><circle class="pu" cx="24" cy="40" r="8"/><circle class="pu" cx="156" cy="40" r="8"/></g></svg>`;
const pic = (p, i, two) => { const c = p.v[i]; return `<div class="pic${two ? ' two' : ''}" data-p="${p.id}" data-v="${i}">${frameSVG(p, c, tint(c), `${p.name}, ${tr(c.name)}`)}</div>`; };
const label = p => `${t(p.shape)}, ${t(p.mat).toLowerCase()}`;
const swatches = (p, i) => `<div class="sw" role="group" aria-label="${t('color')}">${p.v.map((c, k) => `<button data-do="color" data-p="${p.id}" data-v="${k}" aria-pressed="${k === i}" aria-label="${tr(c.name)}, ${tr(tint(c).name)}"><i style="background:${p.type === 'sun' ? `linear-gradient(90deg,#0000 50%,${tint(c).c} 50%),` : ''}${swatch(c)}"></i></button>`).join('')}</div>`;
const mini = p => { const c = vi(p); return frameSVG(p, c, tint(c)); };

function chrome() {
  document.documentElement.lang = LANGS[L]; document.documentElement.dir = L === 1 ? 'rtl' : 'ltr'; $('#skip').textContent = t('skip');
  const langs = LANGS.map((l, i) => `<button data-do="lang" data-v="${i}" aria-pressed="${i === L}" lang="${l}">${['FR', 'ع', 'EN'][i]}</button>`).join('');
  $('#top').innerHTML = `<a class="logo" href="#accueil" aria-label="First Optic">${logo()}</a><nav class="nav">${links().map(([h, k]) => `<a href="#${h}" ${route === h ? 'aria-current="page"' : ''}>${t(k)}</a>`).join('')}</nav><div class="langs">${langs}</div><button class="bagb" data-do="bag">${t('bag')} ${bag.length || ''}</button><button class="menub" data-do="menu">${t('menu')}</button>`;
  $('#foot').innerHTML = `<div class="logo" aria-hidden="true">${logo()}</div><div class="ln">${Object.entries(SOCIAL).map(([n, u]) => `<a class="lnk" href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}<a class="lnk" href="mailto:${EMAIL}">${EMAIL}</a><a class="lnk" href="tel:+216${ORDER_TEL}" dir="ltr">+216 ${tel(ORDER_TEL)}</a></div>`;
  chrome.langs = langs;
}
const links = () => [['solaires', 'sun'], ['optiques', 'optical'], ['essai', 'tryon'], ['boutiques', 'stores'], ['rendez-vous', 'book']];

/* ---------- home ---------- */
let labTint = 'bordeaux';
const finish = n => PRODUCTS.flatMap(p => p.v).find(c => c.id.startsWith(n));
const lensPath = (() => { const P = lensOutline({ shape: 'panto', w: 44, h: 36 }); return 'M' + P.map(q => q[0].toFixed(1) + ' ' + (-q[1]).toFixed(1)).join('L') + 'Z'; })();
const darkText = k => k === 'clair';

function home() {
  const m = byId('medina'), news = PRODUCTS.filter(p => p.isNew || p.feat);
  return `<section class="jour"><div class="set"><h1 aria-label="${t('h1').join(' ')}">${t('h1').map(w => `<span>${w}</span>`).join('')}</h1><div class="stand">${frameSVG(m, m.v[0], TINTS.bordeaux)}</div><div class="field"></div><canvas id="hero" aria-hidden="true"></canvas>
  <div class="a"><div class="row"><a class="btn" href="#collection">${t('discover')}</a><a class="btn ghost" href="#essai-medina">${t('trylive')}</a></div><a class="cap" href="#m-medina">${t('heroCap')}<b>${money(m.price)}</b></a></div>
  <div class="c"><div><h2>${t('labT')}</h2><p id="labp" aria-live="polite"></p><div class="tints" role="group" aria-label="${t('lens')}">${Object.entries(TINTS).map(([k, v]) => `<button data-do="tint" data-v="${k}" aria-label="${tr(v.name)}" aria-pressed="${k === labTint}"><svg viewBox="-25 -21 50 42"><path d="${lensPath}" fill="${v.c}" fill-opacity="${k === 'clair' ? .3 : 1}"/></svg></button>`).join('')}</div><a class="lnk" id="labl" href="#collection">${t('labLink')}</a></div></div></div></section>
  <section class="news"><div class="head"><h2 class="big">${t('newT')}</h2><div class="arr"><button data-do="rail" data-v="-1" aria-label="${t('prev')}">${arrow(1)}</button><button data-do="rail" data-v="1" aria-label="${t('next')}">${arrow(0)}</button></div></div>
  <div class="rail" tabindex="0" aria-label="${t('newT')}">${news.map(p => `<a class="pan ${darkText(p.v[0].tint) ? 'dark' : ''}" style="background:${tint(p.v[0]).field}" href="#m-${p.id}"><h3>${p.name}</h3>${pic(p, 0, 1)}<p><span>${label(p)}</span><span class="price">${money(p.price)}</span></p></a>`).join('')}</div><p class="note">${t('sample')}</p></section>
  <section class="eyes"><button class="wear" data-do="wear" aria-label="${t('eyesN')}"></button><div><h2 class="big">${t('eyesT')}</h2><p>${t('eyesP')}</p><div class="row"><a class="btn lite" id="weara" href="#essai">${t('openTry')}</a><button class="btn ghost" data-do="wear">${t('eyesN')}</button></div></div></section>
  <section class="shops" id="s-boutiques"><h2 class="big">${t('storesT')}</h2><div class="three">${STORES.map(shop).join('')}</div>${booking()}</section>`;
}
const arrow = b => `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2"><path d="${b ? 'M20 11H3M10 4 3 11l7 7' : 'M2 11h17M12 4l7 7-7 7'}"/></svg>`;
const tunis = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Tunis', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date()).map(x => [x.type, x.value])); return { h: +p.hour + p.minute / 60, d: `${p.year}-${p.month}-${p.day}` }; };
function shop(s) {
  const h = tunis().h, on = h >= s.open && h < s.close;
  return `<div class="shop"><h3>${tr(s.city)}</h3><p>${tr(s.addr)}</p><p class="st ${on ? '' : 'off'}">${on ? `${t('openNow')} ${hm(s.close)}` : `${t('closedNow')} ${hm(s.open)}`}</p><p>${t('hours')}, <span dir="ltr">${hm(s.open)} – ${hm(s.close)}</span></p><a class="tel" href="tel:+216${s.tel}">${tel(s.tel)}</a><div class="ln"><a class="lnk" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.q)}">${t('map')}</a><a class="lnk" target="_blank" rel="noopener" href="${wa(s.tel, 'Bonjour First Optic')}">${t('wa')}</a></div></div>`;
}
/* booking: one question per screen, then a month calendar with that store's free hours */
const LOC = ['fr-FR', 'ar-TN', 'en-GB'], WHY = ['s_vue', 's_mont', 's_aj', 's_len'], AHEAD = 60;
const dfmt = (d, o) => new Intl.DateTimeFormat(LOC[L], { timeZone: 'UTC', ...o }).format(new Date(d + 'T12:00:00Z')), iso = d => d.toISOString().slice(0, 10), addDays = (d, n) => iso(new Date(+new Date(d + 'T12:00:00Z') + n * 864e5));
let step = 0, month = '';
function slots(s, day) { const now = tunis(), r = []; for (let h = s.open; h <= s.close - .5; h += .5) if (day !== now.d || h > now.h + .5) r.push(hm(h)); return r; }
const chev = b => `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${b ? 'm12.5 4-6 6 6 6' : 'm7.5 4 6 6-6 6'}"/></svg>`;
function booking() {
  const now = tunis(), s = STORES.find(x => x.id === form.store), last = addDays(now.d, AHEAD);
  if (!WHY.includes(form.why)) form.why = ''; if (!s) form.store = ''; if (!s || !(form.day >= now.d && form.day <= last) || !slots(s, form.day).length) form.day = form.hour = ''; else if (!slots(s, form.day).includes(form.hour)) form.hour = '';
  step = Math.min(step, !form.why ? 0 : !s ? 1 : !form.hour ? 2 : 3);
  const sum = [[0, 'why', form.why && t(form.why)], [1, 'where', s && `${tr(s.city)}<small>${tr(s.addr)}</small>`], [2, 'when', form.hour && `${dfmt(form.day, { weekday: 'long', day: 'numeric', month: 'long' })}<small dir="ltr">${form.hour}</small>`]].filter(x => x[2] && x[0] !== step);
  const row = (k, v, b, sm, on) => `<button class="bq" data-do="bset" data-k="${k}" data-v="${v}" aria-pressed="${on}"><span><b>${b}</b><small>${sm}</small></span>${chev(L === 1)}</button>`;
  const body = [
    () => WHY.map(k => row('why', k, t(k), t(k + '_d'), form.why === k)).join(''),
    () => STORES.map(x => row('store', x.id, tr(x.city), `${tr(x.addr)}<br><span dir="ltr">${hm(x.open)} – ${hm(x.close)}</span>`, form.store === x.id)).join(''),
    () => calendar(s, now, last),
    () => `<form id="bookf"><label class="lab" for="bname">${t('name')}</label><input class="fld" id="bname" autocomplete="name" maxlength="60" value="${esc(form.who || '')}"><label class="lab" for="bnote">${t('note')}</label><textarea class="fld" id="bnote" rows="3" maxlength="300" placeholder="${t('noteP')}">${esc(form.note || '')}</textarea><a class="btn" id="bsend" target="_blank" rel="noopener">${t('send')}</a><p id="bmsg" role="status">${t('sendP')}</p></form>`,
  ][step]();
  return `<section class="book" id="s-rendez-vous"><div class="bk"><aside><h2>${t('bookT')}</h2><p>${t('bookP')}</p>${sum.length ? `<dl>${sum.map(([i, k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd><button data-do="bstep" data-v="${i}" aria-label="${t('edit')} : ${t(k)}">${t('edit')}</button></div>`).join('')}</dl>` : ''}</aside><div class="pane s${step}"><div class="ph">${step ? `<button class="back" data-do="bstep" data-v="${step - 1}" aria-label="${t('back')}">${chev(L !== 1)}</button>` : ''}<h3 tabindex="-1">${t('q' + step)}</h3><span aria-label="${t('step')} ${step + 1}/4" class="pg">${[0, 1, 2, 3].map(i => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</span></div>${body}</div></div></section>`;
}
function calendar(s, now, last) {
  if (!month) month = (form.day || (slots(s, now.d).length ? now.d : addDays(now.d, 1))).slice(0, 7);
  const first = month + '-01', lead = (new Date(first + 'T12:00:00Z').getUTCDay() + 6) % 7, n = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0)).getUTCDate();
  const wd = [...Array(7)].map((_, i) => `<span aria-hidden="true">${dfmt(addDays('2024-01-01', i), { weekday: L === 1 ? 'narrow' : 'short' }).replace('.', '')}</span>`).join('');
  const cells = [...Array(n)].map((_, i) => { const d = addDays(first, i), ok = d >= now.d && d <= last && slots(s, d).length; return `<button ${i ? '' : `style="grid-column-start:${lead + 1}"`} data-do="bday" data-v="${d}" ${ok ? '' : 'disabled'} class="${d === now.d ? 'now' : ''}" aria-pressed="${d === form.day}" aria-label="${dfmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}">${i + 1}</button>`; }).join('');
  const hs = form.day ? slots(s, form.day) : [], part = [['am', h => h < '12:00'], ['pm', h => h >= '12:00' && h < '17:00'], ['ev', h => h >= '17:00']];
  return `<div class="cal ${form.day ? 'open' : ''}"><div><div class="mo"><b aria-live="polite">${dfmt(first, { month: 'long', year: 'numeric' })}</b><button data-do="bmonth" data-v="-1" ${month <= now.d.slice(0, 7) ? 'disabled' : ''} aria-label="${t('mprev')}">${chev(L !== 1)}</button><button data-do="bmonth" data-v="1" ${month >= last.slice(0, 7) ? 'disabled' : ''} aria-label="${t('mnext')}">${chev(L === 1)}</button></div><div class="days">${wd}${cells}</div><p class="tz">${t('tz')}</p></div>
  <div class="hrs" ${form.day ? '' : 'hidden'}>${form.day ? `<b>${dfmt(form.day, { weekday: 'long', day: 'numeric', month: 'long' })}</b>${part.map(([k, f]) => { const g = hs.filter(f); return g.length ? `<small>${t(k)}</small><div>${g.map(h => `<button data-do="bset" data-k="hour" data-v="${h}" aria-pressed="${h === form.hour}" dir="ltr">${h}</button>`).join('')}</div>` : ''; }).join('')}` : ''}</div></div>`;
}
function rebook(focus) { mem.set('book', form); const o = $('.book'); if (!o) return; o.outerHTML = booking(); bookLink(); const n = $('.book'); if (focus) (typeof focus === 'string' ? $(focus) : $('.ph h3'))?.focus({ preventScroll: true }); const top = $('.bk', n).getBoundingClientRect().top; if (focus === true && innerWidth <= 860) $('.pane').scrollIntoView({ block: 'start', behavior: 'instant' }); else if (focus === true && top < 0) n.scrollIntoView({ behavior: 'instant' }); }
function bookLink() {
  const a = $('#bsend'); if (!a) return; const s = STORES.find(x => x.id === form.store), ok = (form.who || '').trim().length > 1;
  a.setAttribute('aria-disabled', !ok); if (!ok) { a.removeAttribute('href'); a.tabIndex = 0; a.role = 'link'; return; }
  a.href = wa(s.tel, [t('m_book'), `${t('why')} : ${t(form.why)}`, `${t('where')} : ${tr(s.city)}`, `${t('when')} : ${dfmt(form.day, { weekday: 'long', day: 'numeric', month: 'long' })}, ${form.hour}`, `${t('name')} : ${form.who.trim()}`, ...(form.note?.trim() ? [`${t('note')} : ${form.note.trim()}`] : [])].join('\n'));
}

/* the logo's eyes try on frames and watch the pointer */
let wearI = 0; const WEAR = ['sahel', 'bizerte', 'nabeul', 'monastir', 'carthage', 'dougga'];
function wear() {
  const b = $('button.wear'); if (!b) return; const p = byId(WEAR[wearI % WEAR.length]), c = vi(p), x = lensCx(p), r = p.h * .4;
  const eye = s => `<circle cx="${s * x}" cy="0" r="${r}" fill="#fff"/><g class="pu" data-r="${r * .3}"><circle cx="${s * x}" cy="0" r="${r * .56}" fill="#151412"/><circle cx="${s * x - r * .22}" cy="${-r * .22}" r="${r * .17}" fill="#fff"/></g>`;
  b.innerHTML = `<svg viewBox="-84 -40 168 80">${eye(-1)}${eye(1)}<g id="wf">${frameSVG(p, c, tint(c)).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`; $('#weara').href = '#essai-' + p.id;
  if (!slow) three().then(m => m.still(p, c, tint(c), 'worn')).then(u => { const g = $('#wf'); if (g && WEAR[wearI % WEAR.length] === p.id) g.innerHTML = `<image href="${u}" x="-130.2" y="-82.9" width="260.4" height="165.7"/>`; }).catch(() => { });
}
addEventListener('pointermove', e => {
  for (const g of $$('.logo svg, .wear svg')) { const r = g.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue; const x = e.clientX - r.x - r.width / 2, y = e.clientY - r.y - r.height / 2, l = Math.hypot(x, y) || 1, k = Math.min(1, l / (r.width * .6 + 60)); for (const n of $$('.pu', g)) { const m = (+n.dataset.r || 4) * k; n.style.transform = `translate(${x / l * m}px,${y / l * m}px)`; } }
  if (hero) { hero.mx = e.clientX / innerWidth - .5; hero.my = e.clientY / innerHeight - .5; hero.wake(); }
}, { passive: true });

/* opening sequence: scroll carries the camera through the right-hand lens */
const lerp = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = x => x * x * (3 - 2 * x);
class Hero {
  constructor(root) { this.root = root; this.set = $('.set', root); this.h1 = $('h1', root); this.field = $('.field', root); this.A = $('.a', root); this.C = $('.c', root); this.flat = $('.stand', root); this.mx = this.my = this.x = this.y = 0; this.born = 0; this.io = new IntersectionObserver(e => { this.on = e[0].isIntersecting; this.wake(); }); this.io.observe(root); this.tint(labTint); this.gl(); }
  async gl() {
    if (slow) return; try { const m = await three(); if (this.dead) return; this.st = new m.Stage($('#hero')); this.cx = lensCx(byId('medina')); await this.model(); this.born = performance.now(); this.flat.style.visibility = 'hidden'; this.wake(); } catch (e) { console.info('hero stays flat', e); this.st = null; }
  }
  model() { return this.st?.set(byId('medina'), finish('noir'), TINTS[this.late ? labTint : 'bordeaux']); }
  tint(k) {
    labTint = k; const v = TINTS[k]; $('#labp').innerHTML = `<b>${tr(v.name)}.</b> ${t('t_' + k)}`; $$('.tints button', this.root).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === k)); $('#labl').dataset.lens = k; const m = byId('medina'); if (!this.st && this.late) this.flat.innerHTML = frameSVG(m, finish('noir'), v); this.model()?.then(() => this.wake()); this.wake(); head();
  }
  wake() { if (!this.raf && !this.dead) this.raf = requestAnimationFrame(this.frame); }
  frame = now => {
    this.raf = 0; if (!this.on || this.dead) return; const r = this.root.getBoundingClientRect(); let p = cl(-r.top / (r.height - innerHeight)); if (calm.matches) p = p < .5 ? 0 : 1; this.p = p;
    const late = p > .5; if (late !== this.late) { this.late = late; this.flat.classList.toggle('late', late); if (!this.st) { const m = byId('medina'); this.flat.innerHTML = frameSVG(m, finish('noir'), TINTS[late ? labTint : 'bordeaux']); } this.model()?.then(() => this.wake()); head(); }
    const a = cl(p / .5), e = a ** 2.2, f = Math.min(cl((p - .39) / .08), 1 - sm(cl((p - .52) / .14))), c = sm(cl((p - .58) / .12));
    if (this.st) this.st.canvas.style.opacity = late ? sm(cl((p - .54) / .14)) : cl((.5 - p) / .04);
    this.field.style.opacity = f; this.A.style.opacity = cl(1 - a * 4); this.A.style.visibility = a > .25 ? 'hidden' : ''; this.C.style.opacity = c; this.C.style.visibility = c > .02 ? 'visible' : 'hidden';
    this.h1.style.transform = `scale(${1 + e * 2.4})`; this.h1.style.opacity = cl(1.7 - a * 2.2); this.h1.style.visibility = late ? 'hidden' : '';
    this.x += (this.mx - this.x) * .09; this.y += (this.my - this.y) * .09; let more = Math.abs(this.mx - this.x) + Math.abs(this.my - this.y) > .002;
    if (this.st) {
      const s = this.st, w = this.set.clientWidth, h = this.set.clientHeight; s.size(w, h); const asp = w / h, wide = asp > .95, dir = L === 1 ? -1 : 1, H = d => 2 * Math.tan(13 * Math.PI / 180) * d, k = this.born ? sm(cl((now - this.born) / 1500)) : 0; if (k < 1) more = true;
      if (!late) {
        const D = (wide ? 510 : 300) / asp, d = Math.max(D, 250), ox = wide ? H(d) * asp * .17 * dir : -H(d) * asp * .04 * dir, oy = H(d) * (wide ? -.13 : -.08);
        s.root.position.set(ox, oy, 0); s.root.rotation.set(lerp(.16, 0, e) + this.y * .3 * (1 - a) + (1 - k) * .5, lerp(-.42 * dir, 0, sm(a)) + this.x * .6 * (1 - a) - (1 - k) * 1.5, lerp(-.05, 0, a));
        s.cam.position.set(lerp(0, ox + this.cx, sm(a)), lerp(0, oy, sm(a)), lerp(d, 9, 1 - (1 - e) ** 1.6));
      } else {
        // no second approach: it stays at one distance and only turns a little
        const D = Math.max((wide ? 640 : 330) / asp, 260); s.root.position.set(wide ? H(D) * asp * .2 * dir : 0, H(D) * (wide ? .01 : .2), 0);
        s.root.rotation.set(.1 + this.y * .3, (-.5 + (p - .5) * .5) * dir + this.x * .6, 0); s.cam.position.set(0, 0, D);
      }
      s.render();
    } else this.flat.style.opacity = late ? c : cl(1 - a * 2);
    if (more) this.wake();
  };
  dispose() { this.dead = true; cancelAnimationFrame(this.raf); this.io.disconnect(); this.st?.dispose(); }
}

/* ---------- catalogue ---------- */
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f’'-]/g, '').toLowerCase();
const hay = p => norm([p.name, ...T[p.shape], ...T[p.mat], ...T[p.gender], ...T[p.type], p.brand || '', ...p.v.flatMap(c => [...c.name, ...tint(c).name])].join(' '));
function found() {
  const w = norm(filt.q).split(/\s+/).filter(Boolean);
  const r = PRODUCTS.filter(p => ['type', 'shape', 'mat'].every(k => !filt[k] || p[k] === filt[k]) && (!filt.gender || p.gender === filt.gender || (filt.gender !== 'unisex' && p.gender === 'unisex')) && (!filt.lens || p.v.some(c => c.tint === filt.lens)) && w.every(x => hay(p).includes(x)));
  return r.sort({ pop: (a, b) => b.pop - a.pop, new: (a, b) => !!b.isNew - !!a.isNew || b.pop - a.pop, up: (a, b) => a.price - b.price, down: (a, b) => b.price - a.price }[filt.sort]);
}
const select = (k, list, any) => `<label class="sel ${filt[k] && any ? 'set1' : ''}"><select id="f-${k}" data-f="${k}" aria-label="${t(k)}">${any ? `<option value="">${t(k)}</option>` : ''}${list.map(([v, l]) => `<option value="${v}" ${filt[k] === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
const uniq = k => [...new Set(PRODUCTS.map(p => p[k]))].map(v => [v, t(v)]);
function catalogue() {
  return `<section class="cat"><div class="top"><h1>${filt.type ? t(filt.type) : t('colT')}</h1><input class="txt" id="q" type="search" placeholder="${t('search')}" aria-label="${t('search')}" value="${esc(filt.q)}"></div><div class="bar">${select('type', uniq('type'), 1)}${select('gender', ['women', 'men', 'unisex'].map(v => [v, t(v)]), 1)}${select('shape', uniq('shape'), 1)}${select('mat', uniq('mat'), 1)}${select('lens', Object.entries(TINTS).map(([k, v]) => [k, tr(v.name)]), 1)}<div class="end"><span id="count" role="status"></span>${select('sort', [['pop', t('sr_pop')], ['new', t('sr_new')], ['up', t('sr_up')], ['down', t('sr_down')]])}</div></div><div id="grid"></div><p class="note">${t('sample')}</p></section>`;
}
function tile(p, w) {
  const i = filt.lens ? Math.max(0, p.v.findIndex(c => c.tint === filt.lens)) : pick[p.id] || 0;
  return `<a class="tile ${w ? 'w' : ''}" href="#m-${p.id}" data-i="${i}"><span class="new">${p.isNew ? t('isNew') : ''}</span>${pic(p, i, 1)}<div class="ft"><div><h3>${p.name}</h3><p>${label(p)}</p><div class="dots" aria-hidden="true">${p.v.map(c => `<i style="background:${swatch(c)}"></i>`).join('')}</div></div><span class="price">${money(p.price)}</span></div></a>`;
}
function fillGrid() {
  const r = found(), n = r.length, wide = r.map((_, i) => n > 5 && (i === 0 || i === 6)), pad = (3 - (n + wide.filter(Boolean).length) % 3) % 3; if (n > 5 && pad) wide[n - 1] = true;
  $('#count').textContent = `${n} ${t(n === 1 ? 'frame1' : 'frames')}`;
  $('#grid').innerHTML = n ? `<div class="grid">${r.map((p, i) => tile(p, wide[i])).join('')}</div>` : `<div class="none"><p>${t('none')}</p><button class="lnk" data-do="reset">${t('reset')}</button></div>`; pics();
}

/* swap flat drawings for 3D stills as they come into view */
const seen = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { seen.unobserve(e.target); shoot(e.target); } }, { rootMargin: '200px' });
function pics() { if (!slow && hasGL) $$('.pic[data-p]').forEach(n => seen.observe(n)); }
async function shoot(n) {
  const p = byId(n.dataset.p), c = p.v[n.dataset.v]; try {
    const m = await three(); if (!n.isConnected) return; const put = async (v, k) => { const u = await m.still(p, c, tint(c), v), i = new Image(); i.src = u; i.alt = ''; i.className = 'i' + k; await i.decode(); n.append(i); requestAnimationFrame(() => n.classList.add('r' + k)); };
    await put('three', 1); if (n.classList.contains('two') && matchMedia('(hover:hover)').matches) await put('side', 2);
  } catch { }
}

/* ---------- product ---------- */
function dims(p) {
  const x = lensCx(p), b = p.h / 2 + 7, W = lensCx(p) + p.w / 2 + 14, l = (a, c, y, s) => `<path d="M${a} ${y}H${c}M${a} ${y - 2}v4M${c} ${y - 2}v4" stroke="#151412" stroke-width=".5" fill="none"/><text x="${(a + c) / 2}" y="${y + 7}" text-anchor="middle">${s}</text>`;
  const f = frameSVG(p, { ...p.v[0], kind: 'solid', c: '#151412', sw: '#151412' }, { c: '#fff', o: .5 }).replace(/^<svg[^>]*>|<\/svg>$/g, '');
  return `<div class="dim"><h2 class="lab" style="letter-spacing:0">${t('dims')}</h2><svg viewBox="${-W} ${-p.h / 2 - 9} ${2 * W + 14} ${p.h + 28}" role="img" aria-label="${t('d_w')} ${p.w} mm, ${t('d_b')} ${p.bridge} mm, ${t('d_h')} ${p.h} mm, ${t('d_t')} ${p.temple} mm">${f}${l(-x - p.w / 2, -x + p.w / 2, b, `${t('d_w')} ${p.w}`)}${l(-p.bridge / 2, p.bridge / 2, b, `${t('d_b')} ${p.bridge}`)}<path d="M${W - 2} ${-p.h / 2}V${p.h / 2}m-2 0h4M${W - 4} ${-p.h / 2}h4" stroke="#151412" stroke-width=".5"/><text x="${W}" y="2">${p.h}</text><text x="${x}" y="${b + 7}" text-anchor="middle">${t('d_t')} ${p.temple} mm</text></svg></div>`;
}
const orderMsg = L0 => [t('m_order'), ...L0.map(({ id, v }) => { const p = byId(id), c = p.v[v]; return `${p.name}, ${tr(c.name)}, ${t('lens').toLowerCase()} ${tr(tint(c).name).toLowerCase()}, ${money(p.price)}`; }), ...(L0.length > 1 ? [`${t('total')} : ${money(L0.reduce((s, b) => s + byId(b.id).price, 0))}`] : [])].join('\n');
function product(p) {
  const i = pick[p.id] || 0, c = p.v[i], tn = tint(c), also = PRODUCTS.filter(q => q !== p && q.type === p.type).sort((a, b) => (b.shape === p.shape) - (a.shape === p.shape) || b.pop - a.pop).slice(0, 3);
  return `<article class="prod"><div class="view"><div class="flat">${frameSVG(p, c, tn, p.name)}</div><canvas id="v3" aria-label="${p.name}, 3D"></canvas><p class="ld" role="status">${t('load3d')}<i></i></p><p class="hint">${t('drag')}</p><div class="ctl"><div>${['three', 'face', 'side', 'back', 'hinge'].map((v, k) => `<button data-do="cam" data-v="${v}" aria-pressed="${!k}">${t('v_' + v)}</button>`).join('')}</div><div class="z"><button data-do="zoom" data-v="1.25" aria-label="${t('zout')}">−</button><button data-do="zoom" data-v=".8" aria-label="${t('zin')}">+</button></div></div></div>
  <div class="info"><div><h1>${p.name}</h1><p style="margin-top:12px">${label(p)}, ${t(p.gender).toLowerCase()}</p></div><p class="pr">${money(p.price)}<small>${t(p.stock === 'in' ? 'st_in' : 'st_order')}</small></p><p>${tr(p.d)}</p><div><p class="lab" id="cname">${tr(c.name)}, ${t('lens').toLowerCase()} ${tr(tn.name).toLowerCase()}</p>${swatches(p, i)}</div>
  <div class="go"><a class="btn" href="#essai-${p.id}">${t('trylive')}</a><button class="btn ghost" data-do="add" data-p="${p.id}">${t(inBag(p) ? 'added' : 'add')}</button><a class="lnk" id="owa" style="justify-self:center" target="_blank" rel="noopener" href="${wa(ORDER_TEL, orderMsg([{ id: p.id, v: i }]))}">${t('orderWa')}</a></div>${dims(p)}<p class="note" style="padding:0">${t('sample')}</p></div></article>
  <section class="also"><div class="head"><h2 class="big" style="max-width:none">${t('also')}</h2></div><div class="grid">${also.map(q => tile(q)).join('')}</div></section>`;
}
const inBag = p => bag.some(b => b.id === p.id && b.v === (pick[p.id] || 0));
class Viewer {
  constructor(p) { this.p = p; this.el = $('.view'); this.go().catch(e => { console.info('viewer stays flat', e); if (!this.dead) { $('.ld').textContent = t('no3d'); $('.hint').remove(); $('.ctl').remove(); } }); }
  async go() {
    const m = await three(), { OrbitControls } = await import('three/addons/controls/OrbitControls.js'); if (this.dead) return; this.m = m;
    const cv = $('#v3'), s = this.st = new m.Stage(cv); const o = this.o = new OrbitControls(s.cam, cv); cv.style.touchAction = 'pan-y'; Object.assign(o, { enableDamping: true, dampingFactor: .07, enablePan: false, minDistance: 70, maxDistance: 900, rotateSpeed: .8, enableZoom: false });
    // the wheel zooms only after the visitor has taken hold of the frame, so the page still scrolls
    cv.addEventListener('pointerdown', () => { o.enableZoom = true; this.anim = null; this.el.classList.add('used'); $$('.ctl [data-do=cam]').forEach(b => b.setAttribute('aria-pressed', false)); }); cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') o.enableZoom = false; });
    o.addEventListener('change', () => this.wake()); this.ro = new ResizeObserver(() => this.wake()); this.ro.observe(this.el); this.io = new IntersectionObserver(e => { this.on = e[0].isIntersecting; this.wake(); }); this.io.observe(this.el);
    await this.color(); s.size(this.el.clientWidth, this.el.clientHeight); this.cam('back', 0); this.cam('three', 1700); this.el.classList.add('ok');
  }
  color() { const c = vi(this.p); return this.st?.set(this.p, c, tint(c)).then(() => { this.st.model.position.z = 45; this.wake(); }); }
  fit() { return Math.max(150 / (.62 * .4617 * this.st.cam.aspect), 330); }
  cam(v, ms = 900) {
    const d = this.fit(), h = this.st.model.userData.hinge, [x, y] = v === 'hinge' ? [.18, .95] : this.m.VIEWS[v], z = v === 'hinge' ? Math.max(110, d * .28) : d * (v === 'side' ? 1.08 : 1), a = -y, target = v === 'hinge' ? [h[0], h[1], h[2] + 45] : [0, -2, v === 'side' || v === 'back' ? -25 : 0];
    const to = { a: v === 'hinge' ? .95 : a, x: Math.max(.02, x), d: z, t: target }; if (v === 'back') to.a = -2.55;
    $$('.ctl [data-do=cam]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); const c = this.st.cam.position.clone().sub(this.o.target), from = { a: Math.atan2(c.x, c.z), x: Math.asin(c.y / c.length()), d: c.length(), t: this.o.target.toArray() };
    if (!ms || calm.matches) return this.put(to); this.anim = { from, to, t0: performance.now(), ms }; this.wake();
  }
  put(q) { this.o.target.set(...q.t); this.st.cam.position.set(q.t[0] + q.d * Math.sin(q.a) * Math.cos(q.x), q.t[1] + q.d * Math.sin(q.x), q.t[2] + q.d * Math.cos(q.a) * Math.cos(q.x)); this.o.update(); }
  zoom(k) { this.anim = null; const v = this.st.cam.position.clone().sub(this.o.target), l = cl(v.length() * k, 70, 900); this.st.cam.position.copy(this.o.target).add(v.setLength(l)); this.o.update(); this.wake(); }
  wake() { if (!this.raf && !this.dead) this.raf = requestAnimationFrame(this.frame); }
  frame = now => {
    this.raf = 0; if (!this.on || this.dead || !this.st.model) return; this.st.size(this.el.clientWidth, this.el.clientHeight); const A = this.anim;
    if (A) { const k = cl((now - A.t0) / A.ms), e = 1 - (1 - k) ** 3, m = (a, b) => lerp(a, b, e); this.put({ a: m(A.from.a, A.to.a), x: m(A.from.x, A.to.x), d: m(A.from.d, A.to.d), t: A.from.t.map((v, i) => m(v, A.to.t[i])) }); if (k < 1) this.wake(); else this.anim = null; } else this.o.update();
    this.st.render();
  };
  dispose() { this.dead = true; cancelAnimationFrame(this.raf); this.ro?.disconnect(); this.io?.disconnect(); this.o?.dispose(); this.st?.dispose(); }
}

/* ---------- live try-on ---------- */
let arList = PRODUCTS;
function tryView(p) {
  return `<section class="ar" aria-label="${t('arT')}"><div class="scr"><div class="box"><video playsinline muted></video><img alt=""><canvas></canvas></div><div class="ask"><div class="flat">${mini(p)}</div><h1 class="big">${t('arT')}</h1><p>${t('arP')}</p><p class="err" role="alert"></p><div class="row"><button class="btn" data-do="arcam">${t('arCam')}</button><button class="btn ghost" data-do="arphoto">${t('arPhoto')}</button><input type="file" id="arfile" accept="image/*" hidden></div></div><div class="say" role="status" hidden></div><div class="arh"><button data-do="arclose">${t('close')}</button><button data-do="shape" hidden>${t('shapeBtn')}</button></div></div>
  <div class="dock"><div class="inf" id="arinf"></div><div class="strip" id="arstrip"></div></div></section>`;
}
function dock(p) { $('#arinf').innerHTML = `<div><b>${p.name}</b>${money(p.price)}</div>${swatches(p, pick[p.id] || 0)}<a class="lnk" href="#m-${p.id}">${t('see')}</a>`; $('#arstrip').innerHTML = arList.map(q => `<button data-do="arpick" data-p="${q.id}" aria-pressed="${q === p}" aria-label="${q.name}">${mini(q)}</button>`).join(''); }
let arP;
const say = (h, ms) => { const n = $('.say'); if (!n) return; n.hidden = !h; n.innerHTML = h || ''; clearTimeout(say.t); if (ms) say.t = setTimeout(() => say(''), ms); };
async function arStart(file) {
  const err = $('.ask .err'); err.textContent = ''; try {
    if (!tryon) { say(t('a_load')); const m = await import('./tryon.js'); if (!$('.ar')) return; tryon = new m.TryOn($('.box'), s => ({ load: () => say(t('a_load')), search: () => say(t('a_search')), found: () => { say(''); $('[data-do=shape]').hidden = false; }, noface: () => say(t('a_noface')) })[s]?.()); tryon.SUITS = m.SUITS; await tryon.setFrame(arP, vi(arP), tint(vi(arP))); }
    await (file ? tryon.photo(file) : tryon.camera()); $('.ask').hidden = true;
    $('.arh').querySelector('[data-do=arphoto]')?.remove(); $('.arh [data-do=shape]').insertAdjacentHTML('beforebegin', `<button data-do="arphoto">${t('arPhoto')}</button>`);
  } catch (e) { console.info(e); say(''); const k = { NotAllowedError: 'a_denied', NotSupported: 'a_denied', SecurityError: 'a_denied', NotFoundError: 'a_nocam', OverconstrainedError: 'a_nocam', NotReadableError: 'a_nocam' }[e.name] || 'a_fail'; const a = $('.ask'); if (a) { a.hidden = false; $('.err', a).textContent = t(k); } if (k === 'a_fail') { tryon?.dispose(); tryon = null; } }
}

/* ---------- drawers ---------- */
function drawer(kind) {
  const d = $('#drawer'), top = h => `<div class="t"><h2>${h}</h2><button class="lnk" data-do="shut">${t('close')}</button></div>`;
  if (kind === 'menu') d.innerHTML = `<div class="dr">${top('')}<nav>${[['collection', 'colT'], ...links()].map(([h, k]) => `<a class="m" href="#${h}">${t(k)}</a>`).join('')}</nav><div class="langs" style="margin-top:auto;display:flex;gap:12px">${chrome.langs}</div></div>`;
  else d.innerHTML = `<div class="dr">${top(t('bag'))}${bag.length ? `<div>${bag.map((b, i) => { const p = byId(b.id), c = p.v[b.v]; return `<div class="it">${frameSVG(p, c, tint(c))}<div><b>${p.name}</b><br>${tr(c.name)}<br>${money(p.price)}</div><button class="lnk" data-do="drop" data-v="${i}">${t('remove')}</button></div>`; }).join('')}</div><div class="sum"><div><span>${t('total')}</span><span>${money(bag.reduce((s, b) => s + byId(b.id).price, 0))}</span></div><a class="btn" target="_blank" rel="noopener" href="${wa(ORDER_TEL, orderMsg(bag))}">${t('orderWa')}</a><p>${t('bagP')}</p></div>` : `<p>${t('bagE')}</p><a class="btn" href="#collection">${t('all')}</a>`}</div>`;
  if (!d.open) d.showModal();
}
$('#drawer').addEventListener('click', e => { if (e.target.id === 'drawer' || e.target.closest('a[href^="#"]')) e.currentTarget.close(); });
const saveBag = () => { mem.set('bag', bag); chrome(); head(); };

/* ---------- routing ---------- */
let from = '#accueil';
function paint() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'accueil', [k, id] = h.startsWith('m-') ? ['m', h.slice(2)] : h.startsWith('essai') ? ['ar', h.slice(6)] : [h, '']; const was = route; route = h; const swap = html => {
    hero?.dispose(); viewer?.dispose(); tryon?.dispose(); hero = viewer = tryon = null; document.body.classList.toggle('ar-on', k === 'ar'); $('#top').hidden = $('#foot').hidden = k === 'ar'; $('#top').style.display = $('#foot').style.display = k === 'ar' ? 'none' : ''; $('#view').innerHTML = html; chrome();
  };
  const p = byId(id); let sect = '';
  if (k === 'm' && p) { swap(product(p)); viewer = new Viewer(p); document.title = `${p.name}, First Optic`; }
  else if (k === 'ar') { arP = p || byId('medina'); from = was && !was.startsWith('essai') ? '#' + was : '#accueil'; arList = PRODUCTS; swap(tryView(arP)); dock(arP); document.title = `${t('arT')}, First Optic`; }
  else if (['collection', 'solaires', 'optiques'].includes(k)) { filt.type = { solaires: 'sun', optiques: 'optical' }[k] || ''; swap(catalogue()); fillGrid(); document.title = `${filt.type ? t(filt.type) : t('colT')}, First Optic`; }
  else { sect = ['boutiques', 'rendez-vous'].includes(k) ? k : ''; if (!(sect && $('.jour') && !paint.force)) { swap(home()); hero = new Hero($('.jour')); wear(); } bookLink(); document.title = 'First Optic'; }
  pics(); head(); if (sect) $('#s-' + sect).scrollIntoView({ behavior: was && !paint.force ? 'smooth' : 'instant' }); else if (!paint.force) scrollTo({ top: 0, behavior: 'instant' });
}
let lastPic;
function go() { const f = () => { if (lastPic) lastPic.style.viewTransitionName = ''; paint(); const n = lastPic && $('.view .flat'); if (n) { n.style.viewTransitionName = 'frame'; setTimeout(() => n.style.viewTransitionName = '', 700); } lastPic = null; }; if (!document.startViewTransition || calm.matches || /^#(boutiques|rendez)/.test(location.hash)) return f(); if (lastPic) lastPic.style.viewTransitionName = 'frame'; document.startViewTransition(f).finished.catch(() => { }); }
addEventListener('hashchange', go);

/* header follows: hides going down, turns white over colour */
let ly = 0; function head() { const y = scrollY, n = $('#top'), deep = $('.jour') && hero?.p > .42 && hero.p < .58; n.classList.toggle('light', !!deep); n.classList.toggle('on', !$('.jour') ? true : y > ($('.jour')?.offsetHeight || 80) - 60); if (Math.abs(y - ly) > 6) { n.classList.toggle('away', y > ly && y > 240); ly = y; } }
addEventListener('scroll', () => { hero?.wake(); head(); }, { passive: true }); addEventListener('resize', () => hero?.wake());

/* ---------- actions ---------- */
const act = {
  lang(b) { L = +b.dataset.v; mem.set('lang', LANGS[L]); $('#drawer').close(); const y = scrollY; paint.force = 1; paint(); paint.force = 0; scrollTo({ top: y, behavior: 'instant' }); },
  bag: () => drawer('bag'), menu: () => drawer('menu'), shut: () => $('#drawer').close(), drop(b) { bag.splice(+b.dataset.v, 1); saveBag(); drawer('bag'); },
  add(b) { const p = byId(b.dataset.p); if (!inBag(p)) bag.push({ id: p.id, v: pick[p.id] || 0 }); saveBag(); b.textContent = t('added'); drawer('bag'); },
  bset(b) { form[b.dataset.k] = b.dataset.v; if (b.dataset.k === 'store') month = ''; step++; rebook(true); },
  bstep(b) { step = +b.dataset.v; rebook(true); }, bday(b) { form.day = b.dataset.v; form.hour = ''; rebook(`[data-do=bday][data-v="${b.dataset.v}"]`); if (innerWidth <= 860) $('.hrs').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); },
  bmonth(b) { const [y, m] = month.split('-').map(Number), d = new Date(Date.UTC(y, m - 1 + +b.dataset.v, 1, 12)); month = iso(d).slice(0, 7); rebook(`[data-do=bmonth][data-v="${b.dataset.v}"]:not([disabled])`); },
  tint: b => hero?.tint(b.dataset.v), wear() { wearI++; wear(); },
  rail(b) { const r = $('.rail'); r.scrollBy({ left: b.dataset.v * r.clientWidth * .6 * (L === 1 ? -1 : 1), behavior: calm.matches ? 'auto' : 'smooth' }); },
  reset() { Object.assign(filt, { q: '', gender: '', shape: '', mat: '', lens: '', type: '' }); if (location.hash === '#collection') paint(); else location.hash = '#collection'; },
  color(b) {
    const p = byId(b.dataset.p), i = pick[p.id] = +b.dataset.v, c = p.v[i], tn = tint(c); if ($('.ar')) { dock(p); $('.ask .flat').innerHTML = mini(p); return tryon?.setFrame(p, c, tn); }
    $$('.info .sw button').forEach((x, k) => x.setAttribute('aria-pressed', k === i)); $('#cname').textContent = `${tr(c.name)}, ${t('lens').toLowerCase()} ${tr(tn.name).toLowerCase()}`; $('.view .flat').innerHTML = frameSVG(p, c, tn, p.name); $('[data-do=add]').textContent = t(inBag(p) ? 'added' : 'add'); $('#owa').href = wa(ORDER_TEL, orderMsg([{ id: p.id, v: i }])); viewer?.color(); head();
  },
  cam: b => viewer?.st?.model && viewer.cam(b.dataset.v), zoom: b => viewer?.st && viewer.zoom(+b.dataset.v),
  arcam: () => arStart(), arphoto: () => $('#arfile').click(), arclose() { location.hash = from; },
  arpick(b) { arP = byId(b.dataset.p); const s = $('#arstrip').scrollLeft; dock(arP); $('#arstrip').scrollLeft = s; $('.ask .flat').innerHTML = mini(arP); tryon?.setFrame(arP, vi(arP), tint(vi(arP))); },
  shape() { const s = tryon?.shape(); if (!s) return say(t('shapeWait'), 4000); const ok = tryon.SUITS[s]; arList = [...PRODUCTS].sort((a, b) => (ok.includes(b.shape) - ok.includes(a.shape)) || b.pop - a.pop); arP = arList[0]; dock(arP); $('#arstrip').scrollLeft = 0; tryon.setFrame(arP, vi(arP), tint(vi(arP))); say(`${t('f_' + s)}<small>${t('shapeP')}</small>`, 9000); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-do]'); if (b) return act[b.dataset.do](b); const a = e.target.closest('a'); if (!a) return;
  if (a.id === 'labl') filt.lens = a.dataset.lens; if (a.dataset.i) pick[a.hash.slice(3)] = +a.dataset.i; if (a.id === 'bsend') { $('#bmsg').textContent = t(a.href ? 'sent' : 'needName'); if (!a.href) $('#bname').focus(); } if (/^#m-/.test(a.hash)) lastPic = $('.pic', a);
  if (a.hash && a.hash === location.hash && a.getAttribute('href')[0] === '#') paint();
});
document.addEventListener('keydown', e => { if (e.target.matches?.('.rail') && /Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); act.rail({ dataset: { v: (e.key === 'ArrowRight') !== (L === 1) ? 1 : -1 } }); } if (e.key === 'Escape' && $('.ar')) act.arclose(); });
document.addEventListener('change', e => {
  const x = e.target; if (x.id === 'arfile' && x.files[0]) { arStart(x.files[0]); x.value = ''; } if (x.dataset.f) { filt[x.dataset.f] = x.value; x.parentElement.classList.toggle('set1', !!x.value && x.dataset.f !== 'sort'); if (x.dataset.f === 'type') $('.cat h1').textContent = x.value ? t(x.value) : t('colT'); fillGrid(); }
});
document.addEventListener('input', e => { if (e.target.id === 'q') { filt.q = e.target.value; fillGrid(); } if (e.target.form?.id === 'bookf') { form[e.target.id === 'bname' ? 'who' : 'note'] = e.target.value; mem.set('book', form); bookLink(); } });
document.addEventListener('submit', e => { e.preventDefault(); $('#bsend')?.click(); });
paint();
