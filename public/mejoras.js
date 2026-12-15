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
