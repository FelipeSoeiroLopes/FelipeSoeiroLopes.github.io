/* projetos.js · filtros da galeria com transição suave */
(function () {
  'use strict';
  const buttons = [...document.querySelectorAll('.filter[data-filter]')];
  const items = [...document.querySelectorAll('.p-item[data-category]')];
  const status = document.getElementById('filter-status');
  const minor = document.querySelector('[data-minor-group]');
  const syncMinor = f => { if (minor) minor.hidden = !items.some(el => el.classList.contains('p-mini') && matches(el, f)); };
  if (!buttons.length || !items.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 'todos', busy = null;

  const tr = k => (window.FELPS && window.FELPS.t(k)) || '';
  const matches = (el, f) => f === 'todos' || el.dataset.category.split(' ').includes(f);
  const say = n => { if (status) status.textContent = (n === 1 ? tr('status.one') : tr('status.many')).replace('{n}', n); };

  function apply(f) {
    current = f;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === f)));
    const show = items.filter(el => matches(el, f));
    const hide = items.filter(el => !matches(el, f));
    say(show.length);
    syncMinor(f);
    const gsap = window.gsap;
    if (!gsap || reduce) {
      hide.forEach(el => el.hidden = true); show.forEach(el => el.hidden = false);
      window.ScrollTrigger && window.ScrollTrigger.refresh();
      return;
    }
    if (busy) busy.kill();
    const outs = items.filter(el => !el.hidden && !matches(el, f)).map(el => el.querySelector('.p-anim'));
    busy = gsap.timeline({ onComplete: () => window.ScrollTrigger && window.ScrollTrigger.refresh() });
    if (outs.length) busy.to(outs, { autoAlpha: 0, y: 18, scale: .96, duration: .28, ease: 'power2.in', stagger: .02 });
    busy.add(() => {
      hide.forEach(el => el.hidden = true);
      show.forEach(el => {
        // garante que cards ainda não revelados pelo scroll apareçam
        el.style.visibility = 'visible'; el.style.opacity = 1; el.style.transform = '';
        el.hidden = false;
      });
    });
    busy.fromTo(show.map(el => el.querySelector('.p-anim')),
      { autoAlpha: 0, y: 28, scale: .97 },
      { autoAlpha: 1, y: 0, scale: 1, duration: .7, ease: 'expo.out', stagger: .05, clearProps: 'transform' });
  }

  buttons.forEach(b => b.addEventListener('click', () => { if (b.dataset.filter !== current) apply(b.dataset.filter); }));
  addEventListener('langchange', () => { if (status && status.textContent) say(items.filter(el => !el.hidden).length); });
})();
