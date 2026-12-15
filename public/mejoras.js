// Fase 3: etiqueta de precio y ubicación sobre la foto principal de cada propiedad.
document.querySelectorAll('.featured-property').forEach((card) => {
  const photo = card.querySelector('.property-main-photo');
  const price = card.querySelector('.property-price strong');
  const gallery = photo && photo.parentElement;
  if (!photo || !price || gallery.querySelector('.photo-chip')) return;
  const location = card.querySelector('.property-location');
  const chip = document.createElement('span');
  chip.className = 'photo-chip';
  chip.setAttribute('aria-hidden', 'true');
  chip.textContent = price.textContent.trim();
  if (location) {
    const small = document.createElement('small');
    small.textContent = location.textContent.split('·').pop().trim();
    chip.appendChild(small);
  }
  gallery.appendChild(chip); // fuera del botón para no alterar su nombre accesible
});

// Sección "Visión 360": dibuja el anillo, muestra las etapas y cuenta de 0 a 360 al entrar en pantalla.
const v360 = document.querySelector('.v360');
if (v360) {
  const counter = v360.querySelector('[data-count]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = () => {
    v360.classList.add('is-on');
    if (!counter || reduce) return;
    const target = Number(counter.dataset.count); const t0 = performance.now(); const dur = 1600;
    const tick = (t) => { const k = Math.min(1, (t - t0) / dur); counter.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
    counter.textContent = '0'; requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && e.intersectionRatio >= 0.35) { if (!v360.classList.contains('is-on')) start(); }
        else if (!e.isIntersecting) v360.classList.remove('is-on');
      });
    }, { threshold: [0, 0.35] });
    io.observe(v360);
  } else { start(); }
}

// Animaciones al hacer scroll (solo transform/opacity; desactivadas con "reducir movimiento").
(() => {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  root.classList.add('sa-ready');

  // Barra de progreso de lectura.
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  let ticking = false;
  const sync = () => {
    const max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(sync); } }, { passive: true });
  sync();

  // Fichas de propiedades: foto que se acerca, datos que entran en cascada.
  const cards = [...document.querySelectorAll('.featured-property')];
  cards.forEach((card) => {
    card.classList.add('sa-pre');
    card.querySelectorAll('.property-info > *').forEach((el, i) => el.style.setProperty('--i', Math.min(i, 8)));
    card.querySelectorAll('.property-stats > *').forEach((el, i) => el.style.setProperty('--j', i));
  });

  // Bloques sin animación propia (sobre todo en la página de propiedades).
  const blocks = [...document.querySelectorAll('.section-heading, .property-filters, .catalog-category-heading, .contact-band, .footer-main, .footer-bottom')]
    .filter((el) => !el.closest('[data-reveal]'));
  blocks.forEach((el) => el.classList.add('sa-up'));

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const el = entry.target;
      if (entry.isIntersecting && entry.intersectionRatio >= 0.15) {
        el.classList.add('sa-in');
        el.classList.remove('sa-pre');
      } else if (!entry.isIntersecting) {
        // Sale del todo: se prepara para animarse otra vez.
        el.classList.remove('sa-in');
        if (el.matches('.featured-property')) el.classList.add('sa-pre');
      }
    });
  }, { threshold: [0, 0.15] });
  [...cards, ...blocks].forEach((el) => io.observe(el));
})();

// Modo claro / oscuro: se recuerda la elección en este navegador.
(() => {
  const btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  const root = document.documentElement;
  const sync = () => btn.setAttribute('aria-pressed', root.getAttribute('data-theme') === 'dark' ? 'true' : 'false');
  btn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('dorval-tema', next); } catch (e) {}
    sync();
  });
  // Sin elección guardada, sigue el modo del navegador/sistema, también si cambia con la página abierta.
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', (e) => {
    let saved = null; try { saved = localStorage.getItem('dorval-tema'); } catch (err) {}
    if (saved !== 'dark' && saved !== 'light') { root.setAttribute('data-theme', e.matches ? 'dark' : 'light'); sync(); }
  });
  sync();
})();

// Botón ES/EN: si la página tiene versión en el otro idioma, va a esa dirección (así Google ve las dos).
document.addEventListener('click', (e) => {
  const btn = e.target.closest && e.target.closest('.language');
  if (!btn) return;
  const other = document.documentElement.lang === 'en' ? 'es' : 'en';
  const link = document.querySelector(`link[rel="alternate"][hreflang="${other}"]`);
  if (!link) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const url = new URL(link.href);
  location.href = url.pathname + location.hash; // misma web en la que se está (local o publicada)
}, true);

// Asistente virtual (chat con menús, voz e IA). Se carga en todas las páginas que usan este archivo.
(() => {
  if (document.querySelector('script[src="/asistente.js"]')) return;
  const s = document.createElement('script');
  s.src = '/asistente.js';
  s.defer = true;
  document.body.appendChild(s);
})();
