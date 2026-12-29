/* 内页里的几样小东西：随笔旁边的纸山、会动的项目线稿、看截图的放大镜、划线。
   都用首页那套语言：平时是平的，碰到才起来；正文的字、行宽、行高一点不动。 */
window.Inside = function (opt) {
  var root = opt.root, still = opt.still, narrow = opt.narrow, touch = opt.touch, SH = window.SHAPE;
  var $ = function (s, r) { return r.querySelector(s); }, all = function (s, r) { return [].slice.call(r.querySelectorAll(s)); };
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function smooth(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function seedOf(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  function rnd(a) { return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function rgb(c) { return 'rgb(' + c.map(Math.round).join(',') + ')'; }
  function blend(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); }
  function onTop(el) { var L = el.closest('.layer'); return L && !L.inert && L.style.visibility !== 'hidden'; }

  /* ---------- 纸山：每篇随笔一座，形状由这篇的名字长出来；读一段，长一层，读完插一面小旗 ---------- */
  var RAMPS = [['#5B6A58', '#7C8D78', '#C9C8AF', '#F1EADD'], ['#18424D', '#3E7683', '#C2CDC4', '#F1EADD'], ['#A9421F', '#D07A4E', '#EACDAE', '#F6EEDF'], ['#B9822A', '#DFAC46', '#EFD9A2', '#F6EEDF'], ['#7C8D78', '#A9B49E', '#DCD8C2', '#F7F1E6']].map(function (r) { return r.map(hex); });
  var M = 72;
  function mountain(seed, ramp, N) { // N 圈等高线，每圈 M 个点，随便哪两座都能一点点变过去
    var r = rnd(seed), a = [], k, i, j, px = (r() - .5) * 62, py = -8 - r() * 26, pw = .72 + r() * .5, wide = .92 + r() * .26, tw = (r() - .5) * 1.6, rings = [];
    for (k = 2; k < 7; k++) a.push([k, (r() - .5) * .62 / Math.pow(k, .8), r() * 6.28]);
    for (i = 0; i < N; i++) { var t = i / (N - 1), R = 128 - 117 * Math.pow(t, pw), p = [];
      for (j = 0; j < M; j++) { var th = j / M * 6.2832, w = 1; a.forEach(function (b) { w += b[1] * Math.cos(b[0] * th + b[2] + t * tw) * (1 - t * .4); }); p.push([px * t + Math.cos(th) * R * w * 1.1 * wide, py * t + Math.sin(th) * R * w * .92 / wide]); }
      rings.push(p); }
    var far = 0; rings.forEach(function (p) { p.forEach(function (q) { far = Math.max(far, Math.hypot(q[0], q[1])); }); }); far = Math.min(1.12, 148 / far); rings.forEach(function (p) { p.forEach(function (q) { q[0] *= far; q[1] *= far; }); }); // 怎么转都不出画布
    return { rings: rings, ramp: RAMPS[ramp], h: (7.5 + r() * 3.5) * 13 / N };
  }
  function Hill(btn, id) {
    var N = 13, cv = $('canvas', btn), g = cv.getContext('2d', { willReadFrequently: true }) /* 画布小、一帧多笔，用处理器画更稳 */, n = 0, cur = mountain(seedOf(id), 0, N), old = cur, W = 0, H = 0, dpr = 1, queued = 0;
    var tip = [0, 0], grow = Spring(0, .7, dirty), morph = Spring(1, .6, dirty), yaw = Spring(0, .7, dirty), lx = Spring(0, .55, dirty), ly = Spring(0, .55, dirty), flag = Spring(0, .5, dirty);
    function dirty() { if (!queued) queued = requestAnimationFrame(draw); }
    function size() { W = btn.clientWidth; H = btn.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr; dirty(); }
    function draw() {
      queued = 0; if (!W || !btn.isConnected) return;
      var m = morph.x, G = grow.x * N, up = clamp(grow.x), tilt = .16 + .84 * smooth(up * 1.15), fi = tilt * .98, cy = Math.cos(fi), cz = Math.sin(fi), A = yaw.x, ca = Math.cos(A), sa = Math.sin(A), s = Math.min(W / 330, H / 300) * .94, h = mix(old.h, cur.h, m) * 1.12;
      var ox = W / 2, oy = H * mix(.52, .70, tilt), i, j;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = 'round';
      function path(i, z) { // 越往上，越跟着指针歪过去
        var a = old.rings[i], b = cur.rings[i], t = i / (N - 1), k = Math.pow(t, 1.4), dx = lx.x * k, dy = ly.x * k; g.beginPath();
        for (j = 0; j < M; j++) { var x = mix(a[j][0], b[j][0], m) + dx, y = mix(a[j][1], b[j][1], m) + dy, X = x * ca - y * sa, Y = x * sa + y * ca; X = ox + X * s; Y = oy + (Y * cy - z * cz) * s; j ? g.lineTo(X, Y) : g.moveTo(X, Y); }
        g.closePath();
      }
      function tone(t) { var a = old.ramp, b = cur.ramp, q = t * 3, k = Math.min(2, q | 0), f = q - k; return blend(blend(a[k], a[k + 1], f), blend(b[k], b[k + 1], f), m); }
      var z = 0; for (i = 0; i < N; i++) {
        var r = smooth(G - i), t = i / (N - 1); if (r <= .001) break;
        var th = h * r, c = tone(Math.pow(t, .8)), e = blend(blend(c, [233, 220, 196], .42), [70, 45, 25], .10), q = Math.max(2, Math.ceil(th * cz * s / 1.4)), d;
        // 影子只落在下面那一层上
        g.save(); if (i) { path(i - 1, z); g.clip(); } g.shadowColor = 'rgba(58,34,14,' + (.36 * r).toFixed(3) + ')'; g.shadowBlur = (4 + 7 * r) * dpr; g.shadowOffsetX = 5 * r * dpr; g.shadowOffsetY = 6 * r * dpr; path(i, z); g.fillStyle = rgb(e); g.fill(); g.restore();
        g.fillStyle = rgb(e); for (d = 1; d < q; d++) { path(i, z + th * d / q); g.fill(); }
        path(i, z + th); g.fillStyle = rgb(c); g.fill(); g.strokeStyle = 'rgba(255,250,238,' + (.10 + .26 * t).toFixed(2) + ')'; g.lineWidth = .8; g.stroke(); z += th;
      }
      tip = [ox + lx.x * .6 * s, oy - z * cz * s];
      // 还没读到的，只是画在纸上的等高线
      var lit = z && (function (c) { return c[0] * .3 + c[1] * .59 + c[2] * .11 < 170; })(tone(Math.pow((i - 1) / (N - 1), .8))); // 下面那层深，线就用浅的
      for (; i < N; i++) { path(i, z); g.strokeStyle = lit ? 'rgba(247,241,230,.46)' : 'rgba(94,84,64,.5)'; g.lineWidth = .9; g.stroke(); }
      if (flag.x > .01) { // 小旗
        var a = old.rings[N - 1], b = cur.rings[N - 1], X = 0, Y = 0; for (j = 0; j < M; j++) { X += mix(a[j][0], b[j][0], m) / M; Y += mix(a[j][1], b[j][1], m) / M; } X += lx.x; Y += ly.x;
        var fx = ox + (X * ca - Y * sa) * s, fy = oy + ((X * sa + Y * ca) * cy - z * cz) * s, f = flag.x, T = 30 * f * s, w = 19 * s * Math.min(1, f), wave = Math.max(-5, Math.min(5, yaw.v * 3 + lx.v * .05));
        g.strokeStyle = '#1E201F'; g.lineWidth = 1.7; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, fy - T); g.stroke();
        g.fillStyle = '#B84B2A'; g.beginPath(); g.moveTo(fx, fy - T); g.quadraticCurveTo(fx + w * .5, fy - T + 1 + wave, fx + w, fy - T + 7 * s - wave); g.quadraticCurveTo(fx + w * .5, fy - T + 10 * s + wave * .6, fx, fy - T + 14 * s); g.closePath(); g.fill();
      }
    }
    var taps = 0, tapped = -1e9;
    btn.addEventListener('click', function (e) { // 换一座；连着点五下，它就喷了
      taps = e.timeStamp - tapped < 700 ? taps + 1 : 1; tapped = e.timeStamp; if (taps === 5 && window.Bits && !matchMedia('(prefers-reduced-motion: reduce)').matches) { taps = 0; var R = btn.getBoundingClientRect(), hot = cur.ramp.map(rgb).concat('#DFAC46', '#B84B2A'); [0, 130, 290].forEach(function (t, i) { setTimeout(function () { if (btn.isConnected) Bits.burst(R.left + tip[0], R.top + tip[1], { n: 13 - i * 2, colors: hot, angle: -Math.PI / 2, spread: .9 + i * .25, power: 620 - i * 90, life: 1350, size: 13, g: 760 }); }, t); }); grow.go(grow.to); grow.v = -7; yaw.go(yaw.to); yaw.v = 9; }
      var ramp = ++n % 4, f = {}; f.rings = cur.rings.map(function (p, i) { return p.map(function (q, j) { return [mix(old.rings[i][j][0], q[0], morph.x), mix(old.rings[i][j][1], q[1], morph.x)]; }); }); f.ramp = cur.ramp.map(function (c, i) { return blend(old.ramp[i], c, morph.x); }); f.h = mix(old.h, cur.h, morph.x);
      old = f; cur = mountain((Math.random() * 4294967296) >>> 0, ramp, N); morph.set(0); morph.go(1);
    });
    size();
    return { el: btn, size: size, read: function (v) { grow.go(v); flag.go(v >= .995 ? 1 : 0); }, look: function (x, y) { yaw.go(x * -.62); lx.go(x * 34); ly.go(y * 22); }, state: function () { return { grow: grow.x, flag: flag.x, yaw: yaw.x, lean: lx.x, seed: cur.rings[0][0][0] }; } };
  }

  /* ---------- 会动的线稿：每张图做它自己那个项目的事，指针左右走就是进度 ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function node(tag, at, before, svg) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (/shine|mark/.test(at['class']) || tag === 'circle') e.style.opacity = 0; svg.insertBefore(e, before || null); return e; }
  // k 是原图里的各笔，按画的先后；h 抬起来多少，x y 指针在图里的位置。h 为 0 时必须和原图一样
  function put(el, t) { el.setAttribute('transform', t); }
  function mv(x, y) { return 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')'; }
  function rot(a, x, y) { return 'rotate(' + a.toFixed(2) + ' ' + x + ' ' + y + ')'; }
  function sc(a, b, x, y) { return 'translate(' + x + ' ' + y + ') scale(' + a.toFixed(4) + ' ' + b.toFixed(4) + ') translate(' + -x + ' ' + -y + ')'; }
  function trace(el, v) { var L = el._l || (el._l = el.getTotalLength()); el.style.opacity = v < .03 ? 0 : ''; el.style.strokeDasharray = v >= .999 ? '' : (L * v).toFixed(2) + ' ' + (L + 4); }
  function flow(el, v) { el.style.strokeDashoffset = v ? (-v).toFixed(2) : ''; }
  function wrap(el) { var w = document.createElementNS(NS, 'g'); el.parentNode.insertBefore(w, el); w.appendChild(el); return w; }
  function along(el, v) { var L = el._l || (el._l = el.getTotalLength()); return el.getPointAtLength(L * v); }
  var ACTS = {
    note4: { init: function (k) { k[0].classList.add('p'); k[3].classList.add('p'); }, draw: function (k, h, x, y) { var a = -h * (4 + 3 * (1 - y)), b = a - h * (6 + 12 * x); [0, 2, 5].forEach(function (i) { put(k[i], mv(0, a)); }); [3, 4].forEach(function (i) { put(k[i], mv(0, b)); }); } },
    ssh: { draw: function (k, h, x) { [[0, 0], [3, 1], [6, 2]].forEach(function (q) { for (var i = 0; i < 3; i++) put(k[q[0] + i], mv(0, -q[1] * 7 * h * (1 - x * .8))); }); for (var i = 12; i < 15; i++) put(k[i], mv(0, -11 * h * x)); var o = h * smooth((x - .35) / .4); put(k[18], mv(0, -4 * o) + rot(-32 * o, 132, 124)); } },
    gate: { draw: function (k, h, x) { [[1, 0], [3, 2], [5, 4]].forEach(function (q, i) { var v = clamp(x * 1.25 - i * .1), a = along(k[q[1]], 0), b = along(k[q[1]], v * h); put(k[q[0]], mv(b.x - a.x, b.y - a.y)); }); [38, 48, -30, -34].forEach(function (d, i) { put(k[13 + i], mv(h * d * (i < 2 ? x - .4 : .6 - x), 0)); }); } },
    ops: { draw: function (k, h, x) { put(k[4], mv(0, -9 * h)); put(k[5], mv(0, -9 * h)); trace(k[5], 1 - h * (1 - smooth(x * 1.5 - .2))); put(k[7], mv(h * 16 * smooth(x * 1.8 - .8), 0)); trace(k[2], 1 - h * (1 - smooth(x * 3))); }, up: [4] },
    lite: { draw: function (k, h, x, y) { for (var i = 2; i < 8; i++) put(k[i], mv(h * (x - .5) * 22, -h * (i > 4 ? 12 + 20 * (1 - y) : 4 + 6 * (1 - y)))); flow(k[0], h * x * 24); flow(k[1], h * x * 24); } },
    guard: { draw: function (k, h, x) { var a = 18 * h * smooth(x * 1.7), c = h * (1 - smooth((x - .55) / .3)); [0, 1, 2].forEach(function (i) { put(k[i], mv(a, 0)); }); trace(k[7], 1 - c); put(k[6], sc(1 + .1 * h * smooth((x - .6) / .3), 1 + .1 * h * smooth((x - .6) / .3), 194, 90)); flow(k[9], h * x * 30); } },
    attach: { draw: function (k, h, x) { [0, 1, 2].forEach(function (i) { put(k[i], mv(-4 * h, -h * 12 * (1 - x)) + rot(-5 * h * (1 - x), 81, 144)); }); [4, 5, 6].forEach(function (i) { put(k[i], mv(-34 * h * smooth(x * 1.3), h * (-6 + 44 * smooth(x * 1.3))) + rot(7 * h * Math.sin(x * 3.14), 174, 56)); }); put(k[7], mv(0, -5 * h * smooth((x - .6) / .4))); } },
    release: { init: function (k) { k[5] = wrap(k[5]); }, draw: function (k, h, x) { var v = h * (1 - x); put(k[5], mv(-68 * v, 8 * v - 16 * Math.sin(v * 3.14)) + rot(-10 * Math.sin(v * 3.14), 203, 55)); flow(k[4], h * x * 26); flow(k[6], h * x * 20); } },
    cat: { draw: function (k, h, x, y) { var ex = h * (x - .5), ey = h * (y - .5); put(k[1], mv(ex * 15, ey * 11)); put(k[2], mv(ex * 6, ey * 4)); put(k[0], sc(1, 1 + .03 * h * (1 - y), 115, 146)); put(k[3], rot(ex * -34, 160, 146)); put(k[4], mv(h * (x * 240 - 22), h * (y * 180 - 22))); }, over: [4] },
    fold: { draw: function (k, h, x) { var v = mix(1, 1.1 - .62 * x, h); [0, 2, 5].forEach(function (i) { put(k[i], sc(v, 1, 118, 90)); }); [1, 3].forEach(function (i) { put(k[i], sc(v, 1, 118, 90)); }); put(k[4], sc(v, 1, 118, 90)); k[4].style.opacity = h ? mix(1, 1.15 - x, h).toFixed(3) : ''; put(k[6], sc(v, 1, 118, 170)); } },
    song: { init: function (k, svg) { k.shine = node('path', { d: 'M100 40a52 52 0 0 1 40 19M100 49a43 43 0 0 1 33 15.500M100 144a52 52 0 0 1-40-19M100 135a43 43 0 0 1-33-15.500', 'class': 'shine' }, k[4], svg); k[8] = wrap(k[8]); }, draw: function (k, h, x) { put(k.shine, rot(h * x * 300, 100, 92)); k.shine.style.opacity = h.toFixed(3); put(k[4], rot(h * x * 300, 100, 92)); put(k[6], rot(h * (4 - x * 13), 196, 26)); put(k[8], mv(0, -9 * h * smooth((x - .5) / .4)) + rot(9 * h * smooth((x - .5) / .4), 180, 130)); } },
    md: { init: function (k, svg) { k.a = node('path', { d: 'M32 46v13', 'class': 'mark' }, null, svg); k.b = node('path', { d: 'M208 46v13', 'class': 'mark' }, null, svg); }, draw: function (k, h, x, y) { var d = h * (.5 - y) * 13; put(k[2], mv(0, d)); [3, 4, 5].forEach(function (i) { put(k[i], mv(0, d)); }); put(k[6], mv(0, d)); [k.a, k.b].forEach(function (e) { put(e, mv(0, h * y * 74)); e.style.opacity = h.toFixed(3); }); } },
    quota: { init: function (k) { for (var i = 11; i < 14; i++) { k[i].classList.add('a'); k[i].style.fillOpacity = 0; } }, draw: function (k, h, x) { for (var i = 0; i < 8; i++) { var on = i < 5 ? 1 : 0; k[6 + i].style.fillOpacity = mix(on, clamp(x * 8.8 - i), h).toFixed(3); put(k[6 + i], mv(0, -3.5 * h * Math.max(0, 1 - Math.abs(x * 8.8 - .5 - i)))); } put(k[2], sc(mix(1, .06 + 1.54 * x, h), 1, 152.5, 58)); flow(k[15], h * x * 18); } },
    power: { draw: function (k, h, x) { put(k[2], sc(mix(1, .06 + 1.5 * x, h), 1, 67, 90)); put(k[3], mv(h * (x - .5) * 6, -3 * h)); put(k[5], sc(1, mix(1, .35 + 1.25 * x, h), 120, 146)); put(k[4], mv(-3 * h * (1 - x), 0)); } },
    fire: { init: function (k, svg) { k[3].classList.add('a'); k[3].style.fillOpacity = 0; k.ember = node('circle', { r: 3.4, 'class': 'a' }, null, svg); }, draw: function (k, h, x) { var a = mix(1, 1.12 - .62 * x, h), b = mix(1, .7 + .85 * smooth((x - .45) / .5), h), q = along(k[4], .02 + .62 * smooth((x - .15) / .6)); put(k[1], sc(a, a, 84, 84)); put(k[3], sc(b, b, 158, 100)); k[3].style.fillOpacity = (h * smooth((x - .55) / .3)).toFixed(3); k.ember.setAttribute('cx', q.x.toFixed(2)); k.ember.setAttribute('cy', q.y.toFixed(2)); k.ember.style.opacity = (h * smooth(x * 8 - .6) * (1 - smooth((x - .74) / .14))).toFixed(3); } },
    board: { draw: function (k, h, x) { var a = smooth(x * 1.9), b = smooth(x * 1.9 - .75), p = Math.sin(a * 3.14), q = Math.sin(b * 3.14); [8, 9].forEach(function (i) { put(k[i], mv(h * 63 * a, h * (-8 * a - 7 * p)) + rot(5 * h * p, 120, 106)); }); [4, 5].forEach(function (i) { put(k[i], mv(h * 63 * b, h * (4 * b - 8 * q)) + rot(-5 * h * q, 57, 96)); }); k[12].style.opacity = h ? (1 - h * a).toFixed(3) : ''; } }
  };
  var lives = new WeakMap();
  function live(svg) {
    var A = lives.get(svg); if (A !== undefined) return A; var act = ACTS[svg.dataset.plate]; if (!act) { lives.set(svg, null); return null; }
    var k = [].slice.call(svg.children), H = Spring(0, .5, draw), X = Spring(.5, .3, draw), Y = Spring(.5, .3, draw), dirty = false, lift = [];
    if (act.init) act.init(k, svg);
    // 点色的那一片抬起来时，底下压一道影子
    (act.up || k.map(function (e, i) { return e.classList && e.classList.contains('a') && !/ssh|lite|quota|fold|song|power|fire|attach/.test(svg.dataset.plate) ? i : -1; }).filter(function (i) { return i >= 0; })).forEach(function (i) { var c = k[i].cloneNode(true); c.removeAttribute('class'); c.setAttribute('class', 'under'); k[i].parentNode.insertBefore(c, k[i]); lift.push([c, k[i]]); });
    if (act.over) act.over.forEach(function (i) { svg.appendChild(k[i]); });
    function draw() { if (dirty) return; dirty = true; queueMicrotask(function () { dirty = false; var h = H.x; act.draw(k, h, clamp(X.x), clamp(Y.x)); lift.forEach(function (q) { put(q[0], mv(2.6 * h, 3.6 * h) + (q[1].getAttribute('transform') || '')); q[0].style.opacity = h.toFixed(3); }); }); }
    A = { svg: svg, on: function (x, y) { if (still.matches) return; if (H.x < .02) { X.set(x); Y.set(y); } X.response = Y.response = .3; X.go(x); Y.go(y); H.go(1); }, off: function () { H.go(0); },
      hello: function () { if (still.matches || H.x || H.on) return; X.set(.04); Y.set(.45); H.go(1); X.response = 1.5; X.eps = .004; X.go(.96, function () { if (X.response === 1.5) H.go(0); }); }, state: function () { return [H.x, X.x, Y.x]; } };
    lives.set(svg, A); return A;
  }
  var playing = null, idle = 0;
  function play(svg, e) { var A = live(svg); if (!A) return; if (playing && playing !== A) playing.off(); playing = A; clearTimeout(idle); var r = svg.getBoundingClientRect(); A.on(clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height)); }
  function stop(ms) { if (!playing) return; var A = playing; clearTimeout(idle); if (ms) idle = setTimeout(function () { A.off(); if (playing === A) playing = null; }, ms); else { A.off(); playing = null; } }

  /* ---------- 放大镜：一圈剪出来的纸，跟着指针在截图上走 ---------- */
  var lens = document.createElement('div'), LW = 236, LH = 196, glass, seenAt = 0, shot = null, wait = 0, px = 0, py = 0, room = [0, 0]; lens.className = 'lens'; lens.setAttribute('aria-hidden', 'true');
  lens.innerHTML = '<div class="rim"></div><div class="glass"><img alt="" draggable="false"></div>'; glass = $('img', lens);
  (function () { var p = [[10, 74], [54, 12], [132, 4], [204, 30], [230, 96], [208, 166], [140, 192], [62, 186], [14, 142]], o = SH.pebble(p, 0, .47); $('.rim', lens).style.clipPath = SH.css(o); $('.glass', lens).style.clipPath = SH.css(SH.inset(o, 8)); })();
  var gx = Spring(0, .16, lay), gy = Spring(0, .16, lay), gs = Spring(0, .36, lay); gx.eps = gy.eps = .05;
  function lay() {
    if (!shot || !lens.isConnected) return; var im = $('img', shot), w = im.clientWidth, h = im.clientHeight, z = zoom(im), lift = touch ? -128 : 0, k = gs.x, sx = Math.max(LW / 2 - room[0], Math.min(w - LW / 2 + room[1], gx.x));
    lens.style.transform = 'translate3d(' + (sx - LW / 2).toFixed(2) + 'px,' + (gy.x - LH / 2 + lift).toFixed(2) + 'px,0) scale(' + (.35 + .65 * k).toFixed(4) + ') rotate(' + ((1 - k) * -14 + Math.max(-7, Math.min(7, gx.v * .006))).toFixed(2) + 'deg)'; lens.style.opacity = clamp(k * 3).toFixed(3);
    glass.style.transform = 'translate3d(' + (LW / 2 - gx.x * z).toFixed(2) + 'px,' + (LH / 2 - gy.x * z).toFixed(2) + 'px,0)'; if (glass._w !== w * z) { glass._w = w * z; glass.style.width = w * z + 'px'; glass.style.height = h * z + 'px'; }
    if (!gs.to && k < .004) { lens.remove(); shot.classList.remove('seen'); shot = null; }
  }
  function zoom(im) { return Math.max(1.7, Math.min(2.8, im.naturalWidth / im.clientWidth * 1.1)); }
  function peek(fig, e, now) {
    var r = $('img', fig).getBoundingClientRect(); px = Math.max(0, Math.min(r.width, e.clientX - r.left)); py = Math.max(0, Math.min(r.height, e.clientY - r.top));
    if (shot === fig && gs.to) { gx.go(px); gy.go(py); return; }
    clearTimeout(wait); wait = setTimeout(function () { // 路过不弹，停一下才出来
      if (shot && shot !== fig) shot.classList.remove('seen'); shot = fig; var im = $('img', fig); if (glass.src !== im.src) { glass.src = im.src; } glass._w = 0; var q = im.getBoundingClientRect(); room = [Math.min(LW / 2, q.left - 8), Math.min(LW / 2, root.lastElementChild.firstChild.clientWidth - q.right - 8)]; fig.append(lens); fig.classList.add('seen'); gs.response = .36; gs.go(1); gx.set(px); gy.set(py);
    }, now ? 0 : 110);
  }
  function unpeek() { clearTimeout(wait); if (shot) { gs.response = .24; gs.go(0); } }

  /* ---------- 划线：垫在字底下的一笔。引文和小标题读到时自己画上；选中一段也能自己划，存在这台机器上 ---------- */
  var KEY = 'syal:marks', store = {}; try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  var PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-pen" d="M4 20l1-5L16.500 3.500a1.800 1.800 0 0 1 2.500 0l1.500 1.500a1.800 1.800 0 0 1 0 2.500L9 19zM14 6l4 4"/><path class="i-rub" d="M5 13l7.500-7.500a2 2 0 0 1 2.800 0l3.700 3.700a2 2 0 0 1 0 2.800L12 19H8.500L5 15.800a2 2 0 0 1 0-2.800zM9 9.500l6.500 6.500M12 19h8"/></svg>';
  function toRange(body, a, b) { var w = document.createTreeWalker(body, 4), n, p = 0, r = document.createRange(), ok = 0; while ((n = w.nextNode())) { var l = n.data.length; if (!ok && a < p + l) { r.setStart(n, a - p); ok = 1; } if (ok && b <= p + l) { r.setEnd(n, b - p); return r; } p += l; } return null; }
  function offset(body, n, o) { var r = document.createRange(); r.setStart(body, 0); r.setEnd(n, o); return r.toString().length; }
  function Marks(body, id) {
    var box = document.createElement('div'), pen = document.createElement('button'), list = [], held = null; box.className = 'inks'; box.setAttribute('aria-hidden', 'true'); body.append(box);
    pen.type = 'button'; pen.className = 'pen'; pen.innerHTML = PEN; pen.hidden = true; body.append(pen);
    function lines(m) { // 一行一笔
      var at = body.getBoundingClientRect(), out = [], r = m.el ? document.createRange() : toRange(body, m.a, m.b); if (!r) return out; if (m.el) r.selectNodeContents(m.el);
      [].forEach.call(r.getClientRects(), function (q) { if (q.width < 2) return; var l = out[out.length - 1], y = q.top - at.top, x = q.left - at.left; if (l && Math.abs(l.y + l.h / 2 - y - q.height / 2) < q.height * .5) { l.w = Math.max(l.x + l.w, x + q.width) - Math.min(l.x, x); l.x = Math.min(l.x, x); } else out.push({ x: x, y: y, w: q.width, h: q.height }); });
      return out;
    }
    function lay(m) {
      var r = rnd(seedOf(id + (m.el ? m.i : m.a))), g = m.g, on = m.on; g.textContent = ''; m.lines = lines(m); var t = 0;
      m.lines.forEach(function (l) { // 上下两条边都有点抖，两头略斜，像马克笔
        var i = document.createElement('i'), n = Math.max(3, Math.round(l.w / 46)), a = [], b = [], j, h = l.h * .5; for (j = 0; j <= n; j++) { a.push((100 * j / n).toFixed(2) + '% ' + (6 + r() * 16).toFixed(1) + '%'); b.unshift((100 * j / n - (j === n ? r() * 1.2 : 0)).toFixed(2) + '% ' + (84 + r() * 15).toFixed(1) + '%'); }
        i.style.cssText = 'left:' + (l.x - 4).toFixed(1) + 'px;top:' + (l.y + l.h * .5).toFixed(1) + 'px;width:' + (l.w + 8).toFixed(1) + 'px;height:' + h.toFixed(1) + 'px;clip-path:polygon(' + a.concat(b).join(',') + ');transition-delay:' + t.toFixed(3) + 's,0s;transition-duration:' + (d_(l.w)).toFixed(3) + 's,.4s'; t += d_(l.w) * .8; g.append(i);
      }); m.time = t;
      function d_(w) { return Math.min(.6, .16 + w / 1300); }
    }
    function add(m, now) { m.g = document.createElement('span'); m.g.className = 'ink ' + m.k + (now ? ' on' : ''); m.on = !!now; box.append(m.g); lay(m); list.push(m); return m; }
    function draw(m) { if (m.on) return; m.on = true; m.g.getBoundingClientRect(); m.g.classList.add('on'); }
    all('h3, blockquote', body).forEach(function (el, i) { var m = add({ el: el, i: i, k: el.tagName === 'H3' ? 'head' : 'quote' }, still.matches); if (!still.matches) { el._ink = m; eye.observe(el); } });
    (store[id] || []).forEach(function (q) { add({ a: q[0], b: q[1], k: 'mine' }, true); });
    function keep() { var q = list.filter(function (m) { return m.k === 'mine'; }).map(function (m) { return [m.a, m.b]; }); if (q.length) store[id] = q; else delete store[id]; save(); }
    function hit(e) { var at = body.getBoundingClientRect(), x = e.clientX - at.left, y = e.clientY - at.top; return list.filter(function (m) { return m.lines.some(function (l) { return x > l.x - 3 && x < l.x + l.w + 3 && y > l.y - 2 && y < l.y + l.h + 3; }); }).pop() || null; }
    function show(x, y, rub) { var w = body.clientWidth; pen.classList.toggle('rub', !!rub); pen.setAttribute('aria-label', rub ? '擦掉这道线' : '把这段划上'); pen.style.left = Math.max(22, Math.min(w - 22, x)).toFixed(1) + 'px'; pen.style.top = y.toFixed(1) + 'px'; pen.hidden = false; }
    function hide() { pen.hidden = true; held = null; }
    function picked() { // 选好了一段，笔就递过来
      var s = getSelection(); if (!s.rangeCount || s.isCollapsed) { if (held && held.a != null && !held.g) hide(); return; }
      var r = s.getRangeAt(0); if (!body.contains(r.startContainer) || !body.contains(r.endContainer) || box.contains(r.startContainer)) return;
      var a = offset(body, r.startContainer, r.startOffset), b = offset(body, r.endContainer, r.endOffset); if (b - a < 2) return; held = { a: a, b: b };
      var l = lines(held).pop(); if (l) show(l.x + l.w + (touch ? -10 : 18), l.y + l.h + (touch ? 34 : 14));
    }
    pen.addEventListener('pointerdown', function (e) { e.preventDefault(); });
    pen.addEventListener('click', function (e) {
      e.stopPropagation(); if (!held) return; var m = held;
      if (m.g) { m.g.classList.remove('on'); list.splice(list.indexOf(m), 1); setTimeout(function () { m.g.remove(); }, 500); }
      else { // 和已有的重叠就并成一段
        list.slice().forEach(function (o) { if (o.k === 'mine' && o.a <= m.b && o.b >= m.a) { m.a = Math.min(m.a, o.a); m.b = Math.max(m.b, o.b); list.splice(list.indexOf(o), 1); o.g.remove(); } });
        getSelection().removeAllRanges(); draw(add({ a: m.a, b: m.b, k: 'mine' }, still.matches));
      }
      keep(); hide();
    });
    body.addEventListener('click', function (e) { if (!getSelection().isCollapsed) return; var m = hit(e); if (m && m.k === 'mine') { held = m; var at = body.getBoundingClientRect(); show(e.clientX - at.left, e.clientY - at.top + 34, true); } else hide(); });
    var near = null; body.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var m = hit(e); if (m === near) return; if (near) near.g.classList.remove('near'); near = m; if (m) m.g.classList.add('near'); body.classList.toggle('over-mine', !!m && m.k === 'mine'); });
    body.addEventListener('pointerleave', function () { if (near) near.g.classList.remove('near'); near = null; });
    return { body: body, relay: function () { list.forEach(lay); hide(); }, draw: draw, picked: picked, hide: hide, list: list };
  }

  /* ---------- 挂到一页纸上 ---------- */
  var eye = new IntersectionObserver(function (es) { es.forEach(function (e) { var t = e.target; if (!e.isIntersecting || !onTop(t)) return; if (t._ink) { eye.unobserve(t); setTimeout(function () { t._ink.g.parentNode && marksOf(t) && marksOf(t).draw(t._ink); }, 160); } else if (t.classList.contains('emb')) { eye.unobserve(t); setTimeout(function () { if (t.isConnected) { t.classList.add('play'); setTimeout(function () { t.classList.remove('play'); }, 1500); } }, 320); } else if (t.dataset.plate) { eye.unobserve(t); setTimeout(function () { if (t.isConnected && onTop(t)) { var A = live(t); if (A && playing !== A) A.hello(); } }, 260); } }); }, { threshold: .7 });
  var open = null; // 眼前这一页
  function marksOf(el) { return open && open.marks && open.marks.body.contains(el) ? open.marks : null; }
  function enter(el, sc, id, x, quick) {
    leave(); open = { el: el, sc: sc }; var page = open; if (!x) { if (touch && !still.matches) all('.emb', el).forEach(function (m) { eye.observe(m); }); return; } // 手机上没有悬停：图标滚进眼前时自己动一下
    var hill = $('.hill', el), body = $('.body', el);
    if (hill) page.hill = Hill(hill, x.id);
    // 等这页纸铺开了再开始
    page.t = setTimeout(function () {
      if (open !== page || !el.isConnected) return; page.ready = true;
      if (id === 'essays' || id === 'keep') page.marks = Marks(body, x.id);
      all('.plate[data-plate]', $('article', el)).forEach(function (s) { eye.observe(s); });
      page.ro = new ResizeObserver(function () { if (page.marks) page.marks.relay(); if (page.hill) page.hill.size(); }); page.ro.observe($('article', el)); read();
    }, still.matches || quick ? 60 : 460);
  }
  function leave() { if (!open) return; clearTimeout(open.t); if (open.ro) open.ro.disconnect(); eye.disconnect(); unpeek(); stop(); open = null; }
  function read() { // 读到哪了：正文里有多少已经过了视线
    if (!open || !open.hill || !open.ready) return; if (still.matches) return open.hill.read(1); var b = $('.body', open.el).getBoundingClientRect(), s = open.sc, end = s.scrollTop + s.clientHeight >= s.scrollHeight - 3; open.hill.read(end ? 1 : clamp((innerHeight * .64 - b.top) / b.height));
  }

  root.addEventListener('pointermove', function (e) {
    var t = e.target, mouse = e.pointerType === 'mouse', s; if (!t.closest) return;
    if (mouse || e.buttons) { s = t.closest('.plate[data-plate]') || (mouse && (s = t.closest('.tiles a, a.kin')) && $('.plate[data-plate]', s)); if (s) play(s, e); else if (playing && mouse) stop(); }
    if (still.matches && !t.closest('.shot')) return;
    var f = t.closest('.shot.pix'); if (f && (mouse || shot === f)) peek(f, e); else if (mouse && !f) unpeek();
    if (open && open.hill && !still.matches) { var h = t.closest('.beside'); if (h && (mouse || t.closest('.hill'))) { var r = open.hill.el.getBoundingClientRect(); open.hill.look(Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)), Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1))); page_(true); } else if (mouse) page_(false); }
  });
  var looking = false; function page_(on) { if (looking && !on && open && open.hill) open.hill.look(0, 0); looking = on; }
  root.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' || !e.target.closest) return; var s = e.target.closest('.plate[data-plate]'); if (s) play(s, e); });
  root.addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse') return; stop(900); page_(false); });
  root.addEventListener('pointercancel', function () { stop(500); page_(false); });
  root.addEventListener('pointerleave', function () { stop(); unpeek(); page_(false); });
  // 手机上点一下截图放大镜就在那儿，再点别处挪过去，点图外面收起来
  root.addEventListener('click', function (e) { if (!touch) return; var f = e.target.closest('.shot.pix'); if (f) peek(f, e, true); else unpeek(); });
  root.addEventListener('scroll', function () { if (shot) unpeek(); if (playing && !touch) stop(); }, { passive: true, capture: true });
  document.addEventListener('selectionchange', function () { clearTimeout(seenAt); seenAt = setTimeout(function () { if (open && open.marks && !pressed) open.marks.picked(); }, 140); });
  var pressed = false; addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') pressed = true; }, true); addEventListener('pointerup', function () { if (!pressed) return; pressed = false; setTimeout(function () { if (open && open.marks) open.marks.picked(); }, 0); }, true);

  return { enter: enter, leave: leave, read: read, plate: function (id, cls) { return window.plate(id).replace('<svg class="plate"', '<svg class="plate' + (cls ? ' ' + cls : '') + '" data-plate="' + id + '"'); }, live: live, get open() { return open; } };
};
