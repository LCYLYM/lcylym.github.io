/* 首页的纸模型。平放着看是一幅拼贴，它同时也是这个模型的俯视图：
   同一批纸片，躺平是图，站起来是景。整件事只由一个数 T（0 平放，1 立起）推着走，拖到一半能停，也能反悔。 */
window.Scene = function (opt) {
  var canvas = opt.canvas, stage = opt.stage, narrow = opt.narrow, still = opt.still, SH = window.SHAPE, C = window.Card, M = window.M4, TEX = window.TEX;
  var gl = null; try { gl = window.Paper(canvas); } catch (e) { gl = null; }
  var ctx = gl ? null : canvas.getContext('2d'), loaded = false;
  function swap() { var c = canvas.cloneNode(); canvas.replaceWith(c); canvas = c; ctx = c.getContext('2d'); } // 起过 WebGL 的画布不能再画平面，换一张
  if (!gl && !ctx) swap();
  var rad = Math.PI / 180, PITCH = 42 * rad, YAW = 34 * rad, D = 2600, SUN = (function () { var a = [-.56, .42, .72], l = Math.hypot(a[0], a[1], a[2]); return a.map(function (v) { return v / l; }); })();
  var L = null, parts = [], G = {}, faces = [], S = null, W = 0, H = 0, dpr = 1, view = { S0: 1, O0: [0, 0], S1: 1, O1: [0, 0] }, T = 0, yaw = 0, look = [0, 0], away = false, wait = 0, hop = 0;
  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16) / 255; }); }
  function mix(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function smooth(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function chain() { var m = arguments[0]; for (var i = 1; i < arguments.length; i++) m = M.mul(m, arguments[i]); return m; }
  var CORE = hex('#F3EADA');

  /* ---------- 现画的贴图 ---------- */
  function pad(w, h, k, f) { var c = document.createElement('canvas'); c.width = w * k; c.height = h * k; var g = c.getContext('2d'); g.scale(k, k); f(g); return c; }
  function rnd(s) { return function () { s = s * 16807 % 2147483647; return (s % 100000) / 100000; }; }
  function trace(g, p) { g.beginPath(); p.forEach(function (q, i) { i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); }
  function box(x, y, w, h, r) { r = Math.min(r || 2, w / 2, h / 2); var p = []; [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]].forEach(function (c) { for (var i = 0; i <= 7; i++) { var a = (c[2] + i / 7) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); } }); return p; }
  function disc(r, n) { var p = []; for (var i = 0; i < n; i++) p.push([Math.cos(i / n * 6.2832) * r, Math.sin(i / n * 6.2832) * r]); return p; }
  var CAT = SH.round([[12, 0], [-6, -30], [-3, -88], [16, -116], [22, -154], [50, -133], [76, -137], [100, -133], [128, -154], [135, -114], [152, -84], [154, -30], [142, 0]], .3);
  var TAIL = SH.round([[0, 0], [2, -16], [34, -17], [44, -36], [30, -56], [38, -72], [58, -62], [66, -32], [48, -2]], .36);
  var ARROW = [[0, 0], [0, -84], [60, -26], [34, -22], [48, 6], [32, 14], [18, -15]];
  function paintCat(g) {
    g.translate(10, 158); g.save(); trace(g, CAT); g.clip(); g.fillStyle = '#F2ECE1'; g.fillRect(-10, -160, 180, 170);
    g.fillStyle = '#DFAC46'; g.beginPath(); g.moveTo(82, -160); g.quadraticCurveTo(100, -60, 94, 4); g.lineTo(136, 4); g.quadraticCurveTo(140, -90, 122, -124); g.lineTo(112, -140); g.closePath(); g.fill();
    g.fillStyle = '#B84B2A'; g.beginPath(); g.moveTo(24, -146); g.lineTo(27, -114); g.lineTo(46, -130); g.fill(); g.beginPath(); g.moveTo(126, -146); g.lineTo(125, -112); g.lineTo(105, -130); g.fill(); g.restore();
    g.fillStyle = g.strokeStyle = '#1E201F'; [[46, -101], [99, -101]].forEach(function (e) { g.beginPath(); g.ellipse(e[0] + 3, e[1] + 9, 3.4, 9.5, 0, 0, 7); g.fill(); });
    g.lineWidth = 2.6; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(66, -77); g.quadraticCurveTo(70, -70, 75.5, -76); g.quadraticCurveTo(81, -70, 85, -77); g.stroke();
    g.lineWidth = 1.7; [[3, -92, 24, -86], [2, -70, 24, -73], [148, -92, 127, -86], [149, -70, 127, -73]].forEach(function (w) { g.beginPath(); g.moveTo(w[0], w[1]); g.lineTo(w[2], w[3]); g.stroke(); });
  }
  function paintPanel(right) {
    return function (g) {
      var r = rnd(right ? 11 : 7); g.fillStyle = '#23282A'; g.fillRect(0, 0, 100, 180); g.save(); g.beginPath(); g.rect(right ? 3 : 9, 9, 88, 162); g.clip(); g.fillStyle = right ? '#22586A' : '#18424D'; g.fillRect(0, 0, 100, 180);
      if (right) { g.fillStyle = '#DFAC46'; g.beginPath(); g.arc(56, 62, 25, 0, 7); g.fill(); g.fillStyle = '#6B7B68'; g.beginPath(); g.moveTo(0, 150); g.lineTo(32, 106); g.lineTo(54, 134); g.lineTo(76, 112); g.lineTo(100, 140); g.lineTo(100, 180); g.lineTo(0, 180); g.fill(); }
      else { g.fillStyle = '#2C5E5B'; g.beginPath(); g.moveTo(0, 150); g.lineTo(30, 128); g.lineTo(62, 154); g.lineTo(100, 128); g.lineTo(100, 180); g.lineTo(0, 180); g.fill(); }
      g.fillStyle = '#F2ECE1'; for (var i = 0; i < 230; i++) { var d = Math.pow(r(), 1.7) * 84, y = 12 + r() * 158, s = .6 + r() * 1.5; g.globalAlpha = .5 + r() * .5; g.beginPath(); g.arc(right ? d : 100 - d, y, s, 0, 7); g.fill(); }
      g.restore();
    };
  }
  var PIX = ['....11111....', '..111111111..', '.11111111111.', '1111111111111', '1111111111111', '1.11.111.11.1', '......1......', '......1......', '......1......', '......1..1...', '......1..1...', '.......11....'];
  var NUM = { 2: ['111', '001', '111', '100', '111'], 1: ['010', '110', '010', '010', '111'], o: ['11', '11'] };
  function paintInk(g) { // 墨水屏上的今天：要带伞，21 度
    g.fillStyle = '#E9E3D5'; g.fillRect(0, 0, 44, 34); g.fillStyle = '#1E201F'; function dots(a, x, y, k) { a.forEach(function (r, j) { r.split('').forEach(function (c, i) { if (c === '1') g.fillRect(x + i * k, y + j * k, k, k); }); }); }
    dots(PIX, 4, 5, 1); dots(NUM[2], 22, 5, 2); dots(NUM[1], 30, 5, 2); dots(NUM.o, 38, 5, 1);
    [[4, 21, 36], [4, 25, 22], [28, 25, 8], [4, 29, 29]].forEach(function (b) { g.fillRect(b[0], b[1], b[2], b[1] === 21 ? 1 : 2); });
  }
  function paintBoard(g) {
    g.fillStyle = '#1F5563'; g.fillRect(0, 0, 228, 178); g.strokeStyle = '#DFAC46'; g.lineWidth = 1.6; g.lineJoin = 'round';
    for (var i = 0; i < 7; i++) { g.beginPath(); g.moveTo(92 + i * 7, 100); g.lineTo(92 + i * 7, 122 + i * 4); g.lineTo(140 + i * 4, 166 - i * 3); g.lineTo(212, 166 - i * 6); g.stroke(); }
    g.strokeStyle = '#8FB0B4'; g.lineWidth = 1.2; for (i = 0; i < 5; i++) { g.beginPath(); g.moveTo(16, 24 + i * 7); g.lineTo(46 + i * 3, 24 + i * 7); g.lineTo(62, 38 + i * 6); g.stroke(); }
    g.fillStyle = '#F2ECE1'; [[14, 14], [214, 14], [14, 164], [214, 164]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 4, 0, 7); g.fill(); });
  }
  function paintCard(g) { // 名片露在袋口外的那一截：一枚小印章，几行字
    g.fillStyle = '#FBF7EE'; g.fillRect(0, 0, 104, 82); g.fillStyle = '#B84B2A'; trace(g, SH.round([[11, 17.5], [20, 15.5], [27, 19], [26, 29], [18, 31.5], [10, 27]], .4)); g.fill();
    g.strokeStyle = '#FBF7EE'; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(14.5, 23.5); g.lineTo(22.5, 23); g.moveTo(18.5, 19.5); g.lineTo(18.8, 27.5); g.stroke();
    g.fillStyle = '#1E201F'; g.fillRect(35, 18, 29, 3.2); g.fillStyle = '#A79E8C'; g.fillRect(35, 24.5, 34, 1.9);
  }
  function paintPocket(g) { // 袋口上的字：用系统里的宋体现印，底透明，纸色由口袋自己出
    g.fillStyle = g.strokeStyle = '#1E201F'; g.font = '900 30px "Iowan Old Style", "Palatino Nova", Palatino, Georgia, "Songti SC", "STSong", "Noto Serif SC", "Source Han Serif SC", "SimSun", serif'; g.textBaseline = 'alphabetic'; g.fillText('友链', 12, 37);
    g.lineWidth = 1.7; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.arc(100, 28, 12, 0, 7); g.moveTo(96, 32); g.lineTo(104, 24); g.moveTo(97, 24); g.lineTo(104, 24); g.lineTo(104, 31); g.stroke();
  }
  function paintCheck(g) { g.strokeStyle = '#1E201F'; g.lineWidth = 3.4; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(9, 16.5); g.lineTo(14, 21.5); g.lineTo(23, 11); g.stroke(); }

  /* ---------- 造一片纸 ---------- */
  function group(id, delay) { return G[id] = { id: id, delay: delay, r: 0, h: 0, u: 0, th: 0, z: 0 }; }
  // o.put 给出这一帧的矩阵；o.flat 留给没有 WebGL 的浏览器画平面图用
  function add(g, verts, o) { var p = { g: g, mesh: gl ? gl.mesh(verts) : null, c: hex(o.c || '#F2ECE1'), e: o.e ? hex(o.e) : null, grain: o.grain == null ? .5 : o.grain, tex: o.tex || null, mode: o.mode || 0, put: o.put, flat: o.flat, img: o.img, box: o.box, noShadow: o.noShadow, m: M.id() }; if (!p.e) p.e = mix(p.c, CORE, .5); parts.push(p); return p; }
  function solid(g, poly, o) { if (o.box) o.box = o.box; o.flat = [poly]; return add(g, C.solid(poly, o.box), o); }
  function ring(g, a, b, o) { o.flat = [a, b]; return add(g, C.ring(a, b), o); }
  function strip(pts, w) { // 一条有宽度的线
    var l = [], r = []; pts.forEach(function (p, i) { var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1; l.push([p[0] - dy / q * w / 2, p[1] + dx / q * w / 2]); r.unshift([p[0] + dy / q * w / 2, p[1] - dx / q * w / 2]); });
    return l.concat(r);
  }
  function below(outline, f) { // 取轮廓里 y 比曲线 f 低的那部分
    var n = outline.length, s = 0; for (var i = 0; i < n; i++) if (outline[i][1] > f(outline[i][0]) && outline[(i + n - 1) % n][1] <= f(outline[(i + n - 1) % n][0])) s = i;
    var o = []; for (i = 0; i < n; i++) { var q = outline[(s + i) % n]; if (q[1] <= f(q[0])) break; o.push(q); }
    var a = o[o.length - 1][0], b = o[0][0]; for (i = 1; i < 28; i++) { var x = a + (b - a) * i / 28; o.push([x, f(x)]); } return o;
  }
  function wave(pts, x0, y0, w, h) { return function (x) { var t = clamp((x - x0) / w), i = 0; while (i < pts.length - 2 && pts[i + 1][0] < t) i++; var a = pts[i], b = pts[i + 1], k = (t - a[0]) / (b[0] - a[0]); k = (1 - Math.cos(clamp(k) * Math.PI)) / 2; return y0 + (a[1] + (b[1] - a[1]) * k) * h; }; }
  var LIP = [[0, .26], [.08, .17], [.2, .09], [.34, .04], [.48, .03], [.62, .07], [.76, .05], [.9, 0], [1, .03]];

  /* ---------- 摆场景 ---------- */
  var PLACE = {
    wide: { room: { x: 83, y: 270, w: 1340, hinge: 806, back: 22, cx: 770, cy: 575, see: .95, less: .22, deep: 82 }, lip1: [380, 762, 760, 240], lip2: [0, 742, 540, 220], dev: [978, 172, .96, -9, 1], toys: [1262, 236, 1], cursor: [1533, 214, 1], face: [262, 748, .76], plug: [1436, 706, 1, 80, 3], slip: [468, 414, 1, -5], hill: [476, -196, 1.06], ridge: [0, 1000, 1, 1], dark: 1432 },
    tall: { room: { x: -190, y: 204, w: 800, hinge: 478, back: 8, cx: 195, cy: 380, see: .86, less: .26, deep: 34 }, lip1: [-10, 462, 420, 130], lip2: [-10, 1010, 210, 130], dev: [112, 646, .58, -9, .42], toys: [246, 662, .46], cursor: [0, 0, 0], face: [84, 1014, .40], plug: [313, 978, .5, 45, 2], slip: [333, 224, .76, -4], hill: [336, -92, .56], ridge: [-120, 1214, .5, .54], dark: 312 }
  };
  function build() {
    parts.forEach(function (p) { if (p.mesh) { gl.g.deleteVertexArray(p.mesh.a); gl.g.deleteBuffer(p.mesh.b); } }); parts = [];
    var tall = narrow.matches, set = tall ? SH.TALL : SH.WIDE, P = tall ? PLACE.tall : PLACE.wide, out = {}, k = tall ? .55 : 1; L = { set: set, P: P, out: out, k: k, hits: [], sheet: {} };
    ['essays', 'sys', 'fun', 'keep', 'about', 'links', 'c2'].forEach(function (id) { if (set[id].length) out[id] = SH.pebble(set[id], set.gap, .44); });
    var keepH = {}; Object.keys(G).forEach(function (i) { keepH[i] = G[i].h; });
    ['hill', 'sys', 'fun', 'c2', 'essays', 'links', 'keep', 'about', 'land'].forEach(function (id) { group(id, 0).h = keepH[id] || 0; });
    // 桌面
    if (gl) add(null, C.top([[-3400, -3600], [5000, -3600], [5000, 3200], [-3400, 3200]]), { c: '#F2ECE1', mode: 1, noShadow: true, put: function () { return M.move(0, 0, -1); } });
    // 五大块（和两块石子）：一张厚卡纸
    function slab(id, c, h) { var g = G[id]; g.thick = h * (tall ? .5 : 1); solid(g, out[id], { c: c, put: function () { return chain(M.move(0, 0, g.z), M.scale(1, 1, g.th)); } }); }
    slab('essays', '#5B6A58', 26); slab('sys', '#1E201F', 30); slab('keep', '#18424D', 22); slab('fun', '#A9421F', 34); slab('about', '#DFAC46', 24); slab('links', '#B84B2A', 46); if (out.c2) slab('c2', '#6B7B68', 58);
    // 卡在某块上的片：at 在台面上方多高（平放时压到几乎没有）
    function on(id, x, y, o) { // o: z 立起后的高度 h 厚度 a 旋转 s 缩放
      var g = G[id]; return function () { var u = g.u, z = g.z + g.th + (o.lay || .4) + (o.z || 0) * u, h = (o.t0 || 1.2) + ((o.h || 4) - (o.t0 || 1.2)) * u, dx = o.dx ? o.dx(g) : 0; return chain(M.move(x + dx, y, z), M.rz((o.a || 0) * rad), M.scale((o.s || 1) * (o.grow ? o.grow(g) : 1), (o.s || 1) * (o.grow ? o.grow(g) : 1), h)); };
    }
    // 底边连着台面，立起来的片
    function stand(id, x, y, o) { // o: s 缩放 f 立到几度 back 立起时往后退多少 h 厚 turn 自转 d 前后错开
      var g = G[id]; return function () { var u = g.u, s = (o.s || 1) * (1 - (o.less || 0) * u); return chain(M.move(x, y - (o.back || 0) * u, g.z + g.th + (o.lay || .6) + (o.up || 0) * u), M.rx(-(o.f || 74) * rad * u), M.ry((o.turn || 0) * rad * u * u), M.move(0, 0, (o.d || 0) * u), M.scale(s, s, (o.t0 || 1.2) + ((o.h || 5) - (o.t0 || 1.2)) * u)); };
    }

    // 左上：等高线。平放时只看得见线，立起来才知道是一座山
    (function () {
      var g = G.hill, n = 15, q = P.hill, r = rnd(23), a = []; for (var i = 2; i < 7; i++) a.push([i, (r() - .5) * .34 / (i * .55), r() * 6.28]);
      for (i = 0; i < n; i++) (function (i) {
        var t = i / (n - 1), R = (356 - 326 * Math.pow(t, .9)) * q[2], cx = q[0] + (46 * t) * q[2], cy = q[1] - 30 * t * q[2], p = [];
        for (var j = 0; j < 96; j++) { var th = j / 96 * 6.2832, w = 1; a.forEach(function (b) { w += b[1] * Math.cos(b[0] * th + b[2] + t * 1.1) * (1 - t * .35); }); p.push([cx + Math.cos(th) * R * w * 1.06, cy + Math.sin(th) * R * w * .84]); }
        var h = 11.5 * q[2], put = function (d, e) { return function () { return chain(M.move(0, 0, i * h * g.u + d), M.scale(1, 1, .02 + (h - .02) * g.u + e)); }; };
        solid(g, p, { c: '#F1EADD', e: '#E0D3BC', grain: .3, put: put(i * .03, 0) });
        ring(g, p, SH.inset(p, 1.5), { c: '#B0A897', grain: 0, noShadow: true, put: function () { return chain(M.move(0, 0, (i + 1) * h * g.u + i * .03 + .3), M.scale(1, 1, .12)); } });
      })(i);
    })();

    // 随笔：看书的房间。纸盒立起来，盒底是真的比纸面深，转一转能看到旁边
    (function () {
      var g = G.essays, R = P.room, o = out.essays, h = R.hinge, arch = o.filter(function (q) { return q[1] < h; });
      // 从轮廓里切出平底的那一段
      var n = o.length, s = 0; for (var i = 0; i < n; i++) if (o[i][1] < h && o[(i + n - 1) % n][1] >= h) s = i; arch = []; for (i = 0; i < n; i++) { var q = o[(s + i) % n]; if (q[1] >= h) break; arch.push([q[0], q[1] - h]); }
      arch.unshift([arch[0][0] + 1, 0]); arch.push([arch[arch.length - 1][0] - 1, 0]); arch = SH.resample(arch); var inner = SH.inset(arch, 7 * k), hole = SH.inset(arch, 6.2 * k), deep = R.deep;
      function up() { var u = g.u; return chain(M.move(0, h - R.back * u, g.z + g.th + .7), M.rx(-73 * rad * u), M.move(R.cx, 0, 0), M.scale(1 - R.less * u, 1 - R.less * u, 1), M.move(-R.cx, 0, 0)); }
      ring(g, arch, inner, { c: '#EFE4D0', e: '#E7D6B8', grain: .25, put: function () { var d = 1.5 + deep * g.u; return chain(up(), M.move(0, 0, 1.5 - d), M.scale(1, 1, d)); } });
      add(g, C.top(hole), { mode: 2, noShadow: true, flat: [hole], put: function () { return chain(up(), M.move(0, 0, .2 - deep * g.u), M.scale(1, 1, .4)); } });
      L.room = function () { var u = g.u, v = 250 * k * u, s = (1 + v / D) * (1 + (R.see - 1) * u); return chain(up(), M.move(R.cx, R.cy - h, -v), M.scale(s, s, 1), M.move(R.x - R.cx, R.y - R.cy, 0)); };
      L.hits.push({ id: 'essays', poly: arch, at: up });
      solid(g, below(o, wave(LIP, P.lip1[0], P.lip1[1], P.lip1[2], P.lip1[3])), { c: '#66765F', put: function () { return chain(M.move(0, 0, g.z + g.th + 2.4), M.scale(1, 1, 1.6 + 7 * k * g.u)); } });
    })();

    // Agent 与真实系统：平放是一台墨水屏的正面，立起来一层层拆开
    (function () {
      var v = P.dev, s = v[2], ink = gl && T_('ink', 44, 34, 12, paintInk), pcb = gl && T_('pcb', 228, 178, 3, paintBoard), full = box(-128, -103, 256, 206, 22), win = box(-108, -83, 216, 166, 8);
      function lay(z, h, more) { var o = { z: z * s * v[4], h: h * s, s: s, a: v[3] }; for (var i in more) o[i] = more[i]; return on('sys', v[0], v[1], o); }
      solid(G.sys, full, { c: '#4A4F4D', e: '#6E736F', put: lay(0, 16, { lay: .2 }) });
      solid(G.sys, box(-92, -64, 118, 128, 8), { c: '#DFAC46', put: lay(16, 9, { lay: .5 }) });
      solid(G.sys, box(-114, -89, 228, 178, 10), { c: '#1F5563', e: '#3E7683', tex: pcb, img: 'pcb', box: [-114, -89, 228, 178], put: lay(58, 6, { lay: .9 }) });
      [[-60, -50, 44, 36, '#C4552F', 13], [10, -56, 40, 40, '#E9E3D5', 9], [66, -58, 30, 22, '#23282A', 8], [66, -26, 30, 22, '#23282A', 8], [-86, 16, 26, 44, '#E9E3D5', 11], [28, 34, 62, 26, '#23282A', 12]].forEach(function (b) { solid(G.sys, box(b[0], b[1], b[2], b[3], 3), { c: b[4], put: lay(64, b[5], { lay: 1.2, t0: .3 }) }); });
      solid(G.sys, box(-114, -89, 228, 178, 8), { c: '#E9E3D5', tex: ink, img: 'ink', box: [-114, -89, 228, 178], grain: .22, put: lay(116, 5, { lay: 1.8 }) });
      ring(G.sys, full, win, { c: '#D9D3C6', e: '#F2ECE1', put: lay(166, 9, { lay: 3.2 }) });
      // 拆解图里的四根引线
      [[-120, -95], [120, -95], [-120, 95], [120, 95]].forEach(function (c) { add(G.sys, C.solid(box(c[0] - 1, c[1] - 1, 2, 2, 1)), { c: '#DFAC46', e: '#DFAC46', noShadow: true, put: lay(4, 166 * v[4], { t0: .01, lay: .1 }) }); });
    })();

    // 好玩实验：猫、会折的屏、鼠标
    (function () {
      var q = P.toys, s = q[2], l = gl && T_('pl', 100, 180, 4, paintPanel(false)), r = gl && T_('pr', 100, 180, 4, paintPanel(true)), cat = gl && T_('cat', 180, 168, 4, paintCat);
      var px = q[0] + 190 * s;
      solid(G.fun, box(-100, -180, 100, 180, 3), { c: '#18424D', e: '#3A4042', tex: l, img: 'pl', box: [-100, -180, 100, 180], put: stand('fun', px, q[1] - 12 * s, { s: s, f: 84, turn: 27, h: 5, back: 74 * s }) });
      solid(G.fun, box(0, -180, 100, 180, 3), { c: '#22586A', e: '#3A4042', tex: r, img: 'pr', box: [0, -180, 100, 180], put: stand('fun', px, q[1] - 12 * s, { s: s, f: 84, turn: -27, h: 5, back: 74 * s }) });
      solid(G.fun, TAIL, { c: '#F2ECE1', e: '#D8CBB4', put: stand('fun', q[0] + 132 * s, q[1] - 1, { s: s, f: 76, h: 5, lay: 1.4, back: 6 }) });
      solid(G.fun, CAT, { c: '#F2ECE1', e: '#D8CBB4', tex: cat, img: 'cat', box: [-10, -158, 180, 168], grain: .3, put: stand('fun', q[0], q[1], { s: s, f: 76, h: 7, lay: 2.6, back: -14 * s }) });
      L.hits.push({ id: 'fun', poly: [[-6, -190], [290, -190], [290, 0], [-6, 0]], at: stand('fun', q[0], q[1], { s: s, f: 76, lay: 2.6 }) });
      if (P.cursor[2]) { var c = P.cursor; solid(G.fun, ARROW, { c: '#1E201F', e: '#4a4b48', put: stand('fun', c[0], c[1], { s: 1, f: 72, h: 4, up: 26 }) }); solid(G.fun, SH.inset(ARROW, 4), { c: '#F2ECE1', put: stand('fun', c[0], c[1], { s: 1, f: 72, h: 6.5, up: 26, lay: 1.6 }) }); }
    })();

    // 插件与维护：线、插头、插座。第二根是松的，指到这一块它才插上
    (function () {
      var q = P.plug, s = q[2], x = q[0], g = G.keep, chk = gl && T_('chk', 32, 32, 5, paintCheck), loose = opt.touch ? function () { return smooth((g.r - .55) / .45); } : function () { return smooth(g.h); };
      var o = out.keep, dark = []; for (var i = 0; i < o.length; i++) { var a = o[i], b = o[(i + 1) % o.length], ia = a[0] >= P.dark, ib = b[0] >= P.dark; if (ia) dark.push(a); if (ia !== ib) dark.push([P.dark, a[1] + (b[1] - a[1]) * (P.dark - a[0]) / (b[0] - a[0])]); }
      solid(g, dark, { c: '#14323D', e: '#D9D3C6', put: function () { return chain(M.move(0, 0, g.z + g.th), M.scale(1, 1, .3 + 9 * k * g.u)); } });
      function edge(y) { var m = 1e9; o.forEach(function (p) { if (Math.abs(p[1] - y) < 14) m = Math.min(m, p[0]); }); return m; }
      for (i = 0; i < q[4]; i++) (function (i) {
        var y = q[1] + i * q[3], col = ['#DFAC46', '#6B7B68', '#C4552F'][i], off = i === 1, gap = 96 * s, dx = off ? function () { return -gap * (1 - loose()); } : null, sag = [16, -14, 0][i] * s, x0 = edge(y - sag) + 3, x1 = x - 92 * s, pts = [];
        // 线头固定在边上，插头往前走时线跟着拉直，所以分两张画
        for (var j = 0; j <= 26; j++) { var t = j / 26; pts.push([x0 + (x1 - x0) * t, y - sag * (1 - smooth((t - .55) / .45))]); }
        var L0 = x1 - x0; solid(g, strip(pts.map(function (p) { return [p[0] - x0, p[1] - y]; }), 4.6 * s), { c: '#E9E3D5', grain: .1, put: function () { var u = g.u, w = off ? (L0 + dx()) / L0 : 1; return chain(M.move(x0, y, g.z + g.th + .5 + 11 * s * u), M.scale(w, 1, 1 + 4 * s * u)); } });
        [-11, 11].forEach(function (d) { solid(g, box(x - 30 * s, y + (d - 3) * s, 40 * s, 6 * s, 1), { c: '#E9E3D5', grain: .1, put: on('keep', 0, 0, { z: 10 * s, h: 6 * s, lay: .5, dx: dx }) }); });
        solid(g, box(x - 92 * s, y - 25 * s, 64 * s, 50 * s, 9 * s), { c: col, put: on('keep', 0, 0, { h: 32 * s, lay: .8, dx: dx }) });
        solid(g, box(x + 8 * s, y - 28 * s, 54 * s, 56 * s, 9 * s), { c: '#EDE6D8', put: on('keep', 0, 0, { z: 9 * k, h: 38 * s, lay: 1.4 }) });
        [-11, 11].forEach(function (d) { solid(g, box(x + 8 * s, y + (d - 4) * s, 22 * s, 8 * s, 1), { c: '#23282A', e: '#23282A', noShadow: true, put: on('keep', 0, 0, { z: 9 * k + 38 * s, h: .8, lay: 2.6 }) }); });
        var cx = x + 104 * s, z = { z: 9 * k, h: 9 * s, lay: 1.4 };
        if (off) { ring(g, disc(16, 48), disc(12, 48), { c: '#C4552F', put: on('keep', cx, y, { z: 9 * k, h: 7 * s, lay: 1.4, s: s }) }); for (var m = 0; m < 5; m++) solid(g, box(x - 24 * s - m * 16 * s, y - 1.3 * s, 9 * s, 2.6 * s, 1), { c: '#C4552F', grain: 0, noShadow: true, put: on('keep', 0, 0, { h: 1, lay: .3 }) }); z.grow = function () { return .001 + loose(); }; z.h = 11 * s; z.lay = 1.8; }
        z.s = s; solid(g, disc(16, 48), { c: '#DFAC46', tex: chk, img: 'chk', box: [-16, -16, 32, 32], put: on('keep', cx, y, z) });
      })(i);
    })();

    // 关于我：沿描边剪下来的头像
    (function () {
      var q = P.face, s = q[2], cut_ = TEX.cut[0].map(function (p) { return [p[0] - 207, p[1] - 413]; });
      solid(G.about, cut_, { c: '#FBF7EE', e: '#E8DCC6', tex: gl && T_('avatar'), img: 'avatar', box: [-231, -437, 463, 463], grain: .16, put: stand('about', q[0], q[1], { s: s, f: 74, h: 7, lay: .8, back: 4, less: .16 }) });
      L.hits.push({ id: 'about', poly: cut_, at: stand('about', q[0], q[1], { s: s, f: 74, h: 7, lay: .8, back: 4, less: .16 }) });
      solid(G.about, below(out.about, wave(LIP, P.lip2[0], P.lip2[1], P.lip2[2], P.lip2[3])), { c: '#C9912F', put: function () { var g = G.about; return chain(M.move(0, 0, g.z + g.th + 2.6), M.scale(1, 1, 1.6 + 8 * k * g.u)); } });
    })();

    // 友链：小石子上搁着一只纸口袋，插着三张名片。平放时是一叠索引卡，立起来就站在石子上；指到时名片从袋里探出来
    (function () {
      var q = P.slip, s = q[2], g = G.links, card = gl && T_('card', 104, 82, 6, paintCard); g.calm = .4; // 离标题近，指到时少抬一点
      function tuck(x, lift, back, lay, h, pop) { return function () { var u = g.u, v = lift + pop * smooth(g.h); return chain(M.move(q[0], q[1], g.z + g.th + lay), M.rz(q[3] * rad * (1 - .5 * u)), M.move(x * s, (7 - back) * s * u, 0), M.rx(-84 * rad * u), M.move(0, -v * s, 0), M.scale(s, s, .5 + (h * s - .5) * u)); }; }
      function index(at) { return SH.round([[-52, -68], [at - 17, -68], [at - 13, -78], [at + 13, -78], [at + 17, -68], [52, -68], [52, 0], [-52, 0]], .08); }
      solid(g, index(-30), { c: '#2F6A79', put: tuck(-5, 15, 17, .4, 3, 10) });
      solid(g, index(2), { c: '#DFAC46', put: tuck(4, 8, 12, 1, 3, 8) });
      solid(g, index(32), { c: '#FBF7EE', e: '#E8DCC6', tex: card, img: 'card', box: [-52, -82, 104, 82], grain: .2, put: tuck(-1, 2, 7, 1.6, 3, 6) });
      var mouth = [[-62, -50], [-16, -50]], i; for (i = 1; i < 12; i++) { var a = Math.PI * (1 - i / 12); mouth.push([Math.cos(a) * 16, -50 + Math.sin(a) * 9]); } mouth.push([16, -50], [62, -50], [59, 0], [-59, 0]);
      var pocket = tuck(0, 0, 0, 2.4, 5, 0); solid(g, mouth, { c: '#EFE4D0', e: '#D9C6A2', grain: .36, tex: gl && T_('pocket', 124, 50, 8, paintPocket), img: 'pocket', box: [-62, -50, 124, 50], put: pocket });
      L.hits.unshift({ id: 'links', poly: [[-62, -94], [62, -94], [62, 2], [-62, 2]], at: pocket });
      L.sheet.links = { poly: SH.pebble([[-62, -50], [62, -50], [59, 0], [-59, 0]], 0, .1), at: pocket }; // 点开时，内页从这只口袋里展开
    })();

    // 前面的山
    (function () {
      var q = P.ridge, s = q[2], g = G.land; if (!s) return;
      function put(y, f, lay, lower, sy) { return function () { var u = g.u; return chain(M.move(q[0], q[1] + y * s * u, lay + .4 + (lower || 0) * s * u), M.rx(-f * rad * u), M.scale(s, s * (1 - (sy == null ? .42 : sy) * u), 1 + 4 * u)); }; }
      function ridge(h, step, jag, seed) { var r = rnd(seed), p = [], x; for (x = -900; x <= 2500; x += step) p.push([x, -h(x) - (r() - .5) * jag]); p.push([2500, 0], [-900, 0]); return p; }
      // 太阳是一枚纸硬币：点一下抛起来，转到侧面那一刻换颜色，落回去就是月亮
      var seat = put(16, 62, 0, -34, .06), coin = solid(g, disc(58, 60), { c: '#B84B2A', put: function () {
        var k = dusk.x, n = Math.round(k * 3), a = (k * 3 - n) * Math.PI, c = COIN[n % 2]; coin.c = c[0]; coin.e = c[1]; L.sun.m = chain(seat(), M.move(446, -146 - 26 * k - Math.sin(k * Math.PI) * 118, Math.abs(Math.sin(a)) * 58 + Math.sin(k * Math.PI) * 60)); return a ? chain(L.sun.m, M.rz(.3), M.ry(a), M.rz(-.3)) : L.sun.m;
      } }); L.sun = { r: 58, m: M.id(), at: function () { return L.sun.m; } };
      // 夜里桌面空着的地方落下几颗纸星星；立起来的时候它们是悬着的
      (function () {
        var r = rnd(tall ? 31 : 77), n = tall ? 13 : 30, i, tries = 0, got = [], land = Object.keys(out).map(function (i) { return out[i]; }); function within(x, y, p) { var c = false; for (var i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; }
        while (got.length < n && tries++ < 900) { var x = 24 + r() * (set.W - 48), y = 26 + r() * (q[1] - 240 * s - 26), a = (tall ? 4.6 : 7) + r() * (tall ? 4 : 8); if (!tall && x < 450 && y > 280 && y < 510 || tall && y < 330 && x < 260 || land.some(function (p) { return [[0, 0], [a, a], [-a, a], [a, -a], [-a, -a]].some(function (d) { return within(x + d[0] * 1.4, y + d[1] * 1.4, p); }); }) || got.some(function (b) { return Math.hypot(b[0] - x, b[1] - y) < (tall ? 40 : 92); })) continue; got.push([x, y, a, r()]); }
        got.forEach(function (b, i) { var p = [], j; for (j = 0; j < 8; j++) { var w = j % 2 ? b[2] * .36 : b[2] * (j % 4 ? .8 : 1.2); p.push([Math.sin(j / 8 * 6.2832) * w, -Math.cos(j / 8 * 6.2832) * w]); } var part = solid(g, p, { c: i % 4 ? '#FBEFCB' : '#EBC476', grain: .1, put: function () { var v = clamp(dusk.x * 2 - b[3] * .9); part.hide = v < .01; return chain(M.move(b[0], b[1], .6 + g.u * (40 + b[3] * 110) * L.k), M.rx(-g.u * .9), M.rz((1 - v) * 2.4 + (b[3] - .5) * .5), M.scale(v, v, 1.6)); } }); });
      })();
      solid(g, ridge(function (x) { return 150 + 46 * Math.sin(x / 128 + 1.1) + 26 * Math.sin(x / 61 + 2.2); }, 13, 6, 5), { c: '#7A8A76', put: put(24, 58, .5) });
      var pk = [[-900, 60], [-760, 128], [-600, 66], [-430, 150], [-240, 72], [-60, 104], [40, 62], [136, 142], [292, 70], [430, 168], [612, 72], [700, 108], [776, 66], [894, 158], [1040, 70], [1128, 182], [1330, 64], [1440, 126], [1560, 70], [1700, 150], [1900, 60], [2100, 140], [2500, 60]], r = rnd(9), line = [];
      for (var i = 0; i < pk.length - 1; i++) for (var j = 0; j < 9; j++) { var t = j / 9; line.push([pk[i][0] + (pk[i + 1][0] - pk[i][0]) * t, -(pk[i][1] + (pk[i + 1][1] - pk[i][1]) * t) + (j ? (r() - .5) * 7 : 0)]); }
      solid(g, line.concat([[2500, 0], [-900, 0]]), { c: '#1D4C59', put: put(56, 56, 1.6) });
      for (i = 1; i < pk.length - 1; i += 2) { var a = pk[i], b = pk[i + 1], f = [[a[0], -a[1] + 3]], n = 5; for (j = 1; j < n; j++) f.push([a[0] + (b[0] - a[0]) * j / n, -(a[1] + (b[1] - a[1]) * j / n) + 7]); f.push([b[0] - 6, -30], [a[0] + 46, -30], [a[0] + 20, -a[1] * .42], [a[0] + 26, -a[1] * .58], [a[0] + 6, -a[1] * .78]); solid(g, f, { c: '#16343F', e: '#16343F', grain: .7, put: put(56, 56, 2.8, 5) }); }
      solid(g, ridge(function (x) { return 44 + 13 * Math.sin(x / 150) + 9 * Math.sin(x / 57 + 1); }, 11, 5, 3), { c: '#23282A', put: put(72, 54, 3.8) });
    })();
    order(); if (opt.onbuild) opt.onbuild(L);
  }

  /* ---------- 贴图与太阳 ---------- */
  var PLAIN = { paper: '#EFE8DA', grain: '#808080', avatar: '#E6DECF' };
  function decode(src, n) { // 两条解码的路轮着试：先把内联数据直接解成位图，再退回普通 <img>
    if (window.createImageBitmap && !(n % 2)) { var d = src.split(','), b = atob(d[1]), a = new Uint8Array(b.length), k; for (k = 0; k < b.length; k++) a[k] = b.charCodeAt(k); return createImageBitmap(new Blob([a], { type: d[0].slice(5).split(';')[0] })); }
    var i = new Image(); i.src = src; return (i.decode ? i.decode() : new Promise(function (ok, no) { i.onload = ok; i.onerror = no; })).then(function () { return i; });
  }
  function load(name, n) { // 落到画布上、确认真有内容才用；解码失败或解出空图就换条路重来
    return decode(TEX[name], n).then(function (i) {
      var c = document.createElement('canvas'), w = c.width = i.naturalWidth || i.width, h = c.height = i.naturalHeight || i.height, g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0);
      return g.getImageData(w >> 1, h >> 1, 1, 1).data[3] ? c : null;
    }).catch(function () { return null; }).then(function (c) {
      if (c) return c;
      if (n < 9) return new Promise(function (ok) { setTimeout(ok, 40 + n * 40); }).then(function () { return load(name, n + 1); });
      return pad(name === 'avatar' ? 415 : 512, name === 'avatar' ? 415 : 512, 1, function (g) { g.fillStyle = PLAIN[name]; g.fillRect(0, 0, 512, 512); }); // 实在不行就用素色，不能黑掉
    });
  }
  var cache = {}, imgs = {};
  function T_(name, w, h, k, f) { if (!cache[name]) { if (f) imgs[name] = pad(w, h, k, f); cache[name] = gl.texture(imgs[name]); } return cache[name]; }
  function light() { var t = narrow.matches; S = { sun: SUN, box: gl.sunbox(SUN, t ? [-80, -260, 0] : [-160, -480, 0], t ? [470, 1290, 260] : [1800, 1090, 460]), paper: T_('paper'), grain: T_('grain') }; }

  /* ---------- 镜头 ---------- */
  function rest() { return narrow.matches ? .08 : YAW; } // 窄屏松手后只停在五块的字都看得全的角度；按着的时候可以多转
  function eye(t, a, tilt) { // 平放时镜头正对桌面，但“轴”是斜的：图不变形，只有高起来的东西往上错开
    var f = 1 - smooth(t), sh = M.id(); sh[8] = (-.10 + look[0] * .22) * f; sh[9] = (-.60 + look[1] * .22) * f; var p = pivot();
    return chain(M.rx(PITCH * t + (tilt || 0)), M.rz(a), sh, M.move(-p[0], -p[1], 0));
  }
  function pivot() { return narrow.matches ? [195, 690] : [800, 520]; }
  function lens(E, S_, O) { var m = new Array(16); for (var c = 0; c < 4; c++) { var w = (c === 3 ? 1 : 0) - E[c * 4 + 2] / D; m[c * 4] = E[c * 4] * S_ + O[0] * w; m[c * 4 + 1] = E[c * 4 + 1] * S_ + O[1] * w; m[c * 4 + 2] = E[c * 4 + 2]; m[c * 4 + 3] = w; } return m; }
  var px = M.id();
  function camera() {
    var t = T > 1 ? 1 + (T - 1) * .3 : T, s = view.S0 + (view.S1 - view.S0) * t, o = [view.O0[0] + (view.O1[0] - view.O0[0]) * t, view.O0[1] + (view.O1[1] + top() - view.O0[1]) * t];
    px = lens(eye(t, yaw * t + look[0] * -.035 * t, look[1] * .03 * t), s, o); return px;
  }
  function glview(m) { // 像素坐标换成裁剪坐标，深度按真实距离排
    var n = D - 1500, f = D + 2600, A = (f + n) / (f - n), B = -2 * f * n / (f - n), o = new Array(16);
    for (var c = 0; c < 4; c++) { var w = m[c * 4 + 3]; o[c * 4] = m[c * 4] * 2 / W - w; o[c * 4 + 1] = w - m[c * 4 + 1] * 2 / H; o[c * 4 + 2] = A * w + (c === 3 ? B / D : 0); o[c * 4 + 3] = w; } return o;
  }
  function at(m, x, y, z) { var q = M.at(m, x, y, z || 0); return [q[0] / q[3], q[1] / q[3]]; }
  function cssm(m) { // 躺平时退回二维矩阵，保持文字锐利
    if (Math.abs(m[3]) < 1e-9 && Math.abs(m[7]) < 1e-9) return 'matrix(' + [m[0], m[1], m[4], m[5], m[12], m[13]].map(function (v) { return (v / m[15]).toFixed(5); }).join(',') + ')';
    var o = m.slice(); [2, 6, 14].forEach(function (i) { o[i] = 0; }); o[10] = 1; return 'matrix3d(' + o.map(function (v) { return +v.toFixed(9); }).join(',') + ')';
  }
  function top() { return narrow.matches || H > innerHeight + 1 ? scrollY : 0; }

  /* ---------- 一帧 ---------- */
  function order(ox, oy) { // 从手点的地方一圈圈往外立
    if (T > .001 && T < .999) return; var set = L.set, m = 1; ox = ox == null ? 0 : ox; oy = oy == null ? 0 : oy;
    var c = { hill: [L.P.hill[0], 0], land: [set.W / 2, set.H] }; Object.keys(G).forEach(function (id) { var o = L.out[id]; if (o) { var x = 0, y = 0; o.forEach(function (p) { x += p[0] / o.length; y += p[1] / o.length; }); c[id] = [x, y]; } });
    Object.keys(c).forEach(function (id) { G[id].delay = Math.hypot(c[id][0] - ox, c[id][1] - oy); m = Math.max(m, G[id].delay); }); Object.keys(G).forEach(function (id) { G[id].delay = (G[id].delay || 0) / m; });
  }
  function pose() {
    Object.keys(G).forEach(function (id) { var g = G[id], near = 1 - g.delay * .5; g.r = smooth(T * 1.45 - g.delay * .45) + Math.max(0, T - 1) * near; g.u = Math.max(0, g.r + g.h * (1 - g.r) * .4); g.th = 2.4 + ((g.thick || 0) - 2.4) * g.r + Math.max(0, g.h) * (1 - g.r) * 7; g.z = Math.max(-2, g.h * (9 + 9 * g.r) * L.k * (g.calm || 1)) + hop * 150 * L.k * near; });
  }
  var queued = false, stale = true;
  // 统一合并到下一帧 rAF，避免滚动/指针事件之间在微任务里插画、造成双倍提交和输入阻塞
  function dirty() { stale = true; if (queued || away) return; queued = true; requestAnimationFrame(function () { if (stale) render(); else queued = false; }); }
  // 真实显卡始终保持全清分辨率，不再在过渡中途改画布尺寸（反复重分配 WebGL 缓冲是之前卡顿和发糊的主因）；
  // 只有确认是软件渲染器时，才在 layout 时一次性降到 0.6 倍。
  var isSoft = false, shadowDirty = true, cost = 0, lastFlat = false;
  if (gl) {
    try {
      var ext = gl.g.getExtension('WEBGL_debug_renderer_info');
      var rndr = ext ? gl.g.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.g.getParameter(gl.g.RENDERER);
      isSoft = /swiftshader|llvmpipe|software/i.test(rndr || '');
    } catch (_) {}
  }
  var qScale = isSoft ? .6 : 1, eased = false;
  function size(q) { var cw = Math.round(W * dpr * q), ch = Math.round(H * dpr * q); if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; } }
  // 动着的时候影子少采几次样、只画屏幕里看得见的那一段；一停下来就用全套重画一帧，静止画面和原来一样
  var held = false, wasMoving = false, lap = 0, laps = [];
  function moving() { return held || dusk.on || sT.on || sN.on || sY.on || (sx.on || sy.on) && high() || Object.keys(hover).some(function (i) { return hover[i].on; }); }
  function pace(mv) { // 连着三十来帧都赶不上，说明这块显卡吃力：等停稳了把画布精度降一档，只降一次
    var now = performance.now(); if (mv && lap && now - lap < 400) laps.push(now - lap); lap = mv ? now : 0; if (isSoft || eased || laps.length < 32) return; if (mv) return;
    var a = laps.slice().sort(function (x, y) { return x - y; }); laps = []; if (a[a.length >> 1] > 24) { eased = true; qScale = .75; size(qScale); shadowDirty = true; render(); } // 改尺寸会清空画布，当场补一帧
  }
  function render() {
    queued = false; if (away || !L || !W) return; var mv = moving();
    if (mv !== wasMoving) { wasMoving = mv; stage.classList.toggle('moving', mv); }
    stale = false; pose(); camera();
    if (gl) {
      var isFlat = T === 0 && !hop && !dusk.on;
      Object.keys(G).forEach(function (i) { if (G[i].h) isFlat = false; });
      S.flat = isFlat; S.fast = mv && !isFlat; S.clip = null; if (narrow.matches && !isFlat) { var ky = canvas.height / H, up = top(); S.clip = [Math.max(0, Math.floor((up - 90) * ky)), Math.min(canvas.height, Math.ceil((up + innerHeight + 90) * ky))]; if (S.clip[1] <= S.clip[0]) S.clip = null; }
      parts.forEach(function (p) { p.m = p.put(); p.glow = p.g && p.g.h > 0 ? p.g.h * .035 : 0; });
      var skipShadow = isFlat && lastFlat && !shadowDirty;
      var t0 = performance.now();
      gl.draw(parts, glview(px), S, skipShadow);
      if (!skipShadow) shadowDirty = false;
      lastFlat = isFlat;
      if (isSoft) cost = performance.now() - t0;
    } else flat2d();
    faces.forEach(function (f) { f.el.style.transform = cssm(M.mul(px, f.at())); });
    if (opt.onframe) opt.onframe(T, yaw); if (gl) pace(mv);
  }
  function flat2d() { // 没有 WebGL：把同一批纸片按平放的样子画出来
    var g = ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.fillStyle = '#F2ECE1'; g.fillRect(0, 0, canvas.width, canvas.height);
    parts.filter(function (p) { return p.g === G.land; }).concat(parts.filter(function (p) { return p.g !== G.land; })).forEach(function (p) {
      if (!p.flat) return; var m = M.mul(px, p.put()); g.setTransform(m[0] * dpr / m[15], m[1] * dpr / m[15], m[4] * dpr / m[15], m[5] * dpr / m[15], m[12] * dpr / m[15], m[13] * dpr / m[15]);
      g.beginPath(); p.flat.forEach(function (q) { q.forEach(function (v, i) { i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]); }); g.closePath(); });
      if (p.mode === 2) { g.globalCompositeOperation = 'destination-out'; g.fill('evenodd'); g.globalCompositeOperation = 'source-over'; return; }
      g.fillStyle = 'rgb(' + p.c.map(function (v) { return Math.round(v * 255); }).join(',') + ')'; g.fill('evenodd'); if (p.img && imgs[p.img]) { g.save(); g.clip('evenodd'); g.drawImage(imgs[p.img], p.box[0], p.box[1], p.box[2], p.box[3]); g.restore(); }
    });
  }

  /* ---------- 取景：平放铺开整张图，立起来把整座模型收进一屏 ---------- */
  var sized = '';
  function layout(force) {
    if (!loaded) return; // 图没到齐就搭，会把空贴图一直用下去
    var w = document.documentElement.clientWidth, h = innerHeight, tall = narrow.matches, set = tall ? SH.TALL : SH.WIDE, k, ox, oy = 0, hh;
    if (tall) { k = Math.min(w / 390, 1.5); ox = (w - 390 * k) / 2; hh = set.H * k; } else { k = Math.max(Math.min(w / 1600, h / 1000), w / 1600 * .84); ox = w - 1600 * k; oy = Math.max(0, h - 1000 * k); hh = Math.max(h, 1000 * k); }
    stage.style.height = hh + 'px'; W = w; H = Math.round(hh); if (!L || L.set !== set) { if (gl) light(); build(); shadowDirty = true; }
    dpr = Math.min(devicePixelRatio || 1, 2); size(qScale);
    var p = pivot(); view.S0 = k; view.O0 = [ox + p[0] * k, oy + p[1] * k];
    var a = [1e9, 1e9, -1e9, -1e9], m; function see(x, y, z) { var q = at(m, x, y, z); a[0] = Math.min(a[0], q[0]); a[1] = Math.min(a[1], q[1]); a[2] = Math.max(a[2], q[0]); a[3] = Math.max(a[3], q[1]); }
    (tall ? [-rest(), 0, rest()] : [0]).forEach(function (yaw) { // 窄屏没有余地，左右转到头也要装得下
      m = lens(eye(1, yaw), 1, [0, 0]);
      ['essays', 'sys', 'fun', 'keep', 'about'].forEach(function (id) { L.out[id].forEach(function (q, i) { if (tall) see(q[0], q[1], G[id].thick); else if (i % 6 === 0) see(Math.min(q[0], 1640), q[1], 0); }); });
      if (tall) see(200, -40, 70);
    });
    if (!tall) { see(560, -330, 150); see(20, 60, 0); see(800, 1085, 0); }
    var mx = tall ? 10 : Math.max(20, w * .022), mt = tall ? 58 : 26, mb = tall ? 66 : -4; view.S1 = Math.min((w - mx * 2) / (a[2] - a[0]), (h - mt - mb) / (a[3] - a[1])); view.O1 = [w / 2 - (a[0] + a[2]) / 2 * view.S1, tall ? mt + (h - mt - mb) / 2 - (a[1] + a[3]) / 2 * view.S1 : h - mb - a[3] * view.S1];
    var foot = at(lens(eye(1, 0), 1, [0, 0]), tall ? 195 : 800, set.H + 72 * (tall ? PLACE.tall : PLACE.wide).ridge[2], 0)[1] * view.S1 + view.O1[1]; view.O1[1] += Math.max(0, Math.min(60, h + (tall ? 14 : 12) - foot)); // 山脚压住屏幕下沿
    var now = [w, H, dpr, tall].join(); if (!force && !stale && tall && now === sized && T === 0 && !hop && !moving()) return; // 手机划着划着地址栏收起也算改尺寸，平放的画面没有变，不重画
    sized = now; dirty();
  }

  /* ---------- 推它的几根弹簧 ---------- */
  // 立起和放平用这一根：略欠阻尼，冲过头一点再落稳。立起时整座模型多站起来一点，放平时纸从桌上弹起一下
  function Snap() {
    var s = Spring(0, .85, move), step = s.step; s.zeta = .62;
    s.step = function (dt) {
      if (!s.on || s.zeta >= 1) return step(dt);
      var w = 6.2832 / s.response, z = s.zeta, wd = w * Math.sqrt(1 - z * z), d = s.x - s.to, e = Math.exp(-z * w * dt), c = Math.cos(wd * dt), q = Math.sin(wd * dt), b = (s.v + z * w * d) / wd;
      s.x = s.to + e * (d * c + b * q); s.v = e * (s.v * c - (d * wd + z * w * b) * q);
      if (!s.to && d < 0 && s.x >= 0) s.x = s.v = 0; // 纸从桌上弹起又落回来，落到桌面就停，不再往上抬
      if (Math.abs(s.x - s.to) < s.eps && Math.abs(s.v) < s.eps * 12) { s.x = s.to; s.v = 0; s.on = false; }
      move(); return s.on;
    };
    return s;
  }
  function move() { if (!sT || !sN) return; var x = sT.x + sN.x; T = Math.max(0, x); hop = Math.max(0, -x); dirty(); if (opt.onmove) opt.onmove(T); }
  var sN = null, sT = Snap(); sT.eps = .0012; sN = Spring(0, .12, move); // sN：滚轮还没滚够时，先探出去的那一点（跟手）
  function go(on, response, zeta, v) { if (sN.x || sN.on) { sT.x += sN.x; sN.x = sN.to = sN.v = 0; sN.on = false; } if (v != null) sT.v = v; sT.response = response; sT.zeta = zeta; sT.go(on ? 1 : 0); }
  var sY = Spring(0, .48, function (v) { yaw = v; dirty(); }), sx = Spring(0, .8, function (v) { look[0] = v; if (high()) dirty(); }), sy = Spring(0, .8, function (v) { look[1] = v; if (high()) dirty(); }), hover = {};
  function still_() { return opt.still && opt.still.matches; }
  function high() { return T > 0 || Object.keys(G).some(function (i) { return G[i].h; }); } // 全躺平时没有高低，指针动也不必重画
  function hot(id) { return hover[id] || (hover[id] = Spring(0, .42, function (v) { if (G[id]) G[id].h = v; dirty(); })); }

  // 白天和夜里：0 是太阳，1 是月亮
  var COIN = [['#B84B2A'], ['#F6E7BE']].map(function (c) { c = hex(c[0]); return [c, mix(c, CORE, .5)]; }), dusk = Spring(0, 1.05, function () { shadowDirty = true; dirty(); });

  var api = {
    dusk: function (on) { if (on !== undefined) dusk.go(on ? 1 : 0); return dusk.x; }, night: function () { return dusk.to === 1; }, sun: function () { return L.sun; },
    lights: function () { var a = M.mul(px, L.sun.m), c = at(a, 0, 0, 1), e = at(a, 0, -L.sun.r, 1), o = [1e9, 1e9, -1e9, -1e9], z = G.essays.z + G.essays.th; L.out.essays.forEach(function (q) { var v = at(px, q[0], q[1], z); o = [Math.min(o[0], v[0]), Math.min(o[1], v[1]), Math.max(o[2], v[0]), Math.max(o[3], v[1])]; }); var w = o[2] - o[0], h = o[3] - o[1]; return { moon: [c[0], c[1], Math.hypot(e[0] - c[0], e[1] - c[1])], room: [(o[0] + o[2]) / 2, (o[1] + o[3]) / 2 - h * (.05 + .28 * Math.min(1, T)), Math.min(h * .52 + w * .06, w * .5) * (narrow.matches ? 1 - .18 * Math.min(1, T) : 1)] }; },
    ok: !!gl, faces: faces, waiting: function () { return 0; }, cost: function () { return cost; }, layout: layout, dirty: dirty,
    T: function () { return T; }, yaw: function () { return yaw; }, to: function () { return sT.to; },
    raise: function (on, slow, v) { order.apply(null, api.origin || []); api.origin = null; go(on, slow ? 1.15 : (on ? .56 : .50), slow ? .74 : (on ? .68 : .66), v); if (!on) sY.go(0); },
    lean: function (v) { if (!still_()) sN.go(v); },
    jump: function (t) { sN.set(0); sT.set(t); sY.set(0); }, order: order,
    drag: function (t, y, vt, vy) { held = true; sN.set(0); sT.set(clamp(t), vt || 0); sY.set(Math.max(-1, Math.min(1, y / YAW)) * YAW, vy || 0); }, settle: function (on, vt, vy) { held = false; go(on, .52, .70, Math.max(-5, Math.min(5, vt || 0))); sY.v = vy || 0; sY.go(on ? Math.max(-rest(), Math.min(rest(), yaw + (vy || 0) * .16)) : 0); },
    turn: function (d) { sY.go(Math.max(-rest(), Math.min(rest(), sY.to + d))); },
    look: function (x, y) { sx.go(x); sy.go(y); }, hover: function (id, v) { hot(id).go(v); }, drop: function (id) { hot(id).set(1); hot(id).go(0); },
    outline: function (id) { pose(); camera(); var f = L.sheet[id]; if (f) { var m = M.mul(px, f.at()), b = stage.getBoundingClientRect(); return f.poly.map(function (q) { var p = at(m, q[0], q[1], 1); return [p[0] + b.left, p[1] + b.top]; }); } var g = G[id], z = g.z + g.th, r = stage.getBoundingClientRect(); return L.out[id].map(function (q) { var p = at(px, q[0], q[1], z); return [p[0] + r.left, p[1] + r.top]; }); },
    board: function (x, y) { var g = [], s = view.S0; return [(x - view.O0[0]) / s + pivot()[0], (y - view.O0[1]) / s + pivot()[1]]; },
    away: function (v) { if (v) { away = true; stale = true; wasMoving = false; lap = 0; stage.classList.remove('moving'); return; } if (!away) return; away = false; layout(true); render(); }, // 藏起来过的画布不保证还留着上一帧，回来先当场重画
    spotOf: function () { var g = G.essays; return M.move(0, 0, g.z + g.th + 4 + 7 * L.k * g.u); }, faceOf: function (id) { return function () { var g = G[id]; return M.move(0, 0, g ? g.z + g.th + .5 : 0); }; }, out: function () { return L.out; }, room: function () { return L.room(); }, get L() { return L; }, G: G, M: M
  };
  function upload() { cache = { paper: gl.texture(imgs.paper, true), grain: gl.texture(imgs.grain, true) }; }
  api.ready = Promise.all(['paper', 'grain', 'avatar'].map(function (n) {
    return load(n, 0).then(function (c) {
      if (n === 'avatar') { var a = c; c = pad(463, 463, 1, function (g) { g.fillStyle = '#fff'; g.fillRect(0, 0, 463, 463); g.drawImage(a, 24, 24); }); }
      imgs[n] = gl ? c.getContext('2d').getImageData(0, 0, c.width, c.height) : c; // 像素留在内存里：显卡重置时画布也会被清空
    });
  })).then(function () {
    loaded = true; if (gl) upload(); else plates();
  });
  function plates() { // 平面版要用的图
    ['paper', 'grain', 'avatar'].forEach(function (n) { var d = imgs[n]; if (d instanceof ImageData) imgs[n] = pad(d.width, d.height, 1, function (g) { g.putImageData(d, 0, 0); }); });
    [['ink', 44, 34, 12, paintInk], ['pcb', 228, 178, 3, paintBoard], ['pl', 100, 180, 4, paintPanel(false)], ['pr', 100, 180, 4, paintPanel(true)], ['cat', 180, 168, 4, paintCat], ['card', 104, 82, 6, paintCard], ['pocket', 124, 50, 8, paintPocket], ['chk', 32, 32, 5, paintCheck]].forEach(function (a) { imgs[a[0]] = pad(a[1], a[2], a[3], a[4]); });
  }
  // 手机切到后台、显卡重置都会丢掉上下文：还回来就整套重建；页面看得见却等了五秒还不还，就退回平面版
  var pause = 0;
  function fresh() { shadowDirty = true; lastFlat = false; parts = []; L = null; if (!loaded) return; if (gl) upload(); else plates(); layout(); }
  if (gl) {
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); var n = 0; clearInterval(pause); pause = setInterval(function () { if (document.hidden) n = 0; else if (++n > 9) { clearInterval(pause); gl = null; swap(); api.ok = false; api.jump(0); fresh(); if (opt.onflat) opt.onflat(); } }, 500); });
    canvas.addEventListener('webglcontextrestored', function () { clearInterval(pause); if (!gl) return; gl = window.Paper(canvas); fresh(); });
  }
  return api;
};
