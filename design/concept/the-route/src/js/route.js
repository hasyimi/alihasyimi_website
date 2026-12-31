// The phone map: one winding route, stops in the order they happened. Map units are 322 wide, the width of the phone screen.
const STOPS = [
  { id: 'cnt', at: [96, 70], y: 2010, name: 'CNT Travel' },
  { id: 'y2017', at: [214, 190], y: 2017, name: 'Jerusalem', pin: 'jerusalem' },
  { id: 'y2017', at: [108, 305], y: 2017, name: 'New York', pin: 'new-york' },
  { id: 'y2017', at: [216, 420], y: 2017, name: 'Boston', pin: 'boston' },
  { id: 'y2017', at: [112, 535], y: 2017, name: 'London', pin: 'london' },
  { id: 'naavee', at: [206, 680], y: 2018, name: 'Naavee', ended: 1 },
  { id: 'hatra', at: [104, 815], y: 2023, name: 'Hatra Group', ended: 1 },
  { id: 'lima', at: [214, 955], y: 2025, name: 'Lima Pilar' },
  { id: 'bezhoe', at: [112, 1095], y: 'Today', name: 'BeZhoe' },
];
const END = [176, 1235];
// What the card in the phone says at each chapter.
const CARD = {
  start: ['Five companies', 'Tap a stop, or scroll'],
  cnt: ['CNT Travel', 'Co-founder and director'],
  y2017: ['Four cities in one year', 'January to November 2017'],
  naavee: ['PT Naavee', 'Co-founder'],
  hatra: ['PT Hatra Group Resources', 'President director'],
  lima: ['PT Lima Pilar Capital', 'Co-founder'],
  bezhoe: ['PT BeZhoe InfoTek Indonesia', 'CEO and co-founder'],
};
const YEAR = { start: 2010, cnt: 2010, y2017: 2017, naavee: 2018, hatra: 2023, lima: 2025, bezhoe: 2026 }; // 2026 is shown as Today: BeZhoe itself has run since 2016
const $ = s => document.querySelector(s), map = $('#map'), world = $('#world'), bright = $('#bright'), faint = $('#faint'), sheet = $('#sheet'), year = $('#year');
const still = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width: 1000px)');

// One smooth line through every stop.
const pts = [...STOPS.map(s => s.at), END];
const d = pts.slice(1).reduce((a, p, i) => { const q = pts[i], m = (p[1] - q[1]) / 2; return a + ` C${q[0]},${q[1] + m} ${p[0]},${p[1] - m} ${p[0]},${p[1]}` }, `M${pts[0]}`);
bright.setAttribute('d', d); faint.setAttribute('d', d);
const total = bright.getTotalLength();
const lengthAt = y => { let a = 0, b = total; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; bright.getPointAtLength(m).y < y ? a = m : b = m } return a };
bright.style.strokeDasharray = total;

const btns = STOPS.map(s => {
  const b = document.createElement('button'); b.className = 'stop' + (s.pin ? ' pin' : '') + (s.at[0] > 160 ? ' flip' : '');
  b.innerHTML = (s.pin ? `<img src="assets/pin-${s.pin}.webp" alt="">` : '<i></i>') + `<span><small>${s.y}</small><b>${s.name}</b></span>`;
  b.setAttribute('aria-label', `${s.y} ${s.name}`);
  b.onclick = () => document.querySelector(`.chapter[data-stop=${s.id}]`).scrollIntoView({ block: narrow.matches ? 'start' : 'center' });
  $('#stops').append(b); return b;
});

// On a phone the card covers the bottom of the picture; the rest of the screen is what the visitor sees.
const wide = matchMedia('(orientation: landscape) and (max-height: 500px)');
const seen = id => $('.hero').offsetHeight - (wide.matches ? 0 : $(id === 'hero' ? '.hero .card' : id === 'start' ? '.whole .card' : `.chapter[data-stop=${id}] .card`).offsetHeight + 10);
// A view of the map: k zoom, x and y offset, len how much of the route is lit.
function view(id) {
  const w = map.clientWidth, h = narrow.matches ? seen(id === 'app' ? 'bezhoe' : id) : map.clientHeight;
  if (id === 'start' && narrow.matches) { const k = Math.min(.62, (h - 84) / 1150); return { k, x: Math.max(4, (w - 322 * k - 170) / 2), y: 70 - 40 * k, len: total, o: 1 } }
  if (id === 'start') { const k = (h - 20) / (END[1] + 60); return { k, x: 6, y: 8, len: total, o: 1 } }
  if (id === 'app') { const v = view('bezhoe'), s = STOPS.at(-1), z = v.k * 2.4; return { k: z, x: w / 2 - s.at[0] * z, y: h / 2 - s.at[1] * z, len: v.len, o: 0 } } // closing in on the BeZhoe stop
  const own = STOPS.filter(s => s.id === id), mid = own.reduce((a, s) => a + s.at[1], 0) / own.length, k = narrow.matches && id === 'y2017' ? Math.min(w / 322, (h - 146) / 345) : (w / 322) * (id === 'y2017' ? Math.min(.95, h / 440) : 1);
  return { k, x: (w - 322 * k) / 2, y: (narrow.matches ? h * .5 + 24 : h * .5) - mid * k, len: lengthAt(own.at(-1).at[1]), o: 0 };
}
function draw(v, here) {
  world.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.k})`;
  bright.style.strokeDashoffset = total - v.len;
  bright.style.strokeWidth = faint.style.strokeWidth = 5 / v.k;
  const over = v.o > .5, col = Math.max(map.clientWidth < 300 ? 92 : 134, 216 * v.k + v.x + 28);
  btns.forEach((b, i) => {
    const s = STOPS[i], x = s.at[0] * v.k + v.x, y = s.at[1] * v.k + v.y;
    b.style.transform = `translate(${x}px,${y}px)`; b.style.setProperty('--lx', over ? `${col - x}px` : '');
    b.classList.toggle('here', s.id === here); b.classList.toggle('over', over);
    b.y = y; b.classList.toggle('gone', narrow.matches && !over && s.id !== here && y < 72); // under the year and the skip links
    if (s.id === 'y2017') { const few = over && v.k < .34; // the small overview shows one row for the four cities
      b.classList.toggle('tuck', few && s.pin !== 'new-york'); if (s.pin === 'new-york') label(i, few) }
  });
}
const every = [...document.querySelectorAll('.chapter')], mix = (a, b, t) => a + (b - a) * t;
const flat = $('[data-scene=flat]'); let now = '', chapters = every;
const pick = () => { chapters = every.filter(c => !c.classList.contains(narrow.matches ? 'extra' : 'whole')) }; pick();
let scene = '';
function show(id, back) {
  if (back !== scene) { scene = back; document.querySelectorAll('.scene>*').forEach(i => i.classList.toggle('on', i.dataset.scene === back)) }
  if (id !== now) { now = id; card() }
}
// After the last stop the phone turns over and becomes the products: it slides between screens of one product and flips to the next.
const turn = $('.turn'), apps = $('#apps'), glass = $('.screen'), shots = Object.fromEntries([...apps.children].map(i => [i.dataset.app, i]));
const world_of = c => c.dataset.app ? c.dataset.scene : 'map', backOf = c => c.dataset.scene || (['start', 'cnt', 'y2017', 'lima'].includes(c.dataset.stop) ? c.dataset.stop : 'flat');
function pose(c) {
  if (!c.dataset.app || narrow.matches) return { x: 0, rx: 0, ry: 0, rz: 0 };
  const w = $('.stage').clientWidth, mid = w / 2 - (turn.offsetLeft + turn.offsetWidth / 2), side = c.dataset.scene === 'zen' ? 1 : -1;
  return { x: mid, rx: 4, ry: 17 * side, rz: -1.5 * side };
}
function device(a, b, t) {
  const A = pose(a), B = pose(b), v = {}, flip = world_of(a) !== world_of(b), app = (t < .5 ? a : b).dataset.app; for (const p in A) v[p] = mix(A[p], B[p], t);
  if (flip) v.ry = t < .5 ? mix(A.ry, -90, t * 2) : mix(90, B.ry, t * 2 - 1);
  turn.style.transform = v.ry || v.x ? `perspective(1700px) translateX(${v.x}px) translateZ(${-turn.offsetWidth / 2 * Math.abs(Math.sin(v.ry * Math.PI / 180))}px) rotateX(${v.rx}deg) rotateY(${v.ry}deg) rotateZ(${v.rz}deg)` : 'none';
  turn.style.setProperty('--b', Math.min(1, Math.abs(Math.sin(v.ry * Math.PI / 180)) * 2.5)); // on a phone the frame only shows while it turns
  turn.classList.toggle('deep', !!v.ry); glass.style.visibility = app ? 'hidden' : 'visible'; apps.style.visibility = app ? 'visible' : 'hidden';
  for (const k in shots) {
    const f = a.dataset.app, g = b.dataset.app; let x = null; // null: not on the glass
    if (flip || f === g) { if (k === app) x = 0 } else if (k === f && t < 1) x = -28 * t; else if (k === g && t > 0) x = 100 * (1 - t);
    shots[k].style.visibility = x === null ? 'hidden' : 'visible'; if (x !== null) shots[k].style.transform = `translateX(${x}%)`;
  }
}
const label = (i, few) => { const t = few ? 'Four cities' : STOPS[i].name, b = btns[i].querySelector('b'); if (b.textContent !== t) b.textContent = t };
function card() { const c = CARD[now] || CARD.start; sheet.innerHTML = `<b>${c[0]}</b><span>${c[1]}</span>`; $('#barnote').hidden = now !== 'start';
  btns.forEach((b, i) => label(i)) }
// Phones: photos open out of their stop on the map and close back into it; the card leaves before the screen changes and returns after.
const clamp = x => Math.min(1, Math.max(0, x)), photo = c => c.classList.contains('hero') ? 'start' : ['cnt', 'lima'].includes(c.dataset.stop) ? c.dataset.stop : '';
function full() {
  const tops = chapters.map(c => c.getBoundingClientRect().top), i = Math.max(0, tops.findLastIndex(y => y <= 1)), j = Math.min(i + 1, chapters.length - 1), f = i === j ? 0 : clamp(-tops[i] / (tops[j] - tops[i]));
  let t = clamp((f - .2) / .6); if (still.matches) t = Math.round(t);
  return { i, j, f, t };
}
function layers(i, j, t, v) {
  const a = chapters[i], b = chapters[j];
  every.forEach(c => { const off = c === a ? clamp(t / .3) : c === b ? 1 - clamp((t - .7) / .3) : 1; c.firstElementChild.style.transform = off ? `translateY(calc(${off} * (100% + 120px)))` : 'none' });
  const high = $('.stage').offsetHeight; let covered = false;
  $('.scene [data-scene=start]').style.setProperty('--under', `${Math.max(0, high - (seen('hero') - 20) / .45)}px`); // keeps the face above the card
  $('.scene [data-scene=lima]').style.setProperty('--under', `${Math.max(0, high - seen('lima') - 24)}px`); // keeps the K-Laser unit above the card
  for (const id of ['start', 'cnt', 'lima']) {
    const o = photo(a) === id ? 1 - clamp((t - .12) / .4) : photo(b) === id ? clamp((t - .5) / .4) : 0, el = $(`.scene [data-scene=${id}]`), W = el.clientWidth, H = el.clientHeight, s = STOPS.find(s => s.id === (id === 'start' ? 'cnt' : id));
    const x = s.at[0] * v.k + v.x + turn.offsetLeft, y = s.at[1] * v.k + v.y; if (o) covered = true;
    el.style.clipPath = o === 1 ? 'none' : `circle(${o * o * Math.hypot(Math.max(x, W - x), Math.max(y, H - y))}px at ${x}px ${y}px)`;
  }
  const n = chapters.indexOf(t < .5 ? a : b), now = chapters.findIndex(c => c.id === 'now'), ahead = $('#ahead');
  $('#jump').classList.toggle('off', !n); // the first screen has the menu
  if (n < now) { ahead.textContent = 'Current work'; ahead.hash = '#now' } else { ahead.textContent = 'Companies'; ahead.hash = '#companies' }
  return covered;
}
function update() {
  let i, t;
  if (narrow.matches) ({ i, t } = full());
  else {
    const line = (64 + innerHeight) / 2, mids = chapters.map(c => { const r = c.getBoundingClientRect(); return r.top + r.height / 2 });
    i = Math.max(0, mids.findLastIndex(m => m <= line));
    t = clamp(((line - mids[i]) / ((mids[i + 1] ?? mids[i]) - mids[i] || 1) - .22) / .56); t = still.matches ? Math.round(t) : t * t * (3 - 2 * t);
  }
  const j = Math.min(i + 1, chapters.length - 1);
  const key = c => c.dataset.app ? 'app' : c.dataset.stop, A = key(chapters[i]), B = key(chapters[j]), a = view(A), b = view(B), v = {};
  const pa = narrow.matches && photo(chapters[i]) ? .3 : 0, pb = narrow.matches && photo(chapters[j]) ? .3 : 0, m = clamp((t - pa) / (1 - pa - pb)), g = narrow.matches ? m * m * (3 - 2 * m) : t; // the map travels while no photo covers it
  for (const p in a) v[p] = mix(a[p], b[p], g);
  if (A === 'start' && B !== 'start') v.len = t < .5 ? total : b.len;
  const id = t < .5 ? A : B, stop = id === 'app' ? 'bezhoe' : id; draw(v, stop); show(stop, backOf(chapters[t < .5 ? i : j])); device(chapters[i], chapters[j], t); const covered = narrow.matches && layers(i, j, t, v), low = narrow.matches ? seen(stop) : map.clientHeight;
  btns.forEach(b => { b.inert = covered || id === 'app' || b.y < 0 || b.y > low }); // only stops that can be seen can be used
  flat.style.transform = `translateY(${-33 * Math.min(1, (i + t) / 6)}%)`; const yr = Math.round(mix(YEAR[A] || 2026, YEAR[B] || 2026, t)); year.textContent = yr === 2026 ? 'Today' : yr;
}
let queued = 0; const ask = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; update() }) };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
// Turning the phone keeps the visitor on the same screen.
let across = innerWidth, spot = null;
addEventListener('scroll', () => { if (innerWidth === across) { const { i, j, f } = full(); spot = scrollY < $('.route').offsetHeight - innerHeight ? chapters[f > .5 ? j : i] : null } }, { passive: true });
addEventListener('resize', () => { if (innerWidth !== across) { across = innerWidth; if (narrow.matches) spot?.scrollIntoView({ block: 'start', behavior: 'instant' }) } });
narrow.addEventListener('change', () => { pick(); every.forEach(c => c.firstElementChild.style.transform = ''); document.querySelectorAll('.scene>*').forEach(e => e.style.clipPath = ''); ask() });
// Phones: never rest halfway through a change. When scrolling stops there, go on to the nearer screen.
let hand = 0, held = 0, rest = 0, last = 0, down = 1;
const settle = () => { if (!narrow.matches || held || !hand) return; const { i, j, f, t } = full(); if (t > 0 && t < 1) chapters[f > (down > 0 ? .35 : .65) ? j : i].scrollIntoView({ block: 'start' }) };
const wait = () => { clearTimeout(rest); rest = setTimeout(settle, 140) };
// Only a visitor's own scrolling settles; a tapped link or stop finishes its own way.
for (const e of ['touchmove', 'wheel', 'keydown']) addEventListener(e, () => { hand = 1 }, { passive: true });
for (const e of ['click', 'popstate', 'focusin']) addEventListener(e, () => { hand = 0 }, true);
addEventListener('touchstart', () => { held = 1; clearTimeout(rest) }, { passive: true });
for (const e of ['touchend', 'touchcancel']) addEventListener(e, () => { held = 0; wait() }, { passive: true });
addEventListener('scroll', () => { if (scrollY !== last) down = scrollY - last; last = scrollY; wait() }, { passive: true });
$('.chapters').addEventListener('focusin', e => { if (narrow.matches && e.target.matches(':focus-visible')) e.target.closest('.chapter').scrollIntoView({ block: 'start' }) });
document.fonts.ready.then(update);
update();
