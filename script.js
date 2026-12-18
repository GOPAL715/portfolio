/* Gopal Gudipati: portfolio interactions */
(function () {
  "use strict";

  /* ---------- Theme toggle (light / dark) with symbiote spread ---------- */
  var themeToggle = document.getElementById("themeToggle");
  var rootEl = document.documentElement;
  var reduceMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var themeTransitionId = 0;

  function syncThemeToggle() {
    if (!themeToggle) return;
    var isLight = rootEl.dataset.theme === "light";
    themeToggle.setAttribute("aria-pressed", String(isLight));
    themeToggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
  }

  function applyTheme(next) {
    rootEl.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) { /* private mode */ }
    syncThemeToggle();
    movePill(currentActiveLink());
  }

  /* Organic blob polygon: swells fast from the button, writhes with tendrils
     ahead of the front, then settles so the final frame covers the viewport. */
  function venomClipFrames(cx, cy, maxR) {
    var count = 72;
    var steps = 24;
    var frames = [];
    for (var s = 0; s <= steps; s++) {
      var p = s / steps;
      var grow = 1 - Math.pow(1 - p, 1.55);
      var amp = 0.34 * Math.sin(Math.PI * Math.min(1, p * 1.08)) * Math.pow(1 - p, 0.35);
      var coords = [];
      for (var i = 0; i < count; i++) {
        var a = (i / count) * Math.PI * 2;
        var wob = Math.sin(3 * a + 0.9 + p * 6.5) * 0.48 +
                  Math.sin(5 * a - 0.4 - p * 8.3) * 0.3 +
                  Math.sin(8 * a + 1.6 + p * 13.0) * 0.22;
        var fingers = Math.pow(Math.max(0, Math.sin(4 * a + p * 8.2 + 0.7)), 5) * 0.7 +
                      Math.pow(Math.max(0, Math.sin(7 * a - p * 10.5 + 2.1)), 9) * 0.45;
        var r = maxR * grow * (1 + amp * (wob + fingers * (1.15 - p)));
        coords.push((cx + Math.cos(a) * r).toFixed(1) + "px " + (cy + Math.sin(a) * r).toFixed(1) + "px");
      }
      frames.push("polygon(" + coords.join(", ") + ")");
    }
    return frames;
  }

  function switchTheme(next) {
    if (!document.startViewTransition || !themeToggle || (reduceMotion && reduceMotion.matches)) {
      applyTheme(next);
      return;
    }
    var rect = themeToggle.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;
    var w = window.innerWidth;
    var h = window.innerHeight;
    var far = Math.max(
      Math.hypot(cx, cy),
      Math.hypot(w - cx, cy),
      Math.hypot(cx, h - cy),
      Math.hypot(w - cx, h - cy)
    );
    var frames = venomClipFrames(cx, cy, far * 1.06);
    var id = ++themeTransitionId;
    rootEl.classList.add("theme-venom");
    var transition;
    try {
      transition = document.startViewTransition(function () { applyTheme(next); });
    } catch (e) {
      rootEl.classList.remove("theme-venom");
      applyTheme(next);
      return;
    }
    transition.ready.then(function () {
      var anim = rootEl.animate(
        { clipPath: frames },
        { duration: 1050, easing: "linear", fill: "both", pseudoElement: "::view-transition-new(root)" }
      );
      anim.finished.catch(function () {});
    }).catch(function () {});
    function cleanup() {
      if (id === themeTransitionId) rootEl.classList.remove("theme-venom");
    }
    transition.finished.then(cleanup, cleanup);
  }

  /* ---------- Realistic symbiote spread: light -> dark ---------- */
  var venomRunning = false;

  function playVenomDark(next) {
    var w = window.innerWidth;
    var h = window.innerHeight;
    if (!w || !h || !themeToggle) { applyTheme(next); return false; }
    var rect = themeToggle.getBoundingClientRect();
    var ox = rect.left + rect.width / 2;
    var oy = rect.top + rect.height / 2;
    var far = Math.max(
      Math.hypot(ox, oy),
      Math.hypot(w - ox, oy),
      Math.hypot(ox, h - oy),
      Math.hypot(w - ox, h - oy)
    );
    var unit = Math.max(0.62, Math.min(1.7, Math.min(w, h) / 760));
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var W = Math.round(w * dpr);
    var H = Math.round(h * dpr);
    var ms = Math.min(0.62, 660 / Math.max(w, h));
    var MW = Math.max(2, Math.round(w * ms));
    var MH = Math.max(2, Math.round(h * ms));
    var TAU = Math.PI * 2;
    var DURATION = 1220;
    var blurCss = 9.5 * unit;

    var canvas = document.createElement("canvas");
    canvas.className = "venom-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:9999;pointer-events:none;opacity:1;";
    canvas.width = W;
    canvas.height = H;
    document.body.appendChild(canvas);
    venomRunning = true;

    try {
      var ctx = canvas.getContext("2d");
      function layer(cw, ch) {
        var c = document.createElement("canvas");
        c.width = cw; c.height = ch;
        return c;
      }
      var shapeCanvas = layer(MW, MH), sctx = shapeCanvas.getContext("2d");
      var maskCanvas = layer(MW, MH), mctx = maskCanvas.getContext("2d");
      var liqCanvas = layer(W, H), lctx = liqCanvas.getContext("2d");
      var rimCanvas = layer(MW, MH), rctx = rimCanvas.getContext("2d");

      // Deterministic PRNG so one play is stable, layout varies per click
      var seed = (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
      function rnd() {
        seed = (seed + 0x6d2b79f5) >>> 0;
        var t = seed;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      }

      function radialSprite(r, g, b, coreA, midA, midStop) {
        var c = layer(128, 128);
        var x = c.getContext("2d");
        var gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
        gr.addColorStop(0, "rgba(" + r + "," + g + "," + b + "," + coreA + ")");
        gr.addColorStop(0.32, "rgba(" + r + "," + g + "," + b + "," + midA + ")");
        gr.addColorStop(midStop, "rgba(" + r + "," + g + "," + b + ",0.05)");
        gr.addColorStop(1, "rgba(" + r + "," + g + "," + b + ",0)");
        x.fillStyle = gr;
        x.fillRect(0, 0, 128, 128);
        return c;
      }
      // Wet gloss sprites: broad blue-white sheen, tight hot specular, teal subsurface bounce
      var sheenSprite = radialSprite(226, 242, 255, 0.85, 0.30, 0.62);
      var specSprite = radialSprite(250, 253, 255, 1, 0.58, 0.40);
      var tealSprite = radialSprite(32, 132, 104, 0.55, 0.20, 0.70);

      var baseGrad = lctx.createRadialGradient(ox, oy, 0, ox, oy, far * 1.15);
      baseGrad.addColorStop(0, "#0a1712");
      baseGrad.addColorStop(0.3, "#060d0a");
      baseGrad.addColorStop(0.68, "#030706");
      baseGrad.addColorStop(1, "#010302");

      // ---- Tendril arm layout from the toggle button ----
      // 8 heavy arms fling past every screen edge; 6 slimmer tendrils curl
      // through the interior for a richer, less glove-like spread.
      var targets = [
        [0, 0], [0, h], [w, h], [w, 0],
        [w * 0.5, h * 1.05], [w * 0.5, -h * 0.05],
        [-w * 0.03, h * 0.48], [w * 1.03, h * 0.62]
      ];
      var extraTargets = [
        [w * 0.28, h * 0.3], [w * 0.63, h * 0.62], [w * 0.17, h * 0.74],
        [w * 0.56, h * 0.18], [w * 0.8, h * 0.8], [w * 0.38, h * 0.52]
      ];
      var arms = targets.concat(extraTargets).map(function (t, idx) {
        var thin = idx >= targets.length;
        var dx = t[0] - ox, dy = t[1] - oy;
        var len = Math.hypot(dx, dy) || 1;
        var over = thin ? 0.92 + rnd() * 0.24 : 1.16;
        var ex = ox + dx * over, ey = oy + dy * over;
        var px = -dy / len, py = dx / len;
        var b1 = (rnd() * 2 - 1) * far * (thin ? 0.17 : 0.23);
        var b2 = (rnd() * 2 - 1) * far * (thin ? 0.15 : 0.2);
        var drops = thin
          ? []
          : [
              { ahead: 0.02 + rnd() * 0.02, side: (rnd() * 2 - 1) * 0.016, r: (10 + rnd() * 5) * unit, ph: rnd() * TAU },
              { ahead: 0.052 + rnd() * 0.03, side: (rnd() * 2 - 1) * 0.024, r: (6 + rnd() * 4) * unit, ph: rnd() * TAU }
            ];
        return {
          thin: thin,
          ex: ex, ey: ey, px: px, py: py,
          c1x: ox + dx * over * 0.33 + px * b1,
          c1y: oy + dy * over * 0.33 + py * b1,
          c2x: ox + dx * over * 0.68 + px * b2,
          c2y: oy + dy * over * 0.68 + py * b2,
          phase: rnd() * TAU,
          twist: rnd() * TAU,
          baseR: (thin ? 30 + rnd() * 15 : 48 + rnd() * 34) * unit,
          tipR: (thin ? 8.5 + rnd() * 2.5 : 11 + rnd() * 5) * unit,
          speed: 0.85 + rnd() * (thin ? 0.45 : 0.3),
          strandCurl: rnd() * 2 - 1,
          strandCurl2: rnd() * 2 - 1,
          drops: drops
        };
      });

      var whips = [];
      for (var wi = 0; wi < 5; wi++) {
        whips.push({
          ang: rnd() * TAU,
          len: far * (0.72 + rnd() * 0.4),
          curl1: rnd() * 2 - 1,
          curl2: rnd() * 2 - 1,
          phase: rnd() * TAU,
          width: (10 + rnd() * 7) * unit,
          delay: rnd() * 0.12,
          dropR: (5 + rnd() * 5) * unit
        });
      }

      function bez(t, ax, ay, bx, by, cx, cy, dx, dy) {
        var u = 1 - t;
        var a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
        return [a * ax + b * bx + c * cx + d * dx, a * ay + b * by + c * cy + d * dy];
      }
      function bezTan(t, ax, ay, bx, by, cx, cy, dx, dy) {
        var u = 1 - t;
        var a = 3 * u * u, b = 6 * u * t, c = 3 * t * t;
        var x = a * (bx - ax) + b * (cx - bx) + c * (dx - cx);
        var y = a * (by - ay) + b * (cy - by) + c * (dy - cy);
        var l = Math.hypot(x, y) || 1;
        return [x / l, y / l];
      }
      function armCtrl(arm, p) {
        var lift = Math.sin(Math.PI * p);
        var w1 = Math.sin(p * 5.4 * arm.speed + arm.phase) * far * 0.115 * lift +
                 Math.sin(p * 11.3 + arm.phase * 1.7) * far * 0.022 * lift;
        var w2 = Math.cos(p * 4.7 * arm.speed + arm.phase * 0.7) * far * 0.10 * lift +
                 Math.sin(p * 9.1 + arm.phase * 2.3) * far * 0.02 * lift;
        return [
          arm.c1x + arm.px * w1, arm.c1y + arm.py * w1,
          arm.c2x + arm.px * w2, arm.c2y + arm.py * w2
        ];
      }

      // Tapered wet ribbon for thin tendrils
      function drawRibbon(pts, w0, w1, fill, hiColor, hiAlpha) {
        var n = pts.length;
        if (n < 2) return;
        var left = [], right = [], hi = [];
        for (var i = 0; i < n; i++) {
          var prev = pts[Math.max(0, i - 1)];
          var nxt = pts[Math.min(n - 1, i + 1)];
          var tx = nxt[0] - prev[0], ty = nxt[1] - prev[1];
          var tl = Math.hypot(tx, ty) || 1;
          var nx = -ty / tl, ny = tx / tl;
          var t = i / (n - 1);
          var hw = (w0 + (w1 - w0) * Math.pow(t, 0.78)) * 0.5;
          left.push([pts[i][0] + nx * hw, pts[i][1] + ny * hw]);
          right.push([pts[i][0] - nx * hw, pts[i][1] - ny * hw]);
          hi.push([pts[i][0] + nx * hw * 0.52, pts[i][1] + ny * hw * 0.52]);
        }
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.moveTo(left[0][0], left[0][1]);
        for (var a = 1; a < n; a++) ctx.lineTo(left[a][0], left[a][1]);
        for (var b = n - 1; b >= 0; b--) ctx.lineTo(right[b][0], right[b][1]);
        ctx.closePath();
        ctx.fill();
        if (hiAlpha > 0) {
          ctx.strokeStyle = hiColor;
          ctx.globalAlpha = hiAlpha;
          ctx.lineWidth = Math.max(0.6, w0 * 0.16);
          ctx.beginPath();
          ctx.moveTo(hi[1][0], hi[1][1]);
          for (var c = 2; c < n; c++) ctx.lineTo(hi[c][0], hi[c][1]);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      // Glossy black bead: dark sphere, hot specular, teal bounce on the lower edge
      function drawDrop(x, y, r, alpha, rot) {
        if (r < 0.7 || alpha <= 0.02) return;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(x, y);
        ctx.rotate(rot || 0);
        var g = ctx.createRadialGradient(-r * 0.32, -r * 0.36, r * 0.04, 0, 0, r * 1.04);
        g.addColorStop(0, "#1a2b25");
        g.addColorStop(0.36, "#050c09");
        g.addColorStop(1, "#010202");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(0, 0, r, r * 0.86, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = "rgba(230,247,255,0.9)";
        ctx.beginPath();
        ctx.ellipse(-r * 0.34, -r * 0.36, r * 0.2, r * 0.11, -0.55, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = "rgba(64,168,136,0.55)";
        ctx.lineWidth = Math.max(0.6, r * 0.12);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.78, 0.18 * Math.PI, 0.72 * Math.PI);
        ctx.stroke();
        ctx.restore();
      }

      function drawSprite(ctx2, sprite, x, y, rx, ry, rot, alpha) {
        if (rx <= 0 || ry <= 0 || alpha <= 0.01) return;
        ctx2.save();
        ctx2.globalAlpha = alpha;
        ctx2.translate(x, y);
        ctx2.rotate(rot);
        ctx2.scale(rx / 64, ry / 64);
        ctx2.drawImage(sprite, -64, -64);
        ctx2.restore();
      }

      function render(p) {
        var circles = [];
        var tubes = [];
        var gloss = [];
        var armTips = [];
        var topDrops = [];

        // ---- Core symbiote mass: lobed, writhing, spiked ----
        var coreEase = Math.pow(p, 1.32);
        var coreR = far * 1.13 * Math.min(1.065, coreEase * 1.04);
        var wobEnv = Math.min(1, p * 3.2);
        var wobAmp = (0.05 + 0.235 * Math.sin(Math.PI * Math.min(1, p * 1.06))) * wobEnv;
        if (coreR > 2) {
          circles.push({ x: ox, y: oy, r: coreR * 0.56 });
          var lobeCount = 18;
          for (var lj = 0; lj < lobeCount; lj++) {
            var la = (lj / lobeCount) * TAU + 0.13 + p * 0.28;
            var ln = Math.sin(3 * la + 0.8 + p * 5.7) * 0.44 +
                     Math.sin(5 * la - 0.9 - p * 7.2) * 0.29 +
                     Math.sin(8 * la + 1.9 + p * 10.1) * 0.22;
            var spike = Math.pow(Math.max(0, Math.sin(4 * la + 1.1 + p * 7.6)), 5) * 0.85 +
                        Math.pow(Math.max(0, Math.sin(7 * la - 0.6 - p * 9.4)), 8) * 0.5;
            var reach = coreR * (1 + wobAmp * (ln + spike * (1.05 - 0.8 * p)));
            var lr = reach * (0.5 + 0.055 * Math.sin(lj * 2.4 + p * 4.2));
            var ld = Math.max(0, reach - lr);
            var lx = ox + Math.cos(la) * ld, ly = oy + Math.sin(la) * ld;
            circles.push({ x: lx, y: ly, r: lr });
            if (lr > 24 * unit && lj % 4 === 0) {
              gloss.push({ x: lx, y: ly, r: lr, ang: la, kind: "lobe", spec: lj % 8 === 0 });
            }
          }
        }

        // ---- Primary tendril arms with bulbous tips and satellite beads ----
        var reachP = Math.min(1, 1 - Math.pow(1 - p, 2.05));
        for (var ai = 0; ai < arms.length; ai++) {
          var arm = arms[ai];
          var reach = Math.min(1.02, reachP * 1.04);
          if (reach < 0.015) continue;
          var ctrl = armCtrl(arm, p);
          var c1x = ctrl[0], c1y = ctrl[1], c2x = ctrl[2], c2y = ctrl[3];
          var steps = Math.max(10, Math.ceil(reach * 30));
          var lastX = ox, lastY = oy;
          var tubePts = [], tubeR = [];
          for (var si = 0; si <= steps; si++) {
            var s = 0.02 + (reach - 0.02) * (si / steps);
            var pt = bez(s, ox, oy, c1x, c1y, c2x, c2y, arm.ex, arm.ey);
            var taper = Math.pow(1 - s, 1.5);
            var rr = arm.tipR + (arm.baseR - arm.tipR) * taper;
            rr *= 1 + 0.06 * Math.sin(p * 9 + s * 8 + arm.phase);
            tubePts.push(pt);
            tubeR.push(rr);
            lastX = pt[0]; lastY = pt[1];
            if (si % 5 === 1 || si === steps) {
              var tg = bezTan(s, ox, oy, c1x, c1y, c2x, c2y, arm.ex, arm.ey);
              gloss.push({
                x: pt[0], y: pt[1], r: rr, ang: Math.atan2(tg[1], tg[0]),
                kind: "arm", spec: si % 10 === 1
              });
            }
          }
          tubes.push({ pts: tubePts, r: tubeR });
          var tipBulb = arm.tipR * (0.98 + 0.08 * Math.sin(p * 8 + arm.phase));
          circles.push({ x: lastX, y: lastY, r: tipBulb });
          var tan = bezTan(Math.min(1, reach), ox, oy, c1x, c1y, c2x, c2y, arm.ex, arm.ey);
          var satShow = Math.min(1, Math.max(0, (reach - 0.16) * 6));
          if (satShow > 0) {
            for (var di = 0; di < arm.drops.length; di++) {
              var dr = arm.drops[di];
              var aheadDist = far * dr.ahead * (0.35 + 0.65 * reachP) * (1 + 0.25 * Math.sin(p * 5 + dr.ph));
              var sx = lastX + tan[0] * aheadDist - tan[1] * far * dr.side;
              var sy = lastY + tan[1] * aheadDist + tan[0] * far * dr.side;
              var sr = Math.max(8.5 * unit, dr.r * 0.9) * (0.3 + 0.7 * satShow);
              circles.push({ x: sx, y: sy, r: sr });
              topDrops.push({
                x: sx, y: sy, r: sr * 0.92,
                a: Math.min(1, (reach - 0.16) * 14) * (1 - Math.max(0, (p - 0.88) / 0.12)),
                rot: p * 4 + dr.ph
              });
            }
          }
          var midPt = bez(Math.min(1, reach * 0.56), ox, oy, c1x, c1y, c2x, c2y, arm.ex, arm.ey);
          armTips.push({
            x: lastX, y: lastY, midX: midPt[0], midY: midPt[1],
            tan: tan, ctrl: ctrl, arm: arm, reach: reach
          });
        }

        // ---- Draw goo mask (shape -> blur -> threshold = fused liquid) ----
        sctx.setTransform(1, 0, 0, 1, 0, 0);
        sctx.clearRect(0, 0, MW, MH);
        sctx.setTransform(ms, 0, 0, ms, 0, 0);
        sctx.fillStyle = "#ffffff";
        sctx.strokeStyle = "#ffffff";
        sctx.lineCap = "round";
        sctx.lineJoin = "round";
        for (var ci = 0; ci < circles.length; ci++) {
          var cc = circles[ci];
          if (cc.r <= 0.4) continue;
          sctx.beginPath();
          sctx.arc(cc.x, cc.y, cc.r, 0, TAU);
          sctx.fill();
        }
        // Tapered tendril arms as continuous capsule tubes (no bead edges)
        for (var tbi = 0; tbi < tubes.length; tbi++) {
          var tb = tubes[tbi];
          for (var tsi = 0; tsi < tb.pts.length - 1; tsi++) {
            sctx.lineWidth = tb.r[tsi] + tb.r[tsi + 1];
            sctx.beginPath();
            sctx.moveTo(tb.pts[tsi][0], tb.pts[tsi][1]);
            sctx.lineTo(tb.pts[tsi + 1][0], tb.pts[tsi + 1][1]);
            sctx.stroke();
          }
        }
        mctx.setTransform(1, 0, 0, 1, 0, 0);
        mctx.globalCompositeOperation = "source-over";
        mctx.clearRect(0, 0, MW, MH);
        mctx.filter = "blur(" + (blurCss * ms) + "px)";
        mctx.drawImage(shapeCanvas, 0, 0);
        mctx.filter = "none";
        var img = mctx.getImageData(0, 0, MW, MH);
        var px = img.data;
        for (var pi = 3; pi < px.length; pi += 4) {
          var nv = (px[pi] - 84) * 5.5;
          px[pi] = nv <= 0 ? 0 : nv >= 255 ? 255 : nv;
        }
        mctx.putImageData(img, 0, 0);

        // ---- Base page: thin symbiote strands, webs, droplets behind mass ----
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, w, h);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // Web filaments between arms: short elastic silk threads
        for (var fi = 0; fi < armTips.length; fi += 3) {
          var a1 = armTips[fi];
          var a2 = armTips[(fi + 1) % armTips.length];
          if (a1.reach < 0.26 || a2.reach < 0.26) continue;
          var mx = (a1.midX + a2.midX) / 2, my = (a1.midY + a2.midY) / 2;
          var wlen = Math.hypot(a2.midX - a1.midX, a2.midY - a1.midY) || 1;
          if (wlen > far * 0.46 || wlen < 36) continue;
          var sagx = (ox - mx) * 0.16 + Math.sin(p * 5 + fi) * far * 0.012;
          var sagy = (oy - my) * 0.16 + Math.cos(p * 4.7 + fi) * far * 0.012;
          var wpts = [];
          var wnx = -(a2.midY - a1.midY) / wlen, wny = (a2.midX - a1.midX) / wlen;
          var waveAmp = Math.min(38, wlen * 0.075) * Math.sin(Math.PI * Math.min(1, p * 1.3 + 0.2));
          for (var pk = 0; pk <= 14; pk++) {
            var tk = pk / 14, uk = 1 - tk;
            var bx = uk * uk * a1.midX + 2 * uk * tk * (mx + sagx) + tk * tk * a2.midX;
            var by = uk * uk * a1.midY + 2 * uk * tk * (my + sagy) + tk * tk * a2.midY;
            var wav = Math.sin(tk * Math.PI) * Math.sin(tk * 9.2 + fi * 1.7 + p * 4) * waveAmp;
            wpts.push([bx + wnx * wav, by + wny * wav]);
          }
          drawRibbon(wpts, 1.7 * unit, 0.8 * unit, "rgba(4,9,7,0.5)", "rgba(196,232,255,1)", 0.09);
        }

        // Whip tendrils from the origin
        for (var wj = 0; wj < whips.length; wj++) {
          var wh = whips[wj];
          var wp = Math.max(0, Math.min(1, (p - wh.delay) / (1 - wh.delay)));
          if (wp <= 0.02) continue;
          var we = 1 - Math.pow(1 - wp, 1.7);
          var wdx = Math.cos(wh.ang), wdy = Math.sin(wh.ang);
          var wpx = -wdy, wpy = wdx;
          var wl = wh.len * we;
          var curl = Math.sin(wp * 4.2 + wh.phase) * 0.55 + wh.curl1 * 0.45;
          var curl2 = Math.cos(wp * 3.4 + wh.phase * 1.4) * 0.5 + wh.curl2 * 0.4;
          var e0x = ox, e0y = oy;
          var e3x = ox + wdx * wl + wpx * curl * wl * 0.55;
          var e3y = oy + wdy * wl + wpy * curl * wl * 0.55;
          var e1x = ox + wdx * wl * 0.3 + wpx * curl * wl * 0.15;
          var e1y = oy + wdy * wl * 0.3 + wpy * curl * wl * 0.15;
          var e2x = ox + wdx * wl * 0.68 + wpx * curl2 * wl * 0.5;
          var e2y = oy + wdy * wl * 0.68 + wpy * curl2 * wl * 0.5;
          var wpts = [];
          for (var wk = 0; wk <= 16; wk++) {
            wpts.push(bez(wk / 16, e0x, e0y, e1x, e1y, e2x, e2y, e3x, e3y));
          }
          drawRibbon(wpts, wh.width * we + 1.2, 1.5 * unit, "rgba(4,9,7,0.97)", "rgba(190,230,255,1)", 0.27);
          if (wj % 2 === 0 && wp > 0.35) {
            var wtan = bezTan(1, e0x, e0y, e1x, e1y, e2x, e2y, e3x, e3y);
            var gapD = wh.dropR * (2.2 + 1.8 * (wp - 0.35));
            topDrops.push({
              x: e3x + wtan[0] * gapD, y: e3y + wtan[1] * gapD,
              r: wh.dropR * (0.7 + 0.5 * wp),
              a: Math.min(1, (wp - 0.35) * 5) * (1 - Math.max(0, (p - 0.9) / 0.1)),
              rot: wh.phase
            });
          }
        }

        // Fine whipping cilia along each primary arm: curling hooked whips
        for (var ti = 0; ti < armTips.length; ti++) {
          var at = armTips[ti];
          if (at.reach < 0.22 || at.arm.thin) continue;
          var arm2 = at.arm;
          var c1a = at.ctrl[0], c1b = at.ctrl[1], c2a = at.ctrl[2], c2b = at.ctrl[3];
          for (var side = 0; side < (ti % 2 === 0 ? 2 : 1); side++) {
            var s0 = Math.max(0.12, at.reach * (0.5 + side * 0.15));
            var basePt = bez(s0, ox, oy, c1a, c1b, c2a, c2b, arm2.ex, arm2.ey);
            var curlSign = (side === 0 ? arm2.strandCurl : -arm2.strandCurl2) >= 0 ? 1 : -1;
            var len = far * (0.1 + 0.05 * Math.abs(arm2.strandCurl)) * (0.4 + 0.6 * at.reach);
            var severity = 0.6 + 0.5 * Math.abs(Math.sin(p * 4.6 + arm2.twist + side * 1.3));
            var txA = at.tan[0], tyA = at.tan[1];
            var nxA = -tyA * curlSign, nyA = txA * curlSign;
            var e1x = basePt[0] + txA * len * 0.42 + nxA * len * 0.06;
            var e1y = basePt[1] + tyA * len * 0.42 + nyA * len * 0.06;
            var e2x = basePt[0] + txA * len * 0.62 + nxA * len * 0.55 * severity;
            var e2y = basePt[1] + tyA * len * 0.62 + nyA * len * 0.55 * severity;
            var e3x = basePt[0] + txA * len * 0.34 + nxA * len * (0.92 + 0.2 * Math.sin(p * 6.4 + arm2.phase));
            var e3y = basePt[1] + tyA * len * 0.34 + nyA * len * (0.92 + 0.2 * Math.sin(p * 6.4 + arm2.phase));
            var pts = [];
            for (var k = 0; k <= 15; k++) {
              pts.push(bez(k / 15, basePt[0], basePt[1], e1x, e1y, e2x, e2y, e3x, e3y));
            }
            drawRibbon(pts, (8.4 - side * 2.6) * unit, 1.3 * unit,
              "rgba(4,9,7,0.96)", "rgba(205,235,255,1)", 0.24 - side * 0.07);
          }
        }

        // ---- Liquid layer: deep black glass, subsurface teal, wet highlights ----
        lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        lctx.globalCompositeOperation = "source-over";
        lctx.globalAlpha = 1;
        lctx.clearRect(0, 0, w, h);
        lctx.fillStyle = baseGrad;
        lctx.fillRect(0, 0, w, h);

        // subtle teal subsurface bounce near the origin
        lctx.globalCompositeOperation = "screen";
        drawSprite(lctx, tealSprite, ox + far * 0.06, oy + far * 0.08, far * 0.55, far * 0.5, 0.2, 0.22 * Math.min(1, p * 3));

        lctx.globalCompositeOperation = "screen";
        for (var gi = 0; gi < gloss.length; gi++) {
          var gl = gloss[gi];
          var gr = gl.r;
          if (gl.kind === "lobe") {
            // Global light from top-left: soft broad sheen, rare tight hot specular
            drawSprite(lctx, sheenSprite, gl.x - gr * 0.28, gl.y - gr * 0.34, gr * 0.74, gr * 0.36, -0.35, 0.085);
            if (gl.spec) {
              drawSprite(lctx, specSprite, gl.x - gr * 0.42, gl.y - gr * 0.46, gr * 0.13, gr * 0.055, -0.55, 0.42);
            }
          } else {
            // Sleek tube gloss running along the tendril ridge
            lctx.save();
            lctx.translate(gl.x, gl.y);
            lctx.rotate(gl.ang);
            drawSprite(lctx, sheenSprite, 0, -gr * 0.38, Math.max(gr * 0.5, gr * 1.02), gr * 0.24, 0, 0.13);
            if (gl.spec) {
              drawSprite(lctx, specSprite, 0, -gr * 0.48, Math.max(gr * 0.28, gr * 0.58), gr * 0.06, 0, 0.55);
            }
            lctx.restore();
          }
        }
        lctx.globalCompositeOperation = "destination-in";
        lctx.globalAlpha = 1;
        lctx.imageSmoothingEnabled = true;
        lctx.drawImage(maskCanvas, 0, 0, MW, MH, 0, 0, w, h);
        lctx.globalCompositeOperation = "source-over";

        // Composite liquid mass over the page and strands
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.drawImage(liqCanvas, 0, 0, W, H, 0, 0, w, h);

        // ---- Wet rim lighting along the silhouette ----
        function drawRim(offsetX, offsetY, color, alpha) {
          rctx.setTransform(1, 0, 0, 1, 0, 0);
          rctx.globalCompositeOperation = "source-over";
          rctx.clearRect(0, 0, MW, MH);
          rctx.drawImage(maskCanvas, 0, 0);
          rctx.globalCompositeOperation = "destination-out";
          rctx.drawImage(maskCanvas, offsetX, offsetY);
          rctx.globalCompositeOperation = "source-in";
          rctx.fillStyle = color;
          rctx.fillRect(0, 0, MW, MH);
          ctx.globalAlpha = alpha;
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(rimCanvas, 0, 0, MW, MH, 0, 0, w, h);
          ctx.globalAlpha = 1;
        }
        if (p > 0.07) {
          var rimW = Math.max(1, Math.round(3.2 * unit * ms));
          var rimIn = Math.min(1, p * 3.2);
          drawRim(-rimW, -rimW, "rgba(40,150,120,0.9)", 0.52 * rimIn);
          drawRim(rimW, rimW, "rgba(205,235,252,0.9)", 0.23 * rimIn);
        }

        // ---- Glossy beads and droplets on top ----
        for (var dqi = 0; dqi < topDrops.length; dqi++) {
          var dq = topDrops[dqi];
          drawDrop(dq.x, dq.y, dq.r, dq.a, dq.rot);
        }

        // Late frames: guarantee full coverage without erasing gloss
        if (p >= 0.985) {
          ctx.globalCompositeOperation = "destination-over";
          ctx.fillStyle = "#040706";
          ctx.fillRect(0, 0, w, h);
          ctx.globalCompositeOperation = "source-over";
        }
      }

      var startTime = performance.now();
      var raf = 0;
      var done = false;

      function finishNow(apply) {
        if (done) return;
        done = true;
        cancelAnimationFrame(raf);
        if (apply) applyTheme(next);
        canvas.style.transition = "opacity 340ms ease-out";
        requestAnimationFrame(function () { canvas.style.opacity = "0"; });
        var removed = false;
        function remove() {
          if (removed) return;
          removed = true;
          if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
          venomRunning = false;
        }
        canvas.addEventListener("transitionend", remove);
        setTimeout(remove, 440);
      }

      function step(now) {
        if (done) return;
        var t = Math.min(1, (now - startTime) / DURATION);
        try {
          render(t);
        } catch (err) {
          finishNow(true);
          return;
        }
        if (t < 1) raf = requestAnimationFrame(step);
        else finishNow(true);
      }
      raf = requestAnimationFrame(step);
      return true;
    } catch (err) {
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      venomRunning = false;
      return false;
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      if (venomRunning) return;
      var next = rootEl.dataset.theme === "light" ? "dark" : "light";
      if (next === "dark" && !(reduceMotion && reduceMotion.matches)) {
        if (playVenomDark(next)) return;
      }
      switchTheme(next);
    });
  }
  syncThemeToggle();

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.getElementById("navToggle");
  var mainNav = document.getElementById("mainNav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function () {
      var open = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    mainNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mainNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Scroll-reveal animations ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Skill filter ---------- */
  wireFilter("[data-skill-filter]", "[data-skill]", "skill");

  /* ---------- Project filter ---------- */
  wireFilter("[data-project-filter]", "[data-category]", "project");

  function wireFilter(btnSelector, cardSelector, kind) {
    var buttons = document.querySelectorAll(btnSelector);
    var cards = document.querySelectorAll(cardSelector);
    if (!buttons.length || !cards.length) return;
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });
        var filter = btn.getAttribute(
          kind === "skill" ? "data-skill-filter" : "data-project-filter"
        );
        cards.forEach(function (card) {
          var value =
            kind === "skill"
              ? card.getAttribute("data-skill")
              : card.getAttribute("data-category");
          var matches =
            filter === "all" || (value && value.split(" ").indexOf(filter) !== -1);
          card.classList.toggle("is-hidden", !matches);
          if (matches) card.classList.add("visible");
        });
        if (kind === "project") {
          var moreVisible = document.querySelector(".more-projects [data-category]:not(.is-hidden)");
          if (moreVisible) document.querySelector(".more-projects").open = true;
        }
      });
    });
  }

  /* ---------- Active nav link + sliding pill on scroll ---------- */
  var navLinks = document.querySelectorAll("[data-nav]");
  var navPill = document.getElementById("navPill");
  var mobileQuery = window.matchMedia("(max-width: 920px)");

  function movePill(link) {
    if (!navPill) return;
    if (!link || mobileQuery.matches) {
      navPill.classList.remove("visible");
      return;
    }
    navPill.style.left = link.offsetLeft + "px";
    navPill.style.top = link.offsetTop + "px";
    navPill.style.width = link.offsetWidth + "px";
    navPill.style.height = link.offsetHeight + "px";
    navPill.classList.add("visible");
  }

  function setActiveNav(id) {
    var current = null;
    navLinks.forEach(function (link) {
      var isActive = link.getAttribute("href") === "#" + id;
      link.classList.toggle("nav-active", isActive);
      if (isActive) current = link;
    });
    movePill(current);
  }

  function currentActiveLink() {
    return document.querySelector(".main-nav a.nav-active");
  }

  var sections = ["home", "about", "projects", "experience", "skills", "play", "education", "contact"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActiveNav(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach(function (s) { sectionObserver.observe(s); });
  }

  /* Pill follows the hovered link, then slides back to the active section */
  navLinks.forEach(function (link) {
    link.addEventListener("mouseenter", function () { movePill(link); });
    link.addEventListener("mouseleave", function () { movePill(currentActiveLink()); });
  });

  /* Keep the pill aligned on resize / after fonts load */
  window.addEventListener("resize", function () { movePill(currentActiveLink()); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { movePill(currentActiveLink()); });
  }
  window.addEventListener("load", function () { movePill(currentActiveLink()); });

  /* ---------- Copy email ---------- */
  var copyBtn = document.getElementById("copyEmail");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = "gopalgudipati8@gmail.com";
      function done() {
        copyBtn.textContent = "Copied ✓";
        setTimeout(function () { copyBtn.textContent = "Copy"; }, 2000);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done, function () {
          copyBtn.textContent = "Please copy the email link";
        });
      } else {
        var ta = document.createElement("textarea");
        ta.value = email;
        document.body.appendChild(ta);
        ta.select();
        var copied = false;
        try { copied = document.execCommand("copy"); } catch (e) { /* noop */ }
        document.body.removeChild(ta);
        if (copied) done();
        else copyBtn.textContent = "Please copy the email link";
      }
    });
  }

  /* ---------- Reduced motion helper ---------- */
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Hero role typewriter ---------- */
  var typer = document.getElementById("roleTyper");
  if (typer && !reducedMotion.matches) {
    var phrases = ["Backend Developer", "Software Developer", "Full-Stack Developer"];
    var phraseIdx = 0;
    var charIdx = phrases[0].length;
    var deleting = false;
    (function tick() {
      var word = phrases[phraseIdx];
      typer.textContent = word.slice(0, charIdx);
      var delay = deleting ? 38 : 72;
      if (!deleting && charIdx === word.length) { delay = 1700; deleting = true; }
      else if (deleting && charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        delay = 320;
      } else {
        charIdx += deleting ? -1 : 1;
      }
      setTimeout(tick, delay);
    })();
  }

  /* ---------- Scroll progress bar + back-to-top button ---------- */
  var progressBar = document.getElementById("scrollProgress");
  var backTop = document.getElementById("backTop");
  var scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(function () {
      scrollTicking = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      if (progressBar) progressBar.style.width = pct + "%";
      if (backTop) backTop.classList.toggle("show", window.scrollY > 600);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (backTop) {
    backTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
    });
  }

  /* ---------- 3D tilt on cards (fine-pointer devices only) ---------- */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reducedMotion.matches) {
    document.querySelectorAll(".project-card, .skill-card, .mini-card, .edu-card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          "perspective(900px) rotateX(" + (py * -5).toFixed(2) + "deg) rotateY(" + (px * 5).toFixed(2) + "deg) translateY(-3px)";
      });
      card.addEventListener("mouseleave", function () { card.style.transform = ""; });
    });
  }

  /* ---------- Cyber-Heist teaser: 60-second puzzle blitz (client-side demo) ----------
     The real game validates server-side and never sends/stores the answer,
     this teaser is purely for play, generated and checked in the browser. */
  var gameCard = document.getElementById("gameCard");
  if (gameCard) {
    var el = {
      score: document.getElementById("gameScore"),
      solved: document.getElementById("gameSolved"),
      streak: document.getElementById("gameStreak"),
      clock: document.getElementById("gameClock"),
      bar: document.getElementById("gameTimerBar"),
      type: document.getElementById("gameType"),
      prompt: document.getElementById("gamePrompt"),
      hint: document.getElementById("gameHint"),
      form: document.getElementById("gameForm"),
      answer: document.getElementById("gameAnswer"),
      submit: document.getElementById("gameSubmit"),
      feedback: document.getElementById("gameFeedback"),
      start: document.getElementById("gameStart")
    };
    var WORDS = ["JAVA", "CYBER", "SECRET", "PUZZLE", "CIPHER", "HEIST", "SIGNAL", "VECTOR", "MATRIX"];
    var state = { playing: false, timeLeft: 60, timerId: null, score: 0, solved: 0, streak: 0, lastType: "", current: null };

    function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
    function scramble(s) {
      var guard = 0, out = s;
      while (out === s && guard < 12) {
        var a = s.split("");
        for (var i = a.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        out = a.join("");
        guard++;
      }
      return out;
    }

    function makePuzzle() {
      var types = ["cipher", "sequence", "anagram", "arithmetic"], type, guard = 0;
      do { type = pick(types); guard++; } while (type === state.lastType && guard < 8);
      state.lastType = type;

      if (type === "cipher") {
        var word = pick(WORDS), shift = rand(2, 8);
        var enc = word.split("").map(function (ch) {
          return String.fromCharCode(((ch.charCodeAt(0) - 65 + shift) % 26) + 65);
        }).join(" ");
        return {
          type: "Cipher · decode the word",
          prompt: enc,
          hint: "Caesar cipher, each letter shifted forward by " + shift + ".",
          answer: word.toLowerCase()
        };
      }
      if (type === "sequence") {
        var kind = rand(0, 2), start = rand(2, 12), terms = [], answer;
        if (kind === 0) {
          var step = rand(2, 9);
          for (var i = 0; i < 4; i++) terms.push(start + i * step);
          answer = String(start + 4 * step);
        } else if (kind === 1) {
          var mult = rand(2, 3), v = start;
          for (var j = 0; j < 4; j++) { terms.push(v); v *= mult; }
          answer = String(v);
        } else {
          for (var k = 0; k < 4; k++) terms.push(start + k * k);
          answer = String(start + 16);
        }
        return { type: "Sequence · what's next?", prompt: terms.join(", ") + ", ?", hint: "Look for steady addition, multiplication, or squares.", answer: answer };
      }
      if (type === "anagram") {
        var w = pick(WORDS);
        return { type: "Anagram · unscramble it", prompt: scramble(w), hint: "Letters are shuffled, think like a hacker.", answer: w.toLowerCase() };
      }
      var a = rand(3, 19), b = rand(3, 14);
      if (rand(0, 1) === 0) {
        return { type: "Arithmetic · missing number", prompt: a + " + ? = " + (a + b), hint: "Simple addition.", answer: String(b) };
      }
      return { type: "Arithmetic · missing number", prompt: b + " × ? = " + (a * b), hint: "Think times tables.", answer: String(a) };
    }

    function renderStats() {
      el.score.textContent = String(state.score);
      el.solved.textContent = String(state.solved);
      el.streak.textContent = String(state.streak);
      el.clock.textContent = String(state.timeLeft);
      el.bar.style.width = (state.timeLeft / 60) * 100 + "%";
    }
    function setFeedback(text, kind) {
      el.feedback.textContent = text;
      el.feedback.className = "game-feedback" + (kind ? " " + kind : "");
    }
    function nextPuzzle() {
      if (!state.playing) return;
      state.current = makePuzzle();
      el.type.textContent = state.current.type;
      el.prompt.textContent = state.current.prompt;
      el.hint.textContent = state.current.hint;
      el.answer.value = "";
      el.answer.focus({ preventScroll: true });
    }
    function endGame() {
      state.playing = false;
      if (state.timerId) clearInterval(state.timerId);
      state.timerId = null;
      el.answer.disabled = true;
      el.submit.disabled = true;
      el.start.disabled = false;
      el.start.textContent = "Play Again (60s Blitz)";
      el.type.textContent = "Blitz complete";
      el.prompt.textContent = state.score + " XP · " + state.solved + " solved";
      el.hint.textContent = "Nice run. The full game adds progression, bosses, duels and tournaments.";
      setFeedback("Time! " + state.solved + " puzzle" + (state.solved === 1 ? "" : "s") + " cracked. Try the live game for the real leaderboard.", "good");
      renderStats();
    }
    function startGame() {
      state.playing = true; state.timeLeft = 60; state.score = 0; state.solved = 0; state.streak = 0; state.lastType = "";
      el.answer.disabled = false;
      el.submit.disabled = false;
      el.start.disabled = true;
      el.start.textContent = "Blitz running…";
      renderStats();
      nextPuzzle();
      setFeedback("Go! Wrong answers reset your streak. Streaks pay bonus XP.", null);
      if (state.timerId) clearInterval(state.timerId);
      state.timerId = setInterval(function () {
        state.timeLeft -= 1;
        if (state.timeLeft <= 0) { state.timeLeft = 0; renderStats(); endGame(); return; }
        renderStats();
      }, 1000);
    }

    el.start.addEventListener("click", startGame);
    el.form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!state.playing || !state.current) return;
      var guess = el.answer.value.trim().toLowerCase();
      if (!guess) return;
      if (guess === state.current.answer) {
        state.streak += 1;
        var gained = 100 + (state.streak - 1) * 25;
        state.score += gained;
        state.solved += 1;
        setFeedback("Solved! +" + gained + " XP" + (state.streak > 1 ? " · streak ×" + state.streak : ""), "good");
        renderStats();
        setTimeout(nextPuzzle, 650);
      } else {
        state.streak = 0;
        setFeedback("Not quite, streak reset. Check the hint and try again.", "bad");
        renderStats();
        gameCard.classList.remove("game-shake");
        void gameCard.offsetWidth; // restart CSS animation
        gameCard.classList.add("game-shake");
        el.answer.select();
      }
    });
    renderStats();
  }

  /* ---------- Hire-me contact form (mailto composer, no backend) ---------- */
  var hireForm = document.getElementById("hireForm");
  if (hireForm) {
    hireForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("hireName").value.trim();
      var email = document.getElementById("hireEmail").value.trim();
      var subject = document.getElementById("hireSubject").value.trim() || "Hello Gopal, from your portfolio";
      var message = document.getElementById("hireMessage").value.trim();
      var body = message + "\n\n" + name + " (" + email + ")";
      var note = document.getElementById("hireNote");
      window.location.href =
        "mailto:gopalgudipati8@gmail.com?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);
      if (note) note.textContent = "Opening your mail app with the message prefilled…";
    });
  }

  /* ---------- GitHub activity strip (live API, static HTML fallback) ---------- */
  var activityList = document.getElementById("activityList");
  if (activityList && window.fetch) {
    var LANG_COLORS = { Java: "#b07219", TypeScript: "#3178c6", JavaScript: "#e8d44d", HTML: "#e34c26", CSS: "#a074c4", Python: "#3572a5", Shell: "#89e051", Vue: "#41b883" };
    function relativeTime(iso) {
      var secs = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
      if (secs < 3600) return Math.max(1, Math.floor(secs / 60)) + "m ago";
      if (secs < 86400) return Math.floor(secs / 3600) + "h ago";
      var days = Math.floor(secs / 86400);
      if (days < 30) return days + (days === 1 ? " day ago" : " days ago");
      return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    }
    var ctrl = "AbortController" in window ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 6000) : null;
    fetch("https://api.github.com/users/GOPAL715/repos?per_page=30&sort=pushed&direction=desc", { signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (repos) {
        if (timer) clearTimeout(timer);
        var fresh = repos.filter(function (repo) { return repo.name !== "GOPAL715" && repo.name !== "demo" && !repo.fork; }).slice(0, 4);
        if (!fresh.length) return;
        activityList.textContent = "";
        fresh.forEach(function (repo) {
          var li = document.createElement("li");
          if (repo.language) {
            var dot = document.createElement("span");
            dot.className = "activity-dot";
            dot.style.background = LANG_COLORS[repo.language] || "#8b949e";
            dot.setAttribute("aria-hidden", "true");
            li.appendChild(dot);
          }
          var a = document.createElement("a");
          a.href = repo.html_url;
          a.target = "_blank";
          a.rel = "noopener";
          a.textContent = repo.name;
          li.appendChild(a);
          li.appendChild(document.createTextNode(" pushed "));
          var time = document.createElement("time");
          time.dateTime = repo.pushed_at;
          time.textContent = relativeTime(repo.pushed_at);
          li.appendChild(time);
          activityList.appendChild(li);
        });
      })
      .catch(function () { /* keep the static fallback items already in the HTML */ });
  }

  /* ---------- PWA service worker ---------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* offline cache is progressive enhancement */ });
    });
  }
})();
