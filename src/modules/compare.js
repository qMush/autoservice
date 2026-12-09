import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Слайдер «до/после». Нативный range сверху → клавиатура, тач и скринридеры из коробки. */
export function initCompare({ reduced }) {
  const cmp = document.querySelector('.cmp');
  const range = cmp.querySelector('.cmp-range');
  const set = (v) => cmp.style.setProperty('--pos', `${v}%`);
  let hint;

  const stopHint = () => hint && hint.kill();
  range.addEventListener('input', () => { stopHint(); set(range.value); });
  range.addEventListener('pointerdown', stopHint);

  if (reduced) return;

  // Подсказка: ползунок сам «покачивается» при первом появлении
  const s = { v: 50 };
  const apply = () => { set(s.v); range.value = s.v; };
  ScrollTrigger.create({
    trigger: cmp, start: 'top 70%', once: true,
    onEnter: () => {
      hint = gsap.timeline()
        .to(s, { v: 80, duration: 0.9, ease: 'power2.inOut', onUpdate: apply })
        .to(s, { v: 22, duration: 1.1, ease: 'power2.inOut', onUpdate: apply })
        .to(s, { v: 50, duration: 0.8, ease: 'power2.out', onUpdate: apply });
    },
  });
}
