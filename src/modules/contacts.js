import { CONFIG } from '../config.js';

const waLink = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

/** Подставляет контакты из config.js во все [data-cfg] / [data-cfg-href]. */
export function bindConfig() {
  document.querySelectorAll('[data-cfg]').forEach((el) => {
    const v = CONFIG[el.dataset.cfg];
    if (typeof v === 'string') el.textContent = v;
  });
  document.querySelectorAll('[data-cfg-href="phone"]').forEach((el) => (el.href = CONFIG.phoneHref));
  document.querySelectorAll('[data-cfg-href="wa"]').forEach((el) => (el.href = waLink('Здравствуйте! Хочу записаться в «Гараж 77».')));
  const y = document.querySelector('.ftr-year');
  if (y) y.textContent = new Date().getFullYear();
}

/** Карта грузится, только когда до неё ~600px — не тратим трафик и не тормозим старт. */
export function initMap() {
  const box = document.querySelector('.ct-map');
  const { lat, lon } = CONFIG.coords;
  const io = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    const f = document.createElement('iframe');
    f.src = `https://yandex.ru/map-widget/v1/?ll=${lon}%2C${lat}&z=16&pt=${lon}%2C${lat}%2Cpm2orl`;
    f.title = `Карта: Гараж 77, ${CONFIG.city}, ${CONFIG.address}`;
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    f.addEventListener('load', () => box.querySelector('.ct-map-ph')?.remove(), { once: true });
    box.prepend(f);
  }, { rootMargin: '600px 0px' });
  io.observe(box);
}

/** Форма без бэкенда: собирает заявку и открывает WhatsApp. */
export function initForm() {
  const form = document.querySelector('.ct-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.elements.name;
    const phone = form.elements.phone;
    const car = form.elements.car;
    const okName = name.value.trim().length > 1;
    const okPhone = phone.value.replace(/\D/g, '').length >= 10;
    name.classList.toggle('is-bad', !okName);
    phone.classList.toggle('is-bad', !okPhone);
    if (!okName) return name.focus();
    if (!okPhone) return phone.focus();
    const text = [
      'Заявка с сайта «Гараж 77»',
      `Имя: ${name.value.trim()}`,
      `Телефон: ${phone.value.trim()}`,
      car.value.trim() ? `Машина / проблема: ${car.value.trim()}` : '',
    ].filter(Boolean).join('\n');
    window.open(waLink(text), '_blank', 'noopener');
  });
}
