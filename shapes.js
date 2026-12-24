/* 形状：五大块共用顶点，中间留一道纸缝；links 是友链那块小石子，不占大块的位置。首页的模型、左上角的标记、展开的纸，用的都是这一份。 */
(function () {
  var N = 112;
  var WIDE = { gap: 9, W: 1600, H: 1000,
    essays: [[470, 440], [560, 352], [760, 312], [960, 326], [1080, 420], [1110, 580], [1070, 760], [960, 880], [760, 926], [560, 906], [420, 850], [500, 720], [520, 560]],
    sys:    [[560, 352], [590, 170], [690, 10], [860, -70], [1060, -70], [1130, 60], [1150, 220], [1080, 420], [960, 326], [760, 312]],
    fun:    [[1060, -70], [1130, -200], [1400, -260], [1690, -180], [1730, 120], [1720, 380], [1440, 436], [1240, 370], [1150, 220], [1130, 60]],
    keep:   [[1080, 420], [1240, 370], [1440, 436], [1720, 380], [1740, 720], [1700, 1010], [1480, 1010], [1240, 950], [1070, 760], [1110, 580]],
    about:  [[24, 560], [150, 426], [320, 396], [470, 440], [520, 560], [500, 720], [420, 850], [250, 908], [90, 876], [14, 730]],
    links:  [[470, 440], [560, 352], [440, 330], [380, 392]], c2: [[1150, 220], [1240, 370], [1080, 420]] };
  var TALL = { gap: 5, W: 390, H: 1214,
    essays: [[-24, 284], [180, 244], [414, 270], [414, 530], [236, 572], [-24, 546]],
    sys:    [[-24, 546], [236, 572], [222, 839], [-24, 850]], fun: [[236, 572], [414, 530], [414, 810], [222, 839]],
    about:  [[-24, 850], [176, 841], [194, 1100], [-24, 1122]], keep: [[176, 841], [222, 839], [414, 810], [414, 1080], [194, 1100]],
    links:  [[284, 170], [334, 146], [384, 166], [388, 214], [338, 238], [286, 222]], c2: [] };
  function inset(p, g) {
    var n = p.length, out = [];
    function off(a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [a[0] - dy / l * g, a[1] + dx / l * g, dx, dy]; }
    for (var i = 0; i < n; i++) {
      var A = off(p[(i + n - 1) % n], p[i]), B = off(p[i], p[(i + 1) % n]), d = A[2] * B[3] - A[3] * B[2];
      if (Math.abs(d) < 1e-3) { out.push([B[0], B[1]]); continue; }
      var t = ((B[0] - A[0]) * B[3] - (B[1] - A[1]) * B[2]) / d; out.push([A[0] + A[2] * t, A[1] + A[3] * t]);
    }
    return out;
  }
  function round(p, k) {
    var n = p.length, d = [];
    for (var i = 0; i < n; i++) {
      var a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], s = [b[0] + (a[0] - b[0]) * k, b[1] + (a[1] - b[1]) * k], e = [b[0] + (c[0] - b[0]) * k, b[1] + (c[1] - b[1]) * k];
      for (var j = 0; j <= 12; j++) { var t = j / 12, u = 1 - t; d.push([u * u * s[0] + 2 * u * t * b[0] + t * t * e[0], u * u * s[1] + 2 * u * t * b[1] + t * t * e[1]]); }
    }
    return d;
  }
  function resample(d, m) {
    m = m || N; var len = [0], L = 0, out = [], j = 0, i;
    for (i = 0; i < d.length; i++) { var q = d[(i + 1) % d.length]; L += Math.hypot(q[0] - d[i][0], q[1] - d[i][1]); len.push(L); }
    for (i = 0; i < m; i++) { var w = L * i / m; while (len[j + 1] < w) j++; var a = d[j % d.length], b = d[(j + 1) % d.length], t = (w - len[j]) / ((len[j + 1] - len[j]) || 1); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    return out;
  }
  // 展开的纸要从小块变到满屏，两边的点从同一个角数起，中间才不会拧
  function pebble(p, g, k) {
    var s = resample(round(g ? inset(p, g) : p, k)), m = 0; s.forEach(function (q, i) { if (q[0] + q[1] < s[m][0] + s[m][1]) m = i; });
    return s.slice(m).concat(s.slice(0, m));
  }
  function css(p) { return 'polygon(' + p.map(function (q) { return q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px'; }).join(',') + ')'; }
  function rect(r, pad) { pad = pad || 0; return pebble([[r.left - pad, r.top - pad], [r.right + pad, r.top - pad], [r.right + pad, r.bottom + pad], [r.left - pad, r.bottom + pad]], 0, .12); }
  window.SHAPE = { N: N, WIDE: WIDE, TALL: TALL, inset: inset, round: round, resample: resample, pebble: pebble, css: css, rect: rect };

  /* 左上角的标记：就是这张地图的缩影，也按同一套道理立起来。
     t 0 平面，1 立起；at 是现在所在的那一块，它单独高出来。 */
  // 缩到指甲盖大小时要靠得更紧、撑得更满，所以标记有自己的一套外形，五块的位置关系不变
  var MARK = {
    essays: [[520, 420], [760, 330], [1040, 400], [1090, 640], [960, 930], [620, 960], [470, 720]], sys: [[500, 60], [820, -20], [1060, 80], [1060, 380], [760, 310], [510, 400]],
    fun: [[1080, 60], [1360, -30], [1640, 100], [1620, 420], [1340, 480], [1080, 400]], keep: [[1100, 470], [1340, 500], [1630, 440], [1660, 800], [1420, 1010], [1000, 940], [1110, 680]], about: [[0, 470], [250, 340], [490, 440], [450, 700], [580, 930], [280, 1000], [20, 860]],
    links: [[210, 150], [330, 60], [450, 110], [450, 250], [330, 300], [215, 260]] };
  window.Mark = function (svg, cats) {
    var ids = cats.map(function (c) { return c.id; }), P = {}, el = {}, last = '';
    // 从后往前画
    var order = ['sys', 'fun', 'links', 'essays', 'keep', 'about'].filter(function (i) { return ids.indexOf(i) > -1; });
    svg.setAttribute('viewBox', '0 0 1600 1000');
    order.forEach(function (id) {
      var c = cats[ids.indexOf(id)], col = c.mark || c.c; P[id] = pebble(MARK[id], -8, .3).filter(function (_, i) { return i % 3 === 0; }).map(function (q) { return [q[0] - 800, q[1] - 500]; });
      var g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.dataset.c = id; g.innerHTML = '<path fill="' + col + '"/><path class="dark"/><path class="lid" fill="' + col + '"/>'; svg.append(g); el[id] = g.children;
    });
    return function (t, yaw, at, up) {
      var key = [t.toFixed(3), yaw.toFixed(3), at, up.toFixed(3)].join(); if (key === last) return; last = key;
      var th = t * .92, ct = Math.cos(th), st = Math.sin(th), cy = Math.cos(yaw), sy = Math.sin(yaw), s = 1 - t * .06;
      order.forEach(function (id) {
        el[id][0].parentNode.classList.toggle('at', id === at);
        var h = 120 * t + (id === at ? 170 * up : 0), lift = h * (st + (1 - t) * .8);
        var b = P[id].map(function (q) { var x = q[0] * cy - q[1] * sy, y = q[0] * sy + q[1] * cy; return [800 + x * s, 500 + y * ct * s + 60 * t]; }), n = b.length, side = '';
        if (lift > .5) for (var i = 0; i < n; i++) { var a = b[i], c = b[(i + 1) % n]; if (c[0] < a[0]) side += 'M' + a[0].toFixed(0) + ' ' + a[1].toFixed(0) + 'L' + c[0].toFixed(0) + ' ' + c[1].toFixed(0) + 'V' + (c[1] - lift).toFixed(0) + 'L' + a[0].toFixed(0) + ' ' + (a[1] - lift).toFixed(0) + 'Z'; }
        el[id][0].setAttribute('d', side || 'M0 0'); el[id][1].setAttribute('d', side || 'M0 0');
        el[id][2].setAttribute('d', 'M' + b.map(function (q) { return q[0].toFixed(0) + ' ' + (q[1] - lift).toFixed(0); }).join('L') + 'Z');
      });
    };
  };
})();
