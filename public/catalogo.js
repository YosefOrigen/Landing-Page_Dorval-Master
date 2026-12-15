const languageButton = document.querySelector('.language');
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
const photoDialog = document.querySelector('.property-lightbox');
const photoControls = [...document.querySelectorAll('[data-catalog-photo]')];
const filterButtons = [...document.querySelectorAll('[data-filter]')];
const catalogCategories = [...document.querySelectorAll('[data-category]')];
const filterStatus = document.querySelector('[data-filter-status]');
const catalogTitle = document.querySelector('#catalog-title');
const lightboxImage = document.querySelector('.lightbox-image');
const lightboxDescription = document.querySelector('.lightbox-description');
const lightboxCount = document.querySelector('.lightbox-count');
let currentLanguage = 'es';
let activePhotoControls = [];
let activePhotoIndex = 0;
let activePropertyGallery;

const filterMessages = {
  es: {
    all: 'Mostrando todas las propiedades.',
    houses: 'Mostrando casas.',
    villas: 'Mostrando villas.',
    land: 'Mostrando terrenos.',
  },
  en: {
    all: 'Showing all properties.',
    houses: 'Showing houses.',
    villas: 'Showing villas.',
    land: 'Showing land.',
  },
};

const filterTitles = {
  es: {
    all: 'Todas las propiedades',
    houses: 'Casas disponibles',
    villas: 'Villas disponibles',
    land: 'Terrenos disponibles',
  },
  en: {
    all: 'All properties',
    houses: 'Available houses',
    villas: 'Available villas',
    land: 'Available land',
  },
};

function filterCatalog(category) {
  document.querySelector('.property-catalog').classList.toggle('is-filtered', category !== 'all');
  catalogCategories.forEach((section) => {
    section.hidden = category !== 'all' && section.dataset.category !== category;
  });
  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === category;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
  if (catalogTitle) catalogTitle.textContent = filterTitles[currentLanguage][category];
  if (filterStatus) filterStatus.textContent = filterMessages[currentLanguage][category];
}

function languageKey(language) {
  return language[0].toUpperCase() + language.slice(1);
}

function showPhoto(index) {
  activePhotoIndex = (index + activePhotoControls.length) % activePhotoControls.length;
  const control = activePhotoControls[activePhotoIndex];
  const image = control.querySelector('img');
  lightboxImage.src = image.src;
  lightboxImage.alt = control.dataset[`caption${languageKey(currentLanguage)}`];
  lightboxDescription.textContent = lightboxImage.alt;
  lightboxCount.textContent = currentLanguage === 'es'
    ? `Foto ${activePhotoIndex + 1} de ${activePhotoControls.length}`
    : `Photo ${activePhotoIndex + 1} of ${activePhotoControls.length}`;
}

function setLanguage(language) {
  currentLanguage = language;
  document.documentElement.lang = language;
  nav.setAttribute('aria-label', language === 'es' ? 'Navegación principal' : 'Main navigation');
  document.querySelectorAll('[data-es][data-en]').forEach((element) => {
    element.innerHTML = element.dataset[language];
  });
  document.querySelectorAll('[data-label-es][data-label-en]').forEach((control) => {
    control.setAttribute('aria-label', control.dataset[`label${languageKey(language)}`]);
  });
  document.querySelectorAll('[data-catalog-whatsapp]').forEach((link) => {
    const message = link.dataset[`message${languageKey(language)}`];
    link.href = `https://wa.me/18092650215?text=${encodeURIComponent(message)}`;
  });
  languageButton.querySelectorAll('span').forEach((span) => {
    span.classList.toggle('active', span.textContent.toLowerCase() === language);
  });
  languageButton.setAttribute('title', language === 'es' ? 'Switch language to English' : 'Cambiar idioma a español');
  const activeFilter = filterButtons.find((button) => button.getAttribute('aria-pressed') === 'true')?.dataset.filter || 'all';
  if (catalogTitle) catalogTitle.textContent = filterTitles[language][activeFilter];
  if (filterStatus) filterStatus.textContent = filterMessages[language][activeFilter];
  if (menuToggle) {
    const open = nav.classList.contains('open');
    menuToggle.setAttribute('aria-label', open
      ? (language === 'es' ? 'Cerrar menú' : 'Close menu')
      : (language === 'es' ? 'Abrir menú' : 'Open menu'));
  }
  if (photoDialog.open) {
    photoDialog.setAttribute('aria-label', activePropertyGallery.dataset[`label${languageKey(language)}`]);
    showPhoto(activePhotoIndex);
  }
}

languageButton.addEventListener('click', () => setLanguage(currentLanguage === 'es' ? 'en' : 'es'));
filterButtons.forEach((button) => button.addEventListener('click', () => filterCatalog(button.dataset.filter)));
photoControls.forEach((control) => control.addEventListener('click', () => {
  activePropertyGallery = control.closest('.property-gallery');
  activePhotoControls = [...activePropertyGallery.querySelectorAll('[data-catalog-photo]')];
  photoDialog.setAttribute('aria-label', activePropertyGallery.dataset[`label${languageKey(currentLanguage)}`]);
  showPhoto(activePhotoControls.indexOf(control));
  photoDialog.showModal();
}));
document.querySelector('.lightbox-close').addEventListener('click', () => photoDialog.close());
document.querySelector('.lightbox-prev').addEventListener('click', () => showPhoto(activePhotoIndex - 1));
document.querySelector('.lightbox-next').addEventListener('click', () => showPhoto(activePhotoIndex + 1));
photoDialog.addEventListener('click', (event) => {
  if (event.target === photoDialog) photoDialog.close();
});
photoDialog.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') showPhoto(activePhotoIndex - 1);
  if (event.key === 'ArrowRight') showPhoto(activePhotoIndex + 1);
});
menuToggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open
    ? (currentLanguage === 'es' ? 'Cerrar menú' : 'Close menu')
    : (currentLanguage === 'es' ? 'Abrir menú' : 'Open menu'));
});
nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));
document.getElementById('year').textContent = new Date().getFullYear();
setLanguage('es');
filterCatalog('all');
