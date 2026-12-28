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
  const buttons = all('.filters button');
  const pageUrl = new URL(location.href);
  function filter(key, save = false) {
    if (!buttons.some(b => b.dataset.filter === key)) key = 'todos';
    buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === key));
    cards.forEach(c => c.hidden = key !== 'todos' && c.dataset.type !== key);
    const count = cards.filter(c => !c.hidden).length;
    one('#results').textContent = count + (document.documentElement.lang === 'es' ? ' proyectos' : ' projects');
    if (save) {
      pageUrl.hash = '#proyectos';
      if (key === 'todos') pageUrl.searchParams.delete('categoria');
      else pageUrl.searchParams.set('categoria', key);
      history.replaceState(null, '', pageUrl);
    }
    const query = key === 'todos' ? '' : '?categoria=' + key;
    all('.langs a').forEach(l => {
      l.href = l.getAttribute('href').split(/[?#]/)[0] + query + (query ? '#proyectos' : '');
    });
    cards.forEach(c => c.href = c.getAttribute('href').split('?')[0] + query);
  }
  one('.filters').hidden = false;
  buttons.forEach(b => b.onclick = () => filter(b.dataset.filter, true));
  filter(pageUrl.searchParams.get('categoria'));
} else {
  const cat = new URLSearchParams(location.search).get('categoria');
  if (['finalizado', 'en-desarrollo', 'colaboraciones'].includes(cat)) {
    const back = one('.back');
    if (back) back.href = back.href.replace('#card-', '?categoria=' + cat + '#card-');
    all('.langs a').forEach(a => a.href += '?categoria=' + cat);
  }
}

const viewer = one('dialog');
if (viewer && viewer.showModal) {
  const gallery = all('.gallery .shot');
  let current = 0, startX;
  function display(index) {
    current = (index + gallery.length) % gallery.length;
    const picture = gallery[current].querySelector('img');
    one('#zoom').src = picture.src;
    one('#zoom').alt = picture.alt;
    one('#original').href = picture.src;
    one('.pager span').textContent = (current + 1) + ' / ' + gallery.length + ' · ' + picture.alt;
  }
  all('.shot').forEach(item => item.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    display(Math.max(gallery.indexOf(item), 0));
    viewer.showModal();
  });
  if (gallery.length < 2) one('.pager').hidden = true;
  one('.close').onclick = () => viewer.close();
  one('.prev').onclick = () => display(current - 1);
  one('.forward').onclick = () => display(current + 1);
  viewer.onkeydown = e => {
    if (e.key === 'ArrowLeft') display(current - 1);
    if (e.key === 'ArrowRight') display(current + 1);
  };
  viewer.ontouchstart = e => startX = e.touches.length === 1 ? e.touches[0].clientX : null;
  viewer.ontouchend = e => {
    if (startX == null || e.touches.length) return;
    const diff = e.changedTouches[0].clientX - startX;
    if (Math.abs(diff) > 60) display(current + (diff < 0 ? 1 : -1));
  };
  viewer.onclick = e => { if (e.target === viewer || e.target === one('#zoom')) viewer.close(); };
}

// El reproductor solo se carga cuando la persona decide ver el vídeo.
all('a[data-youtube]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || location.protocol === 'file:') return;
    event.preventDefault();
    const frame = document.createElement('iframe');
    frame.title = link.getAttribute('aria-label');
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + link.dataset.youtube + '?autoplay=1&rel=0';
    link.replaceWith(frame);
    frame.focus();
  });
});
