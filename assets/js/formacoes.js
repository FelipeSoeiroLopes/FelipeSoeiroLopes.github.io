/* formacoes.js · progresso da pós e marcador "hoje" na linha do tempo */
(function () {
  'use strict';
  const now = Date.now();
  const clamp = v => Math.max(0, Math.min(1, v));

  document.querySelectorAll('.progress[data-start]').forEach(el => {
    const s = new Date(el.dataset.start).getTime(), e = new Date(el.dataset.end).getTime();
    const p = clamp((now - s) / (e - s));
    el.style.setProperty('--p', p.toFixed(3));
    const pct = el.querySelector('.progress-pct');
    if (pct) pct.textContent = Math.round(p * 100) + '%';
    // a barra da FIAP na régua mostra a mesma proporção já cursada
    const bar = document.querySelector('.rail-bar.is-fiap');
    if (bar) bar.style.setProperty('--fp', p.toFixed(3));
  });

  // no celular, o conteúdo do curso começa recolhido
  if (matchMedia('(max-width: 680px)').matches) document.querySelectorAll('.degree-more[open]').forEach(d => d.removeAttribute('open'));

  // a régua vai de jan/2024 a jul/2027 (42 meses)
  const marker = document.getElementById('railNow');
  if (marker) {
    const s = new Date('2024-01-01').getTime(), e = new Date('2027-07-01').getTime();
    const p = clamp((now - s) / (e - s));
    marker.style.setProperty('--x', (p * 100).toFixed(2));
    if (p <= 0 || p >= 1) marker.hidden = true;
  }
})();
