import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const fmt = (n) => Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ');

/** Общие скролл-анимации: появление, glitch, шапка, этапы, счётчики, параллакс фото. */
export function initScrollFx({ reduced, mm }) {
  // Шапка: прячется при скролле вниз, появляется при скролле вверх
  const hdr = document.getElementById('hdr');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      hdr.classList.toggle('is-scrolled', y > 40);
      hdr.classList.toggle('is-hidden', self.direction === 1 && y > 500);
    },
  });

  // Этапы: линия прогресса и подсветка шагов
  const steps = [...document.querySelectorAll('.step')];
  const fill = document.querySelector('.steps-fill');
  const lightSteps = (p) => steps.forEach((s, i) => s.classList.toggle('is-on', p >= i / steps.length + 0.01));
  if (reduced) {
    steps.forEach((s) => s.classList.add('is-on'));
    gsap.set(fill, { scaleX: 1, scaleY: 1 });
  } else {
    mm.add({ wide: '(min-width: 900px)', narrow: '(max-width: 899px)' }, (ctx) => {
      const prop = ctx.conditions.wide ? 'scaleX' : 'scaleY';
      gsap.fromTo(fill, { [prop]: 0 }, {
        [prop]: 1, ease: 'none',
        scrollTrigger: {
          trigger: '.steps', start: 'top 75%', end: 'bottom 55%', scrub: 0.6,
          onUpdate: (self) => lightSteps(self.progress),
        },
      });
    });
  }

  // Счётчики
  document.querySelectorAll('[data-count]').forEach((el) => {
    const to = +el.dataset.count;
    const suffix = el.dataset.suffix || '';
    if (reduced) { el.textContent = fmt(to) + suffix; return; }
    const o = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: 'top 85%', once: true,
      onEnter: () => gsap.to(o, { v: to, duration: 2, ease: 'power3.out', onUpdate: () => (el.textContent = fmt(o.v) + suffix) }),
    });
  });

  if (reduced) {
    document.querySelectorAll('.glitch').forEach((h) => (h.dataset.text = h.innerText));
    return;
  }

  // Заголовки: выезд + лёгкий glitch один раз
  document.querySelectorAll('.glitch').forEach((h) => {
    h.dataset.text = h.innerText;
    gsap.from(h, {
      y: 60, opacity: 0, duration: 1, ease: 'expo.out',
      scrollTrigger: { trigger: h, start: 'top 85%', once: true },
      onComplete: () => {
        h.classList.add('is-glitching');
        setTimeout(() => h.classList.remove('is-glitching'), 650);
      },
    });
  });

  // Появление блоков пачками
  const reveal = (selector, opts = {}) =>
    ScrollTrigger.batch(selector, {
      start: 'top 88%', once: true,
      onEnter: (els) => gsap.from(els, { y: 50, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, clearProps: 'transform,opacity', ...opts }),
    });
  reveal('.sec-sub, .sec-label');
  reveal('.svc-card', { y: 70 });
  reveal('.tgl, .brand-opt', { y: 20, duration: 0.6, stagger: 0.03 });
  reveal('.board, .cmp, .g-item, .stat, .feats li, .ct-info, .ct-map, .step');

  // Параллакс внутри фото работ (только десктоп)
  mm.add('(min-width: 768px)', () => {
    document.querySelectorAll('.g-media').forEach((m) => {
      gsap.fromTo(m, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: m.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    gsap.from('.ftr-big', { yPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.ftr', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  });
}
