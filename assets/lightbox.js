// Progressive-enhancement lightbox for screenshot links (a[data-lightbox]).
// Without JavaScript each link simply opens the full-size image. Uses the native <dialog> element,
// so focus trapping, Esc to close and the backdrop come from the browser. No dependencies.
const links = [...document.querySelectorAll('a[data-lightbox]')];
// The hero frame and the gallery can point at the same image; step through unique images only.
const seen = new Set();
const items = links.filter(a => !seen.has(a.href) && seen.add(a.href));

if (items.length && typeof HTMLDialogElement === 'function') {
  const dlg = document.createElement('dialog');
  dlg.className = 'lb';
  dlg.setAttribute('aria-label', 'Screenshot viewer');
  dlg.innerHTML = '<button type="button" class="lb-close" aria-label="Close">×</button>' +
    '<button type="button" class="lb-prev" aria-label="Previous screenshot">‹</button>' +
    '<button type="button" class="lb-next" aria-label="Next screenshot">›</button>' +
    '<img alt=""><p></p>';
  document.body.append(dlg);
  const img = dlg.querySelector('img'), cap = dlg.querySelector('p');
  const prev = dlg.querySelector('.lb-prev'), next = dlg.querySelector('.lb-next');
  let i = 0;

  const show = n => {
    i = (n + items.length) % items.length;
    const a = items[i], thumb = a.querySelector('img');
    img.src = a.href;
    img.alt = thumb ? thumb.alt : '';
    cap.textContent = items.length > 1 ? `${i + 1} / ${items.length} — ${img.alt}` : img.alt;
  };
  const open = a => {
    show(items.findIndex(x => x.href === a.href));
    prev.hidden = next.hidden = items.length < 2;
    if (!dlg.open) dlg.showModal();
  };

  for (const a of links) a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; // keep "open in new tab" working
    e.preventDefault();
    open(a);
  });
  prev.addEventListener('click', () => show(i - 1));
  next.addEventListener('click', () => show(i + 1));
  dlg.querySelector('.lb-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); // click on the backdrop
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(i - 1);
    else if (e.key === 'ArrowRight') show(i + 1);
  });
  dlg.addEventListener('close', () => { img.removeAttribute('src'); });
}
