/* puretk.com.sa — home scroll (28 Dec 2026).
   1) The three tracks share one pinned stage on wide screens: the scroll crosses from world to world,
      the services of each track arrive one by one and the model drifts with the scroll.
   2) The way-we-work line fills from carbon to spark as it passes.
   3) The header takes the colours of whatever world is under it.
   No script, narrow screens or reduced motion: plain stacked sections, everything visible. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, win = window;
  var reduce = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wide = win.matchMedia('(min-width: 901px)');
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var HEAD = 84;

  var TONES = {
    carbon: { bg: '#121416', fg: '#FBFAF7', acc: '#F09C17', light: false },
    graphite: { bg: '#24272A', fg: '#FBFAF7', acc: '#F09C17', light: false },
    diamond: { bg: '#F6F3EC', fg: '#121416', acc: '#F09C17', light: true },
    pen: { bg: '#F3EFE7', fg: '#1C1C1C', acc: '#F09C17', light: true }
  };

  /* ---------- tracks ---------- */
  var tw = doc.querySelector('.tw');
  var scenes = tw ? [].slice.call(tw.querySelectorAll('.tw-scene')) : [];
  var rail = tw ? [].slice.call(tw.querySelectorAll('.tw-rail a')) : [];
  var N = scenes.length, pinned = false, active = 0, W = 0.2;

  var setPinned = function () {
    var on = !!tw && !reduce && wide.matches;
    if (on === pinned) return;
    pinned = on;
    tw.classList.toggle('is-pinned', on);
    tw.style.setProperty('--n', N);
    scenes.forEach(function (s) { ['--o', '--c', '--t'].forEach(function (k) { s.style.removeProperty(k); }); s.classList.remove('is-off'); });
  };
  var stepPx = function () { return (tw.offsetHeight - win.innerHeight) / N; };
  var progress = function () {
    var r = tw.getBoundingClientRect();
    var run = tw.offsetHeight - win.innerHeight;
    return run > 0 ? Math.max(0, Math.min(N - 0.0001, (-r.top / run) * N)) : 0;
  };
  var paintTracks = function () {
    if (!pinned) return;
    var p = progress();
    scenes.forEach(function (s, i) {
      /* the next world covers the last one: its colour arrives first, then its words */
      var d = p - i, o, c;
      if (d < 0) { var e = i === 0 ? 1 : clamp(1 + d / W); o = clamp(e * 1.7); c = clamp((e - 0.55) / 0.45); }
      else if (d > 1) { o = i === N - 1 ? 1 : 0; c = o; }
      else { o = 1; c = i < N - 1 && d > 1 - W ? clamp(1 - (d - (1 - W)) / (W * 0.45)) : 1; }
      s.style.setProperty('--o', o.toFixed(3));
      s.style.setProperty('--c', c.toFixed(3));
      s.style.setProperty('--t', clamp(d / 0.75).toFixed(3));
      s.classList.toggle('is-off', o <= 0.001);
    });
    var a = Math.min(N - 1, Math.floor(p + W * 0.5));
    if (a !== active) { active = a; }
    rail.forEach(function (r, i) { r.classList.toggle('is-on', i === active); });
    var t = TONES[scenes[active].getAttribute('data-tone')];
    if (t) tw.style.setProperty('--r-fg', t.fg);
  };
  if (tw) {
    rail.forEach(function (r, i) {
      r.addEventListener('click', function (e) {
        if (!pinned) return;
        e.preventDefault();
        var top = tw.getBoundingClientRect().top + win.scrollY + stepPx() * (i + 0.02);
        win.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    /* keyboard: a focused link inside a hidden world brings its world to the front */
    tw.addEventListener('focusin', function (e) {
      if (!pinned) return;
      var s = e.target.closest('.tw-scene'); if (!s) return;
      var i = scenes.indexOf(s); if (i === active) return;
      win.scrollTo({ top: tw.getBoundingClientRect().top + win.scrollY + stepPx() * (i + 0.5), behavior: 'auto' });
    });
  }

  /* ---------- the way we work ---------- */
  var refine = doc.querySelector('.refine');
  var steps = refine ? [].slice.call(refine.querySelectorAll('.refine-step')) : [];
  var paintRefine = function () {
    if (!refine) return;
    if (reduce) { refine.style.setProperty('--rp', 1); steps.forEach(function (s) { s.classList.add('is-lit'); }); return; }
    var r = refine.getBoundingClientRect(), vh = win.innerHeight;
    var p = clamp((vh * 0.85 - r.top) / (r.height * 0.75));
    refine.style.setProperty('--rp', p.toFixed(3));
    steps.forEach(function (s, i) { s.classList.toggle('is-lit', p >= (i + 0.15) / steps.length); });
  };

  /* ---------- 11 قلم drift ---------- */
  var pen = doc.querySelector('.penw');
  var paintPen = function () {
    if (!pen || reduce) return;
    var r = pen.getBoundingClientRect(), vh = win.innerHeight;
    pen.style.setProperty('--pp', clamp((vh - r.top) / (vh + r.height)).toFixed(3));
  };

  /* ---------- track pages: the model drifts with the scroll ---------- */
  var figs = [].slice.call(doc.querySelectorAll('.trk-fig'));
  var paintFigs = function () {
    if (reduce) return;
    figs.forEach(function (f) { var r = f.getBoundingClientRect(), vh = win.innerHeight; f.style.setProperty('--pp', clamp((vh - r.top) / (vh + r.height)).toFixed(3)); });
  };

  /* ---------- header tone ---------- */
  var zones = [].slice.call(doc.querySelectorAll('main [data-tone]')).filter(function (z) { return !z.classList.contains('tw-scene'); });
  var hero = doc.querySelector('.worlds');
  var applyTone = function (name) {
    if (!name) { root.classList.remove('h-on', 'h-light', 'h-dark'); return; }
    var t = TONES[name]; if (!t) return;
    root.style.setProperty('--h-bg', t.bg); root.style.setProperty('--h-fg', t.fg); root.style.setProperty('--h-acc', t.acc);
    root.classList.add('h-on');
    root.classList.toggle('h-light', t.light); root.classList.toggle('h-dark', !t.light);
  };
  var paintHeader = function () {
    var y = HEAD - 1, name = null;
    if (hero && hero.getBoundingClientRect().bottom > y) { applyTone(null); return; }
    if (!hero && zones[0] && zones[0].getBoundingClientRect().top > y) { applyTone(zones[0].getAttribute('data-tone')); return; }
    if (tw) {
      var r = tw.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) {
        if (pinned) name = scenes[active].getAttribute('data-tone');
        else scenes.forEach(function (s) { var q = s.getBoundingClientRect(); if (q.top <= y && q.bottom > y) name = s.getAttribute('data-tone'); });
      }
    }
    if (!name) zones.forEach(function (z) { var q = z.getBoundingClientRect(); if (q.top <= y && q.bottom > y) name = z.getAttribute('data-tone'); });
    if (!name && doc.querySelector('.site-footer') && doc.querySelector('.site-footer').getBoundingClientRect().top <= y) name = 'carbon';
    applyTone(name);
  };

  var queued = false;
  var frame = function () { queued = false; paintTracks(); paintRefine(); paintPen(); paintFigs(); paintHeader(); };
  var ask = function () { if (!queued) { queued = true; win.requestAnimationFrame(frame); } };
  setPinned();
  win.addEventListener('scroll', ask, { passive: true });
  win.addEventListener('resize', function () { setPinned(); ask(); });
  if (wide.addEventListener) wide.addEventListener('change', function () { setPinned(); ask(); });
  frame();
})();
