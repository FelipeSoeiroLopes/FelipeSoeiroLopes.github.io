/* =============================================================
   FELPS.DEV · core.js
   Cabeçalho, rodapé, menu mobile, PT/EN, currículo, rolagem suave,
   revelações com GSAP, cursor e easter egg. Comum a todas as páginas.
   Requer: vendor/gsap.min.js, vendor/ScrollTrigger.min.js, vendor/lenis.min.js
   ============================================================= */
(function () {
  'use strict';
  const doc = document.documentElement;
  const page = document.body.dataset.page || 'index';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- i18n ---------------- */
  const COMMON = {
    pt: {
      'nav.home': 'Início', 'nav.projects': 'Projetos', 'nav.education': 'Formações',
      'nav.experience': 'Experiência', 'nav.testimonials': 'Depoimentos', 'nav.contact': 'Contato',
      'nav.cta': 'Vamos conversar', 'nav.menu': 'Menu', 'nav.close': 'Fechar', 'nav.skip': 'Pular para o conteúdo',
      'nav.primary': 'Navegação principal', 'nav.langLabel': 'Idioma',
      'brand.role': 'IA · RPA · FULL STACK',
      'cv.button': 'Baixar currículo', 'cv.title': 'Baixar currículo', 'cv.sub': 'Escolha o idioma do PDF',
      'cv.pt': 'Português', 'cv.en': 'Inglês',
      'footer.big': 'Tem um problema difícil? <em>Me conta.</em>',
      'footer.cta': 'Falar comigo',
      'footer.about': 'Desenvolvedor de IA, RPA e Full Stack na Samsung SDS. Agentes, automação e dados que mudam a forma de trabalhar.',
      'footer.nav': 'Navegação', 'footer.contact': 'Contato',
      'footer.cvpt': 'Currículo PT-BR (PDF)', 'footer.cven': 'Resume English (PDF)',
      'footer.rights': '© 2027 Felipe Soeiro Lopes. Todos os direitos reservados.',
      'footer.made': 'Feito à mão com Three.js, GSAP e muito Monster Energy.',
      'footer.top': 'Voltar ao topo',
      'egg.loading': 'Inicializando easter egg'
    },
    en: {
      'nav.home': 'Home', 'nav.projects': 'Projects', 'nav.education': 'Education',
      'nav.experience': 'Experience', 'nav.testimonials': 'Testimonials', 'nav.contact': 'Contact',
      'nav.cta': "Let's talk", 'nav.menu': 'Menu', 'nav.close': 'Close', 'nav.skip': 'Skip to content',
      'nav.primary': 'Main navigation', 'nav.langLabel': 'Language',
      'brand.role': 'AI · RPA · FULL STACK',
      'cv.button': 'Download résumé', 'cv.title': 'Download résumé', 'cv.sub': 'Pick the PDF language',
      'cv.pt': 'Portuguese', 'cv.en': 'English',
      'footer.big': 'Got a hard problem? <em>Tell me.</em>',
      'footer.cta': 'Get in touch',
      'footer.about': 'AI, RPA and Full Stack developer at Samsung SDS. Agents, automation and data that change how work gets done.',
      'footer.nav': 'Navigation', 'footer.contact': 'Contact',
      'footer.cvpt': 'Résumé PT-BR (PDF)', 'footer.cven': 'Résumé English (PDF)',
      'footer.rights': '© 2027 Felipe Soeiro Lopes. All rights reserved.',
      'footer.made': 'Handmade with Three.js, GSAP and a lot of Monster Energy.',
      'footer.top': 'Back to top',
      'egg.loading': 'Booting easter egg'
    }
  };

  let PAGE = { pt: {}, en: {} };
  const pageJson = document.getElementById('i18n-page');
  if (pageJson) {
    try { const d = JSON.parse(pageJson.textContent); PAGE = { pt: d.pt || {}, en: d.en || {} }; }
    catch (e) { console.error('[i18n] JSON inválido em #i18n-page', e); }
  }

  function pickLang() {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'pt' || q === 'en') return q;
    const s = localStorage.getItem('felps-lang');
    if (s === 'pt' || s === 'en') return s;
    return (navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en';
  }
  let lang = pickLang();

  function t(key) {
    return (PAGE[lang] && PAGE[lang][key]) ?? COMMON[lang][key] ?? (PAGE.pt[key]) ?? COMMON.pt[key] ?? null;
  }

  // guarda o texto original (PT) da primeira vez que trocamos
  function applyLang(next, animate) {
    lang = next;
    localStorage.setItem('felps-lang', lang);
    doc.lang = lang === 'pt' ? 'pt-BR' : 'en';
    document.querySelectorAll('[data-i18n]').forEach(el => {
      if (!('i18nPt' in el.dataset)) el.dataset.i18nPt = el.innerHTML;
      const k = el.dataset.i18n;
      const v = lang === 'pt' ? (PAGE.pt[k] ?? COMMON.pt[k] ?? el.dataset.i18nPt) : t(k);
      if (v != null) el.innerHTML = v;
    });
    document.querySelectorAll('[data-i18n-attr]').forEach(el => {
      el.dataset.i18nAttr.split(';').forEach(pair => {
        const [attr, k] = pair.split(':').map(s => s && s.trim());
        if (!attr || !k) return;
        const store = 'i18nPt' + attr.replace(/[^a-z]/gi, '');
        if (!(store in el.dataset)) el.dataset[store] = el.getAttribute(attr) || '';
        const v = lang === 'pt' ? (PAGE.pt[k] ?? COMMON.pt[k] ?? el.dataset[store]) : t(k);
        if (v != null) el.setAttribute(attr, v);
      });
    });
    const title = t('meta.title'); if (title) document.title = title;
    const desc = t('meta.description');
    const m = document.querySelector('meta[name="description"]'); if (desc && m) m.setAttribute('content', desc);
    document.querySelectorAll('[data-lang-set]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.langSet === lang)));
    document.querySelectorAll('.lang-toggle').forEach(g => g.dataset.active = lang);
    window.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
    if (animate && window.ScrollTrigger) requestAnimationFrame(() => window.ScrollTrigger.refresh());
  }

  window.FELPS = { t, get lang() { return lang; }, setLang: l => applyLang(l, true) };

  /* ---------------- ícones ---------------- */
  const I = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>'
  };
  window.FELPS.icons = I;

  const LINKS = [
    ['index', 'index.html', 'nav.home'], ['projetos', 'projetos.html', 'nav.projects'],
    ['formacoes', 'formacoes.html', 'nav.education'], ['experiencia', 'experiencia.html', 'nav.experience'],
    ['depoimentos', 'depoimentos.html', 'nav.testimonials']
  ];
  const SOCIAL = [
    ['https://github.com/FelipeSoeiroLopes', 'GitHub', I.github, true],
    ['https://linkedin.com/in/felipesoeirolopes/', 'LinkedIn', I.linkedin, true],
    ['mailto:felipesoeiro.contato@outlook.com.br', 'E-mail', I.mail, false],
    ['https://wa.me/5511955558936', 'WhatsApp', I.whatsapp, true]
  ];
  const cur = k => (k === page ? ' aria-current="page"' : '');
  const socials = SOCIAL.map(([h, l, i, ext]) => `<a class="social" href="${h}"${ext ? ' target="_blank" rel="noopener"' : ''} aria-label="${l}">${i}</a>`).join('');
  const langToggle = `<div class="lang-toggle" role="group" data-i18n-attr="aria-label:nav.langLabel" aria-label="Idioma">
      <button type="button" data-lang-set="pt" aria-pressed="false">PT</button>
      <button type="button" data-lang-set="en" aria-pressed="false">EN</button>
      <span class="lang-thumb" aria-hidden="true"></span></div>`;

  /* ---------------- render cabeçalho/rodapé ---------------- */
  function renderChrome() {
    const skip = document.createElement('a');
    skip.className = 'skip-link'; skip.href = '#conteudo'; skip.dataset.i18n = 'nav.skip'; skip.textContent = 'Pular para o conteúdo';
    document.body.prepend(skip);

    const header = document.querySelector('[data-site-header]');
    if (header) {
      header.className = 'site-header';
      header.innerHTML = `
        <nav class="nav" data-i18n-attr="aria-label:nav.primary" aria-label="Navegação principal">
          <div class="brand">
            <button class="brand-logo" id="logoSecreta" type="button" aria-label="FelpsDev Arcade (easter egg)">
              <img src="images/felpsdevsemfundo.png" alt="" width="36" height="36" />
            </button>
            <a class="brand-text" href="index.html"><strong>Felipe Lopes<span aria-hidden="true">.</span></strong><small data-i18n="brand.role">IA · RPA · FULL STACK</small></a>
          </div>
          <ul class="nav-links">
            <li class="nav-indicator" aria-hidden="true"></li>
            ${LINKS.map(([k, h, key]) => `<li><a href="${h}"${cur(k)} data-i18n="${key}">${COMMON.pt[key]}</a></li>`).join('')}
          </ul>
          <div class="nav-right">
            ${langToggle}
            <a class="btn btn-primary btn-sm nav-cta" href="contato.html"${cur('contato')}><span data-i18n="nav.cta">Vamos conversar</span>${I.arrow}</a>
            <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-panel"><span class="menu-text" data-i18n="nav.menu">Menu</span><span class="menu-lines" aria-hidden="true"></span></button>
          </div>
        </nav>`;
      const panel = document.createElement('div');
      panel.className = 'mobile-panel'; panel.id = 'mobile-panel';
      panel.innerHTML = `
        <ol>${[...LINKS, ['contato', 'contato.html', 'nav.contact']].map(([k, h, key], i) => `<li style="--i:${i}"><a href="${h}"${cur(k)}><span class="mono">0${i + 1}</span><span data-i18n="${key}">${COMMON.pt[key]}</span></a></li>`).join('')}</ol>
        <div class="mobile-foot">${langToggle}<button class="btn btn-ghost cv-toggle" type="button"><span data-i18n="cv.button">Baixar currículo</span>${I.down}</button><div class="socials">${socials}</div></div>`;
      header.after(panel);
    }

    const footer = document.querySelector('[data-site-footer]');
    if (footer) {
      footer.className = 'site-footer';
      footer.innerHTML = `
        <div class="container">
          <div class="footer-big">
            <h2 data-i18n="footer.big">${COMMON.pt['footer.big']}</h2>
            <a class="btn btn-primary btn-lg" href="contato.html"><span data-i18n="footer.cta">Falar comigo</span>${I.arrow}</a>
          </div>
          <div class="footer-grid">
            <div>
              <p class="footer-name">Felipe Soeiro Lopes</p>
              <p class="footer-about" data-i18n="footer.about">${COMMON.pt['footer.about']}</p>
              <div class="socials">${socials}</div>
            </div>
            <div>
              <p class="footer-h" data-i18n="footer.nav">Navegação</p>
              <nav class="footer-links" aria-label="Footer">${[...LINKS, ['contato', 'contato.html', 'nav.contact']].map(([k, h, key]) => `<a href="${h}" data-i18n="${key}">${COMMON.pt[key]}</a>`).join('')}</nav>
            </div>
            <div>
              <p class="footer-h" data-i18n="footer.contact">Contato</p>
              <div class="footer-links">
                <a href="mailto:felipesoeiro.contato@outlook.com.br">E-mail</a>
                <a href="https://linkedin.com/in/felipesoeirolopes/" target="_blank" rel="noopener">LinkedIn</a>
                <a href="https://wa.me/5511955558936" target="_blank" rel="noopener">WhatsApp</a>
                <a href="path/CV_FELIPESLOPES.pdf" download data-i18n="footer.cvpt">Currículo PT-BR (PDF)</a>
                <a href="path/CV_FELIPESLOPES_EN.pdf" download data-i18n="footer.cven">Resume English (PDF)</a>
              </div>
            </div>
          </div>
          <div class="footer-bottom">
            <p data-i18n="footer.rights">${COMMON.pt['footer.rights']}</p>
            <p class="mono" data-i18n="footer.made">${COMMON.pt['footer.made']}</p>
            <button class="to-top" type="button" data-i18n-attr="aria-label:footer.top" aria-label="Voltar ao topo">${I.up}</button>
          </div>
        </div>`;
    }

    // barra de progresso de rolagem + glow do cursor
    const bar = document.createElement('div'); bar.className = 'scroll-progress'; bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    if (window.matchMedia('(pointer: fine)').matches && !reduce) {
      const g = document.createElement('div'); g.className = 'cursor-glow'; g.setAttribute('aria-hidden', 'true');
      document.body.appendChild(g);
      let x = innerWidth / 2, y = innerHeight / 2, gx = x, gy = y;
      addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; }, { passive: true });
      (function loop() { gx += (x - gx) * .12; gy += (y - gy) * .12; g.style.transform = `translate3d(${gx}px,${gy}px,0)`; requestAnimationFrame(loop); })();
    }
  }

  /* ---------------- comportamento ---------------- */
  function initMenu() {
    const btn = document.querySelector('.menu-btn'), panel = document.getElementById('mobile-panel');
    if (!btn || !panel) return;
    const coarse = matchMedia('(pointer: coarse)').matches;
    // Trava a rolagem de fundo no toque sem mexer no overflow da página
    panel.addEventListener('touchmove', e => { if (panel.scrollHeight <= panel.clientHeight) e.preventDefault(); }, { passive: false });
    const set = open => {
      panel.inert = !open; panel.setAttribute('aria-hidden', String(!open));
      btn.setAttribute('aria-expanded', String(open));
      doc.classList.toggle('menu-open', open);
      const tx = btn.querySelector('.menu-text'); if (tx) tx.textContent = t(open ? 'nav.close' : 'nav.menu');
      if (window.__lenis && !coarse) open ? window.__lenis.stop() : window.__lenis.start();
      if (!open) { const h = document.querySelector('.site-header'); h && h.classList.remove('hide'); }
    };
    panel.inert = true; panel.setAttribute('aria-hidden', 'true');
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    panel.querySelectorAll('a').forEach(a => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    matchMedia('(min-width: 1001px)').addEventListener('change', e => e.matches && set(false));
  }

  function initIndicator() {
    const list = document.querySelector('.nav-links'); if (!list) return;
    const ind = list.querySelector('.nav-indicator');
    const active = list.querySelector('a[aria-current="page"]');
    const move = (a, instant) => {
      if (!a) { ind.style.opacity = 0; return; }
      const r = a.getBoundingClientRect(), p = list.getBoundingClientRect();
      ind.style.transition = instant ? 'none' : '';
      ind.style.width = r.width + 'px'; ind.style.transform = `translateX(${r.left - p.left}px)`; ind.style.opacity = 1;
    };
    requestAnimationFrame(() => move(active, true));
    list.querySelectorAll('a').forEach(a => a.addEventListener('mouseenter', () => move(a)));
    list.addEventListener('mouseleave', () => move(active));
    addEventListener('resize', () => move(active, true));
    addEventListener('langchange', () => requestAnimationFrame(() => move(active, true)));
  }

  function initHeaderState() {
    const h = document.querySelector('.site-header'), bar = document.querySelector('.scroll-progress');
    let last = 0;
    const on = () => {
      const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      if (h) { h.classList.toggle('scrolled', y > 24); h.classList.toggle('hide', y > 400 && y > last && !doc.classList.contains('menu-open')); }
      if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      last = y;
    };
    addEventListener('scroll', on, { passive: true }); on();
    document.querySelectorAll('.to-top').forEach(b => b.addEventListener('click', () => window.__lenis ? window.__lenis.scrollTo(0) : scrollTo({ top: 0, behavior: 'smooth' })));
  }

  function initLang() {
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-lang-set]');
      if (b && b.dataset.langSet !== lang) {
        doc.classList.add('lang-switching');
        setTimeout(() => { applyLang(b.dataset.langSet, true); doc.classList.remove('lang-switching'); }, reduce ? 0 : 180);
      }
    });
  }

  function initCV() {
    const modal = document.createElement('div');
    modal.className = 'cv-modal'; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'cv-title');
    modal.innerHTML = `<div class="cv-box">
      <div class="cv-head"><div><p class="eyebrow" data-i18n="cv.sub">Escolha o idioma do PDF</p><h2 id="cv-title" data-i18n="cv.title">Baixar currículo</h2></div>
      <button class="cv-close" type="button" data-i18n-attr="aria-label:nav.close" aria-label="Fechar">${I.close}</button></div>
      <div class="cv-options">
        <a href="path/CV_FELIPESLOPES.pdf" download><span class="cv-flag">PT</span><span><strong data-i18n="cv.pt">Português</strong><small>PT-BR · PDF</small></span>${I.down}</a>
        <a href="path/CV_FELIPESLOPES_EN.pdf" download><span class="cv-flag">EN</span><span><strong data-i18n="cv.en">Inglês</strong><small>Resume · PDF</small></span>${I.down}</a>
      </div></div>`;
    document.body.appendChild(modal);
    let opener = null;
    const close = () => { modal.classList.remove('open'); doc.classList.remove('modal-open'); window.__lenis && window.__lenis.start(); opener && opener.focus(); };
    document.addEventListener('click', e => {
      const b = e.target.closest('.cv-toggle');
      if (b) { opener = b; doc.classList.remove('menu-open'); modal.classList.add('open'); doc.classList.add('modal-open'); window.__lenis && window.__lenis.stop(); modal.querySelector('.cv-close').focus(); }
    });
    modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.cv-close') || e.target.closest('.cv-options a')) setTimeout(close, e.target.closest('a') ? 150 : 0); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });
  }

  function initEasterEgg() {
    const logo = document.getElementById('logoSecreta'); if (!logo) return;
    let clicks = 0, timer;
    logo.addEventListener('click', () => {
      clicks++; clearTimeout(timer); timer = setTimeout(() => clicks = 0, 900);
      logo.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${clicks * 72}deg) scale(1.1)` }, { transform: 'rotate(0)' }], { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)' });
      if (clicks >= 3) {
        const p = document.createElement('div'); p.className = 'easter-portal';
        p.innerHTML = `<span class="mono">${t('egg.loading')}<span class="dots">...</span></span>`;
        document.body.appendChild(p);
        setTimeout(() => location.assign('easteregg.html'), reduce ? 200 : 1100);
      }
    });
  }

  function initSmoothScroll() {
    if (reduce || !window.Lenis) return;
    const lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    window.__lenis = lenis;
    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add(time => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(time) { lenis.raf(time); requestAnimationFrame(raf); })(0);
    }
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const el = document.querySelector(id); if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -90 }); }
    }));
  }

  /* Revelações: [data-reveal] (fade-up), [data-reveal="stagger"] (filhos em cascata),
     [data-split] (título palavra a palavra), [data-count="123"] (contador), [data-parallax="0.2"] */
  function splitWords(el) {
    if (el.dataset.splitDone) return;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(w => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            const o = document.createElement('span'); o.className = 'w';
            const i = document.createElement('span'); i.className = 'wi'; i.textContent = w;
            o.appendChild(i); frag.appendChild(o);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.matches('br,svg')) walk(n);
      });
    };
    walk(el); el.dataset.splitDone = '1';
  }

  function initReveals() {
    const gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST) { doc.classList.add('no-anim'); initCounters(false); return; }
    gsap.registerPlugin(ST);
    doc.classList.add('anim');

    if (reduce) document.querySelectorAll('[data-split]').forEach(el => gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: .8, ease: 'power2.out', scrollTrigger: el.closest('[data-hero]') ? null : { trigger: el, start: 'top 88%' } }));
    if (!reduce) document.querySelectorAll('[data-split]').forEach(el => {
      splitWords(el);
      const words = el.querySelectorAll('.wi');
      const hero = el.closest('[data-hero]');
      gsap.fromTo(words, { y: 0, yPercent: 110, rotate: 4 }, {
        yPercent: 0, rotate: 0, clearProps: 'transform', duration: 1.1, ease: 'expo.out', stagger: 0.06, delay: hero ? 0.25 : 0,
        scrollTrigger: hero ? null : { trigger: el, start: 'top 85%' }
      });
    });
    document.querySelectorAll('[data-reveal]').forEach(el => {
      const stagger = el.dataset.reveal === 'stagger';
      const targets = stagger ? el.children : el;
      const hero = el.closest('[data-hero]');
      gsap.fromTo(targets, reduce ? { autoAlpha: 0 } : { y: 36, autoAlpha: 0, filter: 'blur(6px)' }, {
        y: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 1, ease: 'expo.out', stagger: stagger ? 0.08 : 0,
        delay: hero ? 0.55 + (parseFloat(el.dataset.delay) || 0) : 0,
        scrollTrigger: hero ? null : { trigger: el, start: 'top 88%' },
        clearProps: 'filter'
      });
    });
    document.querySelectorAll('[data-parallax]').forEach(el => {
      gsap.to(el, { yPercent: -100 * parseFloat(el.dataset.parallax), ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    initCounters(true);
    addEventListener('load', () => ST.refresh());
  }

  function initCounters(animate) {
    document.querySelectorAll('[data-count]').forEach(el => {
      const end = parseFloat(el.dataset.count), suf = el.dataset.suffix || '', pre = el.dataset.prefix || '';
      if (!animate) { el.textContent = pre + end + suf; return; }
      const o = { v: 0 };
      window.gsap.to(o, { v: end, duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' },
        onUpdate: () => el.textContent = pre + Math.round(o.v) + suf });
    });
  }

  /* Cartões com brilho que segue o mouse e leve inclinação 3D: [data-tilt] */
  function initTilt() {
    if (!matchMedia('(pointer: fine)').matches || reduce) return;
    document.querySelectorAll('[data-tilt]').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', px * 100 + '%'); card.style.setProperty('--my', py * 100 + '%');
        const max = parseFloat(card.dataset.tilt) || 6;
        card.style.transform = `perspective(900px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg) translateZ(0)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
    /* Botões magnéticos: [data-magnetic] */
    document.querySelectorAll('[data-magnetic], .btn-primary').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .25}px)`; });
      b.addEventListener('pointerleave', () => b.style.transform = '');
    });
  }

  /* ---------------- boot ---------------- */
  renderChrome();
  applyLang(lang, false);
  initMenu(); initIndicator(); initHeaderState(); initLang(); initCV(); initEasterEgg();
  initSmoothScroll(); initReveals(); initTilt();
  requestAnimationFrame(() => doc.classList.add('ready'));
})();
