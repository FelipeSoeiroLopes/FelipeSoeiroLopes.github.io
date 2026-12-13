/* =============================================================
   index.js · Home
   1. Digitação dos cargos no terminal do hero (PT/EN)
   2. Holofote menta que preenche o nome vazado sob o cursor
      (no toque / sem mouse, ele passeia sozinho devagar)
   ============================================================= */
(function () {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. digitação ---------- */
  const typed = document.getElementById('typed-role');
  const FALLBACK = {
    pt: ['Desenvolvedor de IA · LLMs', 'Agentes de IA · RAG', 'Desenvolvedor RPA', 'Full Stack Java · Python'],
    en: ['AI Engineer · LLMs', 'AI agents · RAG', 'RPA Developer', 'Full Stack Java · Python']
  };
  const roles = () => {
    const F = window.FELPS;
    const l = F ? F.lang : 'pt';
    const v = F && F.t('roles');
    return Array.isArray(v) ? v : FALLBACK[l] || FALLBACK.pt;
  };

  if (typed) {
    let list = roles(), r = 0, c = 0, erasing = false, timer = null;
    const tick = () => {
      const word = list[r % list.length];
      if (!erasing) {
        typed.textContent = word.slice(0, ++c);
        if (c >= word.length) { erasing = true; timer = setTimeout(tick, 1900); return; }
        timer = setTimeout(tick, 55 + Math.random() * 45);
      } else {
        typed.textContent = word.slice(0, --c);
        if (c <= 0) { erasing = false; r++; timer = setTimeout(tick, 380); return; }
        timer = setTimeout(tick, 26);
      }
    };
    const start = () => {
      clearTimeout(timer);
      list = roles(); r = 0;
      if (reduce) { typed.textContent = list[0]; return; }
      c = 0; erasing = false; typed.textContent = '';
      timer = setTimeout(tick, 500);
    };
    window.addEventListener('langchange', start);
    start();
  }

  /* ---------- marquees: faixa de ponta a ponta, sem buraco no fim do loop ----------
     A animação core move a trilha em -50%. Para o loop ser contínuo em qualquer largura,
     cada metade precisa cobrir a tela: repete o conjunto original até passar da largura
     da janela e então duplica tudo. A duração é calculada pela largura para manter a
     velocidade constante (mais lenta com prefers-reduced-motion). */
  const marquees = [...document.querySelectorAll("[data-marquee]")].map(m => {
    const track = m.querySelector(".marquee-track");
    return { m, track, originals: [...track.children].map(n => n.cloneNode(true)) };
  });
  const buildMarquee = ({ m, track, originals }) => {
    track.style.animation = "none";
    track.replaceChildren(...originals.map(n => n.cloneNode(true)));
    const need = Math.max(window.innerWidth, 1280) + 200;
    let guard = 0;
    while (track.scrollWidth < need && guard++ < 20) originals.forEach(n => { const c = n.cloneNode(true); c.setAttribute("aria-hidden", "true"); track.appendChild(c); });
    [...track.children].forEach(n => { const c = n.cloneNode(true); c.setAttribute("aria-hidden", "true"); track.appendChild(c); });
    const half = track.scrollWidth / 2;
    const speed = (parseFloat(m.dataset.speed) || 40) * (reduce ? 0.55 : 1);
    track.style.animation = "";
    track.style.animationDuration = (half / speed).toFixed(1) + "s";
  };
  const buildAll = () => marquees.forEach(buildMarquee);
  buildAll();
  let mqW = window.innerWidth, mqT;
  window.addEventListener("resize", () => { clearTimeout(mqT); mqT = setTimeout(() => { if (Math.abs(window.innerWidth - mqW) > 80) { mqW = window.innerWidth; buildAll(); } }, 250); });
  window.addEventListener("langchange", () => setTimeout(() => { marquees.forEach(o => { o.originals = [...o.track.children].slice(0, o.originals.length).map(n => n.cloneNode(true)); }); buildAll(); }, 0));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildAll);

  /* ---------- 2. holofote no nome ---------- */
  const line = document.querySelector('.hn-outline');
  if (!line) return;
  const hero = document.querySelector('.home-hero');
  let px = -9999, py = -9999, sx = -9999, sy = -9999, active = false, lastMove = 0, t0 = performance.now(), visible = true;

  if (matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; active = true; lastMove = performance.now(); }, { passive: true });
    hero.addEventListener('pointerleave', () => { active = false; });
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);

  const frame = now => {
    requestAnimationFrame(frame);
    if (!visible) return;
    let words = line.querySelectorAll('.wi');
    if (!words.length) words = [line];
    const box = line.getBoundingClientRect();
    let tx, ty;
    if (active && now - lastMove < 2500) { tx = px; ty = py; }
    else if (reduce) { tx = box.left + box.width * .62; ty = box.top + box.height * .5; }
    else { // passeio lento em lissajous sobre a linha
      const t = (now - t0) / 1000;
      tx = box.left + box.width * (0.5 + 0.42 * Math.sin(t * 0.45));
      ty = box.top + box.height * (0.5 + 0.35 * Math.sin(t * 0.9));
    }
    if (sx < -9000) { sx = tx; sy = ty; }
    sx += (tx - sx) * 0.09; sy += (ty - sy) * 0.09;
    const rad = Math.max(160, box.height * 1.25);
    words.forEach(w => {
      const r = w.getBoundingClientRect();
      w.style.setProperty('--hx', (sx - r.left).toFixed(1) + 'px');
      w.style.setProperty('--hy', (sy - r.top).toFixed(1) + 'px');
      w.style.setProperty('--hr', rad.toFixed(0) + 'px');
    });
  };
  requestAnimationFrame(frame);
})();
