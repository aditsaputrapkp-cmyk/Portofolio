/* MY_STUDY_ROOM.EXE — isometric voxel diorama (Three.js, classic script). */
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
  const hintEl = document.getElementById("dioramaHint");
  const pixelBtn = document.getElementById("dioramaPixel");
  const nextBtn = document.getElementById("dioramaNext");
  const resetBtn = document.getElementById("dioramaReset");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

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
    wall: 0x6f6489, wallDark: 0x5a5074, trim: 0xd8cfe6,
    wood: 0x8a5a34, woodDark: 0x5d3a22, woodLight: 0xa9713f, plank: 0x7d4d2c,
    navy: 0x2b3a6b, navyDark: 0x1d2850, navyLight: 0x3b4f8c,
    green: 0x4f9a48, greenDark: 0x2f6b32, terracotta: 0xb4603a,
    cream: 0xf0e6d2, paper: 0xf6f1e4, black: 0x1b1a20, gold: 0xd8a53a,
    skin: 0xc98b63, hair: 0x2a1f1c, shirt: 0x3a5ea8, jeans: 0x2f3550,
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
  add(room, 8.9, 0.72, 8.9, 0x241a13, 0, -0.9, 0);
  add(room, 8.72, 0.5, 8.72, C.woodDark, 0, -0.3, 0);
  add(room, 8.5, 0.16, 8.5, 0x2f2118, 0, -0.08, 0);

  // neon edge strips
  const neonMat = new THREE.MeshBasicMaterial({ color: C.neon });
  const neonGeo = new THREE.BoxGeometry(1, 1, 1);
  [[0, 0.06, 4.2, 8.6, 0.05, 0.06], [0, 0.06, -4.2, 8.6, 0.05, 0.06],
   [4.2, 0.06, 0, 0.06, 0.05, 8.6], [-4.2, 0.06, 0, 0.06, 0.05, 8.6]].forEach(function (p) {
    const strip = new THREE.Mesh(neonGeo, neonMat);
    strip.scale.set(p[3], p[4], p[5]);
    strip.position.set(p[0], p[1], p[2]);
    room.add(strip);
  });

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
  add(room, 0.3, WALL_H, 8.8, C.wall, -H - 0.15, WALL_H / 2, 0);
  // inner wall shading + baseboards
  add(room, 8.5, 0.16, 0.08, C.trim, 0, 0.2, -H + 0.02);
  add(room, 0.08, 0.16, 8.5, C.trim, -H + 0.02, 0.2, 0);
  add(room, 8.8, 0.12, 0.34, C.wallDark, 0, WALL_H + 0.03, -H - 0.15);
  add(room, 0.34, 0.12, 8.8, C.wallDark, -H - 0.15, WALL_H + 0.03, 0);

  /* ---------- window (left wall) ---------- */
  (function buildWindow() {
    const g = group("Window · Night sky");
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

  /* ---------- poster (back wall) ---------- */
  (function buildPoster() {
    const g = group("Poster · Focus plan do repeat");
    const tex = texture(150, 190, function (ctx, w, h) {
      ctx.fillStyle = "#f6f1e4";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#2b2a33";
      ctx.lineWidth = 7;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = "#2b2a33";
      ctx.textAlign = "center";
      ctx.font = "bold 22px monospace";
      const lines = ["FOCUS", "PLAN", "DO", "REPEAT"];
      lines.forEach(function (line, i) {
        ctx.fillText(line, w / 2, 48 + i * 34);
      });
      ctx.fillStyle = "#6b5a9c";
      ctx.fillRect(w / 2 - 26, 32, 52, 4);
      ctx.fillRect(w / 2 - 26, h - 30, 52, 4);
    });
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.78), new THREE.MeshLambertMaterial({ map: tex }));
    poster.position.set(0.45, 2.98, -H + 0.02);
    poster.receiveShadow = true;
    g.add(poster);
    add(g, 1.5, 1.88, 0.06, C.woodDark, 0.45, 2.98, -H - 0.02);
  })();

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
    const g = group("Shelf · Books & plant");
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
  const typing = { hands: [], head: null, screen: null };
  const lampLight = new THREE.PointLight(0xffa552, 2.9, 9, 2);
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
  glow.scale.set(2.1, 2.1, 1);
  glow.position.set(0.4, 1.92, -2.6);
  scene.add(glow);
  (function buildDesk() {
    const g = group("Desk · Study setup");
    const x = -0.5;
    const z = -2.55;
    add(g, 2.9, 0.16, 1.35, C.wood, x, 1.02, z);
    add(g, 2.96, 0.06, 1.41, C.woodLight, x, 1.11, z);
    [[-1.3, -0.55], [-1.3, 0.55], [1.3, -0.55], [1.3, 0.55]].forEach(function (p) {
      add(g, 0.14, 1.0, 0.14, C.woodDark, x + p[0], 0.5, z + p[1]);
    });
    add(g, 2.6, 0.16, 1.1, C.woodDark, x, 0.72, z);

    // laptop
    const laptop = new THREE.Group();
    laptop.position.set(-0.06, 1.14, -2.6);
    laptop.rotation.y = -0.28;
    g.add(laptop);
    add(laptop, 0.98, 0.07, 0.66, 0x2a2b33, 0, 0, 0);
    add(laptop, 0.9, 0.03, 0.5, 0x111218, 0, 0.04, 0.02);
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
    screen.position.set(0, 0.34, -0.26);
    screen.renderOrder = 2;
    laptop.add(screen);
    laptop.scale.setScalar(1.22);
    // cool glow spilling from the screen onto the student
    const screenLight = new THREE.PointLight(0x7ec8ff, 0.55, 2.4, 2);
    screenLight.position.set(0, 0.34, -0.05);
    laptop.add(screenLight);

    /* --- live "typing" terminal on the laptop screen --- */
    // The screen is only ~35 CSS px wide in the diorama, so instead of tiny
    // unreadable glyphs we draw chunky code "bars" that grow as they are typed.
    // Each line is a row of segments; segments are revealed left to right.
    const CODE = [
      { indent: 0, segs: [1.5, 0.7, 1.1, 0.5] },
      { indent: 0, segs: [0.9, 1.4, 0.6] },
      { indent: 1, segs: [1.2, 0.5, 0.9] },
      { indent: 1, segs: [0.8, 1.1, 0.7, 0.4] },
      { indent: 0, segs: [1.3, 0.6] },
      { indent: 0, segs: [0.6, 1.0, 0.9] },
      { indent: 1, segs: [1.1, 0.7, 0.5] },
      { indent: 0, segs: [0.7, 1.2, 0.6] }
    ];
    CODE.forEach(function (line) {
      line.total = line.segs.reduce(function (a, b) { return a + b; }, 0);
    });
    const typed = { line: 4, char: 2.2, hold: 0, blink: 0, cursorOn: true };

    const SEG_COLORS = ["#8fe3ff", "#b9a6ff", "#ffd968", "#8ce29a", "#7ec8ff"];
    const UNIT = 17;
    const GAP = 5;
    const BAR_H = 6;

    function drawScreen() {
      const ctx = screenTex.userData.ctx;
      const w = 128;
      const h = 80;
      ctx.fillStyle = "#0b1428";
      ctx.fillRect(0, 0, w, h);
      // window chrome
      ctx.fillStyle = "#16233f";
      ctx.fillRect(0, 0, w, 11);
      ctx.fillStyle = "#ff6b57"; ctx.fillRect(5, 4, 4, 4);
      ctx.fillStyle = "#f5c94b"; ctx.fillRect(11, 4, 4, 4);
      ctx.fillStyle = "#4fd3c4"; ctx.fillRect(17, 4, 4, 4);
      // scanlines
      ctx.fillStyle = "rgba(120,190,255,0.05)";
      for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);

      const lineH = 11;
      const top = 19;
      const maxLines = 5;
      const first = Math.max(0, typed.line - maxLines + 1);

      for (let i = first; i <= typed.line; i++) {
        const line = CODE[i];
        const isCurrent = i === typed.line;
        const y = top + (i - first) * lineH;
        // line-number gutter
        ctx.fillStyle = "rgba(140,170,220,0.22)";
        ctx.fillRect(6, y + 1, 3, 4);
        const shown = isCurrent ? typed.char : line.total;
        let x = 14 + line.indent * 9;
        let remaining = shown;
        for (let s = 0; s < line.segs.length && remaining > 0; s++) {
          const len = Math.min(line.segs[s], remaining);
          remaining -= line.segs[s];
          ctx.fillStyle = SEG_COLORS[s % SEG_COLORS.length];
          ctx.globalAlpha = isCurrent ? 1 : 0.34;
          ctx.fillRect(x, y, len * UNIT, BAR_H);
          ctx.globalAlpha = 1;
          x += line.segs[s] * UNIT + GAP;
        }
        // blinking caret at the end of the current line
        if (isCurrent && typed.cursorOn) {
          ctx.fillStyle = "#ffd968";
          ctx.fillRect(x + 1, y - 1, 5, BAR_H + 2);
        }
      }

      // progress bar
      const progress = Math.min(1, (typed.line + typed.char / Math.max(1, CODE[typed.line].total)) / CODE.length);
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.fillRect(14, h - 9, 70, 4);
      ctx.fillStyle = "#f5c94b";
      ctx.fillRect(14, h - 9, 70 * progress, 4);
      screenTex.needsUpdate = true;
    }

    function updateTyping(delta) {
      typed.blink += delta;
      if (typed.blink > 0.42) {
        typed.blink = 0;
        typed.cursorOn = !typed.cursorOn;
      }
      const line = CODE[typed.line];
      if (typed.char < line.total) {
        typed.hold += delta;
        const speed = 0.05;
        while (typed.hold > speed && typed.char < line.total) {
          typed.hold -= speed;
          typed.char += 0.5;
        }
      } else {
        typed.hold += delta;
        if (typed.hold > 0.6) {
          typed.hold = 0;
          typed.line = (typed.line + 1) % CODE.length;
          typed.char = 0;
        }
      }
      drawScreen();
    }

    drawScreen();
    typing.screen = updateTyping;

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
    add(g, 0.24, 0.2, 0.24, C.terracotta, 1.15, 1.21, -2.2);
    add(g, 0.26, 0.12, 0.26, C.green, 1.15, 1.37, -2.2);
    add(g, 0.12, 0.16, 0.12, C.greenDark, 1.15, 1.5, -2.2);

    // lamp
    const lamp = group("Lamp · Warm desk light");
    add(lamp, 0.4, 0.09, 0.4, 0x24242c, 1.02, 1.19, -2.95);
    add(lamp, 0.09, 1.16, 0.09, 0x24242c, 1.02, 1.8, -2.95);
    add(lamp, 0.7, 0.09, 0.09, 0x24242c, 0.72, 2.32, -2.95);
    add(lamp, 0.38, 0.3, 0.34, 0x24242c, 0.42, 2.24, -2.88);
    add(lamp, 0.3, 0.06, 0.26, 0xffd79a, 0.42, 2.09, -2.86, { emissive: 0xffb163, emissiveIntensity: 1.4 });
    lampLight.position.set(0.47, 1.94, -2.62);
    lampLight.castShadow = true;
    lampLight.shadow.mapSize.width = 1024;
    lampLight.shadow.mapSize.height = 1024;
    lampLight.shadow.radius = 3;
    lampLight.shadow.bias = -0.004;
    lamp.add(lampLight);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe0a8 }));
    bulb.position.set(0.42, 2.08, -2.86);
    lamp.add(bulb);
  })();

  /* ---------- chair + student ---------- */
  (function buildStudent() {
    const g = group("Student · Focus mode");
    const x = -0.3;
    const z = -1.72;

    // chair: low backrest so the torso and typing arms stay visible
    add(g, 0.8, 0.1, 0.8, C.woodDark, x, 0.66, z);
    add(g, 0.66, 0.26, 0.1, C.wood, x, 0.86, z + 0.34);
    [[-0.31, -0.31], [0.31, -0.31], [-0.31, 0.31], [0.31, 0.31]].forEach(function (p) {
      add(g, 0.1, 0.62, 0.1, C.woodDark, x + p[0], 0.32, z + p[1]);
    });

    // torso
    add(g, 0.58, 0.28, 0.46, C.jeans, x, 0.84, z - 0.02);
    add(g, 0.62, 0.7, 0.42, C.shirt, x, 1.32, z - 0.04);
    add(g, 0.62, 0.1, 0.44, C.navy, x, 1.6, z - 0.04);
    add(g, 0.12, 0.14, 0.12, C.skin, x - 0.28, 1.86, z - 0.04);
    add(g, 0.12, 0.14, 0.12, C.skin, x + 0.28, 1.86, z - 0.04);

    // head pivots at the neck so it can nod while typing
    const head = new THREE.Group();
    head.position.set(x, 1.72, z - 0.04);
    g.add(head);
    add(head, 0.44, 0.42, 0.4, C.skin, 0, 0.15, 0);
    // hair wraps top, back and sides (we mostly see him from behind)
    add(head, 0.5, 0.15, 0.44, C.hair, 0, 0.37, 0.01);
    add(head, 0.5, 0.32, 0.15, C.hair, 0, 0.2, 0.14);
    add(head, 0.13, 0.3, 0.4, C.hair, -0.215, 0.22, 0);
    add(head, 0.13, 0.3, 0.4, C.hair, 0.215, 0.22, 0);
    typing.head = head;

    // upper arms (shoulder → elbow)
    [-1, 1].forEach(function (side) {
      const upper = add(g, 0.16, 0.32, 0.16, C.shirt, x + side * 0.34, 1.42, z - 0.14);
      upper.rotation.x = 0.34;
    });

    // forearms + hands, pivoting at the elbow so the fingers tap the keys
    [-1, 1].forEach(function (side, i) {
      const arm = new THREE.Group();
      arm.position.set(x + side * 0.26, 1.26, z - 0.36);
      g.add(arm);
      // forearm reaching forward and down onto the keyboard
      add(arm, 0.12, 0.12, 0.32, C.skin, 0, -0.05, -0.17);
      add(arm, 0.14, 0.07, 0.16, C.skin, 0, -0.1, -0.36);
      // finger blocks resting on the keys
      add(arm, 0.05, 0.04, 0.1, C.skin, -0.036, -0.115, -0.44);
      add(arm, 0.05, 0.04, 0.1, C.skin, 0.036, -0.115, -0.44);
      arm.rotation.x = 0.06;
      arm.userData.phase = i * Math.PI;
      arm.userData.rest = 0.06;
      arm.userData.baseY = 1.26;
      typing.hands.push(arm);
    });

    // legs
    add(g, 0.24, 0.2, 0.58, C.jeans, x - 0.16, 0.74, z - 0.3);
    add(g, 0.24, 0.2, 0.58, C.jeans, x + 0.16, 0.74, z - 0.3);
    add(g, 0.22, 0.52, 0.22, C.jeans, x - 0.16, 0.42, z - 0.58);
    add(g, 0.22, 0.52, 0.22, C.jeans, x + 0.16, 0.42, z - 0.58);
    add(g, 0.24, 0.12, 0.32, C.black, x - 0.16, 0.16, z - 0.66);
    add(g, 0.24, 0.12, 0.32, C.black, x + 0.16, 0.16, z - 0.66);
  })();

  /* ---------- bed ---------- */
  (function buildBed() {
    const g = group("Bed · Single");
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
  add(room, 3.0, 0.05, 2.7, C.navyDark, -0.4, 0.16, -1.5);
  add(room, 2.62, 0.06, 2.32, C.navy, -0.4, 0.17, -1.5);
  add(room, 2.0, 0.07, 1.7, C.navyLight, -0.4, 0.18, -1.5);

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
  scene.add(new THREE.HemisphereLight(0x8f9cc4, 0x1a1522, 0.34));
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

  const windowGlow = new THREE.PointLight(0x6f8ee0, 1.1, 8, 2);
  windowGlow.position.set(-3.0, 2.6, -1.5);
  scene.add(windowGlow);

  const warmFill = new THREE.PointLight(0xffc98a, 0.5, 7, 2);
  warmFill.position.set(0.2, 2.1, -1.0);
  scene.add(warmFill);

  /* ---------- camera ---------- */
  const aspectTarget = { height: 10.6, width: 12.8 };
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const target = new THREE.Vector3(0, 1.5, 0);
  const view = { azimuth: 0.72, elevation: 0.62 };
  const goal = { azimuth: 0.72, elevation: 0.62 };
  const PRESETS = [
    { azimuth: 0.72, elevation: 0.62 },
    { azimuth: 1.32, elevation: 0.5 },
    { azimuth: 0.16, elevation: 0.7 },
    { azimuth: -0.62, elevation: 0.56 }
  ];
  let presetIndex = 0;
  const distance = 22;

  function applyCamera() {
    const ce = Math.cos(view.elevation);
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
    renderer.setPixelRatio(pixelMode ? 0.36 : Math.min(Math.max(dpr, 2), cap));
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
  let idle = 0;
  const collected = new Set();
  let tooltipTimer = 0;
  const allLabels = new Set();
  room.traverse(function (node) {
    if (node.userData && node.userData.label) allLabels.add(node.userData.label);
  });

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
    if (starCountEl) starCountEl.textContent = String(collected.size).padStart(2, "0");
    if (hintEl) {
      const labels = ["DESK", "LAMP", "BOOK", "POSTER"];
      hintEl.innerHTML = "DRAG TO ROTATE <i aria-hidden=\"true\">|</i> CLICK OBJECTS <i aria-hidden=\"true\">|</i> " + labels.join(" · ");
    }
  }

  function pick(event) {
    const rect = viewport.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(room.children, true);
    for (let i = 0; i < hits.length; i++) {
      let node = hits[i].object;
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
    idle = 0;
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
    idle = 0;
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
    if (moved < 7) {
      const hit = pick(event);
      if (hit) {
        collected.add(hit.label);
        updateStars();
        const p = hit.point.clone().project(camera);
        const rect = viewport.getBoundingClientRect();
        showTooltip(
          hit.label,
          rect.left + (p.x * 0.5 + 0.5) * rect.width,
          rect.top + (-p.y * 0.5 + 0.5) * rect.height
        );
        setStatus(hit.label + " dipilih. " + collected.size + " dari " + allLabels.size + " objek ditemukan.");
      }
    }
  }
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("pointerleave", function (event) { if (dragging) endDrag(event); });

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
    idle = 0;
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
      presetIndex = (presetIndex + 1) % PRESETS.length;
      goal.azimuth = PRESETS[presetIndex].azimuth;
      goal.elevation = PRESETS[presetIndex].elevation;
      idle = 0;
      setStatus("Sudut pandang " + (presetIndex + 1) + " dari " + PRESETS.length + ".");
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      presetIndex = 0;
      goal.azimuth = PRESETS[0].azimuth;
      goal.elevation = PRESETS[0].elevation;
      idle = 0;
      setStatus("Sudut pandang kamar dikembalikan.");
    });
  }

  updateStars();

  /* ---------- loop ---------- */
  const clock = new THREE.Clock();
  let running = true;

  function frame() {
    if (!running) return;
    const delta = Math.min(clock.getDelta(), 0.05);
    idle += delta;

    if (!dragging && !reducedMotion.matches && idle > 2.4) {
      goal.azimuth += delta * 0.09;
    }

    if (reducedMotion.matches) {
      view.azimuth = goal.azimuth;
      view.elevation = goal.elevation;
    } else {
      view.azimuth += (goal.azimuth - view.azimuth) * Math.min(1, delta * 6);
      view.elevation += (goal.elevation - view.elevation) * Math.min(1, delta * 6);
    }
    applyCamera();

    stars.rotation.y += delta * 0.05;

    // typing animation: fingers tap, head bobs slightly, screen types out
    if (typing.screen && !reducedMotion.matches) typing.screen(delta);
    const t = clock.elapsedTime;
    for (let i = 0; i < typing.hands.length; i++) {
      const arm = typing.hands[i];
      const phase = t * 9 + arm.userData.phase;
      const tap = Math.abs(Math.sin(phase));
      const amount = reducedMotion.matches ? 0.03 : 0.14;
      arm.rotation.x = arm.userData.rest + tap * amount;
      arm.position.y = arm.userData.baseY - tap * 0.014;
    }
    if (typing.head) {
      typing.head.rotation.x = reducedMotion.matches
        ? 0.05
        : 0.05 + Math.sin(t * 1.7) * 0.03;
    }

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
