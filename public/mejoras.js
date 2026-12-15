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
    const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { start(); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(v360);
  } else { start(); }
}
