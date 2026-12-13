/* contato.js · ícones dos canais, copiar e-mail com feedback, relógio de São Paulo */
(function () {
  'use strict';
  const F = window.FELPS || {};
  const t = k => (F.t ? F.t(k) : null);

  // ícones (reaproveita os SVG do core)
  const icons = F.icons || {};
  document.querySelectorAll('[data-icon]').forEach(el => {
    const svg = icons[el.dataset.icon];
    if (svg) el.innerHTML = svg;
  });

  // copiar
  const status = document.getElementById('copyStatus');
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (_) {}
      ta.remove(); return ok;
    }
  }
  document.querySelectorAll('[data-copy]').forEach(btn => {
    let timer;
    btn.addEventListener('click', async () => {
      const ok = await copy(btn.dataset.copy);
      if (status) { status.textContent = ''; requestAnimationFrame(() => status.textContent = t(ok ? 'copy.status' : 'copy.fail') || ''); }
      if (!ok) return;
      btn.classList.add('is-copied');
      const label = btn.querySelector('.copy-label');
      if (label) label.textContent = t('copy.done');
      clearTimeout(timer);
      timer = setTimeout(() => {
        btn.classList.remove('is-copied');
        if (label) label.textContent = t('copy.btn');
      }, 2200);
    });
  });

  // relógio de São Paulo
  const clock = document.getElementById('localTime');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 20000);
  }
})();
