'use strict';

const mobile = window.matchMedia('(max-width: 760px)');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const counter = n => String(n).padStart(2, '0');

const nav = document.getElementById('menu');
const menuButton = document.querySelector('.menu-button');
function openMenu(open) {
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}
menuButton.addEventListener('click', () => {
  const opening = !nav.classList.contains('open');
  openMenu(opening);
  if (opening) nav.querySelector('a').focus({preventScroll: true});
});
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target)) openMenu(false);
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && event.target !== menuButton) openMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    openMenu(false);
    menuButton.focus();
  }
});

const dialog = document.getElementById('booking');
if (dialog.showModal) {
  document.querySelector('[data-book]').addEventListener('click', event => {
    event.preventDefault();
    dialog.showModal();
  });
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}

function carousel(root, swipeArea, length, render) {
  const controls = root.querySelector('.controls');
  let current = 0;
  function step(delta) {
    current = (current + delta + length) % length;
    render(current);
  }
  controls.hidden = false;
  controls.querySelector('.prev').addEventListener('click', () => step(-1));
  controls.querySelector('.next').addEventListener('click', () => step(1));
  controls.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });
  let start;
  swipeArea.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  swipeArea.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) step(dx > 0 ? -1 : 1);
    start = null;
  });
  render(current);
}

const gallery = document.querySelector('.gallery');
const photos = gallery.querySelectorAll('img');
carousel(gallery, gallery, photos.length, index => {
  photos.forEach((photo, i) => {
    photo.classList.toggle('active', index === i);
    photo.setAttribute('aria-hidden', String(index !== i));
  });
  gallery.querySelector('.meter span').textContent = counter(index + 1);
  gallery.querySelector('.meter i').style.setProperty('--at', index * 100 + '%');
  gallery.querySelector('.status').textContent = (index + 1) + ' из ' + photos.length + '. ' + photos[index].alt;
});

const reviews = document.querySelector('.reviews');
const articles = reviews.querySelectorAll('.review');
const reviewCount = reviews.querySelector('.review-count');
reviewCount.hidden = false;
carousel(reviews, reviews.querySelector('.review-stage'), articles.length, index => {
  articles.forEach((article, i) => { article.hidden = i !== index; });
  reviewCount.textContent = counter(index + 1) + ' / ' + counter(articles.length);
});

const cards = document.querySelector('.cards');
const services = [...cards.children];
const serviceControls = document.querySelector('.service-controls');
const serviceButtons = [...serviceControls.querySelectorAll('button')];

function markPrice(index) {
  serviceButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  services.forEach((item, i) => { item.inert = mobile.matches && index !== i; });
}
function showService(index) {
  markPrice(index);
  cards.scrollTo({
    left: services[index].offsetLeft - services[0].offsetLeft,
    behavior: reduceMotion.matches ? 'instant' : 'smooth'
  });
}
serviceButtons.forEach((button, i) => button.addEventListener('click', () => showService(i)));
cards.addEventListener('scroll', () => {
  if (!mobile.matches) return;
  const distance = services[1].offsetLeft - services[0].offsetLeft;
  if (distance) markPrice(Math.max(0, Math.min(services.length - 1, Math.round(cards.scrollLeft / distance))));
}, {passive: true});

function layout() {
  menuButton.hidden = serviceControls.hidden = !mobile.matches;
  openMenu(false);
  cards.scrollLeft = 0;
  markPrice(0);
}
document.documentElement.classList.add('ready');
mobile.addEventListener('change', layout);
layout();
