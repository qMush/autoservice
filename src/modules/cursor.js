import { gsap } from 'gsap';

const HOVER = 'a, button, label, select, input[type="range"], input[type="checkbox"], input[type="radio"], [data-cursor="hover"]';
const TEXT = 'input:not([type="range"]):not([type="checkbox"]):not([type="radio"]), textarea';

/** Прицел-шестерёнка, вращается от движения; над кликабельным — стрелка. Только для мыши. */
export function initCursor({ reduced }) {
  const el = document.getElementById('cursor');
  const gear = el.querySelector('.cur-gear');
  document.documentElement.classList.add('has-cursor');
  el.classList.add('is-hidden');

  gsap.set(el, { x: -100, y: -100 });
  const xTo = gsap.quickTo(el, 'x', { duration: 0.16, ease: 'power3' });
  const yTo = gsap.quickTo(el, 'y', { duration: 0.16, ease: 'power3' });
  const rTo = gsap.quickTo(gear, 'rotation', { duration: 0.5, ease: 'power2' });

  let lx = null;
  let ly = null;
  let rot = 0;

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    el.classList.remove('is-hidden');
    xTo(e.clientX);
    yTo(e.clientY);
    if (!reduced && lx !== null) {
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      rot += Math.hypot(dx, dy) * 0.9 * (dx + dy >= 0 ? 1 : -1);
      rTo(rot);
    }
    lx = e.clientX;
    ly = e.clientY;
  }, { passive: true });

  document.addEventListener('pointerover', (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    el.classList.toggle('is-hover', !!t.closest(HOVER));
    el.classList.toggle('is-text', !!t.closest(TEXT));
  });
  document.documentElement.addEventListener('pointerleave', () => el.classList.add('is-hidden'));
  window.addEventListener('pointerdown', () => el.classList.add('is-down'));
  window.addEventListener('pointerup', () => el.classList.remove('is-down'));
}
