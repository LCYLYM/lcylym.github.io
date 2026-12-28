/* 中转页的三秒：铅字落进托盘，信纸折成飞机，翻个跟头，飞到对方的旗子边上，过去。
   时间只由一个 t（秒）推着走；大块布景交给合成器，画布上只有飞机和它身后的虚线。 */
(function () {
  var $ = function (i) { return document.getElementById(i); }, root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = new URLSearchParams(location.hash.slice(1)), raw = q.get('to') || '', at = /^[a-z0-9-]+(\/[a-z0-9-]+)?$/i.test(q.get('at') || '') ? q.get('at') : '';
  var u = Out.check(raw), info = u && Out.find(u), sure = !!info, END = 3.05, left = false, timer = 0; info = info || {};
  var tint = /^#[0-9a-f]{6}$/i.test(info.tint || '') ? info.tint : '#B84B2A'; document.body.style.setProperty('--tint', tint);

  /* ---------- 去、回 ---------- */
  function leave() { if (!u || left) return; left = true; clearTimeout(timer); location.replace(u.href); } // 用 replace：对面按后退，不会又落回这一页
  function back() {
    clearTimeout(timer); left = true; if (history.length > 1) return history.back(); // 有来路就原路退；新标签里没有来路，就把这一页关掉
    window.close(); setTimeout(function () { location.replace('index.html#/' + at); }, 160); // 浏览器不许关，就回站里原来那一页
  }
  $('back').addEventListener('click', back); $('now').addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); left = false; leave(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') back(); });
  addEventListener('pageshow', function (e) { if (e.persisted) { left = false; clearTimeout(timer); halt(); } }); // 从别处退回这一页时停在原地，不再自动走
  function halt() { document.body.classList.add('stop'); document.body.classList.remove('gone'); }

  /* ---------- 字 ---------- */
  var name = info.name || (u ? u.hostname : ''), host = u ? u.host : '';
  document.title = u ? '去往 ' + host : '去不了'; $('name').textContent = u ? name : '这个地址去不了';
  if (!u) { $('now').remove(); $('full').hidden = true; $('set').hidden = true; $('note').hidden = false; $('note').textContent = '只认 http 和 https 开头的完整网址。'; $('told').textContent = '这个地址去不了'; }
  else {
    $('now').href = u.href; var rest = u.pathname + u.search + u.hash; $('full').textContent = rest === '/' ? '' : u.href; $('full').hidden = rest === '/';
    if (!sure) { $('note').hidden = false; $('note').textContent = '这个地址不是从本站链接来的，认得再去。'; }
    var top = host.lastIndexOf('.'), set = $('set'); set.setAttribute('aria-label', host);
    host.split('').forEach(function (c, i) { var b = document.createElement('i'); b.textContent = c; b.setAttribute('aria-hidden', 'true'); if (c === '.') b.className = 'dot'; else if (i > top) b.className = 'top'; set.append(b); });
    $('told').textContent = sure ? '3 秒后前往 ' + host : '等你确认后再前往 ' + host;
  }
  var seal = $('seal'), mono = String(info.mono || name.charAt(0) || ''), b = document.createElement('b'); 
  if (u) { b.textContent = mono; if (mono.length > 1) b.className = 'two'; } else b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'; seal.append(b);
  if (info.avatar && /^https?:\/\//i.test(info.avatar)) { var im = new Image(); im.alt = ''; im.referrerPolicy = 'no-referrer'; im.onload = function () { if (im.naturalWidth) im.className = 'ok'; }; im.onerror = function () { im.remove(); }; im.src = info.avatar; seal.append(im); }

  /* ---------- 布景 ---------- */
  var W, H, small, SX, SY, SD, FX, FY, SHIFT = [.16, .42, .95, 1.5];
  function rnd(s) { return function () { s = s * 16807 % 2147483647; return (s % 100000) / 100000; }; }
  var RIDGE = [
    { c: '#DCCBAA', e: '#EADFC6', h: .44, a: .055, w: 210, jag: 5, step: 15, s: 5 }, { c: '#A9B49E', e: '#C3CBB6', h: .345, a: .05, w: 150, jag: 6, step: 12, s: 11 },
    { c: '#6B7B68', e: '#8B9A85', h: .255, a: .034, w: 190, jag: 6, step: 12, s: 23 }, { c: '#18424D', e: '#2F6A79', h: .165, a: .022, w: 130, jag: 7, step: 10, s: 41 }];
  function crest(R, x) { return H * R.h + H * R.a * (Math.sin(x / R.w + R.s) + .55 * Math.sin(x / R.w * 2.3 + R.s * 2)); }
  function build() {
    W = innerWidth; H = innerHeight; small = W <= 860; SD = small ? Math.min(W * .44, H * .22) : Math.min(W * .21, H * .4); SX = small ? W * .5 : W * .71; SY = small ? H * .47 : H * .35; FX = small ? W * .76 : W * .86;
    [['--sx', SX], ['--sy', SY], ['--sd', SD]].forEach(function (p) { root.style.setProperty(p[0], p[1] + 'px'); });
    RIDGE.forEach(function (R, i) {
      var w = Math.ceil(W * (1 + SHIFT[i])) + 40, h = Math.ceil(H * (R.h + R.a * 1.7)) + 12, r = rnd(R.s), p = [], x, el = $('r' + i), old = el.querySelector('svg'); for (x = -20; x <= w; x += R.step) p.push(x + ' ' + (h - crest(R, x) - (r() - .5) * R.jag).toFixed(1));
      var d = 'M' + p.join('L') + 'L' + w + ' ' + h + 'L-20 ' + h + 'Z', t = document.createElement('div'); t.innerHTML = '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '"><path d="' + d + '" transform="translate(5 -6)" fill="#140C06" fill-opacity=".09"/><path d="' + d + '" transform="translate(0 -2.400)" fill="' + R.e + '"/><path d="' + d + '" fill="' + R.c + '"/></svg>';
      if (old) old.remove(); el.prepend(t.firstChild); R.d = SHIFT[i] * W;
    });
    var f = $('flag'), fx = FX + RIDGE[2].d; f.style.left = fx + 'px'; f.style.bottom = crest(RIDGE[2], fx) + 'px'; FY = H - crest(RIDGE[2], fx) - (small ? 46 : 58);
    if (u) { var n = host.length, room = small ? W - 62 : Math.min(W * .46, 700) - 20; $('set').style.setProperty('--w', Math.max(small ? 17 : 22, Math.min(small ? 32 : 52, room / n)).toFixed(1) + 'px'); $('main').style.setProperty('--sh', $('set').offsetHeight + 'px'); $('main').style.setProperty('--fh', ($('full').hidden ? 0 : $('full').offsetHeight + 8) + 'px'); }
    var k = Math.min(devicePixelRatio || 1, 2), cv = $('air'); cv.width = W * k; cv.height = H * k; g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.lineJoin = g.lineCap = 'round';
  }

  /* ---------- 折纸飞机：一张信纸，两边各折两道，再把中缝压下去 ---------- */
  var g, hw = 1.25, len = 2.7, TA = Math.PI / 8, Q = [len * Math.tan(TA), len], IN = [hw, hw * Math.tan(TA)], LIGHT = [-.36, -.5, .79];
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; } function smooth(v) { v = clamp(v); return v * v * (3 - 2 * v); } function mix(a, b, t) { return a + (b - a) * t; } function span(t, a, b) { return smooth((t - a) / (b - a)); }
  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); } var FRONT = hex('#FFFAF0'), BACK = hex(tint);
  function hinge(p, dx, dy, a) { // 绕着过机头的一道折痕翻
    var k = p[0] * dx + p[1] * dy, n = p[0] * dy - p[1] * dx, c = Math.cos(a), s = Math.sin(a); return [k * dx + n * c * dy, k * dy - n * c * dx, (p[2] || 0) * c + n * s];
  }
  function model(a1, a2, b) { // 折到哪一步的全部纸面，f 面、k 层、top 是朝上的那一面的颜色
    var out = [], S2 = Math.SQRT1_2, dx = Math.sin(TA), dy = Math.cos(TA), rx = mix(.17, .06, b);
    [1, -1].forEach(function (m) {
      function put(p, front, k, part) { out.push({ p: p.map(function (v) { return [v[0] * m, v[1] - 1.55, v[2] || 0]; }), front: front, k: k, part: part, m: m }); }
      var R = [rx, len, 0], C = [0, len, -.62 * b], tip = [mix(Q[0], Q[0] * .97, b), len, .16 * b];
      put([[0, 0, 0], C, R], true, 0, 'keel'); put([[0, 0, 0], R, tip], true, 1, 'wing');
      var F = [[0, 0], [hw, 0], IN], G = [[0, 0], IN, [hw, hw]], O = [[0, 0], [hw, hw], [hw, len], Q];
      if (b < .02) {
        if (a1 < Math.PI * .999 || a2 < .01) put(F.map(function (v) { return hinge(v, S2, S2, a1); }), a1 < Math.PI / 2, 3, 'flap');
        put(O.map(function (v) { return hinge(v, dx, dy, a2); }), a2 < Math.PI / 2, 4, 'flap');
        put(G.map(function (v) { return hinge(hinge(v, S2, S2, a1), dx, dy, a2); }), a1 < Math.PI / 2 ? true : a2 > Math.PI / 2, a2 > Math.PI / 2 ? 3.5 : 5, 'flap');
      } else put([[0, 0, .01], [mix(.02, .09, b), 1.77, .02], [1.02, len, .02 + .15 * b], [tip[0], len, tip[2] + .01]], false, 2, 'wing');
    });
    return out;
  }
  function turn(p, o) { // 自己先侧身，再转航向，再放倒成斜着看的样子，最后在画面里俯仰
    var x = p[0], y = p[1], z = p[2], c, s, t; c = Math.cos(o.bank); s = Math.sin(o.bank); t = x * c + z * s; z = -x * s + z * c; x = t;
    c = Math.cos(o.head); s = Math.sin(o.head); t = x * c - y * s; y = x * s + y * c; x = t; c = Math.cos(o.tilt); s = Math.sin(o.tilt); t = y * c - z * s; z = y * s + z * c; y = t;
    c = Math.cos(o.pitch); s = Math.sin(o.pitch); t = x * c - y * s; y = x * s + y * c; return [t, y, z];
  }
  function plane(o) {
    var faces = model(o.a1, o.a2, o.b).map(function (f) {
      var p = f.p.map(function (v) { return turn(v, o); }), a = p[0], b = p[1], c = p[2], U = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], V = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]], l = Math.hypot(n[0], n[1], n[2]) || 1;
      if (n[2] < 0) l = -l; var lit = (n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) / l, z = 0; p.forEach(function (v) { z += v[2] / p.length; }); f.q = p.map(function (v) { var s = 9 / (9 - v[2]) * o.size; return [o.x + v[0] * s, o.y + v[1] * s]; }); f.z = z; f.lit = lit; return f;
    });
    var under = o.b > .02 && Math.cos(o.tilt) * Math.cos(o.bank) < 0, wz = {}; // 折的时候按层叠，飞起来按远近叠
    if (o.b < .02) faces.sort(function (a, b) { return a.k - b.k; });
    else { faces.forEach(function (f) { var k = f.part === 'keel' ? 'k' : f.m; wz[k] = Math.min(wz[k] == null ? 9 : wz[k], f.z); }); faces.sort(function (a, b) { var i = wz[a.part === 'keel' ? 'k' : a.m], j = wz[b.part === 'keel' ? 'k' : b.m]; return i - j || (under ? b.k - a.k : a.k - b.k); }); }
    faces.forEach(function (f) {
      var c = f.front ? FRONT : BACK, s = .66 + .4 * Math.max(0, f.lit); if (f.part === 'keel') s *= 1 - .14 * o.b; g.beginPath(); f.q.forEach(function (v, i) { i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]); }); g.closePath();
      g.fillStyle = 'rgb(' + c.map(function (v) { return Math.round(Math.min(255, v * s)); }).join(',') + ')'; g.fill(); g.strokeStyle = 'rgba(58,34,14,' + (.13 + .21 * Math.max(o.b, f.part === 'flap' ? .6 * clamp(o.a1) : 0)).toFixed(3) + ')'; g.lineWidth = .9; g.stroke();
    });
    if (o.b < .02 && o.a2 < 3) letter(o, 1 - span(o.a2, 1.2, 2.6));
  }
  function letter(o, k) { // 信上的几行字和一枚红印，折着折着就包进去了
    if (k <= 0) return; g.save(); g.globalAlpha = k; g.lineWidth = 2; g.strokeStyle = 'rgba(30,32,31,.42)';
    function pt(x, y) { var v = turn([x, y - 1.55, 0], o), s = 9 / (9 - v[2]) * o.size; return [o.x + v[0] * s, o.y + v[1] * s]; }
    [[-.42, 1.62, .42], [-.5, 1.86, .5], [-.56, 2.1, .1]].forEach(function (l) { var a = pt(l[0], l[1]), b = pt(l[2], l[1]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); });
    g.fillStyle = '#B84B2A'; g.beginPath(); [[.34, 2.12], [.66, 2.1], [.68, 2.42], [.36, 2.44]].forEach(function (v, i) { v = pt(v[0], v[1]); i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]); }); g.fill(); g.restore();
  }

  /* ---------- 一帧 ---------- */
  var trail = [], last = -1;
  function ground(t) { var v = clamp((t - 1.15) / (END - 1.15)); return v < .5 ? 2 * v * v : 1 - 2 * (1 - v) * (1 - v); } // 山往后退了多少，和布景那边用同一条曲线
  function where(t) {
    var s = small ? Math.min(46, W * .118) : Math.min(74, H * .085), PX = SX - SD * (small ? .62 : .74), PY = SY + SD * .2, L = small ? W * .39 : W * .63, Y = SY + (small ? SD * .36 : SD * .3), R = small ? Math.min(74, H * .085) : Math.min(120, H * .13), o = { size: s, bank: 0, head: 0, tilt: 0, pitch: 0, a1: Math.PI * span(t, .5, .8), a2: Math.PI * span(t, .74, 1.02), b: span(t, .98, 1.32), alpha: 1 }, in_ = span(t, .12, .5), go = span(t, .98, 1.42);
    o.x = PX + (1 - in_) * -W * .1; o.y = PY + (1 - in_) * H * .24; o.alpha = clamp((t - .1) / .16); o.pitch = (1 - in_) * -.5; o.tilt = mix(-.12, .98, go); o.head = Math.PI / 2 * go; o.bank = .3 * Math.sin(go * Math.PI) + .1 * Math.sin(t * 5) * go; o.size = s * mix(1, .92, go);
    if (t > 1.02) { var m = span(t, 1.02, 1.62); o.x = mix(PX, L, m); o.y = mix(PY, Y, m) - Math.sin(m * Math.PI) * 10; o.pitch = -.16 * Math.sin(m * Math.PI); }
    if (sure || t < 2.4) { if (t > 1.6) { var th = (function (v) { v = clamp(v); return v + .32 * Math.sin(v * Math.PI * 2) / Math.PI / 2 * -1; })((t - 1.6) / .78) * Math.PI * 2; o.x = L + Math.sin(th) * R; o.y = Y - R + Math.cos(th) * R; o.pitch = -th; o.bank = .16 * Math.sin(th); } }
    else { o.x = L + Math.sin((t - 2.38) * .9) * 16; o.y = Y + Math.sin((t - 2.38) * 1.7) * 9; o.pitch = Math.sin((t - 2.38) * 1.7 + 1.2) * .07; o.bank = .12 * Math.sin((t - 2.38) * 1.3); } // 陌生地址：悬在那儿等人点头
    if (sure && t > 2.38) { var e = clamp((t - 2.38) / (END - .1 - 2.38)), k = 1 - Math.pow(1 - e, 1.8), ax = L + (FX - L) * k, ay = Y - Math.sin(e * Math.PI) * H * .035 + (FY - Y) * k * k; o.x = ax; o.y = ay; o.pitch = -.12 + .42 * e; o.size *= 1 - .5 * e; o.bank = .2 * Math.sin(e * 6); }
    return o;
  }
  function draw(t) {
    var o = where(t), sc = ground(t) * W * .55, i, p; g.clearRect(0, 0, W, H);
    if (t > 1.12 && t > last) { trail.push([o.x + sc, o.y]); last = t; if (trail.length > 260) trail.shift(); }
    if (trail.length > 2) { g.strokeStyle = 'rgba(30,32,31,.5)'; g.lineWidth = small ? 2 : 2.6; g.setLineDash([1, small ? 8 : 10]); g.beginPath(); for (i = 0; i < trail.length; i++) { p = trail[i]; i ? g.lineTo(p[0] - sc, p[1]) : g.moveTo(p[0] - sc, p[1]); } g.stroke(); g.setLineDash([]); }
    g.globalAlpha = o.alpha; plane(o); g.globalAlpha = 1;
  }

  /* ---------- 开演 ---------- */
  var OUT = 'cubic-bezier(.16,1,.3,1)', IO = 'cubic-bezier(.455,.03,.515,.955)';
  function play() {
    var set = [].slice.call($('set').children), n = set.length, gap = Math.min(30, 520 / Math.max(1, n)), ms = (END - 1.15) * 1000;
    set.forEach(function (el, i) { el.animate([{ transform: 'translate3d(0,-' + (90 + i * 37 % 60) + 'px,0) rotate(' + ((i * 53 % 34) - 17) + 'deg)', opacity: 0 }, { opacity: 1, offset: .45 }, { transform: 'translate3d(0,3px,0)', offset: .72 }, { transform: 'none', opacity: 1 }], { duration: 430, delay: 90 + i * gap, easing: 'cubic-bezier(.3,.2,.3,1)', fill: 'backwards' }); });
    [$('seal'), $('name')].forEach(function (el, i) { el.animate([{ transform: 'translate3d(0,22px,0) rotate(' + (i ? 0 : -14) + 'deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: i * 60, easing: OUT, fill: 'backwards' }); });
    $('sun').animate([{ transform: 'translate3d(0,' + H * .3 + 'px,0) scale(.6)' }, { transform: 'none' }], { duration: 760, easing: OUT, fill: 'backwards' });
    RIDGE.forEach(function (R, i) { var el = $('r' + i); el.animate([{ transform: 'translate3d(0,100%,0)' }, { transform: 'none' }], { duration: 620, delay: 40 + i * 60, easing: OUT, fill: 'backwards' }); if (sure) el.animate([{ transform: 'none' }, { transform: 'translate3d(' + -R.d + 'px,0,0)' }], { duration: ms, delay: 1150, easing: IO, fill: 'forwards' }); });
    if (!sure) return; $('flag').firstElementChild.animate([{ transform: 'skewY(-5deg) scaleX(.96)' }, { transform: 'skewY(5deg) scaleX(1)' }], { duration: 460, direction: 'alternate', iterations: 9, easing: 'ease-in-out' });
    for (var i = 1; i < 3; i++) $('reel').animate([{ transform: 'translate3d(0,' + -SD * (i - 1) + 'px,0)' }, { transform: 'translate3d(0,' + -SD * i + 'px,0)' }], { duration: 380, delay: i * 1000, easing: 'cubic-bezier(.5,0,.1,1.25)', fill: 'forwards' });
    var far = Math.hypot(Math.max(FX, W - FX), Math.max(FY, H - FY)) / 50 * 1.2; $('cover').animate([{ opacity: 1, transform: 'translate3d(' + (FX - 50) + 'px,' + (FY - 50) + 'px,0) scale(.02)' }, { opacity: 1, transform: 'translate3d(' + (FX - 50) + 'px,' + (FY - 50) + 'px,0) scale(' + far + ')' }], { duration: 380, delay: (END - .2) * 1000, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
    setTimeout(function () { if (!left) document.body.classList.add('gone'); }, (END - .02) * 1000);
  }
  function start() {
    build(); if (!u) { halt(); $('air').hidden = true; return; } if (!sure) $('reel').parentNode.classList.add('blank'), $('reel').hidden = true, $('flag').hidden = true;
    $('now').focus({ preventScroll: true, focusVisible: false });
    var started = false;
    function begin() {
      if (started || left || document.body.classList.contains('stop')) return;
      started = true;
      if (sure) timer = setTimeout(leave, (END + .12) * 1000);
      if (still) { for (var i = 1; i < 3 && sure; i++) (function (i) { setTimeout(function () { $('reel').style.transform = 'translate3d(0,' + -SD * i + 'px,0)'; }, i * 1000); })(i); draw(1.5); return; }
      play(); var t0 = 0; requestAnimationFrame(function f(now) { t0 = t0 || now; var t = (now - t0) / 1000; if (document.body.classList.contains('stop')) { g.clearRect(0, 0, W, H); return; } if (!sure || t < END + .1) requestAnimationFrame(f); if (!sure || t < END) draw(t); else g.clearRect(0, 0, W, H); });
    }
    function arm() {
      if (started || left || document.body.classList.contains('stop')) return;
      if (document.hidden) return;
      document.removeEventListener('visibilitychange', arm);
      requestAnimationFrame(function () { if (!document.hidden) begin(); else document.addEventListener('visibilitychange', arm); });
    }
    if (document.hidden) { draw(0); document.addEventListener('visibilitychange', arm); }
    else arm();
  }
  var wide = innerWidth; addEventListener('resize', function () { if (innerWidth === wide && small) return; wide = innerWidth; trail = []; build(); });
  window.Go = { draw: draw, get size() { return [W, H]; } };
  start();
})();
