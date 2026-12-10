import { gsap } from 'gsap';

// Коэффициент класса марки к базовой цене работ
const BRANDS = [
  { id: 'lada', name: 'LADA', k: 0.8 },
  { id: 'kia', name: 'KIA / HYUNDAI', k: 1 },
  { id: 'vw', name: 'VW / SKODA', k: 1.1 },
  { id: 'toyota', name: 'TOYOTA / LEXUS', k: 1.2 },
  { id: 'audi', name: 'AUDI', k: 1.45 },
  { id: 'bmw', name: 'BMW', k: 1.5 },
  { id: 'mb', name: 'MERCEDES', k: 1.55 },
  { id: 'porsche', name: 'PORSCHE', k: 2.2 },
];

// Базовые цены работ (для класса KIA/HYUNDAI) и нормочасы
const SERVICES = [
  { id: 'diag', name: 'Компьютерная диагностика', p: 7500, h: 1, on: true },
  { id: 'to', name: 'ТО: масло + фильтры', p: 17000, h: 1.5, on: true },
  { id: 'brakes', name: 'Тормоза: колодки + диски', p: 22000, h: 2 },
  { id: 'susp', name: 'Ходовая: амортизаторы', p: 35000, h: 3 },
  { id: 'engine', name: 'Двигатель: ремонт / ГРМ', p: 90000, h: 8, w: 24 },
  { id: 'body', name: 'Кузов: элемент под ключ', p: 70000, h: 16, w: 24 },
  { id: 'elec', name: 'Автоэлектрика', p: 15000, h: 2 },
  { id: 'tires', name: 'Шиномонтаж + развал', p: 19000, h: 1.5 },
];

const fmt = (n) => n.toLocaleString('ru-RU').replace(/ /g, ' ');
const round100 = (n) => Math.round(n / 100) * 100;
const DIGITS = 7;

function buildOdometer(host) {
  const slots = [];
  for (let i = 0; i < DIGITS; i++) {
    if (i === 1 || i === 4) host.insertAdjacentHTML('beforeend', '<span class="odo-gap"></span>');
    const slot = document.createElement('span');
    slot.className = 'odo-slot is-dim';
    const strip = document.createElement('span');
    strip.className = 'odo-strip';
    strip.innerHTML = Array.from({ length: 10 }, (_, d) => `<span>${d}</span>`).join('');
    slot.appendChild(strip);
    host.appendChild(slot);
    slots.push({ slot, strip, d: 0 });
  }
  return slots;
}

export function initCalculator({ reduced, whatsapp }) {
  const root = document.getElementById('calc');
  const grid = root.querySelector('.brand-grid');
  const ind = root.querySelector('.brand-ind');
  const toggles = root.querySelector('.svc-toggles');
  const led = root.querySelector('.board-led');
  const sr = root.querySelector('#calc-total-sr');
  const hoursEl = root.querySelector('.calc-hours');
  const warrEl = root.querySelector('.calc-warranty');
  const countEl = root.querySelector('.calc-count');
  const cta = root.querySelector('.calc-cta');

  grid.insertAdjacentHTML('beforeend', BRANDS.map((b) => `
    <label class="brand-opt"><input type="radio" name="brand" value="${b.id}" ${b.id === 'kia' ? 'checked' : ''}><span>${b.name}</span></label>`).join(''));
  toggles.innerHTML = SERVICES.map((s) => `
    <label class="tgl"><input type="checkbox" name="svc" value="${s.id}" ${s.on ? 'checked' : ''}>
      <span class="tgl-txt"><b>${s.name}</b><small data-price="${s.id}"></small></span>
      <span class="tgl-track" aria-hidden="true"><span class="tgl-knob"></span></span></label>`).join('');

  const slots = buildOdometer(root.querySelector('.odo'));

  const moveIndicator = (instant) => {
    const lab = grid.querySelector('input:checked')?.parentElement;
    if (!lab) return;
    const g = grid.getBoundingClientRect();
    const r = lab.getBoundingClientRect();
    gsap.to(ind, {
      x: r.left - g.left, y: r.top - g.top, width: r.width, height: r.height,
      duration: instant || reduced ? 0 : 0.6, ease: 'expo.out', overwrite: true,
    });
  };

  const setOdometer = (value) => {
    const s = String(Math.min(value, 10 ** DIGITS - 1)).padStart(DIGITS, '0');
    const first = s.search(/[1-9]/);
    slots.forEach((o, i) => {
      const d = +s[i];
      o.slot.classList.toggle('is-dim', first === -1 ? i < DIGITS - 1 : i < first);
      const diff = Math.abs(d - o.d);
      o.d = d;
      if (reduced || diff === 0) {
        gsap.set(o.strip, { yPercent: -d * 10 });
        return;
      }
      // «Щелчки» через каждую цифру, как на механическом табло
      gsap.to(o.strip, {
        yPercent: -d * 10,
        duration: Math.min(0.07 * diff + 0.12, 0.75),
        ease: `steps(${diff})`,
        delay: (DIGITS - 1 - i) * 0.045,
        overwrite: true,
      });
    });
    led.classList.remove('is-tick');
    void led.offsetWidth;
    led.classList.add('is-tick');
  };

  const update = () => {
    const brand = BRANDS.find((b) => b.id === grid.querySelector('input:checked').value);
    const picked = SERVICES.filter((s) => toggles.querySelector(`input[value="${s.id}"]`).checked);
    const total = picked.reduce((sum, s) => sum + round100(s.p * brand.k), 0);
    const hours = picked.reduce((h, s) => h + s.h, 0);
    const warranty = picked.reduce((w, s) => Math.max(w, s.w || 12), 12);

    SERVICES.forEach((s) => {
      toggles.querySelector(`[data-price="${s.id}"]`).textContent = `от ${fmt(round100(s.p * brand.k))} ₸`;
    });
    setOdometer(total);
    hoursEl.textContent = `${String(hours).replace('.', ',')} ч`;
    warrEl.textContent = `${warranty} мес.`;
    countEl.textContent = picked.length;
    sr.textContent = `Ориентировочно от ${fmt(total)} тенге`;

    const msg = [
      'Здравствуйте! Хочу записаться в «Гараж 77».',
      `Марка: ${brand.name}`,
      picked.length ? `Работы: ${picked.map((s) => s.name).join('; ')}` : '',
      `Ориентир по калькулятору: от ${fmt(total)} ₸`,
    ].filter(Boolean).join('\n');
    cta.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(msg)}`;
  };

  grid.addEventListener('change', () => { moveIndicator(); update(); });
  toggles.addEventListener('change', update);
  new ResizeObserver(() => moveIndicator(true)).observe(grid);

  moveIndicator(true);
  update();
}
