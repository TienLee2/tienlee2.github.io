{
// ---- the living city: small parts over each building picture, moved by CSS only ----
const $ = i => document.getElementById(i), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
document.documentElement.classList.add('js');
const H = {small: 470, owl: 640, stories: 620, job: 780, love: 560, dream: 1080};
// p(building, x, y, width, height, class, drawing, extra style): numbers use the building's own 300-wide drawing
const at = (k, x, y, w) => `left:${x / 3}%;top:${y / H[k] * 100}%;width:${w / 3}%;`;
const p = (k, x, y, w, h, c, d, st = '') => `<svg class="p ${c}" style="${at(k, x, y, w)}${st}" viewBox="${x} ${y} ${w} ${h}">${d}</svg>`;
const reel = x => p('love', x - 13, 288, 26, 26, 'spin', `<circle cx="${x}" cy="301" r="13" fill="#fff"/><path stroke="#0a0620" stroke-width="4" d="M${x} 290v22M${x - 9.5} 295.500l19 11M${x - 9.5} 306.500l19-11"/><circle cx="${x}" cy="301" r="4" fill="#0a0620"/>`);
const PARTS = {
  owl: () => `<img class="p peanut" style="${at('owl', -32, -15, 364)}" src="img/peanut-owl.webp" width="728" height="578" alt="">`,
  small: () => p('small', 120, 16, 60, 112, 'stick', '<path stroke="#140a24" stroke-width="21" stroke-linecap="round" d="M150 120V62"/><path stroke="#d8d0ff" stroke-width="11" d="M150 124V62"/><circle cx="150" cy="44" r="25" fill="#ff4a92" stroke="#140a24" stroke-width="6"/><circle cx="141" cy="35" r="8" fill="#ffd0e4"/>')
    + p('small', 34, 258, 232, 68, '', '<path fill="#19e3ff" d="M38 280h4v18h-4zM98 288h4v18h-4z"/><path fill="#19e3ff" opacity=".35" d="M69 262h2v60h-2z"/><path fill="#ff2e88" d="M126 268h10v8h-10zM145 268h10v8h-10zM164 268h10v8h-10z"/><path fill="#7dffb0" d="M196 312h68v3h-68z"/><path fill="#ff9d3c" d="M238 300h10v12h-10z"/>'),
  stories: () => ['menu', 'red1', 'rfr2', 'town1'].map((f, i) => `<img class="p film ${i ? '' : 'a'}" style="${at('stories', 44, 160, 212)}aspect-ratio:212/130;animation-delay:${i * 4}s" src="img/t-${f}.webp" alt="">`).join(''),
  job: () => p('job', 143.5, 672, 13, 28, 'lift', '<rect x="143.500" y="672" width="13" height="28" rx="2" fill="#fff6c8"/>'),
  love: big => reel(113) + reel(187) + [133, 142, 151, 160].slice(0, big ? 4 : 2).map((x, i) => p('love', big ? x : x + 9, 289, 6, 24, 'eq', `<path fill="#19e3ff" d="M${big ? x : x + 9} 289h6v24h-6z"/>`, `animation-delay:-${i * .27}s`)).join(''),
  dream: () => p('dream', 105, 84, 100, 100, '', '<path fill="#ffc23d" stroke="#140a24" stroke-width="7" stroke-linejoin="round" d="M155 86l12 36 38 12-38 12-12 36-12-36-38-12 38-12z"/>') + p('dream', 252, 228, 44, 120, 'hook', '<path stroke="#d9cdf5" stroke-width="2" d="M272 228v96"/><path fill="#ff4a92" stroke="#140a24" stroke-width="6" stroke-linejoin="round" d="M256 324h32v20h-32z"/>'),
};
document.querySelectorAll('.b').forEach(b => b.insertAdjacentHTML('beforeend', PARTS[b.dataset.b](!b.closest('.tw'))));
// moving parts (eyes, reels, crane hook...) stay hidden until the building picture itself is there; if it fails, try the small copy once
document.querySelectorAll('.b').forEach(b => { const i = b.querySelector('img'), ok = () => { if (i.naturalWidth) b.classList.add('ok'); };
  const bad = () => { if (i.dataset.again) return; i.dataset.again = 1; i.removeAttribute('srcset'); i.src = `img/b-${b.dataset.b}-s.webp`; };
  i.addEventListener('load', ok); i.addEventListener('error', bad); if (i.complete) i.naturalWidth ? ok() : bad(); });

// sections: play when on screen, stop when not
const secs = document.querySelectorAll('.hero,.s,.end');
if (window.IntersectionObserver) { const run = new IntersectionObserver(es => { for (const e of es) e.target.classList.toggle('idle', !e.isIntersecting); }); secs.forEach(s => run.observe(s)); }

// computers with a mouse only: the first screen has a little depth
if (mouse && !calm) {
  const par = [...document.querySelectorAll('[data-p]')]; let want = 0, now = 0, on = false;
  const step = () => { now += (want - now) * .09; if (!$('top').classList.contains('idle')) for (const e of par) e.style.transform = `translate3d(${(now * e.dataset.p).toFixed(2)}px,0,0)`;
    if (Math.abs(want - now) > .003) requestAnimationFrame(step); else on = false; };
  addEventListener('pointermove', e => { want = e.clientX / innerWidth - .5; if (!on) { on = true; requestAnimationFrame(step); } }, {passive: true});
}

// travel: a far jump goes through a short fade, a near one slides. The address changes too, so the phone's Back button returns to the city
const root = document.documentElement, veil = $('veil');
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || calm || e.metaKey || e.ctrlKey || e.shiftKey) return; const id = a.getAttribute('href'), to = document.querySelector(id);
  if (!to || Math.abs(to.getBoundingClientRect().top) < innerHeight * 1.5) return; e.preventDefault(); veil.classList.add('on');
  setTimeout(() => { root.style.scrollBehavior = 'auto'; try { if (location.hash !== id) location.hash = id; } catch {} to.scrollIntoView(); requestAnimationFrame(() => { root.style.scrollBehavior = ''; veil.classList.remove('on'); }); }, 240); });

// the folded menu: opens over the whole screen; the cross, Esc, the phone's Back button or a name closes it
const burger = $('burger'), others = document.querySelectorAll('.skip,.hero,main,.end'); let watch;
const fold = open => { if (open === root.classList.contains('open')) return; root.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Menu'); others.forEach(e => { e.inert = open; });
  if (open && window.CloseWatcher) { watch = new CloseWatcher(); watch.onclose = () => { watch = null; fold(false); }; } else if (!open && watch) { const w = watch; watch = null; w.destroy(); } };
burger.addEventListener('click', () => fold(!root.classList.contains('open')));
addEventListener('keydown', e => { if (e.key === 'Escape') fold(false); });
document.querySelector('.nav').addEventListener('click', e => { if (e.target.closest('a')) fold(false); });
// it marks the part you are in
const tabs = new Map([...$('go').children].map(a => [a.hash.slice(1), a]));
if (window.IntersectionObserver) { const at = new IntersectionObserver(es => { for (const e of es) { const a = tabs.get(e.target.id); e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); } }, {rootMargin: '-45% 0px -54% 0px'}); document.querySelectorAll('.s').forEach(s => at.observe(s)); }

// copy the email; if the browser does not allow it, select the text instead
$('copy').addEventListener('click', async e => { const b = e.currentTarget, m = $('mail'); try { await navigator.clipboard.writeText(m.textContent); b.textContent = 'Copied'; b.classList.add('ok'); } catch { getSelection().selectAllChildren(m); b.textContent = 'Selected, now copy it'; }
  setTimeout(() => { b.textContent = 'Copy email'; b.classList.remove('ok'); }, 2200); });

// when the first screen is done, quietly fetch the rest so no building is missing when you jump to it
const rest = () => document.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; });
if (!navigator.connection?.saveData) { const later = () => (window.requestIdleCallback || setTimeout)(rest); document.readyState === 'complete' ? later() : addEventListener('load', later); }
}
