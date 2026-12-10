import '@fontsource/oswald/cyrillic-500.css';
import '@fontsource/oswald/cyrillic-600.css';
import '@fontsource/oswald/cyrillic-700.css';
import '@fontsource/oswald/latin-500.css';
import '@fontsource/oswald/latin-600.css';
import '@fontsource/oswald/latin-700.css';
import '@fontsource/bebas-neue/latin-400.css';
import '@fontsource-variable/inter/wght.css';
import 'lenis/dist/lenis.css';
import './style.css';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

import { CONFIG } from './config.js';
import { runPreloader } from './modules/preloader.js';
import { initCursor } from './modules/cursor.js';
import { initHero } from './modules/hero.js';
import { initExplode } from './modules/explode.js';
import { initMarquee } from './modules/marquee.js';
import { initCalculator } from './modules/calculator.js';
import { initCompare } from './modules/compare.js';
import { initScrollFx } from './modules/scroll.js';
import { bindConfig, initMap, initForm } from './modules/contacts.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

// ?motion=full — принудительно включить все анимации (для проверки, если в ОС выключены эффекты)
const forceMotion = new URLSearchParams(location.search).get('motion') === 'full';
if (forceMotion) document.documentElement.classList.add('force-motion');
const reduced = !forceMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// ── Плавный скролл только для мыши/трекпада (на телефоне — родной, это быстрее) ──
let lenis = null;
if (!reduced && finePointer) {
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}

// Якорные ссылки через Lenis
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href');
  if (id.length < 2) return;
  const target = document.querySelector(id);
  if (!target) return;
  e.preventDefault();
  if (lenis) lenis.scrollTo(target, { duration: 1.4 });
  else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
});

bindConfig();
if (finePointer) initCursor({ reduced });
initMarquee({ lenis, reduced });
initCalculator({ reduced, whatsapp: CONFIG.whatsapp });
initCompare({ reduced });
initForm();
initMap();

const mm = gsap.matchMedia();
const hero = initHero({ reduced });

runPreloader({ reduced }).then(() => {
  hero.intro();
  hero.scroll(mm);
  initExplode({ reduced, mm });
  initScrollFx({ reduced, mm });
  ScrollTrigger.refresh();
  lenis?.start();
});

// Пересчёт после догрузки шрифтов/ресайза
window.addEventListener('load', () => ScrollTrigger.refresh());
