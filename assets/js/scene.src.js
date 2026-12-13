/* =============================================================
   FELPS.DEV · Cena 3D compartilhada (Three.js)
   Fonte. Gere o bundle com:  npm run build:scene
   Uso: <canvas id="scene3d" data-scene="neural|grid|helix|tunnel|constellation|globe"></canvas>
   ============================================================= */
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute,
  Points, ShaderMaterial, AdditiveBlending, LineSegments, Color, Group,
  IcosahedronGeometry, Vector2, Clock, SRGBColorSpace
} from 'three';

const canvas = document.getElementById('scene3d');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function webglOk() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

if (canvas && webglOk()) init();
else document.documentElement.classList.add('no-webgl');

function init() {
  const variant = canvas.dataset.scene || 'neural';
  const isMobile = window.matchMedia('(max-width: 760px)').matches || navigator.hardwareConcurrency <= 4;
  const DPR = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
  const COUNT = isMobile ? 0.45 : 1; // multiplicador de densidade

  const renderer = new WebGLRenderer({ canvas, antialias: !isMobile, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(DPR);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(50, 1, 0.1, 200);
  camera.position.set(0, 0, 9);

  const css = getComputedStyle(document.documentElement);
  const cA = new Color(css.getPropertyValue('--accent').trim() || '#7df9c2');
  const cB = new Color(css.getPropertyValue('--accent-2').trim() || '#8e7cff');

  const uniforms = {
    uTime: { value: 0 },
    uPixel: { value: DPR },
    uMouse: { value: new Vector2() },
    uScroll: { value: 0 },
    uColorA: { value: cA },
    uColorB: { value: cB },
    uSize: { value: isMobile ? 60 : 85 }
  };

  // ---------- material de partículas (glow radial) ----------
  const pointMat = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: /* glsl */`
      uniform float uTime; uniform float uPixel; uniform float uSize; uniform vec2 uMouse; uniform float uScroll;
      attribute float aSeed; attribute float aScale;
      varying float vMix; varying float vAlpha;
      // simplex-ish noise barato
      vec3 hash3(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx)*2.-1.; }
      float noise(vec3 p){ vec3 i=floor(p); vec3 f=fract(p); vec3 u=f*f*(3.-2.*f);
        return mix(mix(mix(dot(hash3(i),f),dot(hash3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),
                       mix(dot(hash3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(hash3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
                   mix(mix(dot(hash3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(hash3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),
                       mix(dot(hash3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(hash3(i+vec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z); }
      void main(){
        vec3 p = position;
        float n = noise(p*0.55 + uTime*0.18 + aSeed);
        p += normalize(p + 0.0001) * n * 0.35;
        p.y += sin(uTime*0.6 + aSeed*6.2831) * 0.06;
        vec4 mv = modelViewMatrix * vec4(p,1.0);
        gl_Position = projectionMatrix * mv;
        float tw = 0.65 + 0.35*sin(uTime*1.7 + aSeed*40.0);
        gl_PointSize = uSize * aScale * tw * uPixel / -mv.z;
        vMix = clamp(n*1.4 + 0.5 + p.y*0.08, 0.0, 1.0);
        vAlpha = smoothstep(40.0, 4.0, -mv.z);
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColorA; uniform vec3 uColorB;
      varying float vMix; varying float vAlpha;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float core = smoothstep(0.5, 0.0, d);
        float a = pow(core, 2.2) * vAlpha;
        vec3 col = mix(uColorA, uColorB, vMix);
        gl_FragColor = vec4(col * 1.6, a * 1.3);
      }`
  });

  const lineMat = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: /* glsl */`
      uniform float uTime; varying float vD; attribute float aPulse;
      void main(){ vD = aPulse; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */`
      uniform float uTime; uniform vec3 uColorA; uniform vec3 uColorB; varying float vD;
      void main(){
        float pulse = 0.5 + 0.5*sin(uTime*2.2 - vD*9.0);
        vec3 col = mix(uColorB, uColorA, pulse);
        gl_FragColor = vec4(col, 0.07 + pulse*0.2);
      }`
  });

  // ---------- helpers ----------
  function makePoints(positions) {
    const n = positions.length / 3;
    const g = new BufferGeometry();
    const seeds = new Float32Array(n), scales = new Float32Array(n);
    for (let i = 0; i < n; i++) { seeds[i] = Math.random(); scales[i] = 0.4 + Math.random() * Math.random() * 1.6; }
    g.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
    g.setAttribute('aSeed', new BufferAttribute(seeds, 1));
    g.setAttribute('aScale', new BufferAttribute(scales, 1));
    return new Points(g, pointMat);
  }
  function connect(pos, maxDist, maxLinks) {
    const n = pos.length / 3, out = [], pulse = [];
    const md2 = maxDist * maxDist;
    for (let i = 0; i < n; i++) {
      let links = 0;
      for (let j = i + 1; j < n && links < maxLinks; j++) {
        const dx = pos[i*3]-pos[j*3], dy = pos[i*3+1]-pos[j*3+1], dz = pos[i*3+2]-pos[j*3+2];
        if (dx*dx+dy*dy+dz*dz < md2) {
          out.push(pos[i*3], pos[i*3+1], pos[i*3+2], pos[j*3], pos[j*3+1], pos[j*3+2]);
          const r = Math.random(); pulse.push(r, r + 0.3);
          links++;
        }
      }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(out), 3));
    g.setAttribute('aPulse', new BufferAttribute(new Float32Array(pulse), 1));
    return new LineSegments(g, lineMat);
  }
  function dust(n, spread) {
    const p = [];
    for (let i = 0; i < n; i++) p.push((Math.random()-.5)*spread, (Math.random()-.5)*spread*.6, (Math.random()-.5)*spread - 4);
    return makePoints(p);
  }

  // ---------- variantes ----------
  const root = new Group();
  scene.add(root);
  let update = () => {};

  const builders = {
    // Esfera neural: nós na superfície + núcleo, ligados por sinapses pulsantes
    neural() {
      const ico = new IcosahedronGeometry(2.6, isMobile ? 4 : 6);
      const raw = ico.attributes.position.array, seen = new Set(), shell = [];
      for (let i = 0; i < raw.length; i += 3) {
        const k = raw[i].toFixed(2) + raw[i+1].toFixed(2) + raw[i+2].toFixed(2);
        if (!seen.has(k)) { seen.add(k); shell.push(raw[i], raw[i+1], raw[i+2]); }
      }
      const inner = [];
      for (let i = 0; i < 260 * COUNT; i++) {
        const r = Math.cbrt(Math.random()) * 1.7, t = Math.random()*Math.PI*2, ph = Math.acos(2*Math.random()-1);
        inner.push(r*Math.sin(ph)*Math.cos(t), r*Math.sin(ph)*Math.sin(t), r*Math.cos(ph));
      }
      const sphere = new Group();
      sphere.add(makePoints(shell), makePoints(inner), connect(shell, 0.62, 3), connect(inner, 0.7, 2));
      root.add(sphere, dust(500 * COUNT, 34));
      root.position.x = window.innerWidth > 1000 ? 2.4 : 0;
      update = (t, s, m) => {
        sphere.rotation.y = t * 0.08 + m.x * 0.35;
        sphere.rotation.x = Math.sin(t * 0.1) * 0.2 + m.y * 0.25;
        const sc = 1 + s * 0.6;
        sphere.scale.setScalar(sc);
        root.position.y = s * 2.2;
        camera.position.z = 9 - s * 2;
      };
    },
    // Grade ondulante: um "terreno de dados"
    grid() {
      const pts = [], N = Math.round(isMobile ? 46 : 80);
      for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) pts.push((x/N - .5) * 30, 0, (z/N - .5) * 30);
      const field = makePoints(pts);
      const base = field.geometry.attributes.position.array.slice();
      root.add(field, dust(300 * COUNT, 30));
      root.position.set(0, -2.6, -4);
      root.rotation.x = 0.18;
      update = (t, s, m) => {
        const a = field.geometry.attributes.position.array;
        for (let i = 0; i < a.length; i += 3) {
          const x = base[i], z = base[i+2];
          a[i+1] = Math.sin(x*0.35 + t*0.9) * 0.55 + Math.cos(z*0.3 + t*0.7) * 0.55 + Math.sin((x+z)*0.15 - t) * 0.4;
        }
        field.geometry.attributes.position.needsUpdate = true;
        root.rotation.y = m.x * 0.25 + t * 0.02;
        root.rotation.x = 0.18 + m.y * 0.1 + s * 0.25;
      };
    },
    // Dupla hélice: a trajetória de aprendizado
    helix() {
      const a = [], b = [], rungs = [], N = Math.round(220 * (isMobile ? .6 : 1));
      for (let i = 0; i < N; i++) {
        const t = i / N * Math.PI * 9, y = (i / N - .5) * 16;
        a.push(Math.cos(t)*1.6, y, Math.sin(t)*1.6);
        b.push(Math.cos(t+Math.PI)*1.6, y, Math.sin(t+Math.PI)*1.6);
        if (i % 4 === 0) for (let k = 1; k < 6; k++) { const f = k/6; rungs.push(Math.cos(t)*1.6*(1-2*f), y, Math.sin(t)*1.6*(1-2*f)); }
      }
      const h = new Group();
      h.add(makePoints(a), makePoints(b), makePoints(rungs));
      h.rotation.z = 0.5;
      root.add(h, dust(450 * COUNT, 34));
      root.position.x = window.innerWidth > 1000 ? 3 : 0;
      update = (t, s, m) => { h.rotation.y = t * 0.25 + m.x * 0.4; h.position.y = -s * 6 + 1; h.rotation.x = m.y * 0.2; };
    },
    // Túnel: a linha do tempo profissional como viagem
    tunnel() {
      const pts = [], rings = isMobile ? 40 : 70, per = isMobile ? 36 : 56;
      for (let r = 0; r < rings; r++) for (let k = 0; k < per; k++) {
        const ang = k / per * Math.PI * 2 + r * 0.12, rad = 3.2 + Math.sin(r*0.5)*0.3;
        pts.push(Math.cos(ang)*rad, Math.sin(ang)*rad, -r * 1.1);
      }
      const tube = makePoints(pts);
      root.add(tube, dust(300 * COUNT, 20));
      update = (t, s, m) => {
        tube.position.z = ((t * 1.6) % 1.1) + s * 30;
        tube.rotation.z = t * 0.05;
        camera.position.x = m.x * 0.8; camera.position.y = m.y * 0.6;
        camera.lookAt(0, 0, -30);
      };
    },
    // Constelação: vozes conectadas
    constellation() {
      const pts = [];
      for (let i = 0; i < 420 * COUNT; i++) pts.push((Math.random()-.5)*22, (Math.random()-.5)*12, (Math.random()-.5)*8 - 2);
      const field = new Group();
      field.add(makePoints(pts), connect(pts, 1.5, 2));
      root.add(field);
      update = (t, s, m) => { field.rotation.y = m.x * 0.2 + Math.sin(t*0.05)*0.15; field.rotation.x = m.y * 0.12; field.position.y = s * 3; };
    },
    // Globo: conectando São Paulo ao mundo
    globe() {
      const pts = [], N = Math.round(1800 * COUNT), R = 2.5;
      for (let i = 0; i < N; i++) {
        const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y*y), th = i * 2.399963;
        pts.push(Math.cos(th)*r*R, y*R, Math.sin(th)*r*R);
      }
      const ring = [];
      for (let i = 0; i < 260; i++) { const a = i/260*Math.PI*2; ring.push(Math.cos(a)*3.6, (Math.random()-.5)*.06, Math.sin(a)*3.6); }
      const g = new Group(); const rg = makePoints(ring); rg.rotation.x = 1.2;
      g.add(makePoints(pts), rg);
      root.add(g, dust(350 * COUNT, 30));
      root.position.x = window.innerWidth > 1000 ? 2.6 : 0;
      update = (t, s, m) => { g.rotation.y = t * 0.12 + m.x * 0.3; g.rotation.x = 0.3 + m.y * 0.2; rg.rotation.z = t * 0.2; root.position.y = s * 2; };
    }
  };
  (builders[variant] || builders.neural)();

  // ---------- interação ----------
  const mouse = new Vector2(), target = new Vector2();
  window.addEventListener('pointermove', e => {
    target.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  }, { passive: true });

  let scrollP = 0;
  function onScroll() {
    const h = window.innerHeight;
    scrollP = Math.min(Math.max(window.scrollY / h, 0), 1.5);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  let lastW = 0, lastH = 0;
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    // No celular a barra de endereço muda a altura ao rolar/abrir menu: ignora para não piscar
    if (w === lastW && Math.abs(h - lastH) < 220 && matchMedia('(pointer: coarse)').matches) return;
    lastW = w; lastH = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (variant === 'neural' || variant === 'helix' || variant === 'globe') root.position.x = w > 1000 ? (variant === 'helix' ? 3 : 2.5) : 0;
    renderer.render(scene, camera); // redesenha já, sem quadro vazio
  }
  window.addEventListener('resize', resize);
  resize();

  // ---------- loop (pausa fora da tela/aba) ----------
  const clock = new Clock();
  let visible = true, running = true, smoothS = 0;
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) clock.getDelta(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);

  function frame() {
    requestAnimationFrame(frame);
    if (!running || !visible || document.documentElement.classList.contains('menu-open')) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    uniforms.uTime.value += dt * (reduce ? 0.4 : 1);
    mouse.lerp(target, 0.05);
    smoothS += (scrollP - smoothS) * 0.08;
    uniforms.uMouse.value.copy(mouse);
    update(uniforms.uTime.value, smoothS, reduce ? { x: mouse.x * .5, y: mouse.y * .5 } : mouse);
    renderer.render(scene, camera);
  }
  frame();
  requestAnimationFrame(() => document.documentElement.classList.add('scene-ready'));
}
