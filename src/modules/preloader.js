import { gsap } from 'gsap';

const NS = 'http://www.w3.org/2000/svg';

function buildTicks(g) {
  for (let v = 0; v <= 100; v += 5) {
    const a = ((-120 + v * 2.4) * Math.PI) / 180;
    const major = v % 10 === 0;
    const r1 = major ? 110 : 118;
    const r2 = 126;
    const sin = Math.sin(a);
    const cos = Math.cos(a);
    const line = document.createElementNS(NS, 'line');
    line.setAttribute('x1', (r1 * sin).toFixed(2));
    line.setAttribute('y1', (-r1 * cos).toFixed(2));
    line.setAttribute('x2', (r2 * sin).toFixed(2));
    line.setAttribute('y2', (-r2 * cos).toFixed(2));
    line.setAttribute('stroke', v >= 80 ? '#ff6a00' : major ? '#bdbdbd' : '#4a4a4a');
    line.setAttribute('stroke-width', major ? '2.5' : '1.2');
    g.appendChild(line);
    if (v % 20 === 0) {
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('x', (92 * sin).toFixed(2));
      t.setAttribute('y', (-92 * cos + 5).toFixed(2));
      t.setAttribute('text-anchor', 'middle');
      if (v >= 80) t.setAttribute('fill', '#ff6a00');
      t.textContent = v;
      g.appendChild(t);
    }
  }
}

function pageLoaded() {
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  const load = new Promise((r) =>
    document.readyState === 'complete' ? r() : window.addEventListener('load', r, { once: true }),
  );
  // Не держим пользователя дольше 6 секунд, даже если что-то тормозит
  const cap = new Promise((r) => setTimeout(r, 6000));
  return Promise.race([Promise.all([fonts, load]), cap]);
}

/**
 * Спидометр 0 → 100, затем экран «разрезается».
 * Промис резолвится в момент разреза — чтобы hero начинал анимацию одновременно.
 */
export function runPreloader({ reduced }) {
  const root = document.getElementById('preloader');
  const top = root.querySelector('.pl-top');
  const bot = root.querySelector('.pl-bot');
  const slash = root.querySelector('.pl-slash');
  buildTicks(top.querySelector('.pl-ticks'));
  bot.innerHTML = top.innerHTML;

  const needles = root.querySelectorAll('.pl-needle');
  const nums = root.querySelectorAll('.pl-num');
  const arcs = root.querySelectorAll('.pl-arc');
  const reveal = () => document.body.classList.remove('is-loading');

  if (reduced) {
    return pageLoaded().then(
      () =>
        new Promise((resolve) => {
          reveal();
          gsap.to(root, { autoAlpha: 0, duration: 0.3, onComplete: () => { root.remove(); resolve(); } });
        }),
    );
  }

  const s = { v: 0 };
  const render = () => {
    gsap.set(needles, { rotation: -120 + s.v * 2.4, svgOrigin: '0 0' });
    const txt = String(Math.round(s.v)).padStart(3, '0');
    nums.forEach((n) => (n.textContent = txt));
    arcs.forEach((a) => a.setAttribute('stroke-dashoffset', String(100 - s.v)));
  };
  render();

  const warmup = gsap.to(s, { v: 66, duration: 1.4, ease: 'power2.inOut', onUpdate: render });

  return Promise.all([warmup, pageLoaded()]).then(
    () =>
      new Promise((resolve) => {
        const W = window.innerWidth;
        const H = window.innerHeight;
        const y1 = H * 0.58;
        const y2 = H * 0.44;
        gsap.set(slash, {
          top: y1,
          width: Math.hypot(W, y1 - y2) + 40,
          rotation: (Math.atan2(y2 - y1, W) * 180) / Math.PI,
          transformOrigin: '0% 50%',
          scaleX: 0,
        });

        const tl = gsap.timeline({ onComplete: () => root.remove() });
        tl.to(s, { v: 100, duration: 0.6, ease: 'power3.in', onUpdate: render })
          .to(needles, { rotation: '+=3', svgOrigin: '0 0', duration: 0.04, repeat: 5, yoyo: true, ease: 'none' })
          .to(slash, { scaleX: 1, duration: 0.32, ease: 'expo.out' })
          .add(() => { reveal(); resolve(); })
          .to(top, { yPercent: -102, xPercent: -3, rotation: -1.5, duration: 1.15, ease: 'expo.inOut' }, '<')
          .to(bot, { yPercent: 102, xPercent: 3, rotation: 1.5, duration: 1.15, ease: 'expo.inOut' }, '<')
          .to(slash, { opacity: 0, duration: 0.35 }, '<0.25');
      }),
  );
}
