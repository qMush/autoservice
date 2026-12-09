import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, text) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (text != null) n.textContent = text;
  return n;
};

/** Строит выноски с подписями услуг для каждой детали (по их конечным позициям). */
function buildCallouts(svg, list) {
  const g = svg.querySelector('.ex-callouts');
  const parts = [...svg.querySelectorAll('.ex-part[data-label]')].sort((a, b) => a.dataset.num - b.dataset.num);
  const W = 250;

  parts.forEach((p) => {
    const d = p.dataset;
    const bb = p.getBBox();
    const ax = (d.ax ? +d.ax : bb.x + bb.width / 2) + +d.x;
    const ay = (d.ay ? +d.ay : bb.y + bb.height / 2) + +d.y;
    const ex = ax + +d.dx;
    const ey = ay + +d.dy;
    const dir = +d.dir;

    const c = el('g', { class: 'callout' });
    c.appendChild(el('polyline', {
      class: 'lbl-ln',
      points: `${ax},${ay} ${ex},${ey} ${ex + dir * W},${ey}`,
      fill: 'none', stroke: '#ffd400', 'stroke-width': '1.4', pathLength: '1', 'stroke-dasharray': '1', 'stroke-dashoffset': '1',
    }));
    c.appendChild(el('circle', { cx: ax, cy: ay, r: 17, fill: '#ffd400' }));
    c.appendChild(el('circle', { cx: ax, cy: ay, r: 25, fill: 'none', stroke: 'rgba(255,212,0,.4)' }));
    c.appendChild(el('text', { class: 'lbl-n', x: ax, y: ay + 6, 'text-anchor': 'middle' }, d.num));
    const anchor = dir > 0 ? 'start' : 'end';
    const tx = ex + dir * 6;
    c.appendChild(el('text', { class: 'lbl-t', x: tx, y: ey - 12, 'text-anchor': anchor }, d.label));
    c.appendChild(el('text', { class: 'lbl-s', x: tx, y: ey + 26, 'text-anchor': anchor }, d.sub));
    g.appendChild(c);

    const li = document.createElement('li');
    li.innerHTML = `<b><i>${d.num}</i>${d.label}</b><span>${d.sub}</span>`;
    list.appendChild(li);
  });
  return g;
}

export function initExplode({ reduced, mm }) {
  const svg = document.querySelector('.explode-svg');
  const list = document.querySelector('.explode-list');
  const pct = document.querySelector('.ex-pct');
  const all = svg.querySelector('.ex-all');
  const parts = [...svg.querySelectorAll('.ex-part')];
  const internals = parts.filter((p) => p.hasAttribute('data-internal'));
  const dim = svg.querySelector('.ex-dim');
  const calloutG = buildCallouts(svg, list);
  const callouts = calloutG.querySelectorAll('.callout');
  const lines = calloutG.querySelectorAll('.lbl-ln');

  const head = document.querySelector('#razbor .sec-head--abs');
  const build = (fadeHead = false) => {
    gsap.set(all, { x: 54, y: -30, scale: 1.22, svgOrigin: '606 256' });
    gsap.set(internals, { opacity: 0 });
    gsap.set(callouts, { opacity: 0 });
    gsap.set(lines, { strokeDashoffset: 1 });

    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
    if (fadeHead) tl.to(head, { opacity: 0, y: -60, duration: 0.35, ease: 'power1.in' }, 0.12);
    tl.to(all, { x: 0, y: 0, scale: 1, duration: 1 }, 0)
      .to(dim, { opacity: 0, duration: 0.3 }, 0)
      .to(parts, { x: (i, t) => +t.dataset.x, y: (i, t) => +t.dataset.y, duration: 1, stagger: 0.035 }, 0.12)
      .to(internals, { opacity: 1, duration: 0.45, stagger: 0.05 }, 0.3)
      .to(callouts, { opacity: 1, duration: 0.25, stagger: 0.06, ease: 'none' }, 1.0)
      .to(lines, { strokeDashoffset: 0, duration: 0.35, stagger: 0.06, ease: 'power1.out' }, 1.0)
      .to({}, { duration: 0.35 });
    const total = tl.duration() - 0.35;
    tl.eventCallback('onUpdate', () => {
      pct.textContent = String(Math.round(Math.min(tl.time() / total, 1) * 100)).padStart(3, '0');
    });
    return tl;
  };

  if (reduced) {
    build().progress(1);
    return;
  }

  mm.add('(min-width: 768px)', () => {
    const tl = build(true);
    ScrollTrigger.create({
      trigger: '.explode-pin', start: 'top top', end: '+=220%', pin: true, scrub: 1, anticipatePin: 1, animation: tl,
    });
  });
  mm.add('(max-width: 767px)', () => {
    const tl = build().pause();
    ScrollTrigger.create({ trigger: svg, start: 'top 70%', once: true, onEnter: () => tl.timeScale(0.75).play() });
  });
}
