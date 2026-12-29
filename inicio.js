'use strict';
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));

if (one('.hero')) {
  const cards = all('.card');
  function oldLink() {
    const id = location.hash.match(/^#juego\/([a-z0-9-]+)$/)?.[1];
    const card = cards.find(c => c.id === 'card-' + id);
    if (card) location.replace(card.href);
  }
  oldLink();
  addEventListener('hashchange', oldLink);
  const slides = all('.slide');
  let current = 0;
  function show(delta) {
    current = (current + delta + slides.length) % slides.length;
    slides.forEach((s, i) => s.hidden = i !== current);
    one('.counter').textContent = '0' + (current + 1);
    one('.meter i').style.transform = 'translateX(' + current * 100 + '%)';
  }
  one('.pager').hidden = false;
  one('.prev').onclick = () => show(-1);
  one('.forward').onclick = () => show(1);
  const previous = new URLSearchParams(location.search).get('categoria');
  if (['finalizado','en-desarrollo','colaboraciones'].includes(previous) && location.hash === '#proyectos') {
    location.replace('#' + previous);
  }
  function keepSection(){
    const anchor = location.hash;
    all('.langs a').forEach(link => link.hash = anchor);
  }
  keepSection();
  addEventListener('hashchange', keepSection);
}
