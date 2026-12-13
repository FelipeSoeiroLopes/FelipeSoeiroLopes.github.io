/* experiencia.js · trilho que se preenche ao rolar, nós que acendem e anos em parallax */
(function () {
  'use strict';
  const tl = document.querySelector('.xp-timeline');
  if (!tl) return;
  const items = [...tl.querySelectorAll('.xp-item')];
  const fill = tl.querySelector('.xp-rail-fill');
  const head = tl.querySelector('.xp-rail-head');
  const rail = tl.querySelector('.xp-rail');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gsap = window.gsap, ST = window.ScrollTrigger;

  if (!gsap || !ST) { items.forEach(i => i.classList.add('is-lit')); return; }
  gsap.registerPlugin(ST);

  // movimento reduzido: sem scrub nem parallax. Trilho já cheio; cada cargo acende
  // (troca de cor suave) e o card aparece só com fade quando chega na tela.
  if (reduce) {
    tl.classList.add('is-static');
    items.forEach(item => {
      const card = item.querySelector('.xp-card');
      ST.create({ trigger: item, start: 'top 75%', once: true, onEnter: () => item.classList.add('is-lit') });
      gsap.fromTo(card, { autoAlpha: 0 }, { autoAlpha: 1, duration: .8, ease: 'power1.out', scrollTrigger: { trigger: item, start: 'top 88%' } });
    });
    tl.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => ST.refresh()));
    return;
  }

  // trilho: preenchimento com scrub, cabeça luminosa acompanha
  gsap.fromTo(fill, { scaleY: 0 }, {
    scaleY: 1, ease: 'none',
    scrollTrigger: {
      trigger: rail, start: 'top 60%', end: 'bottom 60%', scrub: 0.6,
      onUpdate: self => {
        head.style.top = (self.progress * 100) + '%';
        tl.classList.toggle('is-moving', self.progress > 0.002 && self.progress < 0.998);
      }
    }
  });

  items.forEach(item => {
    const node = item.querySelector('.xp-node');
    // nó acende quando o preenchimento (60% da tela) passa por ele
    ST.create({ trigger: node, start: 'center 60%', onEnter: () => item.classList.add('is-lit'), onLeaveBack: () => item.classList.remove('is-lit') });

    // ano gigante em parallax (mais lento que o conteúdo)
    const year = item.querySelector('[data-year-parallax]');
    if (year) gsap.fromTo(year, { yPercent: 35 }, { yPercent: -35, ease: 'none', scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: true } });

    // card entra deslizando a partir do trilho
    const card = item.querySelector('.xp-card');
    gsap.fromTo(card, { autoAlpha: 0, x: 40, rotateY: -6, transformPerspective: 1200 }, {
      autoAlpha: 1, x: 0, rotateY: 0, duration: 1.1, ease: 'expo.out', clearProps: 'transform',
      scrollTrigger: { trigger: item, start: 'top 82%' }
    });
  });

  // detalhes abertos mudam a altura: recalcula posições
  tl.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => ST.refresh()));
  addEventListener('langchange', () => requestAnimationFrame(() => ST.refresh()));
})();
