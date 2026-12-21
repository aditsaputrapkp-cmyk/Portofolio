/* RoKost — isometric voxel diorama (Three.js, classic script). */
"use strict";

(function () {
  const canvas = document.getElementById("dioramaCanvas");
  const windowEl = document.getElementById("studyRoom");
  if (!canvas || !windowEl) return;

  const viewport = document.getElementById("dioramaViewport");
  const tooltip = document.getElementById("dioramaTooltip");
  const fallback = document.getElementById("dioramaFallback");
  const statusEl = document.getElementById("dioramaStatus");
  const starCountEl = document.getElementById("dioramaStarCount");
  const pixelBtn = document.getElementById("dioramaPixel");
  const nextBtn = document.getElementById("dioramaNext");
  const resetBtn = document.getElementById("dioramaReset");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isPreview = window.parent !== window && new URLSearchParams(window.location.search).get("preview") === "1";

  function fail(message) {
    if (fallback) {
      fallback.textContent = message;
      fallback.hidden = false;
    }
    if (canvas) canvas.hidden = true;
  }

  if (!window.THREE) {
    fail("Diorama 3D tidak dapat dimuat. Kamar belajar tetap ada di setiap versi cerita.");
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (error) {
    fail("Diorama 3D tidak dapat dimuat di perangkat ini. Kamar belajar tetap ada di setiap versi cerita.");
    return;
  }

  /* ---------- palette ---------- */
  const C = {
    wall: 0x61616b, sideWall: 0x797982, wallDark: 0x35353e, trim: 0x494952,
    wood: 0x494563, woodDark: 0x211e3a, woodLight: 0x756da2, plank: 0x383954,
    navy: 0x41328b, navyDark: 0x171632, navyLight: 0x6965cd,
    green: 0x4f9a48, greenDark: 0x2f6b32, terracotta: 0xb4603a,
    cream: 0xf0e6d2, paper: 0xf6f1e4, black: 0x1b1a20, gold: 0xd8a53a,
    skin: 0xc98b63, hair: 0x080808, shirt: 0x315b2d, lining: 0x2453be, jeans: 0x1e1e1e,
    moon: 0xeaf2ff, neon: 0x63e07a, red: 0xc4483c
  };

  const scene = new THREE.Scene();
  const room = new THREE.Group();
  scene.add(room);

  const matCache = new Map();
  function mat(color, options) {
    const key = color + "|" + (options ? JSON.stringify(options) : "");
    if (matCache.has(key)) return matCache.get(key);
    const params = { color: color };
    if (options) {
      if (options.emissive !== undefined) params.emissive = options.emissive;
      if (options.emissiveIntensity !== undefined) params.emissiveIntensity = options.emissiveIntensity;
      if (options.transparent) { params.transparent = true; params.opacity = options.opacity ?? 1; }
    }
    const material = new THREE.MeshLambertMaterial(params);
    matCache.set(key, material);
    return material;
  }

  const geometry = new THREE.BoxGeometry(1, 1, 1);
  function box(w, h, d, color, x, y, z, options) {
    const mesh = new THREE.Mesh(geometry, mat(color, options));
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function add(parent, w, h, d, color, x, y, z, options) {
    const mesh = box(w, h, d, color, x, y, z, options);
    parent.add(mesh);
    return mesh;
  }

  function group(label, x, y, z) {
    const g = new THREE.Group();
    g.position.set(x || 0, y || 0, z || 0);
    g.userData.label = label;
    room.add(g);
    return g;
  }

  /* ---------- canvas textures ---------- */
  // Textures are drawn in a small logical space (keeps the pixel-art look)
  // but rasterised at a higher scale so they stay crisp on HD screens.
  const TEX_SCALE = 4;
  const maxAniso = renderer.capabilities && renderer.capabilities.getMaxAnisotropy
    ? renderer.capabilities.getMaxAnisotropy()
    : 1;

  function texture(width, height, draw) {
    const c = document.createElement("canvas");
    c.width = width * TEX_SCALE;
    c.height = height * TEX_SCALE;
    const ctx = c.getContext("2d");
    ctx.scale(TEX_SCALE, TEX_SCALE);
    ctx.imageSmoothingEnabled = true;
    draw(ctx, width, height);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = Math.min(8, maxAniso);
    if ("encoding" in tex) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  /* ---------- platform ---------- */
  add(room, 8.9, .55, 8.9, 0x100e24, 0, -.805, 0);
  add(room, 8.9, .5, 8.9, 0x282448, 0, -.28, 0);
  add(room, 8.5, .16, 8.5, 0x16132b, 0, -.08, 0);

  // floor planks
  const plankCount = 12;
  const plankW = 8.4 / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const shade = i % 3 === 0 ? C.plank : (i % 3 === 1 ? C.wood : C.woodLight);
    add(room, plankW - 0.05, 0.14, 8.4, shade, -4.2 + plankW * (i + 0.5), 0.07, 0);
  }

  /* ---------- walls ---------- */
  const H = 3.6;
  const WALL_H = 4.5;
  add(room, 8.8, WALL_H, 0.3, C.wall, 0, WALL_H / 2, -H - 0.15);
  add(room, 0.3, WALL_H, 8.8, C.sideWall, -H - 0.15, WALL_H / 2, 0);
  // inner wall shading + baseboards
  add(room, 8.5, 0.16, 0.08, C.trim, 0, 0.2, -H + 0.02);
  add(room, 0.08, 0.16, 8.5, C.trim, -H + 0.02, 0.2, 0);
  add(room, 8.8, 0.12, 0.34, C.wallDark, 0, WALL_H + 0.03, -H - 0.15);
  add(room, 0.34, 0.12, 8.8, C.wallDark, -H - 0.15, WALL_H + 0.03, 0);

  // LED strips use a shared falloff texture for the wash on nearby walls.
  const ice = 0x30edff, pink = 0xff399c, violet = 0x9863ff;
  function led(parent, w, h, d, color, x, y, z) {
    const strip = add(parent, w, h, d, color, x, y, z,
      { emissive: color, emissiveIntensity: 1.8 });
    strip.castShadow = strip.receiveShadow = false;
    return strip;
  }
  const falloff = texture(8, 96, (ctx, w, h) => {
    const fade = ctx.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, "white");
    fade.addColorStop(.18, "rgba(255,255,255,.4)");
    fade.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, w, h);
  });
  const washes = [];
  function wash(w, h, color, x, y, z, angle) {
    const material = new THREE.MeshBasicMaterial({
      color, map: falloff, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, toneMapped: false
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    plane.position.set(x, y, z);
    plane.rotation.y = angle;
    plane.raycast = () => {};
    room.add(plane);
    washes.push(material);
  }
  // Recessed lighting leaves the upper walls neutral.
  const lavender = 0xb493ed;
  const shelf = group("Bookshelf");
  add(shelf, 3.36, .12, .48, 0xc6c5ce, .32, 3.38, -3.35);
  add(shelf, .48, .12, 3.32, 0xc6c5ce, -3.35, 3.94, 1.94);
  function softStrip(parent, w, d, x, y, z) {
    const strip = add(parent, w, .032, d, 0xbdb7cb, x, y, z,
      { emissive: lavender, emissiveIntensity: .68 });
    strip.castShadow = false;
  }
  softStrip(shelf, 3.24, .045, .32, 3.3, -3.22);
  softStrip(shelf, .045, 3.2, -3.22, 3.86, 1.94);
  wash(3.32, 1.12, lavender, .32, 2.74, -3.59, 0);
  wash(3.28, 1.38, lavender, -3.59, 3.17, 1.94, Math.PI / 2);
  wash(3.65, .86, lavender, -.5, .53, -3.59, 0);

  // Backlit pixel gamepad above the bed.
  const pad = group("Gamepad", -3.49, 2.8, 1.94);
  pad.rotation.y = Math.PI / 2;
  add(pad, 2.75, 1.78, .1, 0x14132c, 0, 0, 0);
  for (let i = -6; i <= 6; i++) {
    add(pad, .12, 1.72, .08, i % 2 ? 0x3c396c : 0x272955, i * .21, 0, .07);
  }
  const outline = ["001110000011100","010001111100010","100000000000001",
    "100000000000001","100000000000001","100011111110001","100100000001001","011000000000110"];
  outline.forEach((row, y) => {
    for (const run of row.matchAll(/1+/g)) {
      const n = run[0].length;
      led(pad, n * .15, .15, .07, 0xd2bcff, (run.index + n/2 - 7.5)*.15, (.5*7-y)*.15, .16);
    }
  });
  led(pad, .42, .12, .08, ice, -.56, .08, .17);
  led(pad, .12, .42, .08, ice, -.56, .08, .17);
  led(pad, .15, .15, .08, pink, .44, 0, .17);
  led(pad, .15, .15, .08, C.gold, .69, .18, .17);

  /* ---------- window (left wall) ---------- */
  let sky, nightSky;
  (function buildWindow() {
    const g = group("Window");
    const wx = -H + 0.06;
    const cz = -1.5;
    const top = 3.45;
    const bottom = 1.55;
    const zSpan = 2.35;
    const skyTex = texture(128, 128, function (ctx, w, h) {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#0b1230");
      grad.addColorStop(0.55, "#182a5e");
      grad.addColorStop(1, "#2b3f78");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#eaf2ff";
      ctx.fillRect(30, 24, 20, 20);
      ctx.fillStyle = "#c9d8f5";
      ctx.fillRect(30, 24, 20, 4);
      ctx.fillStyle = "#f2f6ff";
      const px = [[70, 18], [92, 34], [56, 46], [104, 60], [40, 66], [80, 78], [16, 40]];
      px.forEach(function (p) { ctx.fillRect(p[0], p[1], 3, 3); });
      // city silhouette
      ctx.fillStyle = "#0a0f22";
      const blocks = [[0, 96, 16, 32], [18, 88, 12, 40], [32, 100, 20, 28], [54, 90, 14, 38], [70, 102, 22, 26], [94, 92, 16, 36], [112, 100, 16, 28]];
      blocks.forEach(function (b) { ctx.fillRect(b[0], b[1], b[2], b[3]); });
      ctx.fillStyle = "#f5c94b";
      [[4, 104], [22, 96], [38, 108], [58, 98], [76, 110], [98, 100], [116, 108]].forEach(function (p) {
        ctx.fillRect(p[0], p[1], 2, 2);
      });
    });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(zSpan - 0.16, top - bottom - 0.16), new THREE.MeshBasicMaterial({ map: skyTex }));
    sky = glass.material;
    nightSky = skyTex;
    glass.rotation.y = Math.PI / 2;
    glass.position.set(wx + 0.02, (top + bottom) / 2, cz);
    g.add(glass);
    // frame
    add(g, 0.16, 0.16, zSpan, C.woodDark, wx, top, cz);
    add(g, 0.16, 0.16, zSpan, C.woodDark, wx, bottom, cz);
    add(g, 0.16, top - bottom, 0.16, C.woodDark, wx, (top + bottom) / 2, cz - zSpan / 2);
    add(g, 0.16, top - bottom, 0.16, C.woodDark, wx, (top + bottom) / 2, cz + zSpan / 2);
    add(g, 0.12, top - bottom, 0.08, C.woodDark, wx + 0.03, (top + bottom) / 2, cz);
    add(g, 0.12, 0.08, zSpan, C.woodDark, wx + 0.03, (top + bottom) / 2, cz);
    // sill
    add(g, 0.34, 0.1, zSpan + 0.24, C.woodLight, wx + 0.08, bottom - 0.1, cz);
  })();

  // Ultrawide display with a pixel skyline and a striped sunset.
  const workstationX = -.3;
  const display = group("Laptop", workstationX, 2.48, -3.32);
  add(display, 2.28, 1.06, .13, 0x111126, 0, 0, 0);
  add(display, .15, .9, .1, C.black, 0, -.88, -.06);
  led(display, 2.1, .035, .06, ice, 0, -.53, .04);
  const city = texture(192, 80, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#220a68");
    sky.addColorStop(.45, "#ac31e4");
    sky.addColorStop(.76, "#ff488d");
    sky.addColorStop(1, "#200866");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#fff4bf";
    for (let i = 0; i < 33; i++) ctx.fillRect(i*73%192, i*i%35, 1, 1);
    for (let y = -23; y <= 23; y++) {
      if (y > 0 && y % 5 < 2) continue;
      const half = Math.sqrt(529 - y*y);
      ctx.fillStyle = y < 0 ? "#ffec77" : "#ff9667";
      ctx.fillRect(93-half, 35+y, half*2, 1);
    }
    for (let i = 0; i < 24; i++) {
      const top = 59 - Math.round(Math.abs(i-11) * (1.9 + Math.sin(i*5)));
      ctx.fillStyle = "#140e45";
      ctx.fillRect(i*8, top, 9, 80-top);
      ctx.fillStyle = i%2 ? "#ff51c6" : "#53ddff";
      for (let y = top+3; y < 75; y += 6) ctx.fillRect(i*8+2, y, 3, 2);
    }
  });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(2.17, .94),
    new THREE.MeshBasicMaterial({ map: city, toneMapped: false }));
  panel.position.z = .07;
  display.add(panel);

  const tower = group("Gaming PC", 2.85, 1.16, -1.42);
  add(tower, .88, 2, 1.23, 0x121529, 0, 0, 0);
  add(tower, .04, 1.8, 1.08, 0x423475, .445, 0, 0);
  led(tower, .05, 1.84, .045, violet, .47, 0, -.49);
  led(tower, .05, .065, .94, ice, .47, -.24, .02);
  const fans = [ice, violet, pink].map((color, i) => {
    const rotor = new THREE.Group();
    rotor.position.set(0, (1-i)*.61, .635);
    tower.add(rotor);
    const ring = new THREE.Mesh(new THREE.RingGeometry(.213, .278, 12),
      new THREE.MeshBasicMaterial({ color, toneMapped: false }));
    rotor.add(ring);
    for (let j = 0; j < 3; j++) {
      const blade = add(rotor, .39, .052, .02, color, 0, 0, 0,
        { emissive: color, emissiveIntensity: .42 });
      blade.rotation.z = j * Math.PI / 3;
      blade.castShadow = false;
    }
    add(rotor, .125, .125, .055, C.black, 0, 0, .025);
    return rotor;
  });

  /* ---------- clock ---------- */
  (function buildClock() {
    const g = group("Clock · 11:40 PM");
    add(g, 0.74, 0.74, 0.1, C.cream, -1.9, 3.35, -H + 0.05);
    add(g, 0.56, 0.56, 0.04, 0x2b2a33, -1.9, 3.35, -H + 0.11);
    add(g, 0.04, 0.2, 0.02, C.cream, -1.9, 3.42, -H + 0.14);
    add(g, 0.16, 0.04, 0.02, C.cream, -1.83, 3.35, -H + 0.14);
  })();

  /* ---------- wall shelf ---------- */
  (function buildShelf() {
    const g = group("Bookshelf");
    add(g, 1.6, 0.1, 0.55, C.wood, -2.2, 2.35, -H + 0.32);
    add(g, 0.1, 0.3, 0.4, C.woodDark, -2.95, 2.2, -H + 0.32);
    add(g, 0.1, 0.3, 0.4, C.woodDark, -1.45, 2.2, -H + 0.32);
    const bookColors = [0x3b4f8c, 0xc4483c, 0x4f9a48, 0xd8a53a, 0x8b7cb0];
    for (let i = 0; i < 5; i++) {
      add(g, 0.13, 0.52 - (i % 2) * 0.06, 0.34, bookColors[i], -2.75 + i * 0.15, 2.66 - (i % 2) * 0.03, -H + 0.3);
    }
    add(g, 0.34, 0.3, 0.34, C.terracotta, -1.85, 2.55, -H + 0.32);
    add(g, 0.12, 0.24, 0.12, C.greenDark, -1.85, 2.82, -H + 0.32);
    add(g, 0.34, 0.14, 0.34, C.green, -1.85, 2.96, -H + 0.32);
  })();

  /* ---------- wardrobe ---------- */
  (function buildWardrobe() {
    const g = group("Wardrobe · Clothes");
    const x = 3.0;
    const z = -2.9;
    add(g, 1.9, 3.0, 1.1, C.wood, x, 1.5, z);
    add(g, 1.96, 0.14, 1.16, C.woodDark, x, 3.05, z);
    add(g, 1.94, 0.12, 1.14, C.woodDark, x, 0.06, z);
    add(g, 0.86, 2.6, 0.06, C.woodLight, x - 0.46, 1.55, z + 0.58);
    add(g, 0.86, 2.6, 0.06, C.woodLight, x + 0.46, 1.55, z + 0.58);
    add(g, 0.05, 0.3, 0.08, C.black, x - 0.06, 1.55, z + 0.64);
    add(g, 0.05, 0.3, 0.08, C.black, x + 0.06, 1.55, z + 0.64);
    // storage box + trophy on top
    add(g, 0.7, 0.38, 0.62, C.greenDark, x - 0.45, 3.31, z);
    add(g, 0.14, 0.22, 0.14, C.gold, x + 0.4, 3.27, z);
    add(g, 0.34, 0.22, 0.34, C.gold, x + 0.4, 3.48, z);
    add(g, 0.4, 0.06, 0.4, C.gold, x + 0.4, 3.4, z);
  })();

  /* ---------- desk ---------- */
  let lampPanel, bulbMesh;
  const typing = { hands: [], head: null, screen: null };
  const keys = new Map();
  const lampLight = new THREE.PointLight(0xffdfc5, 1.55, 4.5, 2);
  const glowTex = texture(64, 64, function (ctx, w, h) {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grad.addColorStop(0, "rgba(255,214,150,0.95)");
    grad.addColorStop(0.35, "rgba(255,178,96,0.45)");
    grad.addColorStop(1, "rgba(255,160,80,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.42
  }));
  glow.scale.set(1.25, 1.25, 1);
  glow.position.set(0.42, 1.98, -2.68);
  glow.raycast = () => {};
  (function buildDesk() {
    const g = group("Gaming desk");
    const x = -0.5;
    const z = -2.55;
    add(g, 3.72, 0.16, 1.35, C.wood, x, 1.02, z);
    add(g, 3.76, 0.06, 1.41, 0x22223c, x, 1.11, z);
    softStrip(g, 3.64, .045, x, .93, -1.91);
    [[-1.3, -0.55], [-1.3, 0.55], [1.3, -0.55], [1.3, 0.55]].forEach(function (p) {
      add(g, 0.14, 1.0, 0.14, C.woodDark, x + p[0], 0.5, z + p[1]);
    });
    add(g, 2.6, 0.16, 1.1, C.woodDark, x, 0.72, z);

    // laptop
    const laptop = new THREE.Group();
    laptop.position.set(workstationX, 1.14 + .035 * 1.22, -2.48);
    laptop.userData.label = "Laptop";
    g.add(laptop);
    add(laptop, 0.98, 0.07, 0.66, 0x2a2b33, 0, 0, 0);
    add(laptop, 0.9, 0.03, 0.5, 0x111218, 0, 0.04, 0.02);
    const rows = ["qwertyuiop", "asdfghjkl;", "zxcvbnm,./"];
    function addKey(char, x, z, width, color) {
      const mesh = led(laptop, width, .018, .062, color, x, .064, z);
      keys.set(char, { mesh, x: x * 1.22, z: laptop.position.z + z * 1.22 });
    }
    rows.forEach((row, i) => {
      [...row].forEach((char, j) => {
        addKey(char, (j - 4.5) * .081, -.106 + i * .078, .068, [ice, violet, pink][i]);
      });
    });
    addKey(" ", -.05, .15, .36, violet);
    addKey("Enter", .32, .15, .16, ice);
    addKey("0", .35, -.19, .068, ice);
    addKey("=", .43, -.19, .068, ice);
    addKey('"', .43, -.028, .068, violet);
    addKey("{", .43, -.106, .068, ice);
    const shifted = { ":": ";", "+": "=", "}": "{", "(": "0", ")": "0" };
    add(laptop, 0.98, 0.62, 0.07, 0x2a2b33, 0, 0.34, -0.34);
    const screenTex = (function () {
      const c = document.createElement("canvas");
      c.width = 128 * 4;
      c.height = 80 * 4;
      const ctx = c.getContext("2d");
      ctx.scale(4, 4);
      const tex = new THREE.CanvasTexture(c);
      tex.magFilter = THREE.LinearFilter;
      tex.minFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      tex.anisotropy = Math.min(8, maxAniso);
      if ("encoding" in tex) tex.encoding = THREE.sRGBEncoding;
      tex.userData = { ctx: ctx, canvas: c };
      return tex;
    })();
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.5), new THREE.MeshBasicMaterial({ map: screenTex }));
    screen.position.set(0, 0.34, -0.303);
    screen.renderOrder = 2;
    laptop.add(screen);
    laptop.scale.setScalar(1.22);
    // cool glow spilling from the screen onto the student
    const screenLight = new THREE.PointLight(0x7ec8ff, 0.55, 2.4, 2);
    screenLight.position.set(0, 0.34, -0.05);
    laptop.add(screenLight);

    const code = [
      "const room = {", '  name: "RoKost",', '  theme: "night",',
      "  stars: 0", "};", "", "function collect() {", "  room.stars++;",
      "  draw(room);", "}", "", "draw(room);"
    ];
    const typed = { line: 2, column: 2, blink: 0, cursor: true };
    const palette = ["#9bdeff", "#cbb1ff", "#ffe297", "#84efd5"];
    function drawScreen() {
      const ctx = screenTex.userData.ctx;
      ctx.fillStyle = "#0b1428";
      ctx.fillRect(0, 0, 128, 80);
      ctx.fillStyle = "#1e2c48";
      ctx.fillRect(0, 0, 128, 11);
      ["#ff716a", "#ffda64", "#4fd3c4"].forEach((color, i) => {
        ctx.fillStyle = color;
        ctx.fillRect(5 + i*6, 4, 4, 4);
      });
      ctx.font = "bold 9px monospace";
      ctx.fillStyle = "#e6edff";
      ctx.fillText("room.js", 32, 9);
      const first = Math.max(0, typed.line - 4);
      for (let i = first; i <= typed.line; i++) {
        const y = 23 + (i - first) * 13;
        const current = i === typed.line;
        const text = current ? code[i].slice(0, typed.column) : code[i];
        if (current) {
          ctx.fillStyle = "#213154";
          ctx.fillRect(0, y - 10, 128, 13);
        }
        ctx.fillStyle = "#7081ad";
        ctx.fillText(String(i + 1), 1, y);
        ctx.fillStyle = palette[i % palette.length];
        ctx.fillText(text, 14, y);
        if (current && typed.cursor) {
          ctx.fillStyle = "#ffdd83";
          ctx.fillRect(15 + ctx.measureText(text).width, y - 8, 2, 10);
        }
      }
      screenTex.needsUpdate = true;
    }

    // Each stroke has a reach, a single key contact, then a release.
    let stroke = null;
    let delay = .25;
    function updateTyping(delta) {
      typed.blink += delta;
      if (typed.blink >= .45) {
        typed.blink = 0;
        typed.cursor = !typed.cursor;
        drawScreen();
      }
      if (!stroke) {
        delay -= delta;
        if (delay > 0) return;
        const char = code[typed.line][typed.column];
        const key = keys.get(shifted[char] || char?.toLowerCase() || "Enter");
        const hand = typing.hands[key.x < 0 ? 0 : 1];
        const finger = hand.fingers[key.x < hand.restX ? 0 : 1];
        stroke = { key, hand, finger, time: 0, duration: .14 + Math.random() * .09, hit: false };
      }
      const s = stroke;
      s.time += delta;
      const p = Math.min(1, s.time / s.duration);
      const reach = Math.sin(Math.min(1, p * 2.5, (1 - p) * 2.5) * Math.PI / 2);
      const press = Math.max(0, Math.min(1, 1.4 - Math.abs(p - .5) * 4));
      const { hand, key, finger } = s;
      hand.arm.position.x += (key.x - hand.restX - finger.position.x) * reach;
      hand.arm.position.z += (key.z + .44 - hand.arm.position.z) * reach;
      hand.arm.rotation.x -= .048 * press;
      finger.rotation.x = -.32 * press;
      key.mesh.position.y = .064 - .009 * press;
      if (!s.hit && p >= .5) {
        s.hit = true;
        if (typed.column === code[typed.line].length) {
          typed.line = (typed.line + 1) % code.length;
          typed.column = code[typed.line].search(/\S/);
          if (typed.column < 0) typed.column = 0;
        } else {
          typed.column++;
        }
        typed.blink = 0;
        typed.cursor = true;
        drawScreen();
      }
      if (p === 1) {
        delay = typed.column === code[typed.line].length
          ? .32 + Math.random() * .47 : Math.random() < .12 ? .18 : 0;
        stroke = null;
      }
    }
    drawScreen();
    typing.screen = updateTyping;
    typing.pause = () => {
      if (stroke) stroke.key.mesh.position.y = .064;
      stroke = null;
      delay = .25;
    };

    // books
    add(g, 0.58, 0.09, 0.42, C.navy, 0.9, 1.16, -2.75);
    add(g, 0.54, 0.09, 0.4, C.red, 0.9, 1.25, -2.74);
    add(g, 0.5, 0.08, 0.38, C.green, 0.9, 1.33, -2.73);
    // notebook + pen
    add(g, 0.55, 0.05, 0.42, C.paper, 0.86, 1.15, -2.5);
    add(g, 0.06, 0.05, 0.34, C.black, 1.16, 1.17, -2.5);
    // pen cup
    add(g, 0.18, 0.28, 0.18, 0x2f3550, -1.55, 1.28, -2.85);
    add(g, 0.05, 0.34, 0.05, C.gold, -1.6, 1.45, -2.9);
    add(g, 0.05, 0.3, 0.05, C.red, -1.5, 1.43, -2.82);

    // small plant on desk
    add(g, 0.24, 0.2, 0.24, C.terracotta, -1.62, 1.21, -2.2);
    add(g, 0.26, 0.12, 0.26, C.green, -1.62, 1.37, -2.2);
    add(g, 0.12, 0.16, 0.12, C.greenDark, -1.62, 1.5, -2.2);

    // lamp
    const lamp = group("Lamp");
    add(lamp, 0.4, 0.09, 0.4, 0x24242c, 1.02, 1.19, -2.95);
    lamp.position.x = .38;
    lamp.add(glow);
    add(lamp, 0.09, 1.16, 0.09, 0x24242c, 1.02, 1.8, -2.95);
    add(lamp, 0.7, 0.09, 0.09, 0x24242c, 0.72, 2.32, -2.95);
    add(lamp, 0.38, 0.3, 0.34, 0x24242c, 0.42, 2.24, -2.88);
    lampPanel = add(lamp, 0.3, 0.06, 0.26, 0xffd79a, 0.42, 2.09, -2.86, { emissive: 0xffb163, emissiveIntensity: 1.4 });
    lampLight.position.set(0.47, 1.94, -2.62);
    lampLight.castShadow = true;
    lampLight.shadow.mapSize.width = 1024;
    lampLight.shadow.mapSize.height = 1024;
    lampLight.shadow.radius = 3;
    lampLight.shadow.bias = -0.004;
    lamp.add(lampLight);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe0a8 }));
    bulb.position.set(0.42, 2.08, -2.86);
    bulbMesh = bulb;
    lamp.add(bulb);
  })();

  /* ---------- chair + student ---------- */
  const characterLabel = "Adit";
  const bodyPivot = group(characterLabel, workstationX, .76, -1.74);
  const student = new THREE.Group();
  student.position.set(-workstationX, -.76, 1.74);
  bodyPivot.add(student);
  const chair = group("Chair");
  const legs = [];
  const thigh = .42, shin = .43;
  const eyes = [];
  bodyPivot.rotation.order = "YXZ";
  (function buildStudent() {
    let g = chair;
    const x = workstationX;
    const z = -1.72;

    // Racing seat with illuminated side bolsters
    add(g, .87, .16, .8, 0x181931, x, .66, z);
    add(g, .7, .95, .16, 0x161628, x, 1.13, z + .34);
    add(g, .54, .26, .19, 0x34304d, x, 1.67, z + .34);
    for (const side of [-1, 1]) {
      add(g, .09, .88, .2, 0x8051d5, x + side*.35, 1.17, z + .34);
      led(g, .042, .62, .04, ice, x + side*.28, 1.18, z + .43);
    }
    [[-0.31, -0.31], [0.31, -0.31], [-0.31, 0.31], [0.31, 0.31]].forEach(function (p) {
      add(g, 0.1, 0.62, 0.1, C.woodDark, x + p[0], 0.32, z + p[1]);
    });

    // torso
    g = student;
    const denim = mat(C.jeans).clone();
    denim.map = texture(32, 32, ctx => {
      ctx.fillStyle = "#cacaca";
      ctx.fillRect(0, 0, 32, 32);
      for (let row = 0; row < 32; row++) {
        for (let col = 0; col < 32; col++) {
          const thread = (col + row) % 4;
          if (thread === 0 || thread === 1) {
            ctx.fillStyle = thread === 0 ? "#e3e3e3" : "#b2b2b2";
            ctx.fillRect(col, row, 1, 1);
          }
        }
      }
    });
    add(g, .52, .16, .41, C.jeans, x, .76, z - .02).material = denim;
    // Plain black tee recessed behind the two unzipped jacket panels.
    add(g, .55, .94, .39, 0x111111, x, 1.19, z - .038);
    const seam = 0x243d24;
    const gold = 0xe7b846;
    const frontZ = z - .296;
    add(g, .66, .97, .105, C.shirt, x, 1.185, z + .158);
    add(g, .665, .041, .11, seam, x, .717, z + .158);
    const panelShape = new THREE.Shape();
    panelShape.moveTo(.115, .97);
    panelShape.lineTo(.33, .97);
    panelShape.lineTo(.33, 0);
    panelShape.lineTo(.136, 0);
    panelShape.lineTo(.082, .49);
    panelShape.closePath();
    const panelGeometry = new THREE.ExtrudeGeometry(panelShape, {
      depth: .108, bevelEnabled: false
    });
    for (const side of [-1, 1]) {
      add(g, .089, .97, .39, C.shirt, x + side * .286, 1.185, z - .06);
      add(g, .091, .041, .39, seam, x + side * .286, .717, z - .06);
      const panel = new THREE.Mesh(panelGeometry, mat(C.shirt));
      panel.scale.x = side;
      panel.position.set(x, .70, frontZ);
      panel.castShadow = panel.receiveShadow = true;
      g.add(panel);

      // Blue inner facings follow the shaped opening from collar to hem.
      const edges = [
        new THREE.Vector3(side * .115, 1.665, frontZ + .027),
        new THREE.Vector3(side * .082, 1.19, frontZ + .027),
        new THREE.Vector3(side * .136, .704, frontZ + .027)
      ];
      for (let i = 1; i < edges.length; i++) {
        const start = edges[i - 1];
        const end = edges[i];
        const angle = -Math.atan2(start.x - end.x, start.y - end.y);
        const mid = start.clone().lerp(end, .5);
        const lining = add(g, .045, start.distanceTo(end) + .012, .079, C.lining,
          x + mid.x - side * .013, mid.y, mid.z);
        lining.rotation.z = angle;
        const tape = add(g, .012, start.distanceTo(end), .012, 0x555958,
          x + mid.x + side * .007, mid.y, frontZ - .016);
        tape.rotation.z = angle;
      }
      const collar = add(g, .115, .13, .065, C.shirt, x + side * .159, 1.64, frontZ + .025);
      collar.rotation.z = side * .22;
      add(g, .19, .18, .016, 0x365f30, x + side * .219, 1.085, frontZ - .004);
      add(g, .20, .046, .03, C.shirt, x + side * .219, 1.175, frontZ - .018);
      add(g, .17, .008, .009, seam, x + side * .219, .998, frontZ - .018);
      add(g, .18, .04, .113, seam, x + side * .235, .718, frontZ + .051);
      add(g, .008, .57, .012, seam, x + side * .285, 1.035, frontZ);
    }
    add(g, .025, .042, .018, 0x777d7a, x + .136, .76, frontZ - .025);
    // Back yoke with the single gold stripe visible in the reference.
    add(g, .62, .035, .015, gold, x, 1.48, z + .214);
    add(g, .61, .009, .012, seam, x, 1.515, z + .214);
    add(g, .009, .71, .012, seam, x, 1.085, z + .214);

    // Use the actual photographed embroidery, upright, as a transparent decal.
    const emblemMaterial = new THREE.MeshLambertMaterial({
      transparent: true, opacity: 0, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -1
    });
    const emblem = new THREE.Mesh(new THREE.PlaneGeometry(.175, .135), emblemMaterial);
    emblem.rotation.y = Math.PI;
    emblem.position.set(x + .215, 1.482, frontZ - .024);
    g.add(emblem);
    new THREE.TextureLoader().load("assets/character/hmif-logo.png", map => {
      map.encoding = THREE.sRGBEncoding;
      map.anisotropy = Math.min(8, maxAniso);
      emblemMaterial.map = map;
      emblemMaterial.opacity = 1;
      emblemMaterial.needsUpdate = true;
    });
    add(g, .17, .13, .17, C.skin, x, 1.68, z - .04);

    // head pivots at the neck so it can nod while typing
    const head = new THREE.Group();
    head.position.set(x, 1.72, z - 0.04);
    g.add(head);
    add(head, .44, .36, .40, C.skin, 0, .18, 0);
    add(head, .37, .115, .365, C.skin, 0, -.008, -.01);
    for (const side of [-1, 1]) {
      add(head, .052, .096, .09, C.skin, side * .226, .128, .02);
      add(head, .014, .046, .049, 0xaa6c51, side * .254, .128, .016);
      const brow = add(head, .077, .019, .014, C.hair, side * .101, .215, -.208);
      brow.rotation.z = side * .11;
      const eye = new THREE.Group();
      eye.position.set(side * .102, .163, -.2);
      head.add(eye);
      add(eye, .074, .04, .014, 0xf6dbc5, 0, 0, -.008);
      add(eye, .030, .036, .011, 0x33231f, 0, 0, -.017);
      add(eye, .010, .010, .005, 0xfff5ed, -.007, .009, -.024);
      add(eye, .076, .009, .016, C.hair, 0, .018, -.011);
      eyes.push(eye);
    }
    add(head, .051, .064, .042, 0xd89a70, 0, .104, -.211);
    add(head, .085, .013, .015, 0x854b3e, 0, .038, -.205);
    add(head, .051, .011, .014, 0xb8755d, 0, .024, -.204);

    // Comma hair: a deep side part and an inward-curled lock over the forehead.
    const crown = add(head, .48, .145, .40, C.hair, 0, .381, .017);
    crown.rotation.z = .09;
    add(head, .47, .27, .145, C.hair, 0, .25, .143);
    for (const side of [-1, 1]) {
      add(head, .075, .145, .29, C.hair, side * .211, .27, .038);
    }
    const fringeShape = new THREE.Shape();
    fringeShape.moveTo(-.217, .353);
    fringeShape.bezierCurveTo(-.18, .488, .045, .48, .153, .371);
    fringeShape.bezierCurveTo(.23, .289, .177, .214, .083, .229);
    fringeShape.bezierCurveTo(.142, .254, .121, .312, .048, .329);
    fringeShape.bezierCurveTo(-.032, .349, -.09, .289, -.205, .277);
    fringeShape.closePath();
    const fringe = new THREE.Mesh(new THREE.ExtrudeGeometry(fringeShape, {
      depth: .085, bevelEnabled: true, bevelSize: .009, bevelThickness: .008,
      bevelSegments: 1, curveSegments: 8
    }), mat(C.hair));
    fringe.position.z = -.252;
    fringe.castShadow = true;
    head.add(fringe);
    const part = add(head, .014, .015, .24, 0x29252a, .155, .455, .023);
    part.rotation.y = -.24;
    typing.head = head;

    // Fingertips pivot independently; sleeves follow the moving elbows.
    [-1, 1].forEach(side => {
      const shoulder = new THREE.Vector3(x + side * .34, 1.56, z - .11);
      const upper = add(g, .16, 1, .16, C.shirt, 0, 0, 0);
      if (side === -1) {
        // Indonesian flag on the outer left sleeve.
        add(upper, .012, .16, .115, 0xf7f5ef, -.086, .13, 0);
        add(upper, .014, .08, .115, 0xd82b35, -.088, .17, 0);
      }
      const arm = new THREE.Group();
      const restX = side * .24;
      arm.position.set(x + restX, 1.37, z - .36);
      g.add(arm);
      add(arm, .145, .14, .24, C.shirt, 0, -.028, -.12);
      add(arm, .15, .145, .045, seam, 0, -.028, -.235);
      add(arm, .105, .09, .06, C.skin, 0, -.028, -.265);
      add(arm, .165, .075, .14, C.skin, 0, -.046, -.295);
      const fingers = [-.043, .043].map(offset => {
        const joint = new THREE.Group();
        joint.position.set(offset, -.045, -.35);
        arm.add(joint);
        add(joint, .065, .04, .105, C.skin, 0, 0, -.055);
        return joint;
      });
      typing.hands.push({ arm, upper, shoulder, fingers, restX, rest: arm.position.clone() });
    });

    for (const side of [-1, 1]) {
      const hip = new THREE.Group();
      hip.position.set(x + side * .16, .76, z - .02);
      g.add(hip);
      const knee = new THREE.Group();
      knee.position.z = -thigh;
      hip.add(knee);
      add(hip, .24, .21, thigh + .035, C.jeans, 0, 0, -thigh / 2).material = denim;
      add(knee, .22, shin, .22, C.jeans, 0, -shin / 2, 0).material = denim;
      const stitching = 0x282828;
      add(hip, .006, .012, thigh - .018, stitching, side * .12, 0, -thigh / 2);
      add(knee, .006, shin - .03, .012, stitching, side * .11, -shin / 2, 0);
      add(knee, .223, .024, .223, 0x1a1a1a, 0, -shin + .019, 0);
      const shoe = new THREE.Group();
      shoe.position.y = -shin;
      knee.add(shoe);
      add(shoe, .24, .12, .3, C.black, 0, 0, -.06);
      legs.push({ hip, knee, shoe });
    }
  })();

  /* ---------- bed ---------- */
  (function buildBed() {
    const g = group("Bed");
    const x = -2.7;
    const z = 1.65;
    add(g, 1.66, 0.46, 2.95, C.wood, x, 0.34, z);
    add(g, 1.7, 0.14, 3.0, C.woodDark, x, 0.12, z);
    add(g, 1.5, 0.24, 2.8, C.cream, x, 0.68, z);
    add(g, 1.54, 0.2, 1.95, C.navy, x, 0.78, z + 0.45);
    add(g, 1.56, 0.06, 0.18, C.navyLight, x, 0.88, z - 0.5);
    add(g, 1.0, 0.24, 0.52, C.paper, x, 0.84, z - 0.98);
    add(g, 1.66, 1.0, 0.16, C.woodDark, x, 0.9, z - 1.46);
  })();

  /* ---------- rug ---------- */
  const rug = group("Arcade", .32, .16, .65);
  add(rug, 3.9, .04, 3.7, C.navyDark, 0, 0, 0);
  add(rug, 3.68, .02, 3.48, 0x9949cf, 0, .025, 0);
  add(rug, 3.52, .02, 3.32, 0x262353, 0, .04, 0);
  // Stacked pixel chevrons woven into the carpet.
  for (let row = 0; row < 3; row++) {
    const color = [ice, violet, pink][row];
    for (let i = -4; i <= 4; i++) {
      add(rug, .22, .015, .28, color, i*.22, .057, row*.48 + Math.abs(i)*.14 - .76,
        { emissive: color, emissiveIntensity: .35 });
    }
  }

  /* ---------- drawer unit + alarm clock ---------- */
  (function buildDrawer() {
    const g = group("Drawer · Notes & clock");
    add(g, 0.86, 1.1, 0.76, C.wood, 1.3, 0.55, -2.85);
    add(g, 0.76, 0.42, 0.06, C.woodLight, 1.3, 0.82, -2.45);
    add(g, 0.76, 0.42, 0.06, C.woodLight, 1.3, 0.34, -2.45);
    add(g, 0.22, 0.05, 0.06, C.black, 1.3, 0.82, -2.41);
    add(g, 0.22, 0.05, 0.06, C.black, 1.3, 0.34, -2.41);
    add(g, 0.3, 0.3, 0.22, C.red, 1.3, 1.25, -2.8);
    add(g, 0.2, 0.14, 0.04, C.cream, 1.3, 1.27, -2.68);
    add(g, 0.05, 0.08, 0.05, C.black, 1.16, 1.42, -2.8);
    add(g, 0.05, 0.08, 0.05, C.black, 1.44, 1.42, -2.8);
  })();

  /* ---------- floor plant ---------- */
  (function buildPlant() {
    const g = group("Plant · Fresh air");
    const x = 2.75;
    const z = 2.55;
    add(g, 0.56, 0.46, 0.56, C.terracotta, x, 0.35, z);
    add(g, 0.44, 0.1, 0.44, 0x8a4a2c, x, 0.6, z);
    add(g, 0.12, 0.5, 0.12, C.greenDark, x, 0.85, z);
    add(g, 0.52, 0.3, 0.52, C.green, x, 1.12, z);
    add(g, 0.3, 0.26, 0.3, C.greenDark, x - 0.2, 1.32, z - 0.16);
    add(g, 0.3, 0.26, 0.3, C.green, x + 0.2, 1.38, z + 0.14);
    add(g, 0.24, 0.22, 0.24, C.green, x + 0.02, 1.52, z - 0.05);
  })();

  const signName = "Asastra";
  const sign = group(signName, 0, WALL_H + .13, -3.38);
  function signColor(index, reversed = false) {
    const t = index / (signName.length - 1);
    return new THREE.Color(0x8044eb).lerp(new THREE.Color(0xe4bcff), reversed ? 1 - t : t).getHex();
  }
  // Hand-drawn centerlines with rounded ends, measured in pen units.
  const bowl = [[5,5],[3.4,6],[1.3,5.4],[0,3],[.5,.6],[2,0],[4,1],[5,3],[5,6]];
  const strokes = {
    A: [9, [[0,0],[2,5.5],[4,9.6],[5,9.6],[7,4],[8,0]], [[1.4,3.5],[6.7,3.5]]],
    d: [7, bowl, [[5,10],[5,1.5],[5.3,.3],[6,0]]],
    i: [3, [[.5,6],[.5,1],[1.3,0]], [[.5,8.7]]],
    t: [5, [[1.6,8.6],[1.6,2],[2,.4],[3,0],[4,.4]], [[0,5.8],[3.9,5.8]]],
    " ": [3],
    s: [6, [[4.4,5.4],[2.8,6],[.9,5.6],[.3,4.5],[1.1,3.6],[3.8,2.6],[4.5,1.5],[3.6,.3],[1.5,0],[0,.7]]],
    a: [7, bowl, [[5,6],[5,1.3],[5.8,0]]],
    p: [7, [[0,-3],[0,6]], [[0,3],[1.2,5.3],[3.3,6],[5,5],[5.3,2.6],[4,.4],[1.8,0],[0,1.5]]],
    u: [7, [[0,6],[0,1.9],[.8,.3],[2.6,0],[4.5,1.4],[5,3],[5,6]], [[5,5.9],[5,0]]],
    r: [5, [[0,0],[0,6]], [[0,2.7],[1,5],[2.5,6],[4,5.8]]]
  };
  const chars = [...signName];
  const width = chars.reduce((sum, char) => sum + strokes[char][0] + .85, 0);
  const unit = Math.min(.108, 7.9 / width);
  const cap = new THREE.SphereGeometry(.72, 10, 8);
  let cursor = -width / 2;
  const letters = chars.map((char, i) => {
    const [advance, ...paths] = strokes[char];
    const letter = new THREE.Group();
    letter.position.x = cursor * unit;
    cursor += advance + .85;
    if (!paths.length) return null;
    letter.scale.setScalar(unit);
    letter.userData.charIndex = i;
    sign.add(letter);
    const color = signColor(i);
    const ink = mat(color, { emissive: color, emissiveIntensity: .55 });
    for (const path of paths) {
      const points = path.map(([x, y]) => new THREE.Vector3(x + .14 * y, y, 0));
      if (points.length > 1) {
        const curve = new THREE.CatmullRomCurve3(points);
        letter.add(new THREE.Mesh(new THREE.TubeGeometry(curve, points.length * 6, .72, 10), ink));
      }
      const ends = points.length === 1 ? points : [points[0], points[points.length - 1]];
      for (const point of ends) {
        const tip = new THREE.Mesh(cap, ink);
        tip.position.copy(point);
        letter.add(tip);
      }
    }
    return letter;
  }).filter(Boolean);
  let bounce = 0;
  function paintSign(offset) {
    letters.forEach(letter => {
      const color = signColor(letter.userData.charIndex, offset % 2 === 1);
      letter.children.forEach(block => {
        block.material = mat(color, { emissive: color, emissiveIntensity: .55 });
      });
    });
  }

  const props = new THREE.Group();
  student.add(props);
  const book = new THREE.Group();
  const mug = new THREE.Group();
  props.add(book, mug);
  book.position.set(-.3, 1.53, -2.35);
  book.rotation.x = -.45;
  for (const side of [-1, 1]) {
    add(book, .36, .46, .06, C.red, side * .18, 0, 0);
    add(book, .32, .41, .05, C.paper, side * .18, 0, .05);
    add(typing.head, .13, .26, .26, 0x2dd4bf, side * .31, .18, 0).name = "phones";
  }
  add(typing.head, .68, .07, .13, C.black, 0, .46, 0).name = "phones";
  mug.position.set(.01, 1.69, -2.15);
  add(mug, .25, .29, .25, C.gold, 0, 0, 0);
  add(mug, .2, .02, .2, C.woodDark, 0, .145, 0);
  add(mug, .09, .13, .08, C.gold, .16, 0, 0);
  const gamepad = new THREE.Group();
  props.add(gamepad);
  add(gamepad, .46, .055, .23, 0x202232, 0, 0, 0);
  add(gamepad, .24, .011, .158, 0x39364f, 0, .033, 0);
  add(gamepad, .205, .009, .125, ice, 0, .041, 0, { emissive: ice, emissiveIntensity: .48 });
  const gameStick = add(gamepad, .052, .026, .052, 0x11111b, -.169, .04, 0);
  const gameButton = add(gamepad, .035, .018, .035, pink, .165, .038, -.028);
  add(gamepad, .03, .017, .03, violet, .19, .038, .028);
  const quilt = add(group("Bed"), 1.28, .08, .28, C.navyLight, -2.7, .94, 2.88);
  const pose = { reading: 0, coffee: 0, music: 0 };

  const activities = ["TYPING", "SLEEPING", "READING", "DRINKING COFFEE", "LISTENING MUSIC", "ARCADE"];
  const arcadeActivity = activities.indexOf("ARCADE");
  const arcadeStop = 3.75;
  const arcadeDuration = 17;
  const activityLabel = document.getElementById("roomActivity");
  const tripDuration = 8.35;
  let activity = 0;
  let elapsed = 0;
  let trip = 0;
  let arcadeSeat = 0;
  let arcadeRoute = false;
  let gaitPhase = 0;
  let walking = false;

  function tripTarget() {
    if (activity === 1) return tripDuration;
    return activity === arcadeActivity ? arcadeStop : 0;
  }

  function updateActivity() {
    walking = trip !== tripTarget();
    activityLabel.textContent = walking ? "WALKING" : activities[activity];
    bodyPivot.userData.label = !walking && activity === 1 ? "Bed" : characterLabel;
  }

  function showActivity(index, instant = false) {
    typing.pause();
    activity = index % activities.length;
    if (activity === arcadeActivity) arcadeRoute = true;
    elapsed = 0;
    if (instant || reducedMotion.matches) {
      trip = tripTarget();
      arcadeSeat = activity === arcadeActivity ? 1 : 0;
      pose.reading = pose.coffee = pose.music = 0;
    }
    updateActivity();
  }
  showActivity(0);

  // A shared path lets a new destination reverse the trip at any point.
  const smooth = THREE.MathUtils.smoothstep;
  const ease = THREE.MathUtils.smootherstep;
  const halfPi = Math.PI / 2;
  function arcadeOffset(time) {
    return 1.64 * ease(time, 2.90, arcadeStop) * (1 - ease(time, arcadeStop, 4.62));
  }

  function moveStudent(delta) {
    const target = tripTarget();
    const atArcade = trip === arcadeStop && activity === arcadeActivity;
    const seatedBeat = atArcade && (reducedMotion.matches || elapsed >= 1.8);
    const seatTarget = Number(seatedBeat);
    arcadeSeat = reducedMotion.matches ? seatTarget : arcadeSeat +
      THREE.MathUtils.clamp(seatTarget - arcadeSeat, -delta / .85, delta / .85);
    const floorSit = smooth(arcadeSeat, 0, 1);
    const outbound = target > trip || (target === trip && target !== 0);
    const previousTrip = trip;
    if (walking && arcadeSeat === 0) {
      const cornerPace = arcadeRoute
        ? .52 + .48 * ease(Math.abs(trip - arcadeStop), .48, 1.12) : 1;
      trip = reducedMotion.matches ? target :
        outbound ? Math.min(target, trip + delta * cornerPace) : Math.max(target, trip - delta * cornerPace);
      if (trip === target) updateActivity();
    }
    const slide = smooth(trip, .12, .76);
    const stand = smooth(trip, .66, 1.32);
    const across = smooth(trip, 1.28, 2.44);
    const along = smooth(trip, 2.02, 5.04);
    const approach = smooth(trip, 4.57, 5.25);
    if (target !== arcadeStop && (trip <= 2.90 || trip >= 4.62)) arcadeRoute = false;
    const arcadeX = arcadeRoute ? arcadeOffset(trip) : 0;
    const arcadeDistance = Math.abs(trip - arcadeStop);
    const arcadeStopBlend = arcadeRoute
      ? ease(arcadeDistance, 0, .47) : 1;
    const stride = smooth(trip, 1.28, 1.63) * (1 - smooth(trip, 4.79, 5.22)) * arcadeStopBlend;
    const dx = -1.03 * (across - smooth(previousTrip, 1.28, 2.44))
      - .31 * (approach - smooth(previousTrip, 4.57, 5.25))
      + (arcadeRoute ? arcadeX - arcadeOffset(previousTrip) : 0);
    const dz = 2.91 * (along - smooth(previousTrip, 2.02, 5.04));
    gaitPhase = (gaitPhase + Math.hypot(dx, dz) * 2 * Math.PI / .78) % (2 * Math.PI);
    const phase = gaitPhase;
    const swing = Math.sin(phase) * stride;
    const weightShift = Math.cos(phase) * stride;
    const turn = smooth(trip, 1.13, 1.73);
    const corner = smooth(trip, 2, 2.62);
    const lateral = arcadeRoute ? arcadeOffset(trip + .02) - arcadeOffset(trip - .02) : 0;
    const depth = 2.91 * (smooth(trip + .02, 2.02, 5.04) - smooth(trip - .02, 2.02, 5.04));
    const heading = (outbound ? halfPi * (turn + corner) : -halfPi * (turn - corner))
      + Math.atan2(-lateral, depth);

    // Back up to the mattress, sit, pivot the legs over the edge, then recline.
    const sit = smooth(trip, 5.08, 5.76);
    const scoot = smooth(trip, 5.92, 6.86);
    const pivot = smooth(trip, 6.03, 6.97);
    const recline = smooth(trip, 6.7, 7.8);
    const settle = smooth(trip, 7.65, tripDuration);
    const edgeTurn = smooth(trip, 4.45, 5.12);
    const facing = outbound ? 3 * halfPi : -halfPi;
    const yaw = atArcade || arcadeSeat > 0 ? Math.PI :
      heading + (facing - heading) * edgeTurn - halfPi * pivot;
    const difference = yaw - bodyPivot.rotation.y;
    bodyPivot.rotation.y += Math.atan2(Math.sin(difference), Math.cos(difference)) *
      (!reducedMotion.matches && (walking || atArcade) ? 1 - Math.exp(-delta * (arcadeRoute ? 7 : 13)) : 1);

    chair.position.z = .84 * slide + .25 * stand;
    const rugHeight = .07 * smooth(trip, 2.2, 2.72) * (1 - approach);
    const walkingHeight = .14 + rugHeight + thigh + shin + .06
      - stride * (.033 + .024 * Math.sin(phase) ** 2);
    const seatedHeight = .76 + (.29 * sit) + .055 * Math.sin(scoot * Math.PI) + .12 * recline;
    const sway = .031 * weightShift;
    const bodyYaw = bodyPivot.rotation.y;
    bodyPivot.position.set(
      workstationX - 1.03 * across - .31 * approach - .43 * sit - .63 * scoot + arcadeX + sway * Math.cos(bodyYaw),
      THREE.MathUtils.lerp(THREE.MathUtils.lerp(seatedHeight, walkingHeight, stand * (1 - sit)),
        .41, floorSit),
      -1.74 + .84 * slide - .37 * stand + 2.91 * along + .2 * scoot - sway * Math.sin(bodyYaw)
    );
    const lean = Math.sin(stand * Math.PI) + Math.sin(sit * Math.PI) + .8 * Math.sin(floorSit * Math.PI);
    const pitch = -.17 * lean + .09 * Math.sin(scoot * Math.PI) + halfPi * recline - .055 * stride;
    bodyPivot.rotation.x = pitch;
    bodyPivot.rotation.z = -.028 * weightShift - .08 * Math.sin(scoot * Math.PI);

    legs.forEach(({ hip, knee, shoe }, i) => {
      const side = i === 0 ? -1 : 1;
      const swingProgress = Math.max(0, side * Math.cos(phase));
      const lift = swingProgress ** 2 * stride;
      const step = side * swing * .196;
      // Solve the two leg segments from the ankle target, keeping the sole level.
      const drop = walkingHeight - (.14 + rugHeight + .06) - .12 * lift;
      const distance = Math.min(thigh + shin, Math.hypot(step, drop));
      const bend = Math.acos(THREE.MathUtils.clamp(
        (distance * distance - thigh * thigh - shin * shin) / (2 * thigh * shin), -1, 1));
      const forward = Math.atan2(step, drop) + Math.atan2(shin * Math.sin(bend), thigh + shin * Math.cos(bend));
      let thighAngle = THREE.MathUtils.lerp(-.31, forward - halfPi, stand);
      let calfAngle = THREE.MathUtils.lerp(0, forward - bend, stand);
      // The near leg follows the far leg a fraction of a second later.
      const kneesUp = smooth(trip, 5.89 + i * .17, 6.46 + i * .17);
      const extend = smooth(trip, 6.6 + i * .13, 7.64 + i * .13);
      thighAngle = THREE.MathUtils.lerp(thighAngle, -.24 + .88 * kneesUp - .64 * extend, sit);
      calfAngle = THREE.MathUtils.lerp(calfAngle, .85 * kneesUp + (halfPi - .85) * extend, sit);
      thighAngle = THREE.MathUtils.lerp(thighAngle, .13 + i * .035, floorSit);
      calfAngle = THREE.MathUtils.lerp(calfAngle, 1.09 - i * .055, floorSit);
      hip.rotation.x = thighAngle - pitch;
      knee.rotation.x = calfAngle - thighAngle;
      const footRoll = .31 * side * Math.sin(phase) * lift;
      shoe.rotation.x = -calfAngle * (1 - kneesUp) + footRoll;
    });
    const breath = reducedMotion.matches ? 0 : Math.sin(elapsed * 1.85);
    quilt.scale.z = .28 + 1.64 * settle;
    quilt.position.z = 3.02 - quilt.scale.z / 2;
    quilt.scale.y = .08 + (.48 + .022 * breath) * settle;
    quilt.position.y = .9 + quilt.scale.y / 2;
    return { lowerArms: smooth(trip, 0, .58), swing, weightShift, sit, floorSit, recline, settle, lean, breath };
  }

  /* ---------- floating pixel stars ---------- */
  const stars = new THREE.Group();
  const starColors = [0xf2f4ff, 0xd7e2ff, 0xffe6b8];
  for (let i = 0; i < 14; i++) {
    const size = 0.045 + Math.random() * 0.045;
    const mat = new THREE.MeshBasicMaterial({
      color: starColors[i % starColors.length],
      transparent: true,
      opacity: 0.55 + Math.random() * 0.3
    });
    const star = new THREE.Mesh(geometry, mat);
    const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.4;
    const radius = 6.2 + Math.random() * 3.4;
    star.scale.set(size, size, size);
    star.position.set(Math.cos(angle) * radius, 2.6 + Math.random() * 3.4, Math.sin(angle) * radius);
    stars.add(star);
  }
  room.add(stars);

  /* ---------- lights ---------- */
  const ambient = new THREE.HemisphereLight(0xfff3ff, 0x736589, .75);
  scene.add(ambient);
  scene.add(new THREE.AmbientLight(0x424a63, 0.26));

  const moonLight = new THREE.DirectionalLight(0x8ba2e6, 0.5);
  moonLight.position.set(-7, 9, -5);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.width = 2048;
  moonLight.shadow.mapSize.height = 2048;
  moonLight.shadow.radius = 2;
  moonLight.shadow.camera.left = -8;
  moonLight.shadow.camera.right = 8;
  moonLight.shadow.camera.top = 9;
  moonLight.shadow.camera.bottom = -3;
  moonLight.shadow.camera.near = 1;
  moonLight.shadow.camera.far = 30;
  moonLight.shadow.bias = -0.0015;
  scene.add(moonLight);

  const windowGlow = new THREE.PointLight(0xc3c8e5, 1.1, 5, 2);
  windowGlow.position.set(-3.0, 2.6, -1.5);
  scene.add(windowGlow);

  const deskFill = new THREE.PointLight(lavender, 1, 3.6, 2);
  deskFill.position.set(.32, 3.07, -2.98);
  scene.add(deskFill);
  const bedFill = new THREE.PointLight(lavender, 1, 4, 2);
  bedFill.position.set(-2.96, 3.61, 1.94);
  scene.add(bedFill);
  const floorGlow = new THREE.PointLight(0x9860ef, 1, 3.3, 2);
  floorGlow.position.set(.42, .65, -1.78);
  scene.add(floorGlow);

  const daylight = texture(128, 128, ctx => {
    ctx.fillStyle = "#74caff";
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = "#fff4ac";
    ctx.fillRect(85, 18, 22, 22);
    ctx.fillStyle = "white";
    ctx.fillRect(12, 40, 38, 9);
    ctx.fillRect(22, 34, 17, 6);
    ctx.fillStyle = "#65ab83";
    for (let x = 0; x < 128; x += 16) ctx.fillRect(x, 94 + 9 * Math.sin(x), 16, 45);
  });
  function localDay() {
    const hour = new Date().getHours();
    return hour >= 6 && hour < 18;
  }
  let day;
  let manual = false;
  function setDay(value) {
    day = value;
    windowEl.classList.toggle("is-day", day);
    document.getElementById("roomMode").textContent = day ? "DAY MODE" : "NIGHT MODE";
    sky.map = day ? daylight : nightSky;
    moonLight.color.set(day ? 0xfff6eb : 0xd5d8f0);
    moonLight.intensity = day ? 1.1 : .68;
    ambient.intensity = day ? 1.08 : .78;
    windowGlow.intensity = day ? 1.35 : .8;
    deskFill.intensity = day ? .95 : 1.5;
    bedFill.intensity = day ? .85 : 1.28;
    floorGlow.intensity = day ? .78 : 1.3;
    washes.forEach(material => { material.opacity = day ? .23 : .38; });
  }
  setDay(localDay());
  setInterval(() => {
    if (!manual && day !== localDay()) setDay(localDay());
  }, 60000);

  function setLamp(on) {
    lampLight.visible = glow.visible = bulbMesh.visible = on;
    lampPanel.material.emissiveIntensity = on ? 1.4 : 0;
  }

  let signOffset = 0;
  function interact(label) {
    switch (label) {
      case "Laptop": showActivity(0); break;
      case "Bed": showActivity(1); break;
      case "Bookshelf": showActivity(2); break;
      case "Arcade": showActivity(arcadeActivity); break;
      case "Lamp": setLamp(!lampLight.visible); break;
      case "Window":
        manual = true;
        setDay(!day);
        break;
      case signName:
        bounce = 1;
        paintSign(++signOffset);
        break;
      case characterLabel: showActivity(activity + 1); break;
    }
  }

  /* ---------- camera ---------- */
  const aspectTarget = { height: 11.6, width: 14.6 };
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const target = new THREE.Vector3(0, 1.9, 0);
  const initial = { azimuth: .62, elevation: .44 };
  const view = { ...initial };
  const goal = { ...initial };
  const distance = 22;

  function applyCamera() {
    const ce = Math.cos(view.elevation);
    // Keep the platform and raised sign in view at steep angles.
    const halfHeight = 3.55 * ce + 6.3 * Math.sin(view.elevation);
    const zoom = Math.min(1, camera.top / halfHeight);
    if (camera.zoom !== zoom) {
      camera.zoom = zoom;
      camera.updateProjectionMatrix();
    }
    camera.position.set(
      target.x + Math.sin(view.azimuth) * ce * distance,
      target.y + Math.sin(view.elevation) * distance,
      target.z + Math.cos(view.azimuth) * ce * distance
    );
    camera.lookAt(target);
  }

  function resize() {
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    if (!width || !height) return;
    const aspect = width / height;
    const frustum = Math.max(aspectTarget.height, aspectTarget.width / aspect);
    camera.left = -frustum * aspect / 2;
    camera.right = frustum * aspect / 2;
    camera.top = frustum / 2;
    camera.bottom = -frustum / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    applyCamera();
  }

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if ("outputEncoding" in renderer) renderer.outputEncoding = THREE.sRGBEncoding;
  if ("toneMapping" in renderer) {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
  }
  renderer.setClearColor(0x000000, 0);

  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  let pixelMode = false;
  function applyPixelRatio() {
    // keep it crisp on HD/retina screens, but don't melt phones
    const cap = window.innerWidth < 768 ? 2 : 3;
    renderer.setPixelRatio(pixelMode ? 0.36 : isPreview ? 1 : Math.min(Math.max(dpr, 2), cap));
    resize();
  }
  applyPixelRatio();

  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(viewport);
  else window.addEventListener("resize", resize);
  resize();

  /* ---------- interaction ---------- */
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let dragging = false;
  let moved = 0;
  let lastX = 0;
  let lastY = 0;
  let collected = 0;
  let tooltipTimer = 0;

  function setStatus(message) {
    if (statusEl) statusEl.textContent = message;
  }

  function showTooltip(label, clientX, clientY) {
    if (!tooltip) return;
    const rect = viewport.getBoundingClientRect();
    tooltip.textContent = label;
    tooltip.style.left = Math.round(clientX - rect.left) + "px";
    tooltip.style.top = Math.round(clientY - rect.top - 12) + "px";
    tooltip.hidden = false;
    window.clearTimeout(tooltipTimer);
    tooltipTimer = window.setTimeout(function () { tooltip.hidden = true; }, 2600);
  }

  function updateStars() {
    starCountEl.textContent = String(collected);
  }

  function pick(event) {
    const rect = viewport.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(room.children, true);
    for (let i = 0; i < hits.length; i++) {
      let node = hits[i].object;
      let visible = true;
      for (let part = node; part; part = part.parent) {
        if (!part.visible) visible = false;
      }
      if (!visible) continue;
      while (node && node !== room) {
        if (node.userData && node.userData.label) {
          return { label: node.userData.label, point: hits[i].point };
        }
        node = node.parent;
      }
    }
    return null;
  }

  canvas.addEventListener("pointerdown", function (event) {
    dragging = true;
    moved = 0;
    lastX = event.clientX;
    lastY = event.clientY;
    viewport.classList.add("is-dragging");
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointermove", function (event) {
    if (!dragging) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    goal.azimuth -= dx * 0.006;
    goal.elevation = Math.min(1.15, Math.max(0.24, goal.elevation + dy * 0.004));
    if (reducedMotion.matches) {
      view.azimuth = goal.azimuth;
      view.elevation = goal.elevation;
    }
  });

  function endDrag(event) {
    if (!dragging) return;
    dragging = false;
    viewport.classList.remove("is-dragging");
    if (canvas.releasePointerCapture && event.pointerId !== undefined) {
      try { canvas.releasePointerCapture(event.pointerId); } catch (error) { /* noop */ }
    }
    if (event.type === "pointerup" && moved < 7) {
      const hit = pick(event);
      if (hit) {
        interact(hit.label);
        collected++;
        updateStars();
        const p = hit.point.clone().project(camera);
        const rect = viewport.getBoundingClientRect();
        showTooltip(
          hit.label,
          rect.left + (p.x * 0.5 + 0.5) * rect.width,
          rect.top + (-p.y * 0.5 + 0.5) * rect.height
        );
        setStatus(hit.label + " dipilih. " + collected + " bintang.");
      }
    }
  }
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  // keyboard rotation
  viewport.tabIndex = 0;
  viewport.addEventListener("keydown", function (event) {
    const step = 0.12;
    if (event.key === "ArrowLeft") goal.azimuth += step;
    else if (event.key === "ArrowRight") goal.azimuth -= step;
    else if (event.key === "ArrowUp") goal.elevation = Math.min(1.15, goal.elevation + 0.06);
    else if (event.key === "ArrowDown") goal.elevation = Math.max(0.24, goal.elevation - 0.06);
    else return;
    event.preventDefault();
  });

  if (pixelBtn) {
    pixelBtn.addEventListener("click", function () {
      pixelMode = !pixelMode;
      pixelBtn.setAttribute("aria-pressed", String(pixelMode));
      windowEl.classList.toggle("is-pixelated", pixelMode);
      applyPixelRatio();
      setStatus(pixelMode ? "Mode 8-bit aktif." : "Mode 8-bit nonaktif.");
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      showActivity(activity + 1);
      setStatus(activityLabel.textContent);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      Object.assign(goal, initial);
      showActivity(0, true);
      collected = bounce = signOffset = 0;
      updateStars();
      paintSign(0);
      manual = false;
      setDay(localDay());
      setLamp(true);
      tooltip.hidden = true;
      if (pixelMode) pixelBtn.click();
      setStatus("Kamar dan bintang direset.");
    });
  }

  updateStars();

  /* ---------- loop ---------- */
  const clock = new THREE.Clock();
  let running = true;
  let nextPreviewFrame = 0;
  const previewFrameInterval = 1000 / 24;

  const armAxis = new THREE.Vector3(0, 1, 0);
  const sleeveDirection = new THREE.Vector3();
  reducedMotion.addEventListener("change", typing.pause);

  function frame(now) {
    if (!running) return;
    if (isPreview) {
      if (now < nextPreviewFrame) {
        requestAnimationFrame(frame);
        return;
      }
      nextPreviewFrame = now + previewFrameInterval;
    }
    const delta = Math.min(clock.getDelta(), 0.05);
    if (!reducedMotion.matches) {
      fans.forEach(fan => { fan.rotation.z -= delta * 2.8; });
    }
    if (!walking) elapsed += delta;
    if (elapsed >= (activity === arcadeActivity ? arcadeDuration : 12) && !dragging) showActivity(activity + 1);
    const { lowerArms, swing, weightShift, sit, floorSit, recline, settle, lean, breath } = moveStudent(delta);
    bounce = Math.max(0, bounce - delta);
    letters.forEach((letter, i) => {
      const phase = Math.max(0, Math.min(1, (1 - bounce - i * .035) / .6));
      letter.position.y = reducedMotion.matches ? 0 : Math.sin(phase * Math.PI) * .32;
    });

    if (reducedMotion.matches) {
      view.azimuth = goal.azimuth;
      view.elevation = goal.elevation;
    } else {
      view.azimuth += (goal.azimuth - view.azimuth) * Math.min(1, delta * 6);
      view.elevation += (goal.elevation - view.elevation) * Math.min(1, delta * 6);
    }
    applyCamera();

    if (!reducedMotion.matches) stars.rotation.y += delta * 0.05;

    const t = clock.elapsedTime;
    const moving = !reducedMotion.matches;
    const blink = moving ? Math.max(0, 1 - Math.abs((t % 4.7) - 4.27) / .10) : 0;
    eyes.forEach(eye => { eye.scale.y = 1 - .88 * Math.max(blink, settle); });
    const blend = moving ? 1 - Math.exp(-delta * 7) : 1;
    const atDesk = !walking && activity !== 1 && activity !== arcadeActivity;
    pose.reading += (Number(atDesk && activity === 2) - pose.reading) * blend;
    pose.music += (Number(atDesk && activity === 4) - pose.music) * blend;
    const sip = moving ? smooth(Math.sin(elapsed * 1.42 - 1), -.5, .7) : 1;
    pose.coffee += ((atDesk && activity === 3 ? .22 + .78 * sip : 0) - pose.coffee) * blend;
    book.visible = pose.reading > .02;
    book.position.y = 1.24 + pose.reading * (.29 + breath * .012);
    book.rotation.x = -halfPi + pose.reading * 1.12;
    const arcadeActive = activity === arcadeActivity;
    const arcadeCoffee = arcadeActive;
    const setDown = arcadeActive ? ease(elapsed, 7.15, 8.05) * floorSit : 0;
    const playing = arcadeActive ? ease(elapsed, 8.05, 9.15) * floorSit : 0;
    const arcadeSip = floorSit * (1 - ease(elapsed, 6.5, 7.15)) *
      (moving ? ease(Math.sin((elapsed - 2.65) * 1.75), .1, .88) : .65);
    const steer = moving ? (Math.sin(t * 2.6) + .42 * Math.sin(t * 4.3)) * playing : 0;
    const press = moving ? Math.max(0, Math.sin(t * 8.7)) ** 5 * playing : 0;
    bodyPivot.rotation.z += .024 * steer;
    gamepad.visible = playing > .02;
    gamepad.scale.setScalar(.8 + .2 * playing);
    gamepad.position.set(workstationX + .029 * steer, 1.185 + .021 * playing, -2.10 - .065 * playing);
    gamepad.rotation.set(.28 + .028 * press, .045 * steer, .082 * steer);
    gameStick.position.x = -.169 + .012 * steer;
    gameButton.position.y = .038 - .009 * press;
    if (arcadeActive && !walking) {
      const label = playing > .5 ? "PLAYING GAMES" : floorSit > .5 ? "DRINKING COFFEE" : "ARCADE";
      if (activityLabel.textContent !== label) activityLabel.textContent = label;
    }
    mug.visible = (arcadeCoffee && setDown < .98) || pose.coffee > .015;
    mug.position.set(.1 - .29 * pose.coffee, 1.29 + .41 * pose.coffee, -2.26 + .16 * pose.coffee);
    mug.rotation.x = .35 * arcadeSip;
    mug.rotation.z = .28 * pose.coffee;
    typing.head.children.forEach(part => {
      if (part.name === "phones") part.visible = pose.music > .4;
    });
    typing.hands.forEach(({ arm, rest, fingers }, i) => {
      arm.position.copy(rest);
      const side = i === 0 ? -1 : 1;
      const drinking = i === 1 ? pose.coffee : 0;
      const seatedAngle = .99 * pose.reading + 1.47 * drinking - .25 * pose.music;
      const brace = sit * (1 - recline);
      arm.position.x += side * (.17 * lowerArms + .08 * brace) - .14 * drinking;
      arm.position.y -= (.13 - .025 * Math.abs(swing)) * lowerArms;
      arm.position.z += (.29 - side * swing * .15 + .16 * brace - .11 * recline) * lowerArms;
      arm.position.z -= .23 * floorSit;
      arm.position.y -= .10 * floorSit;
      const relaxed = -1.32 - side * swing * .35 - .46 * brace + .28 * recline;
      arm.rotation.x = THREE.MathUtils.lerp(seatedAngle, relaxed + .55 * floorSit, lowerArms);
      arm.rotation.z = side * (.075 + .035 * weightShift) * lowerArms * (1 - recline);
      if (i === 1 && arcadeCoffee) {
        const carryBob = .025 * swing;
        const { x, y, z } = rest;
        arm.position.set(x - .18 * arcadeSip, y - .12 + .25 * arcadeSip + carryBob,
          z + .24 - .10 * floorSit + .21 * arcadeSip);
        arm.rotation.set(.07 + .64 * arcadeSip, 0, .07 * (1 - arcadeSip));
        arm.position.lerp(new THREE.Vector3(x + .26, .88, z + .23), setDown * (1 - playing));
        arm.rotation.x -= .58 * setDown * (1 - playing);
        // Offset the mug from the hand so its handle stays in the grip.
        mug.position.set(-.12, .015, -.295).applyEuler(arm.rotation).add(arm.position);
      }
      fingers.forEach(finger => { finger.rotation.x = 0; });
      if (playing > 0) {
        const grip = new THREE.Vector3(side * .197, -.009, .045)
          .applyEuler(gamepad.rotation).add(gamepad.position);
        const wrist = new THREE.Euler(.28 + .035 * press, -side * .16, gamepad.rotation.z);
        const palm = new THREE.Vector3(0, -.046, -.295).applyEuler(wrist);
        arm.position.lerp(grip.sub(palm), playing);
        arm.rotation.x = THREE.MathUtils.lerp(arm.rotation.x, wrist.x, playing);
        arm.rotation.y = wrist.y * playing;
        arm.rotation.z = THREE.MathUtils.lerp(arm.rotation.z, wrist.z, playing);
        fingers[i === 0 ? 1 : 0].rotation.x = i === 0 ? .16 * steer : .31 * press;
      } else {
        arm.rotation.y = 0;
      }
    });
    if (atDesk && activity === 0 && moving && pose.reading + pose.coffee + pose.music < .05) typing.screen(delta);
    typing.hands.forEach(({ upper, shoulder, arm }) => {
      sleeveDirection.subVectors(arm.position, shoulder);
      upper.position.lerpVectors(shoulder, arm.position, .5);
      upper.scale.y = sleeveDirection.length() + .07;
      upper.quaternion.setFromUnitVectors(armAxis, sleeveDirection.normalize());
    });
    const glance = atDesk && activity === 0 && moving ? Math.pow(Math.max(0, Math.sin(t * 1.32)), 4) : 0;
    typing.head.rotation.x = -.08 - glance * .2 - lean * .16 - .18 * pose.reading
      + .16 * pose.coffee + .12 * arcadeSip + (.23 + .055 * press) * playing
      - .22 * (recline - settle) + breath * .016;
    typing.head.rotation.z = (moving ? pose.music * Math.sin(t * 5) * .17 : 0)
      + .014 * weightShift + .09 * settle + .04 * steer;
    typing.head.rotation.y = -.07 * swing + .15 * settle + .055 * steer;

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      const visible = entries[0].isIntersecting;
      if (visible && !running) {
        running = true;
        clock.getDelta();
        requestAnimationFrame(frame);
      } else if (!visible) {
        running = false;
      }
    }, { rootMargin: "120px" }).observe(viewport);
  }

  requestAnimationFrame(frame);
})();
