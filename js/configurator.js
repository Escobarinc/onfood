// Onfood – 3D konfigurátor automatu
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const view = $('#cfgView'), canvas = $('#cfgGl');

/* ---------------- volby ---------------- */
const OPTS = {
  dekor: [
    { id: 'dub', name: 'Dub', sw: 'linear-gradient(135deg,#dcbb8e,#b88a58)' },
    { id: 'orech', name: 'Ořech', tint: '#8a5a3c', sw: 'linear-gradient(135deg,#8d5b3b,#55331f)' },
    { id: 'cerna', name: 'Černá mat', color: '#242426', sw: '#242426' },
    { id: 'bila', name: 'Bílá', color: '#f1efeb', sw: '#f1efeb' },
    { id: 'onfood', name: 'Oranžová Onfood', color: '#f37b20', sw: 'linear-gradient(135deg,#f59a33,#d95f1c)', wide: true },
  ],
  led: [
    { id: 'tepla', name: 'Teplá bílá', c: '#ffcf8a' },
    { id: 'studena', name: 'Studená bílá', c: '#e6f3ff' },
    { id: 'oranzova', name: 'Oranžová', c: '#ff7a1a' },
    { id: 'zelena', name: 'Zelená', c: '#3dff7c' },
    { id: 'modra', name: 'Modrá', c: '#2f8cff' },
    { id: 'fialova', name: 'Fialová', c: '#a855ff' },
    { id: 'duha', name: 'Duha (animace)', c: null, sw: 'conic-gradient(red,orange,yellow,lime,cyan,blue,magenta,red)', wide: true },
  ],
  displej: [
    { id: 'puvodni', name: 'Původní', sw: 'linear-gradient(135deg,#6a8f3a,#d8c27a)' },
    { id: 'menu', name: 'Menu dne', sw: '#1c1410' },
    { id: 'akce', name: 'Happy hours', sw: 'linear-gradient(135deg,#f59a33,#d95f1c)' },
    { id: 'logo', name: 'Logo Onfood', sw: '#f37b20' },
    { id: 'vlastni', name: 'Nahrát obrázek / video…', sw: 'repeating-linear-gradient(45deg,#eee 0 4px,#fff 4px 8px)', wide: true },
  ],
  logo: [
    { id: 'zadne', name: 'Bez loga', sw: '#fff' },
    { id: 'onfood', name: 'Logo Onfood', sw: '#f37b20' },
    { id: 'symbol', name: 'Symbol vypínače', sw: '#f37b20 url(img/logo/vypinac-bile.png) center/60% no-repeat' },
    { id: 'vlastni', name: 'Nahrát vlastní logo…', sw: 'repeating-linear-gradient(45deg,#eee 0 4px,#fff 4px 8px)', wide: true },
  ],
  env: [
    { id: 'studio', name: 'Studio', sw: '#fff3e8', photo: ['#fffaf4', '#ffeede'] },
    { id: 'kancelar', name: 'Kancelářská budova', sw: 'url(img/env/kancelar-thumb.jpg) center/cover', img: 'img/env/kancelar.jpg', yb: 0.7, fx: 0.5, hf: 0.4 },
    { id: 'cowork', name: 'Coworking', sw: 'url(img/env/cowork-thumb.jpg) center/cover', img: 'img/env/cowork.jpg', yb: 0.724, fx: 0.53, hf: 0.36 },
    { id: 'recepce', name: 'Recepce', sw: 'url(img/env/recepce-thumb.jpg) center/cover', img: 'img/env/recepce.jpg', yb: 0.705, fx: 0.44, hf: 0.39 },
    { id: 'skola', name: 'Škola', sw: 'url(img/env/skola-thumb.jpg) center/cover', img: 'img/env/skola.jpg', yb: 0.743, fx: 0.51, hf: 0.38 },
    { id: 'nadrazi', name: 'Nádraží', sw: 'url(img/env/nadrazi-thumb.jpg) center/cover', img: 'img/env/nadrazi.jpg', yb: 0.67, fx: 0.56, hf: 0.35 },
    { id: 'nemocnice', name: 'Nemocnice', sw: 'url(img/env/nemocnice-thumb.jpg) center/cover', img: 'img/env/nemocnice.jpg', yb: 0.724, fx: 0.55, hf: 0.38 },
    { id: 'hala', name: 'Výrobní hala', sw: 'url(img/env/hala-thumb.jpg) center/cover', img: 'img/env/hala.jpg', yb: 0.724, fx: 0.53, hf: 0.3 },
  ],
};
const S = { dekor: 'dub', led: 'tepla', displej: 'puvodni', logo: 'onfood', logoTop: true, logoSide: false, env: 'studio',
  on: { doors: false, explode: false, dims: false, hot: true, led: true, night: false, rotate: false } };
const nameOf = (g, id) => OPTS[g].find(o => o.id === id).name;

/* ---------------- panel (funguje i bez WebGL) ---------------- */
$$('.opts').forEach(box => {
  const g = box.dataset.group;
  box.innerHTML = OPTS[g].map(o => `<button class="opt${o.wide ? ' wide' : ''}" data-id="${o.id}"><i style="background:${o.sw || o.c}"></i>${o.name}</button>`).join('');
  box.addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b) return;
    const id = b.dataset.id;
    if (g === 'displej' && id === 'vlastni') return $('#dispFile').click();
    if (g === 'logo' && id === 'vlastni') return $('#logoFile').click();
    set(g, id);
  });
});
$$('#cfgTabs button').forEach(b => b.onclick = () => {
  $$('#cfgTabs button').forEach(x => x.classList.toggle('on', x === b));
  $$('.cfg-pane').forEach(p => p.classList.toggle('on', p.dataset.pane === b.dataset.tab));
});
$('#logoTop').onchange = e => { S.logoTop = e.target.checked; apply.logo?.(); summary(); };
$('#logoSide').onchange = e => { S.logoSide = e.target.checked; apply.logo?.(); summary(); };

const apply = {};           // doplní 3D část
function set(g, id) { S[g] = id; markOpts(); apply[g]?.(); summary(); }
function markOpts() { $$('.opts').forEach(box => $$('.opt', box).forEach(b => b.classList.toggle('on', S[box.dataset.group] === b.dataset.id))); }
function summaryLines() {
  const logoPos = [S.logoTop && 'horní lišta', S.logoSide && 'bok'].filter(Boolean).join(' + ') || 'bez umístění';
  return [
    ['Dekor', nameOf('dekor', S.dekor)],
    ['LED', nameOf('led', S.led)],
    ['Displej', S.displej === 'vlastni' ? 'vlastní obsah' : nameOf('displej', S.displej)],
    ['Logo', S.logo === 'zadne' ? 'bez loga' : ({ vlastni: 'vlastní logo', symbol: 'symbol vypínače', onfood: 'Onfood' })[S.logo] + ` (${logoPos})`],
    ['Prostředí', nameOf('env', S.env)],
  ];
}
function summary() { $('#cfgSum').innerHTML = summaryLines().map(([k, v]) => `<li>${k}: <b>${v}</b></li>`).join(''); }
markOpts(); summary();

// poptávka s konfigurací (nic se neodesílá – jen se předvyplní formulář)
$('#cfgAsk').addEventListener('click', () => {
  const lines = summaryLines();
  const box = $('#cfgInForm');
  box.hidden = false;
  box.innerHTML = '<b>Vybraná konfigurace</b>' + lines.map(([k, v]) => `${k}: ${v}`).join(' · ');
  const sel = $('#f5'); if (sel) sel.value = 'Prodej nebo pronájem automatů';
  const ta = $('#f6');
  if (ta && !ta.value.includes('Konfigurace automatu')) ta.value = 'Konfigurace automatu:\n' + lines.map(([k, v]) => `- ${k}: ${v}`).join('\n') + '\n\n' + ta.value;
});

/* ---------------- 3D až když je sekce blízko ---------------- */
let visible = false, started = false;
new IntersectionObserver(es => es.forEach(e => {
  visible = e.isIntersecting;
  if (visible && !started) { started = true; init(); }
}), { rootMargin: '400px' }).observe(view);

/* ---------------- textury z canvasu ---------------- */
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.userData = { c, g, draw }; return t;
}
function redraw(t, ...a) { t.userData.g.clearRect(0, 0, t.userData.c.width, t.userData.c.height); t.userData.draw(t.userData.g, t.userData.c.width, t.userData.c.height, ...a); t.needsUpdate = true; }
// originální logo Onfood (SVG) – bílá a oranžová varianta, s claimem i bez
const LOGO = {};
['white', 'orange'].forEach(c => ['', '-mark'].forEach(v => { const i = new Image(); i.src = `img/logo/onfood-${c}${v}.svg`; LOGO[c + v] = i; }));
['vypinac-bile', 'vypinac-oranzove'].forEach(n => { const i = new Image(); i.src = `img/logo/${n}.png`; LOGO[n] = i; });
const logoReady = Promise.all(Object.values(LOGO).map(i => i.decode().catch(() => {})));
// x, y = levý horní roh, w = šířka; tagline = s „COFFEE · SNACKS · FOOD“
function drawLogo(g, x, y, w, color, tagline) {
  const img = LOGO[(/^#?f{3,6}$/i.test(color) ? 'white' : 'orange') + (tagline ? '' : '-mark')];
  if (!img.complete || !img.naturalWidth) return;
  g.drawImage(img, x, y, w, w * (tagline ? 144.409 : 116) / 254.96);
}
const orangeBg = (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#f59a33'); gr.addColorStop(1, '#d95f1c'); g.fillStyle = gr; g.fillRect(0, 0, w, h); };

/* ======================================================================= */
async function init() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true }); }
  catch (e) { view.classList.add('nogl'); $('#cfgLoader').style.opacity = 0; return; }
  const weak = (navigator.hardwareConcurrency || 4) <= 4 || matchMedia('(max-width:700px)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, weak ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !weak; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  const camera = new THREE.PerspectiveCamera(30, 1, .05, 60);
  const HOME = { pos: new THREE.Vector3(2.4, 1.5, 6.7), target: new THREE.Vector3(0, .98, 0) };
  const STUDIO_HOME = { pos: HOME.pos.clone(), target: HOME.target.clone() };
  camera.position.copy(HOME.pos);
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(HOME.target); controls.enableDamping = true; controls.dampingFactor = .08;
  controls.minDistance = 1.4; controls.maxDistance = 10; controls.maxPolarAngle = Math.PI * .52; controls.enablePan = false;
  controls.autoRotateSpeed = 1.2;

  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 5, 4); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3.2, bottom: -1, near: .5, far: 15 }); key.shadow.bias = -.0005;
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffe3cc, .5);
  scene.add(key, hemi);

  // podlaha: barevný kruh (prostředí) + stín
  const fade = canvasTex(256, 256, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, '#fff'); r.addColorStop(.55, '#fff'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  fade.colorSpace = THREE.NoColorSpace;
  const floorMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .85, transparent: true, alphaMap: fade, opacity: 0 });
  const floorDisc = new THREE.Mesh(new THREE.CircleGeometry(4.2, 64), floorMat); floorDisc.rotation.x = -Math.PI / 2; floorDisc.receiveShadow = true; scene.add(floorDisc);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: .16 })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = .002; shadow.receiveShadow = true; scene.add(shadow);

  /* ---------- model ---------- */
  const gltf = await new Promise((res, rej) => new GLTFLoader().load('models/automat.glb', res,
    e => { if (e.total) { $('#cfgBarFill').style.width = (e.loaded / e.total * 100) + '%'; $('#pwrCfg').style.setProperty('--cut', (100 - e.loaded / e.total * 100) + '%'); } }, rej)).catch(() => null);
  if (!gltf) { view.classList.add('nogl'); $('#cfgLoader').style.opacity = 0; return; }
  const root = gltf.scene; scene.add(root); scene.updateMatrixWorld(true);
  $('#cfgLoader').style.opacity = 0;

  const meshes = []; root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; meshes.push(o); } });
  const byName = re => meshes.filter(m => re.test(m.name));
  const mat = name => { let r; meshes.forEach(m => { if (m.material.name === name) r = m.material; }); return r; };
  const box = new THREE.Box3();
  const centerOf = list => { box.makeEmpty(); list.forEach(o => box.expandByObject(o)); return box.getCenter(new THREE.Vector3()); };
  const bbox = new THREE.Box3().setFromObject(root), size = bbox.getSize(new THREE.Vector3()), mid = bbox.getCenter(new THREE.Vector3());

  // materiály
  const M = {
    oak: mat('Oak veneer | reference grain'), front: mat('Oak and graphite | reference front'),
    led: mat('Warm white LED'), amber: mat('Amber LED diffuser'), tray: mat('Green illuminated delivery tray'),
    big: mat('Large display | original image'), touch: mat('Touch display | original image'),
  };
  // středový sloup si nechá původní grafit, i když se mění dekor dveří
  byName(/Centre.graphite.service.column.*veneer/).forEach(m => { m.material = M.front.clone(); });
  const decorMats = [M.oak, M.front].filter(Boolean);
  decorMats.forEach(m => { m.userData.map = m.map; m.userData.rough = m.roughness; m.userData.color = m.color.clone(); m.userData.goal = m.color.clone(); });
  const glow = [];            // svítící materiály: [materiál, výchozí síla, typ]
  [[M.led, 'led'], [M.amber, 'led'], [M.tray, 'tray'], [M.big, 'disp'], [M.touch, 'disp']].forEach(([m, t]) => { if (m) { glow.push([m, m.emissiveIntensity || 1, t]); } });
  const ledBase = { led: M.led?.emissive.clone(), amber: M.amber?.emissive.clone() };

  /* ---------- vnitřek (police se zbožím) ---------- */
  byName(/Internal.backing/).forEach(m => m.visible = false);
  const inside = new THREE.Group(); scene.add(inside);
  const wallMat = new THREE.MeshStandardMaterial({ color: '#f3f1ee', roughness: .8 });
  const shelfMat = new THREE.MeshStandardMaterial({ color: '#dcdcdc', metalness: .7, roughness: .3 });
  const stripMat = new THREE.MeshStandardMaterial({ color: '#fff', emissive: new THREE.Color('#ffcf8a'), emissiveIntensity: 2.2 });
  const addBox = (w, h, d, x, y, z, m, parent = inside) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); parent.add(b); return b; };
  addBox(2.26, 1.78, .01, 0, .945, -.262, wallMat);
  addBox(.44, 1.78, .42, .005, .945, -.05, new THREE.MeshStandardMaterial({ color: '#1a1918', roughness: .6 }));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lids = ['#f37b20', '#3fae5a', '#e2403a', '#f2c230', '#3a7bd5', '#ffffff'];
  const mk = {
    bowl: c => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.055, .045, .05, 24), new THREE.MeshStandardMaterial({ color: '#f5f2ea', roughness: .4, transparent: true, opacity: .92 })); b.position.y = .025; const l = new THREE.Mesh(new THREE.CylinderGeometry(.057, .057, .012, 24), new THREE.MeshStandardMaterial({ color: c, roughness: .35 })); l.position.y = .056; const f = new THREE.Mesh(new THREE.CylinderGeometry(.048, .048, .03, 20), new THREE.MeshStandardMaterial({ color: ['#7aa83a', '#c9562b', '#e7c25a'][Math.floor(rnd() * 3)], roughness: .9 })); f.position.y = .03; g.add(b, f, l); return g; },
    bottle: c => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, .15, 16), new THREE.MeshPhysicalMaterial({ color: c === '#ffffff' ? '#cfe8ff' : c, roughness: .1, transmission: .5, thickness: .02 })); b.position.y = .075; const cap = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, .025, 12), new THREE.MeshStandardMaterial({ color: '#222' })); cap.position.y = .165; g.add(b, cap); return g; },
    sandwich: c => { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .055, 3), new THREE.MeshStandardMaterial({ color: '#e9d2a1', roughness: .8 })); s.rotation.x = Math.PI / 2; s.position.y = .045; const band = new THREE.Mesh(new THREE.BoxGeometry(.02, .09, .06), new THREE.MeshStandardMaterial({ color: c })); band.position.y = .045; g.add(s, band); return g; },
    box: c => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(.1, .065, .12), new THREE.MeshStandardMaterial({ color: '#fbfaf7', roughness: .5 })); b.position.y = .0325; const l = new THREE.Mesh(new THREE.BoxGeometry(.102, .008, .122), new THREE.MeshStandardMaterial({ color: c })); l.position.y = .068; g.add(b, l); return g; },
  };
  const kinds = Object.keys(mk);
  [[-1.125, -.225], [.245, 1.13]].forEach(([x0, x1]) => {
    const w = x1 - x0, cx = (x0 + x1) / 2;
    [.34, .71, 1.08, 1.45].forEach((y, row) => {
      addBox(w - .01, .012, .4, cx, y, -.06, shelfMat);
      addBox(w - .03, .006, .01, cx, y - .012, .135, stripMat);
      const kind = kinds[(row + (x0 > 0 ? 1 : 0)) % kinds.length], n = Math.floor(w / .14);
      for (let i = 0; i < n; i++) for (let r = 0; r < 2; r++) {
        const it = mk[kind](lids[Math.floor(rnd() * lids.length)]);
        it.position.set(x0 + .08 + i * (w - .16) / (n - 1), y + .006, -.12 + r * .16); it.rotation.y = (rnd() - .5) * .4; inside.add(it);
      }
    });
  });
  const insideLight = new THREE.PointLight(0xffe7cc, 0, 3.2, 1.6); insideLight.position.set(0, 1.7, .05); inside.add(insideLight);

  /* ---------- dveře na pantech ---------- */
  function hinge(re, x) {
    const p = new THREE.Group(); p.position.set(x, 0, .31); root.add(p); p.updateMatrixWorld();
    byName(re).forEach(m => p.attach(m)); return p;
  }
  const doorR = hinge(/^15_Right_oak_door|Large_portrait_display/, 1.14);
  const doorL = hinge(/^1[0-3]_Left_door|Outlet|^1[7-9]_|^2[01]_/, -1.13);

  /* ---------- rozložený pohled ---------- */
  const parts = meshes.filter(m => m.visible);
  parts.forEach(m => {
    const c = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3()).sub(new THREE.Vector3(0, mid.y, 0));
    const front = c.z > .15 ? .25 : 0;
    m.userData.base = m.position.clone();
    m.userData.ex = new THREE.Vector3(c.x * .45, c.y * .3, c.z * 2.4 + front);
  });

  /* ---------- displej ---------- */
  const orig = { big: M.big.map, bigE: M.big.emissiveMap, touch: M.touch.map, touchE: M.touch.emissiveMap };
  const DW = 512, DH = 860;
  const tMenu = canvasTex(DW, DH, (g, w, h) => {
    g.fillStyle = '#17110d'; g.fillRect(0, 0, w, h); orangeBg(g, w, 150); drawLogo(g, 40, 24, 230, '#fff');
    g.fillStyle = '#fff'; g.font = '700 46px "Fira Sans", Arial'; g.fillText('Menu dne', 40, 230);
    const items = [['Kuřecí salát', 129], ['Svíčková na smetaně', 149], ['Wrap s falafelem', 119], ['Bowl s lososem', 169], ['Croissant', 49], ['Káva s sebou', 39]];
    items.forEach(([n, p], i) => { const y = 310 + i * 86; g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(30, y - 50, w - 60, 70);
      g.fillStyle = '#fff'; g.font = '500 30px Roboto, Arial'; g.fillText(n, 50, y - 4); g.fillStyle = '#f59a33'; g.font = '700 30px Roboto, Arial'; g.textAlign = 'right'; g.fillText(p + ' Kč', w - 50, y - 4); g.textAlign = 'left'; });
    g.fillStyle = 'rgba(255,255,255,.5)'; g.font = '400 20px Roboto, Arial'; g.fillText('Ukázkové menu', 40, h - 30);
  });
  const tAkce = canvasTex(DW, DH, (g, w, h, t = 0) => {
    orangeBg(g, w, h);
    for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(255,255,255,${.06 + .04 * Math.sin(t * 2 + i)})`; g.lineWidth = 30; g.beginPath(); g.arc(w / 2, h * .45, 60 + i * 55 + (t * 40) % 55, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = '#fff'; g.textAlign = 'center';
    g.font = '800 64px "Fira Sans", Arial'; g.fillText('HAPPY', w / 2, 250); g.fillText('HOURS', w / 2, 320);
    const s = 1 + .06 * Math.sin(t * 4); g.save(); g.translate(w / 2, 520); g.scale(s, s); g.font = '800 190px "Fira Sans", Arial'; g.fillText('−20 %', 0, 0); g.restore();
    g.font = '500 34px Roboto, Arial'; g.fillText('každý den 14:00–15:00', w / 2, 620);
    drawLogo(g, w / 2 - 110, h - 140, 220, '#fff'); g.textAlign = 'left';
  });
  const tLogo = canvasTex(DW, DH, (g, w, h) => { orangeBg(g, w, h); drawLogo(g, w / 2 - 200, h / 2 - 113, 400, '#fff', true); });
  let tCustom = null;
  apply.displej = () => {
    const t = { puvodni: null, menu: tMenu, akce: tAkce, logo: tLogo, vlastni: tCustom }[S.displej];
    M.big.map = t || orig.big; M.big.emissiveMap = t || orig.bigE; M.big.needsUpdate = true;
  };
  $('#dispFile').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const url = URL.createObjectURL(f);
    if (f.type.startsWith('video')) {
      const v = document.createElement('video'); Object.assign(v, { src: url, loop: true, muted: true, playsInline: true }); v.play();
      tCustom = new THREE.VideoTexture(v);
    } else {
      tCustom = new THREE.TextureLoader().load(url);
    }
    tCustom.flipY = false; tCustom.colorSpace = THREE.SRGBColorSpace;
    $('#dispNote').textContent = 'Nahráno: ' + f.name + ' (jen ve vašem prohlížeči, nikam se neodesílá)';
    set('displej', 'vlastni');
  };
  // dotykový displej při výdeji
  const tPaid = canvasTex(256, 516, (g, w, h) => {
    g.fillStyle = '#10140f'; g.fillRect(0, 0, w, h); g.fillStyle = '#3fae5a'; g.beginPath(); g.arc(w / 2, 190, 70, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(w / 2 - 32, 192); g.lineTo(w / 2 - 6, 218); g.lineTo(w / 2 + 36, 166); g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 28px Roboto, Arial'; g.fillText('Platba přijata', w / 2, 320); g.font = '400 22px Roboto, Arial'; g.fillStyle = '#f59a33'; g.fillText('Dobrou chuť!', w / 2, 360);
  });

  /* ---------- logo na skříni ---------- */
  let customLogo = null;
  const darkDecor = () => ['cerna', 'onfood', 'orech'].includes(S.dekor);
  const tTop = canvasTex(1024, 200, () => {}), tSide = canvasTex(512, 512, () => {});
  const fitImg = (g, img, w, h, pad) => { const r = Math.min((w - pad * 2) / img.width, (h - pad * 2) / img.height); g.drawImage(img, (w - img.width * r) / 2, (h - img.height * r) / 2, img.width * r, img.height * r); };
  const decalMat = t => new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 });
  const topFascia = byName(/Top_fascia_graphite/)[0], sides = byName(/Oak_cabinet_sides/)[0];
  const dTop = new THREE.Mesh(new THREE.PlaneGeometry(.44, .086), decalMat(tTop)); dTop.position.set(.008, 1.888, .3185); (topFascia || root).add(dTop);
  const dSide = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62), decalMat(tSide)); dSide.position.set(1.2415, 1.2, -.01); dSide.rotation.y = Math.PI / 2; (sides || root).add(dSide);
  [tTop, tSide].forEach(t => { t.flipY = true; });
  apply.logo = () => {
    const on = S.logo !== 'zadne';
    dTop.visible = on && S.logoTop; dSide.visible = on && S.logoSide;
    const sideColor = darkDecor() ? '#ffffff' : '#f37b20';
    redraw(tTop); redraw(tSide);
    const gt = tTop.userData.g, gs = tSide.userData.g;
    if (S.logo === 'vlastni' && customLogo) { fitImg(gt, customLogo, 1024, 200, 14); fitImg(gs, customLogo, 512, 512, 40); }
    else if (S.logo === 'symbol') { const pw = LOGO[darkDecor() ? 'vypinac-bile' : 'vypinac-oranzove']; gt.drawImage(LOGO['vypinac-bile'], 512 - 85, 15, 170, 170); gs.drawImage(pw, 56, 56, 400, 400); }
    else if (on) { drawLogo(gt, 322, 14, 380, '#fff'); drawLogo(gs, 46, 137, 420, sideColor, true); }
    tTop.needsUpdate = tSide.needsUpdate = true;
  };
  $('#logoFile').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image(); img.onload = () => { customLogo = img; set('logo', 'vlastni'); };
    img.src = URL.createObjectURL(f);
    $('#logoNote').textContent = 'Nahráno: ' + f.name + ' (jen ve vašem prohlížeči)';
  };

  /* ---------- dekor, LED, prostředí ---------- */
  apply.dekor = () => {
    const o = OPTS.dekor.find(x => x.id === S.dekor);
    decorMats.forEach(m => {
      if (o.color) { m.map = null; m.userData.goal.set(o.color); m.roughness = o.id === 'cerna' ? .55 : .45; }
      else { m.map = m.userData.map; m.userData.goal.copy(o.tint ? new THREE.Color(o.tint).multiplyScalar(1.6) : m.userData.color); m.roughness = m.userData.rough; }
      m.needsUpdate = true;
    });
    apply.logo();
  };
  const ledColor = new THREE.Color('#ffcf8a');
  apply.led = () => { const o = OPTS.led.find(x => x.id === S.led); if (o.c) ledColor.set(o.c); };
  // fotografie prostředí: automat stojí na podlaze fotky, zády ke zdi
  const bgEl = document.createElement('div'); bgEl.className = 'cfg-bg'; view.prepend(bgEl);
  const IMG_A = 1448 / 1086, bgImgs = {};
  let photoEnv = null;
  const tan = Math.tan(THREE.MathUtils.degToRad(17));
  function fitPhoto() {
    const o = photoEnv; if (!o) return;
    const W = view.clientWidth, H = view.clientHeight, A = W / H;
    const Hi = A > IMG_A ? W / IMG_A : H, Wi = A > IMG_A ? W : H * IMG_A;     // background-size: cover
    const ybS = ((o.yb - .5) * Hi + H / 2) / H, fxS = ((o.fx - .5) * Wi + W / 2) / W, hfS = o.hf * Hi / H;
    camera.fov = 34; camera.aspect = A;
    const L = 1 / (hfS * tan);                                    // vzdálenost, aby měl automat správnou výšku
    HOME.pos.set(0, 1.25, .34 + L); HOME.target.set(0, 1.25, 0);
    camera.position.copy(HOME.pos); controls.target.copy(HOME.target); camGoal = null;
    camera.clearViewOffset(); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    const p = new THREE.Vector3(0, 0, -.31).project(camera);         // zadní spodní hrana = čára zdi
    const yb0 = (1 - p.y) / 2;
    camera.setViewOffset(W, H, -(fxS - .5) * W, (yb0 - ybS) * H, W, H);
  }
  apply.env = () => {
    const o = OPTS.env.find(x => x.id === S.env);
    photoEnv = o.img ? o : null;
    if (photoEnv) {
      (bgImgs[o.id] ||= Object.assign(new Image(), { src: o.img }));
      bgEl.style.backgroundImage = `url(${o.img})`; bgEl.classList.add('on'); view.classList.add('photo');
      controls.enableZoom = false; controls.minAzimuthAngle = -.22; controls.maxAzimuthAngle = .22;
      controls.minPolarAngle = Math.PI * .44; controls.maxPolarAngle = Math.PI * .5;
      S.on.rotate = false; controls.autoRotate = false; syncBar && started2 && syncBar();
      fitPhoto();
    } else {
      bgEl.classList.remove('on'); view.classList.remove('photo');
      controls.enableZoom = true; controls.minAzimuthAngle = -Infinity; controls.maxAzimuthAngle = Infinity;
      controls.minPolarAngle = 0; controls.maxPolarAngle = Math.PI * .52;
      HOME.pos.copy(STUDIO_HOME.pos); HOME.target.copy(STUDIO_HOME.target);
      camera.fov = 30; camera.clearViewOffset(); camera.updateProjectionMatrix();
      if (started2) camGoal = { pos: HOME.pos.clone(), target: HOME.target.clone() };
    }
    floorDisc.visible = false;
    shadow.material.opacity = photoEnv ? .34 : .16;
  };
  let started2 = false;

  /* ---------- hotspoty ---------- */
  const HS = [
    { m: /Large_portrait_display.*emissive/, t: 'Velký displej', d: 'Menu, akce i reklama. Obsah měníte na dálku – zkuste záložku Displej.' },
    { m: /Small_touch_display.*emissive/, t: 'Dotykový displej', d: 'Výběr jídla na pár dotyků, bez front a bez obsluhy.' },
    { m: /Payment_terminal_interface/, t: 'Platební terminál', d: 'Platba kartou nebo mobilem.' },
    { m: /Outlet_illuminated_floor/, t: 'Osvětlený výdej', d: 'Bezkontaktní výdej 24/7. Zkuste tlačítko Výdej.' },
    { m: /Warm_white_continuous_LED/, t: 'LED pásky', d: 'Barvu světla zvolíte v záložce Světlo.', at: new THREE.Vector3(-1.204, 1.45, .338) },
  ].map(h => {
    const m = byName(h.m)[0]; if (!m) return null;
    const wc = h.at || new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3());
    h.mesh = m; h.local = m.worldToLocal(wc.clone());
    h.el = document.createElement('div'); h.el.className = 'hs';
    h.el.innerHTML = `<button aria-label="${h.t}">+</button><div class="tip"><b>${h.t}</b><span>${h.d}</span></div>`;
    h.el.querySelector('button').onclick = ev => { ev.stopPropagation(); const o = !h.el.classList.contains('open'); HS.forEach(x => x?.el.classList.remove('open')); h.el.classList.toggle('open', o); };
    $('#cfgHot').appendChild(h.el); return h;
  }).filter(Boolean);
  view.addEventListener('click', () => HS.forEach(h => h.el.classList.remove('open')));

  /* ---------- rozměry ---------- */
  const dims = new THREE.Group(); dims.visible = false; scene.add(dims);
  const lineMat = new THREE.LineBasicMaterial({ color: '#f37b20', depthTest: false, transparent: true });
  const seg = (a, b) => dims.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), lineMat));
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const { min: lo, max: hi } = bbox;
  const D = [
    { a: V(lo.x, 0, hi.z + .25), b: V(hi.x, 0, hi.z + .25), cap: V(0, 0, -.25), val: size.x },
    { a: V(hi.x + .25, 0, hi.z), b: V(hi.x + .25, hi.y, hi.z), cap: V(-.25, 0, 0), val: size.y },
    { a: V(hi.x + .25, 0, lo.z), b: V(hi.x + .25, 0, hi.z), cap: V(-.25, 0, 0), val: size.z },
  ];
  D.forEach(d => {
    seg(d.a, d.b); seg(d.a, d.a.clone().add(d.cap)); seg(d.b, d.b.clone().add(d.cap));
    d.el = document.createElement('div'); d.el.className = 'dim'; d.el.textContent = d.val.toFixed(2).replace('.', ',') + ' m';
    d.el.style.display = 'none'; $('#cfgDims').appendChild(d.el); d.mid = d.a.clone().lerp(d.b, .5);
  });
  dims.children.forEach(l => l.renderOrder = 10);

  /* ---------- výdej zboží ---------- */
  const product = mk.bowl('#f37b20'); product.visible = false; product.scale.setScalar(1.15); scene.add(product);
  const outC = new THREE.Box3().setFromObject(byName(/Outlet_illuminated_floor/)[0]).getCenter(new THREE.Vector3());
  let disp = -1;                     // čas běžícího výdeje (s), -1 = neběží
  let camGoal = null;                // plynulý přelet kamery
  controls.addEventListener('start', () => { camGoal = null; $('#cfgTip').style.opacity = 0; });
  function dispense() {
    if (disp >= 0) return;
    S.on.doors = false; S.on.explode = false; syncBar();
    disp = 0;
    if (!photoEnv) camGoal = { pos: V(outC.x + .55, outC.y + .45, 1.75), target: V(outC.x, outC.y + .1, outC.z) };
  }

  /* ---------- ovládací lišta ---------- */
  const bar = $('#cfgBar');
  function syncBar() { $$('button', bar).forEach(b => { const a = b.dataset.act; if (a in S.on) { b.classList.toggle('on', S.on[a]); b.setAttribute('aria-pressed', S.on[a]); } }); }
  bar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
    const a = b.dataset.act;
    if (a in S.on) {
      S.on[a] = !S.on[a];
      if (a === 'rotate') controls.autoRotate = S.on.rotate;
      if (a === 'night') view.classList.toggle('night', S.on.night);
      if (a === 'rotate' && photoEnv) { S.on.rotate = false; controls.autoRotate = false; }
      if (a === 'doors' && S.on.doors && !photoEnv) camGoal = { pos: V(1.2, 1.3, 4.2), target: V(0, .95, 0) };
      if (a === 'explode' && S.on.explode && !photoEnv) camGoal = { pos: V(3.6, 2.1, 6.4), target: V(0, 1, .2) };
      syncBar();
    }
    if (a === 'dispense') dispense();
    if (a === 'photo') photo();
    if (a === 'reset') reset();
  });
  function reset() { Object.assign(S.on, { doors: false, explode: false, dims: false, rotate: false }); controls.autoRotate = false; camGoal = { pos: HOME.pos.clone(), target: HOME.target.clone() }; syncBar(); }
  canvas.addEventListener('dblclick', reset);

  function photo() {
    renderer.render(scene, camera);
    const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height;
    const g = c.getContext('2d'), env = OPTS.env.find(x => x.id === S.env);
    const gr = g.createLinearGradient(0, 0, 0, c.height);
    const cols = S.on.night ? ['#2a2018', '#0d0b0a'] : (env.photo || ['#fff', '#fff']); gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]);
    g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
    const bi = photoEnv && bgImgs[photoEnv.id];
    if (bi && bi.complete) { const A = c.width / c.height, sw = A > IMG_A ? bi.naturalWidth : bi.naturalHeight * A, sh = A > IMG_A ? bi.naturalWidth / A : bi.naturalHeight;
      g.filter = S.on.night ? 'brightness(.32) saturate(.85)' : 'none'; g.drawImage(bi, (bi.naturalWidth - sw) / 2, (bi.naturalHeight - sh) / 2, sw, sh, 0, 0, c.width, c.height); g.filter = 'none'; }
    g.drawImage(canvas, 0, 0);
    const u = c.width / 1000;
    g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(20 * u, c.height - 74 * u, 230 * u, 54 * u);
    drawLogo(g, 34 * u, c.height - 70 * u, 100 * u, '#f37b20');
    g.fillStyle = S.on.night ? '#fff' : '#30364d'; g.font = `500 ${13 * u}px Roboto, Arial`; g.textAlign = 'right';
    summaryLines().forEach(([k, v], i) => g.fillText(`${k}: ${v}`, c.width - 22 * u, c.height - (22 + (4 - i) * 18) * u));
    c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'onfood-konfigurace.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
  }

  /* ---------- velikost ---------- */
  function resize() { const w = view.clientWidth, h = view.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; if (photoEnv) fitPhoto(); else camera.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(view); resize();

  apply.dekor(); apply.led(); apply.env(); apply.displej(); syncBar(); markOpts(); started2 = true;
  logoReady.then(() => { redraw(tMenu); redraw(tLogo); redraw(tAkce, 0); apply.logo(); });

  /* ---------- smyčka ---------- */
  const cur = { doors: 0, explode: 0, led: 1, night: 0, dims: 0 }, clock = new THREE.Clock();
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const tmp = new THREE.Vector3(); let boot = 0, akceT = 0;
  function loop() {
    requestAnimationFrame(loop);
    if (!visible) { clock.getDelta(); return; }
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime, k = 1 - Math.exp(-dt * 5);
    for (const n in cur) cur[n] += ((S.on[n] ? 1 : 0) - cur[n]) * k;
    boot = Math.min(boot + dt / 1.6, 1);

    // dveře + rozložení
    doorR.rotation.y = ease(Math.min(cur.doors, 1)) * 1.75; doorL.rotation.y = -ease(Math.min(cur.doors, 1)) * 1.75;
    const ex = ease(Math.min(cur.explode, 1));
    parts.forEach(m => m.position.copy(m.userData.base).addScaledVector(m.userData.ex, ex));
    insideLight.intensity = Math.max(cur.doors, ex) * (1.2 + cur.night * 1.5);

    // dekor – plynulý přechod barvy
    decorMats.forEach(m => m.color.lerp(m.userData.goal, k * 1.5));

    // světla, noc, LED
    if (S.led === 'duha') ledColor.setHSL((t * .12) % 1, 1, .6);
    const night = cur.night;
    renderer.toneMappingExposure = 1.05 - night * .45;
    scene.environmentIntensity = 1 - night * .88;
    key.intensity = 1.6 * (1 - night * .95); hemi.intensity = .5 * (1 - night * .9);
    const ledK = cur.led * boot;
    glow.forEach(([m, base, type]) => {
      if (type === 'led') { m.emissive.copy(ledColor); m.color.copy(ledColor); m.emissiveIntensity = (S.led === 'tepla' || S.led === 'studena' ? base : Math.min(base, 1.8)) * ledK * (1 + night * .5); }
      else if (type === 'tray') m.emissiveIntensity = base * ledK * (1 + night) * (disp > 0 && disp < 2.2 ? 1.6 + Math.sin(t * 18) * .6 : 1);
      else m.emissiveIntensity = base * boot * (1 + night * .35);
    });
    stripMat.emissive.copy(ledColor); stripMat.emissiveIntensity = 2.2 * cur.led;

    // animovaný obsah displeje
    if (S.displej === 'akce' && t - akceT > 1 / 24) { akceT = t; redraw(tAkce, t); }

    // výdej
    if (disp >= 0) {
      disp += dt;
      const p = Math.min(Math.max((disp - .6) / 1.3, 0), 1), e = ease(p);
      product.visible = disp > .6 && disp < 5;
      product.position.set(outC.x, outC.y + .02 + (1 - e) * .14, outC.z - .2 + e * .2);
      const s = disp > 4.4 ? Math.max(0, 1 - (disp - 4.4) / .6) : 1; product.scale.setScalar(1.15 * s);
      M.touch.map = M.touch.emissiveMap = disp < 4 ? tPaid : orig.touch; if (disp >= 4) M.touch.emissiveMap = orig.touchE; M.touch.needsUpdate = true;
      if (disp > 5) { disp = -1; product.visible = false; if (!photoEnv) camGoal = { pos: HOME.pos.clone(), target: HOME.target.clone() }; }
    }

    // přelet kamery
    if (camGoal) {
      camera.position.lerp(camGoal.pos, k * .9); controls.target.lerp(camGoal.target, k * .9);
      if (camera.position.distanceTo(camGoal.pos) < .01) camGoal = null;
    }
    controls.update();

    // rozměry
    dims.visible = cur.dims > .02; lineMat.opacity = cur.dims;
    const W = view.clientWidth, H = view.clientHeight;
    D.forEach(d => { if (!dims.visible) { d.el.style.display = 'none'; return; }
      tmp.copy(d.mid).project(camera); d.el.style.display = ''; d.el.style.opacity = cur.dims;
      d.el.style.transform = `translate(${(tmp.x * .5 + .5) * W}px,${(-tmp.y * .5 + .5) * H}px) translate(-50%,-50%)`; });

    // hotspoty (skryté, když je kamera za automatem)
    HS.forEach(h => {
      h.mesh.localToWorld(tmp.copy(h.local)); const behind = camera.position.z < tmp.z - .05;
      const show = S.on.hot && !behind && ex < .05 && disp < 0;
      h.el.style.opacity = show ? 1 : 0; h.el.style.pointerEvents = show ? 'auto' : 'none';
      tmp.project(camera); const x = (tmp.x * .5 + .5) * W;
      h.el.style.transform = `translate(${x}px,${(-tmp.y * .5 + .5) * H}px)`; h.el.classList.toggle('left', x > W - 260);
    });
    renderer.render(scene, camera);
  }
  loop();
}
