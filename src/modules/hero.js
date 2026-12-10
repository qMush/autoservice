import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';

const rnd = gsap.utils.random;

function buildSpeedlines(host, count) {
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const s = document.createElement('i');
    s.style.top = `${rnd(8, 96)}%`;
    s.style.width = `${rnd(8, 34)}vw`;
    s.style.opacity = rnd(0.15, 0.7).toFixed(2);
    s.style.animationDuration = `${rnd(1.1, 3.6).toFixed(2)}s`;
    s.style.animationDelay = `${-rnd(0, 4).toFixed(2)}s`;
    frag.appendChild(s);
  }
  host.appendChild(frag);
}

/**
 * Готовит hero и возвращает:
 *  - intro(): сборка заголовка по буквам + машина въезжает в кадр
 *  - scroll(mm): привязка «выезда» машины и разлёта букв к скроллу
 */
export function initHero({ reduced }) {
  const hero = document.getElementById('hero');
  const title = hero.querySelector('.hero-title');
  const wrap = hero.querySelector('.hero-car-wrap');
  const carIntro = hero.querySelector('.hero-car-intro');
  const wheels = hero.querySelectorAll('.whl');
  const beam = hero.querySelector('.hero-beam');
  const glow = hero.querySelector('.head-glow');
  const sweep = hero.querySelector('.hero-sweep');
  const fades = hero.querySelectorAll('[data-hero-fade]');
  const metas = hero.querySelectorAll('.hero-meta, .scroll-cue, .dim--hero');

  const split = SplitText.create(title.querySelectorAll('.ht-line'), { type: 'chars', charsClass: 'ch' });
  // Внутренний span: intro анимирует .ci, скролл — внешний .ch. Трансформации не конфликтуют.
  split.chars.forEach((c) => {
    const inner = document.createElement('span');
    inner.className = 'ci';
    inner.textContent = c.textContent;
    c.textContent = '';
    c.appendChild(inner);
  });
  const ci = title.querySelectorAll('.ci');
  const ch = title.querySelectorAll('.ch');

  if (reduced) return { intro() {}, scroll() {} };

  const isSmall = window.matchMedia('(max-width: 767px)').matches;
  buildSpeedlines(hero.querySelector('.speedlines'), isSmall ? 6 : 14);

  const spread = isSmall ? 0.45 : 1;
  gsap.set(ci, {
    opacity: 0,
    x: () => rnd(-700, 700) * spread,
    y: () => rnd(-500, 500) * spread,
    rotation: () => rnd(-120, 120),
    scale: () => rnd(0.2, 2.4),
  });
  gsap.set(carIntro, { xPercent: -130 });
  gsap.set(wheels, { svgOrigin: '0 0' });
  gsap.set([beam, glow], { opacity: 0 });
  gsap.set(fades, { opacity: 0, y: 30 });
  gsap.set(metas, { opacity: 0 });

  function intro() {
    const tl = gsap.timeline();
    tl.to(ci, { opacity: 1, x: 0, y: 0, rotation: 0, scale: 1, duration: 1.5, ease: 'expo.out', stagger: { amount: 0.5, from: 'random' } }, 0)
      .to(carIntro, { xPercent: 0, duration: 1.7, ease: 'expo.out' }, 0.2)
      .fromTo(wheels, { rotation: -1080 }, { rotation: 0, svgOrigin: '0 0', duration: 1.7, ease: 'expo.out' }, 0.2)
      .to(glow, { opacity: 1, duration: 0.07, repeat: 4, yoyo: true, ease: 'steps(1)' }, 1.25)
      .to(beam, { opacity: 1, duration: 0.5, ease: 'power2.out' }, '>')
      .to(fades, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, 1.0)
      .to(metas, { opacity: 1, duration: 0.8 }, 1.1);
    gsap.to(sweep, { x: 1650, duration: 2.4, ease: 'power2.inOut', repeat: -1, repeatDelay: 3.5, delay: 2 });
    return tl;
  }

  function scroll(mm) {
    mm.add('(min-width: 768px)', () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: hero, start: 'top top', end: '+=110%', pin: true, scrub: 0.8, invalidateOnRefresh: true },
      });
      tl.to(ch, {
        x: () => rnd(-900, 900),
        y: () => rnd(-600, 250),
        rotation: () => rnd(-180, 180),
        opacity: 0,
        ease: 'power2.in',
        duration: 1,
        stagger: { amount: 0.3, from: 'center' },
      }, 0)
        .to(wrap, { scale: 2.1, x: () => window.innerWidth * 0.14, y: () => window.innerHeight * 0.2, ease: 'power1.in', duration: 1 }, 0)
        .to(wheels, { rotation: '+=720', svgOrigin: '0 0', ease: 'none', duration: 1 }, 0)
        .to('.hero-ui', { opacity: 0, y: -40, duration: 0.35 }, 0)
        .to('.bp-grid', { yPercent: 12, ease: 'none', duration: 1 }, 0)
        .to(wrap, { opacity: 0, duration: 0.25 }, 0.78);
    });
    mm.add('(max-width: 767px)', () => {
      // на телефоне машину не масштабируем: SVG пришлось бы перерисовывать каждый кадр
      gsap.to(wrap, { y: 60, force3D: true, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to(title, { y: -60, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    });
  }

  return { intro, scroll };
}
