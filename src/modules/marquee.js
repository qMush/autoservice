import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const BRANDS = ['BMW', 'MERCEDES-BENZ', 'AUDI', 'PORSCHE', 'TOYOTA', 'LEXUS', 'VOLKSWAGEN', 'SKODA', 'KIA', 'HYUNDAI', 'VOLVO', 'LAND ROVER', 'NISSAN', 'MAZDA', 'LADA', 'GENESIS', 'INFINITI', 'MITSUBISHI'];
const STAR = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M5 0 6.2 3.8 10 5 6.2 6.2 5 10 3.8 6.2 0 5 3.8 3.8Z" fill="currentColor"/></svg>';

const fill = (track, names) => {
  const html = names.map((n) => `<span class="mq-item">${n}${STAR}</span>`).join('');
  track.innerHTML = html + html; // две копии → бесшовная петля по xPercent -50
  track.lastElementChild && [...track.children].slice(names.length).forEach((c) => c.setAttribute('aria-hidden', 'true'));
};

/** Две строки навстречу; скорость и направление реагируют на скролл. */
export function initMarquee({ lenis, reduced }) {
  const section = document.querySelector('.marquee');
  const [a, b] = section.querySelectorAll('.mq-track');
  fill(a, BRANDS);
  fill(b, [...BRANDS].reverse());
  section.setAttribute('aria-label', `Обслуживаем: ${BRANDS.join(', ')}`);

  if (reduced) return;

  const tA = gsap.to(a, { xPercent: -50, ease: 'none', duration: 45, repeat: -1 });
  const tB = gsap.fromTo(b, { xPercent: -50 }, { xPercent: 0, ease: 'none', duration: 45, repeat: -1 });
  const tweens = [tA, tB];

  // Не крутим, когда секцию не видно
  ScrollTrigger.create({
    trigger: section, start: 'top bottom', end: 'bottom top',
    onToggle: (self) => tweens.forEach((t) => (self.isActive ? t.play() : t.pause())),
  });

  if (!lenis) return;
  let dir = 1;
  let idle;
  lenis.on('scroll', (l) => {
    dir = l.direction < 0 ? -1 : 1;
    const boost = 1 + Math.min(Math.abs(l.velocity) * 0.15, 6);
    gsap.to(tweens, { timeScale: boost * dir, duration: 0.25, overwrite: true });
    clearTimeout(idle);
    idle = setTimeout(() => gsap.to(tweens, { timeScale: dir, duration: 0.9, overwrite: true }), 140);
  });
}
