// The trail winds back on itself. Each leg ends at the next chapter.
const STOPS = [
  { id: 'cnt', name: 'CNT Travel', leg: 'M72 485', photos: ['london'] },
  { id: 'y2017', name: 'Four cities', leg: 'Q94 478 140 470T159 452Q128 446 164 439L238 425Q277 416 264 401', photos: ['pin-jerusalem', 'pin-new-york', 'pin-boston', 'pin-london'] },
  { id: 'naavee', name: 'Naavee', leg: 'C248 378 187 393 194 372Q195 363 224 361T236 350L190 328Q181 322 170 303T146 301L123 325Q117 333 95 333' },
  { id: 'hatra', name: 'Hatra', leg: 'Q54 330 90 303L140 275Q158 266 126 258L100 253Q85 249 110 238T119 219L85 190' },
  { id: 'lima', name: 'Lima Pilar', leg: 'Q113 189 136 211T193 239Q213 248 234 248L262 249', photos: ['k-laser'] },
  { id: 'bezhoe', name: 'BeZhoe', leg: 'C288 247 248 205 231 198Q200 185 233 178L262 172Q282 166 259 148L240 126' },
];
const CARD = {
  start: ['My climb so far', 'Tap a chapter or scroll to climb'],
  cnt: ['CNT Travel', 'Co-founder and director'],
  y2017: ['Four cities in one year', 'January to November 2017'],
  naavee: ['PT Naavee', 'Co-founder'],
  hatra: ['PT Hatra Group Resources', 'President director'],
  lima: ['PT Lima Pilar Capital', 'Co-founder'],
  bezhoe: ['PT BeZhoe InfoTek Indonesia', 'CEO and co-founder'],
};
const YEAR = { start: 2010, cnt: 2010, y2017: 2017, naavee: 2018, hatra: 2023, lima: 2025, bezhoe: 2026 }; // Today is a chapter, not BeZhoe’s founding year
const $ = s => document.querySelector(s), map = $('#map'), world = $('#world'), bright = $('#bright'), sheet = $('#sheet'), year = $('#year');
const still = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width: 1000px)');
const ali = $('#ali'), firman = $('#partners'), trail = {};
let d = '';
for (const s of STOPS) {
  d += s.leg;
  bright.setAttribute('d', d);
  s.len = bright.getTotalLength();
  s.at = bright.getPointAtLength(s.len);
  trail[s.id] = s;
}
$('#bed').setAttribute('d', d);
$('#faint').setAttribute('d', d);
const total = bright.getTotalLength();
bright.style.strokeDasharray = total;

// During a long jump the labels in transit are inert. Restore keyboard focus on arrival.
let destination = null;
for (const s of STOPS) {
  const b = document.createElement('button'), y = s.id === 'bezhoe' ? 'Today' : YEAR[s.id];
  b.className = 'stop';
  b.innerHTML = `<span><small>${y}</small><b>${s.name}</b></span>`;
  b.onclick = e => {
    destination = e.detail === 0 ? s : null;
    $(`.chapter[data-stop=${s.id}]`).scrollIntoView({ block: narrow.matches ? 'start' : 'center' });
  };
  $('#stops').append(b); s.button = b;
  if (s.photos) {
    const strip = document.createElement('div');
    strip.className = 'souvenir';
    strip.innerHTML = s.photos.map(p => `<img src="assets/${p}.webp" alt="">`).join('');
    map.append(strip); s.strip = strip;
  }
}

// Leave room for the menu and the text. Keep the higher peak visible from Hatra onward.
const wide = matchMedia('(orientation: landscape) and (max-height: 500px)');
const seen = id => $('.hero').offsetHeight - (wide.matches ? 0 : $(id === 'hero' ? '.hero .card' : id === 'start' ? '.whole .card' : `.chapter[data-stop=${id}] .card`).offsetHeight + 10);
function view(id) {
  const w = map.clientWidth, top = narrow.matches ? 66 : 0;
  const h = (narrow.matches ? seen(id === 'app' ? 'bezhoe' : id) : map.clientHeight) - top;
  if (id === 'start') return { k: w / 360, z: h / 540, x: 0, y: top, len: 0 };
  const s = trail[id === 'app' ? 'bezhoe' : id];
  const k = w / 314, gap = { cnt: .62, y2017: .48, naavee: .56, hatra: .64, lima: .6, bezhoe: .58 }[s.id] * h;
  const z = Math.min(h / 264, gap / Math.min(s.at.y, 190));
  const x = (w - 360 * k) / 2;
  return { k, z, x, y: top + gap - s.at.y * z, len: s.len };
}

function draw(v, id, covered, strength) {
  const { k, z, x, y, len } = v, w = map.clientWidth, over = id === 'start';
  world.style.transform = `translate(${x}px,${y}px) scale(${k},${z})`;
  const radius = Math.min(k, z);
  $('#sun').setAttribute('transform', `translate(203 50) scale(${radius/k} ${radius/z})`);
  bright.style.strokeDashoffset = total - len;
  const point = bright.getPointAtLength(len);
  const facing = bright.getPointAtLength(len + 1).x >= bright.getPointAtLength(len - 1).x ? 1 : -1;
  const size = over ? .77 : 1.12;
  ali.setAttribute('transform', `translate(${point.x} ${point.y}) scale(${facing * size / k} ${size / z})`);
  firman.setAttribute('transform', `translate(${point.x + 28 / k} ${point.y + 5 / z}) scale(${-1 / k} ${1 / z})`);
  firman.style.opacity = clamp((len - total + 42) / 42);

  const low = narrow.matches ? seen(id === 'app' ? 'bezhoe' : id) : map.clientHeight;
  const top = narrow.matches ? 66 : 0;
  const routeHeight = low - top;
  const settled = strength > .75;
  // A single column needs 44px between rows. On short maps each label takes the side of its stop,
  // and the first one stands just right of the hiker.
  const compact = over && routeHeight * .72 / 5 < 44;
  map.classList.toggle('compact', compact && w < 284);
  for (const s of STOPS) {
    const b = s.button, current = id === s.id;
    const px = s.at.x * k + x, py = s.at.y * z + y;
    // Stagger the overview labels to keep six full tap targets on short screens.
    const left = px < w / 2 ? px + 18 : px - 18 - b.offsetWidth;
    const shift = { hatra: -48, lima: 52, naavee: -66, bezhoe: 55, cnt: 0, y2017: 55 };

    const row = { bezhoe: 0, hatra: 1, lima: 2, naavee: 3, y2017: 4, cnt: 5 }[s.id];
    const dx = compact ? (s.id === 'cnt' ? px + 14 : row % 2 ? 6 : w - b.offsetWidth - 6) :
      Math.max(7, Math.min(left + (over ? shift[s.id] || 0 : 0), w - b.offsetWidth - 7));
    const cy = compact ? top + (row === 5 ? routeHeight - 24 : 38 + row * (routeHeight - 114) / 4) :
      over ? top + routeHeight * .19 + row * (routeHeight * .72 / 5) :
      py + ({ hatra: -11, lima: 13, naavee: 12, y2017: -6 }[s.id] || 0);
    b.style.transform = `translate(${Math.round(dx)}px,${Math.round(cy) - 22}px)`;
    b.classList.toggle('here', current);
    b.setAttribute('aria-current', current ? 'step' : 'false');
    b.inert = !settled || covered || id === 'app' || !(over || current) || cy < (narrow.matches ? 88 : 22) || cy + 22 > low;
    if (destination === s && current && !b.inert) {
      b.focus({ preventScroll: true });
      destination = null;
    }
    if (s.strip) {
      const available = low - cy - 38;
      s.strip.style.setProperty('--size', `${Math.max(0, Math.min(76, available))}px`);
      s.strip.style.transform = `translate(-50%, 0) scale(${current ? strength : 0})`;
      s.strip.style.top = `${cy + 26}px`;
    }
  }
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
function card() {
  const c = CARD[now] || CARD.start;
  sheet.innerHTML = `<b>${c[0]}</b><span>${c[1]}</span>`;
  $('#barnote').hidden = now !== 'start';
}
const clamp = x => Math.min(1, Math.max(0, x));
function full() {
  const tops = chapters.map(c => c.getBoundingClientRect().top), i = Math.max(0, tops.findLastIndex(y => y <= 1)), j = Math.min(i + 1, chapters.length - 1), f = i === j ? 0 : clamp(-tops[i] / (tops[j] - tops[i]));
  let t = clamp((f - .2) / .6); if (still.matches) t = Math.round(t);
  return { i, j, f, t };
}
function layers(i, j, t, v) {
  const a = chapters[i], b = chapters[j];
  every.forEach(c => { const off = c === a ? clamp(t / .3) : c === b ? 1 - clamp((t - .7) / .3) : 1; c.firstElementChild.style.transform = off ? `translateY(calc(${off} * (100% + 120px)))` : 'none' });
  const photo = $('.scene [data-scene=start]'), high = $('.stage').offsetHeight;
  photo.style.setProperty('--under', `${Math.max(0, high - (seen('hero') - 20) / .45)}px`);
  const cover = a.classList.contains('hero') ? 1 - clamp((t - .12) / .6) : 0;
  const x = trail.cnt.at.x * v.k + v.x + turn.offsetLeft, y = trail.cnt.at.y * v.z + v.y;
  photo.style.clipPath = cover === 1 ? 'none' : `circle(${cover * Math.hypot(photo.clientWidth, high)}px at ${x}px ${y}px)`;
  const n = chapters.indexOf(t < .5 ? a : b), now = chapters.findIndex(c => c.id === 'now'), ahead = $('#ahead');
  $('#jump').classList.toggle('off', !n); // the first screen has the menu
  if (n < now) { ahead.textContent = 'Current work'; ahead.hash = '#now' } else { ahead.textContent = 'Companies'; ahead.hash = '#companies' }
  return cover > 0;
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
  const g = narrow.matches ? t * t * (3 - 2 * t) : t;
  for (const p in a) v[p] = mix(a[p], b[p], g);
  const id = t < .5 ? A : B;
  show(id === 'app' ? 'bezhoe' : id, backOf(chapters[t < .5 ? i : j]));
  device(chapters[i], chapters[j], t);
  const covered = narrow.matches && layers(i, j, t, v);
  draw(v, id, covered, Math.abs(2 * t - 1));
  flat.style.transform = `translateY(${-33 * Math.min(1, (i + t) / 6)}%)`; year.textContent = YEAR[id] < 2026 ? YEAR[id] : 'Today';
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
for (const e of ['touchmove', 'wheel', 'keydown']) addEventListener(e, () => { hand = 1; destination = null }, { passive: true });
for (const e of ['click', 'popstate', 'focusin']) addEventListener(e, () => { hand = 0 }, true);
addEventListener('touchstart', () => { held = 1; clearTimeout(rest) }, { passive: true });
for (const e of ['touchend', 'touchcancel']) addEventListener(e, () => { held = 0; wait() }, { passive: true });
addEventListener('scroll', () => { if (scrollY !== last) down = scrollY - last; last = scrollY; wait() }, { passive: true });
$('.chapters').addEventListener('focusin', e => { if (narrow.matches && e.target.matches(':focus-visible')) e.target.closest('.chapter').scrollIntoView({ block: 'start' }) });
document.fonts.ready.then(update);
update();
