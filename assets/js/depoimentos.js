/* depoimentos.js · "ler mais" nos depoimentos longos e masonry equilibrado em 2 colunas */
(function () {
  'use strict';
  const F = window.FELPS || {};
  const t = (k, fb) => (F.t && F.t(k)) || fb;
  const wrap = document.querySelector('.voices');
  if (!wrap) return;
  const cards = [...wrap.querySelectorAll('.voice')];
  const LONG = 760; // caracteres a partir dos quais o texto começa recolhido

  /* ---------- ler mais ---------- */
  cards.forEach((card, i) => {
    const bq = card.querySelector('blockquote');
    if (!bq || bq.textContent.replace(/\s+/g, ' ').trim().length < LONG) return;
    bq.id = bq.id || 'voice-text-' + (i + 1);
    card.classList.add('is-long', 'is-collapsed');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'voice-more';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', bq.id);
    btn.innerHTML =
      '<span class="voice-more-open" data-i18n="more.open">' + t('more.open', 'Ler recomendação completa') + '</span>' +
      '<span class="voice-more-close" data-i18n="more.close">' + t('more.close', 'Mostrar menos') + '</span>' +
      '<i aria-hidden="true"></i>';
    bq.after(btn);
    btn.addEventListener('click', () => {
      const open = card.classList.toggle('is-collapsed') === false;
      btn.setAttribute('aria-expanded', String(open));
      if (!open) {
        const top = card.getBoundingClientRect().top;
        if (top < 80) {
          const y = window.scrollY + top - 110;
          if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true }); else window.scrollTo(0, y);
        }
      }
      refresh();
    });
  });

  /* ---------- masonry: 2 colunas com alturas o mais parecidas possível ---------- */
  const mq = matchMedia('(min-width: 861px)');
  let cols = null;
  function layout() {
    if (cols) { cards.forEach(c => wrap.appendChild(c)); cols.forEach(c => c.remove()); cols = null; }
    wrap.classList.remove('is-split');
    if (!mq.matches) return refresh();
    cols = [0, 1].map(() => { const c = document.createElement('div'); c.className = 'voices-col'; wrap.appendChild(c); return c; });
    wrap.classList.add('is-split');
    // mede cada card já na largura da coluna e escolhe a divisão mais equilibrada
    // (o primeiro fica sempre à esquerda; a ordem relativa dentro de cada coluna é mantida)
    cards.forEach(c => cols[0].appendChild(c));
    const hs = cards.map(c => c.offsetHeight);
    const off = parseFloat(getComputedStyle(cols[1]).paddingTop) || 0;
    const g = parseFloat(getComputedStyle(cols[0]).rowGap) || 0;
    const n = cards.length;
    let best = 0, bestScore = Infinity;
    for (let m = 0; m < 1 << n; m++) {
      if (m & 1) continue; // bit = 1 -> coluna da direita
      let l = 0, r = off, mix = 0;
      for (let i = 0; i < n; i++) {
        if (m >> i & 1) r += hs[i] + g; else l += hs[i] + g;
        if (i && ((m >> i & 1) === (m >> (i - 1) & 1))) mix++; // penaliza sequências na mesma coluna
      }
      const score = Math.abs(l - r) + mix * 8;
      if (score < bestScore) { bestScore = score; best = m; }
    }
    cards.forEach((c, i) => cols[best >> i & 1].appendChild(c));
    refresh();
  }
  function refresh() {
    requestAnimationFrame(() => {
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      if (window.__lenis && window.__lenis.resize) window.__lenis.resize();
    });
  }
  layout();
  mq.addEventListener('change', layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  window.addEventListener('langchange', layout);
})();
