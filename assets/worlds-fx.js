/* puretk.com.sa — living worlds (8 Dec 2026). Each model keeps a quiet life of its own:
   the camera records, the rocket burns and smokes, the AI module thinks, the 11 قلم studio paints.
   Lights are drawn on a canvas over each model (800 x 800, the image's own coordinates).
   Only the world in front animates; nothing runs off screen or in a hidden tab. Reduced motion: still models. */
(function () {
  'use strict';
  var doc = document, hero = doc.querySelector('.worlds');
  if (!hero || !window.requestAnimationFrame) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var items = [].slice.call(hero.querySelectorAll('.w-item'));
  var active = 0, onScreen = true, t0 = performance.now(), since = {};

  var layer = function (li) {
    var c = doc.createElement('canvas');
    c.className = 'w-fx'; c.width = 800; c.height = 800; c.setAttribute('aria-hidden', 'true');
    li.appendChild(c);
    return c.getContext('2d');
  };
  var glow = function (x, cx, cy, r, rgb, a) {
    if (a <= 0.003 || r <= 0) return;
    var g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, 'rgba(' + rgb + ',' + a.toFixed(3) + ')');
    g.addColorStop(0.35, 'rgba(' + rgb + ',' + (a * 0.45).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 6.2832); x.fill();
  };
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var on = function (t, a, b, s) { s = s || 0.06; return clamp((t - a) / s) * clamp((b - t) / s); };
  var rnd = function (seed) { var s = Math.sin(seed * 12.9898) * 43758.5453; return s - Math.floor(s); };
  var quad = function (x, p) { x.beginPath(); x.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) x.lineTo(p[i][0], p[i][1]); x.closePath(); };

  var scenes = {};

  /* ---------- media · the camera is recording ---------- */
  scenes.media = function (li) {
    var x = layer(li), P = 6;
    var screen = [[522, 64], [664, 50], [660, 160], [518, 168]];
    return function (t) {
      var k = t % P;
      x.clearRect(0, 0, 800, 800);
      /* the tally lamp: recording */
      var rec = 0.55 + 0.45 * (Math.sin(t * 4.2) > -0.2 ? 1 : 0.15);
      glow(x, 437, 218, 34, '255,40,30', 0.75 * rec);
      glow(x, 437, 216, 10, '255,200,190', 0.9 * rec);
      /* the monitor plays: a slow light passes over the frame */
      x.save(); quad(x, screen); x.clip();
      var sx = 470 + ((t * 70) % 260);
      var g = x.createLinearGradient(sx - 40, 0, sx + 40, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.22)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(470, 40, 260, 140);
      x.fillStyle = 'rgba(120,170,255,' + (0.06 + 0.05 * Math.sin(t * 1.7)).toFixed(3) + ')'; x.fillRect(470, 40, 260, 140);
      x.restore();
      /* the lens: a glint travels round the glass, the iris breathes */
      var a = t * 1.3;
      glow(x, 582 + Math.cos(a) * 26, 330 + Math.sin(a) * 26, 13, '255,255,255', 0.75);
      glow(x, 582, 332, 30, '140,190,255', 0.12 + 0.08 * Math.sin(t * 2));
      /* every take ends with a clap */
      var c = k > 5.1 ? Math.exp(-(k - 5.1) * 9) : 0;
      if (c > 0.02) { glow(x, 552, 525, 80 * (0.6 + c), '255,255,255', 0.9 * c); }
    };
  };

  /* ---------- launch · the rocket burns ---------- */
  scenes.launch = function (li) {
    var x = layer(li);
    var puffs = [];
    for (var i = 0; i < 16; i++) puffs.push({ s: rnd(i + 1), d: rnd(i + 7) < 0.5 ? -1 : 1, o: i / 16 });
    return function (t) {
      x.clearRect(0, 0, 800, 800);
      /* smoke drifts out from the pad */
      puffs.forEach(function (p, i) {
        var life = 3.2, u = ((t / life) + p.o) % 1;
        var cx = 360 + p.d * (20 + u * (90 + p.s * 140)), cy = 612 - u * (10 + p.s * 30) + Math.sin(t + i) * 3;
        var r = 18 + u * (40 + p.s * 30), a = 0.42 * Math.sin(u * Math.PI);
        x.fillStyle = 'rgba(236,238,242,' + a.toFixed(3) + ')';
        x.beginPath(); x.arc(cx, cy, r, 0, 6.2832); x.fill();
      });
      /* the flame flickers */
      var f = 0.75 + 0.25 * Math.sin(t * 31) * Math.sin(t * 17.3) + 0.12 * Math.sin(t * 7);
      var len = 96 + 26 * f, w = 19 + 4 * Math.sin(t * 23);
      x.save(); x.globalCompositeOperation = 'lighter';
      var g = x.createLinearGradient(0, 492, 0, 492 + len);
      g.addColorStop(0, 'rgba(255,255,240,0.95)'); g.addColorStop(0.3, 'rgba(255,214,90,0.85)');
      g.addColorStop(0.7, 'rgba(255,120,30,0.5)'); g.addColorStop(1, 'rgba(255,80,20,0)');
      x.fillStyle = g; x.beginPath();
      x.moveTo(360 - w, 492);
      x.bezierCurveTo(360 - w * 1.1, 492 + len * 0.45, 360 - 4, 492 + len * 0.85, 360, 492 + len);
      x.bezierCurveTo(360 + 4, 492 + len * 0.85, 360 + w * 1.1, 492 + len * 0.45, 360 + w, 492);
      x.closePath(); x.fill();
      glow(x, 360, 600, 150, '255,140,40', 0.28 + 0.12 * f);
      glow(x, 360, 500, 40, '255,250,220', 0.7);
      x.restore();
      /* the tower: a beacon blinks, its deck lights shimmer */
      glow(x, 507, 120, 22, '255,40,30', on(t % 1.4, 0, 0.5, 0.05));
      glow(x, 466, 196, 16, '255,210,120', 0.5 + 0.15 * Math.sin(t * 5));
      glow(x, 468, 318, 16, '255,210,120', 0.5 + 0.15 * Math.sin(t * 5 + 2));
    };
  };

  /* ---------- ai · the module thinks ---------- */
  scenes.ai = function (li) {
    var x = layer(li), img = li.querySelector('img'), mask = null;
    var build = function () {
      try {
        var m = doc.createElement('canvas'); m.width = m.height = 800;
        var c = m.getContext('2d'); c.drawImage(img, 0, 0, 800, 800);
        var d = c.getImageData(0, 0, 800, 800), p = d.data;
        for (var i = 0; i < p.length; i += 4) {
          var y = (i / 4) / 800 | 0, b = p[i + 2], r = p[i];
          var trace = y > 470 && b > 150 && b - r > 70;
          p[i] = p[i + 1] = p[i + 2] = 255; p[i + 3] = trace ? 255 : 0;
        }
        c.putImageData(d, 0, 0); mask = m;
      } catch (e) { mask = null; }
    };
    if (img.complete && img.naturalWidth) build(); else img.addEventListener('load', build);
    var tmp = doc.createElement('canvas'); tmp.width = tmp.height = 800; var tx = tmp.getContext('2d');
    var rows = []; for (var r = 0; r < 8; r++) rows.push(215 + r * 34.5);
    return function (t) {
      x.clearRect(0, 0, 800, 800);
      /* status lights run down the rack */
      rows.forEach(function (y, i) {
        for (var j = 0; j < 3; j++) {
          var on1 = rnd(Math.floor(t * 6) + i * 3 + j) > 0.45;
          glow(x, 425 + j * 8, y, 6, (i + j) % 5 ? '90,160,255' : '80,230,150', on1 ? 0.95 : 0.15);
        }
      });
      /* thoughts travel along the traces into the chip */
      if (mask) {
        tx.clearRect(0, 0, 800, 800);
        for (var w = 0; w < 3; w++) {
          var rr = 420 - ((t * 140 + w * 140) % 420);
          var g = tx.createRadialGradient(530, 565, Math.max(0, rr - 28), 530, 565, rr + 28);
          g.addColorStop(0, 'rgba(120,190,255,0)'); g.addColorStop(0.5, 'rgba(150,210,255,1)'); g.addColorStop(1, 'rgba(120,190,255,0)');
          tx.fillStyle = g; tx.fillRect(0, 0, 800, 800);
        }
        tx.globalCompositeOperation = 'destination-in'; tx.drawImage(mask, 0, 0); tx.globalCompositeOperation = 'source-over';
        x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.9; x.drawImage(tmp, 0, 0); x.restore();
      }
      /* the chip glows with each arrival */
      var beat = 0.5 + 0.5 * Math.sin(t * 2.6);
      glow(x, 530, 560, 120, '60,130,255', 0.18 + 0.22 * beat);
      glow(x, 530, 556, 40, '170,215,255', 0.25 + 0.3 * beat);
    };
  };

  /* ---------- pen · the 11 قلم studio paints ---------- */
  scenes.pen = function (li) {
    var x = layer(li), P = 4.6;
    var canvasQ = [[215, 140], [508, 132], [505, 352], [218, 362]];
    return function (t) {
      var k = t % P;
      x.clearRect(0, 0, 800, 800);
      /* the spotlight hums, and now and then flickers */
      var fl = (t % 7 > 6.55 && t % 7 < 6.7) ? 0.25 : 1;
      var s = (0.8 + 0.2 * Math.sin(t * 9) * Math.sin(t * 3.1)) * fl;
      x.save(); x.globalCompositeOperation = 'lighter';
      glow(x, 590, 118, 46, '255,220,160', 0.75 * s);
      var g = x.createLinearGradient(580, 120, 330, 260);
      g.addColorStop(0, 'rgba(255,215,150,' + (0.32 * s).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,215,150,0)');
      x.fillStyle = g; x.beginPath(); x.moveTo(565, 95); x.lineTo(600, 150); x.lineTo(470, 380); x.lineTo(240, 330); x.lineTo(230, 140); x.closePath(); x.fill();
      x.restore();
      /* a light passes across the canvas */
      var u = (t % 6) / 6;
      x.save(); quad(x, canvasQ); x.clip();
      var cx = 180 + u * 380;
      var sh = x.createLinearGradient(cx - 50, 120, cx + 50, 360);
      sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,0.28)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = sh; x.fillRect(200, 120, 320, 260); x.restore();
      /* the film reel turns */
      if (x.createConicGradient) {
        x.save(); x.beginPath(); x.arc(155, 425, 66, 0, 6.2832); x.clip();
        var cg = x.createConicGradient(t * 2.2, 155, 425);
        cg.addColorStop(0, 'rgba(255,255,255,0.22)'); cg.addColorStop(0.08, 'rgba(255,255,255,0)');
        cg.addColorStop(0.5, 'rgba(255,255,255,0.18)'); cg.addColorStop(0.58, 'rgba(255,255,255,0)'); cg.addColorStop(1, 'rgba(255,255,255,0.22)');
        x.fillStyle = cg; x.fillRect(80, 350, 150, 150); x.restore();
      }
      /* an ink drop gathers on the nib, falls and spreads */
      var nx = 372, ny = 598, fy = 644;
      if (k < 2.2) {
        var r = 1.5 + 3.5 * clamp(k / 2.2);
        x.fillStyle = '#111'; x.beginPath(); x.arc(nx, ny + r * 0.6, r, 0, 6.2832); x.fill();
        glow(x, nx - r * 0.35, ny + r * 0.3, r * 0.6, '255,255,255', 0.5);
      } else if (k < 2.55) {
        var q = (k - 2.2) / 0.35, y = ny + 3 + (fy - ny) * q * q;
        x.fillStyle = '#111'; x.beginPath(); x.ellipse(nx, y, 4, 5.5, 0, 0, 6.2832); x.fill();
      } else if (k < 3.6) {
        var v = (k - 2.55) / 1.05;
        x.strokeStyle = 'rgba(17,17,17,' + (0.8 * (1 - v)).toFixed(3) + ')'; x.lineWidth = 2;
        x.beginPath(); x.ellipse(nx, fy, 4 + 18 * v, 1.5 + 5 * v, 0, 0, 6.2832); x.stroke();
        x.fillStyle = 'rgba(17,17,17,' + (0.85 * (1 - v * 0.6)).toFixed(3) + ')';
        x.beginPath(); x.ellipse(nx, fy, 5, 2, 0, 0, 6.2832); x.fill();
      }
      /* the red lid of the inkwell catches the light */
      glow(x, 672, 330, 16, '255,120,100', 0.25 + 0.15 * Math.sin(t * 2.2));
    };
  };

  var run = items.map(function (li) { var k = li.getAttribute('data-k'); return scenes[k] ? scenes[k](li) : null; });
  window.addEventListener('worlds:select', function (e) {
    active = e.detail; since[active] = performance.now();
    items.forEach(function (li, i) { if (i !== active) { var c = li.querySelector('canvas.w-fx'); if (c) c.getContext('2d').clearRect(0, 0, 800, 800); } });
  });
  var tick = function (now) {
    requestAnimationFrame(tick);
    if (!onScreen || doc.hidden) return;
    var f = run[active];
    if (f) f((now - (since[active] || t0)) / 1000);
  };
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; }).observe(hero);
  requestAnimationFrame(tick);
})();
