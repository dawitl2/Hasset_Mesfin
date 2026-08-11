(() => {
  const sidebar = document.querySelector('.cms-sidebar');
  document.querySelector('[data-menu]')?.addEventListener('click', () => sidebar?.classList.toggle('open'));
  const form = document.querySelector('[data-editor-form]');
  let dirty = false;
  const badge = document.querySelector('.unsaved-badge');
  form?.addEventListener('input', () => { dirty = true; badge?.classList.add('show'); });
  form?.addEventListener('submit', () => { dirty = false; });
  window.addEventListener('beforeunload', (event) => { if (dirty) { event.preventDefault(); event.returnValue = ''; } });
  document.querySelectorAll('[data-confirm]').forEach((button) => button.addEventListener('click', (event) => { if (!confirm(button.getAttribute('data-confirm') || 'Are you sure?')) event.preventDefault(); }));

  const previewButtons = [...document.querySelectorAll('[data-preview]')];
  const box = document.querySelector('.lightbox-admin'); const image = box?.querySelector('img'); const caption = box?.querySelector('[data-caption]'); const count = box?.querySelector('[data-count]'); let index = 0;
  const show = (next) => { if (!box || !image || !previewButtons.length) return; index = (next + previewButtons.length) % previewButtons.length; const item = previewButtons[index]; image.src = item.getAttribute('data-preview'); image.alt = item.getAttribute('data-caption') || ''; if (caption) caption.textContent = item.getAttribute('data-caption') || ''; if (count) count.textContent = `${index + 1} / ${previewButtons.length}`; box.classList.add('open'); document.body.style.overflow = 'hidden'; };
  const close = () => { box?.classList.remove('open'); document.body.style.overflow = ''; };
  previewButtons.forEach((button, i) => button.addEventListener('click', () => show(i)));
  box?.querySelector('[data-close]')?.addEventListener('click', close); box?.querySelector('[data-prev]')?.addEventListener('click', () => show(index - 1)); box?.querySelector('[data-next]')?.addEventListener('click', () => show(index + 1));
  document.addEventListener('keydown', (event) => { if (!box?.classList.contains('open')) return; if (event.key === 'Escape') close(); if (event.key === 'ArrowLeft') show(index - 1); if (event.key === 'ArrowRight') show(index + 1); });
})();
