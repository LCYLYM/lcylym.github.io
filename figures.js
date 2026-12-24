/* 友链没有头像时，给它折一件小纸活；顶级域名是一行铅字。
   纸活是真的有三个方向的小模型，算好投影和受光后画成 SVG，不占合成层；全页共用一只时钟，
   没有东西在动时时钟就停。平时由「值班」轮着让眼前的一两家轻轻动一下，指到谁谁就动。 */
(function () {
  var NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion: reduce)'), TAU = Math.PI * 2;
  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  var CREAM = hex('#FBF3E2'), SAND = hex('#E9D9BA'), GOLD = hex('#DFAC46'), TERRA = hex('#B84B2A'), TEAL = hex('#2F6A79'), MOSS = hex('#7C8D78'), INK = hex('#2B2E2C');
  function rx(p, a) { var c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; }
  function ry(p, a) { var c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; }
  function rz(p, a) { var c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; }
  function turn(f, x, y, z) { return f.map(function (q) { return { c: q.c, both: q.both, mono: q.mono, p: q.p.map(function (p) { return rx(ry(rz(p, z || 0), y || 0), x || 0); }) }; }); }
  function shift(f, x, y, z) { return f.map(function (q) { return { c: q.c, both: q.both, mono: q.mono, p: q.p.map(function (p) { return [p[0] + x, p[1] + y, p[2] + z]; }) }; }); }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function bell(t) { return Math.sin(t * Math.PI) * Math.sin(t * Math.PI); }
  function slab(p, z0, z1, c, side, mono) { var f = [], n = p.length; f.push({ c: c, mono: mono, p: p.map(function (q) { return [q[0], q[1], z1]; }) }); for (var i = 0; i < n; i++) { var a = p[i], b = p[(i + 1) % n]; f.push({ c: side, both: 1, p: [[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]] }); } return f; }
  function ring(r, n, off, sx, sy) { var p = []; for (var i = 0; i < n; i++) { var a = (i + (off || 0)) / n * TAU; p.push([Math.cos(a) * r * (sx || 1), Math.sin(a) * r * (sy || 1)]); } return p; }

  // 八件纸活。t 从 0 走到 1 是一个来回，头尾都是静止时的样子
  var KINDS = {
    gem: function (t, k) { var v = [[15, 0, 0], [0, 0, 15], [-15, 0, 0], [0, 0, -15]], f = []; v.forEach(function (a, i) { var b = v[(i + 1) % 4]; f.push({ c: i % 2 ? k : GOLD, both: 1, p: [a, b, [0, -20, 0]] }, { c: i % 2 ? CREAM : k, both: 1, p: [a, b, [0, 18, 0]] }); }); return turn(f, -.30 - .12 * bell(t), .5 + TAU * ease(t)); },
    vane: function (t, k) { var f = [], c = [k, GOLD, k, CREAM]; for (var i = 0; i < 4; i++) { var a = i * TAU / 4; f = f.concat(turn([{ c: c[i], both: 1, p: [[0, 0, 1], [0, -20, 3], [10, -10, 6]] }, { c: SAND, both: 1, p: [[0, 0, 1], [10, -10, 6], [15, -4, 0]] }], 0, 0, a)); } f.push({ c: INK, both: 1, p: ring(2.4, 8).map(function (p) { return [p[0], p[1], 8]; }) }); return [{ c: SAND, both: 1, p: [[-1.1, 0, -3], [1.1, 0, -3], [1.1, 23, -3], [-1.1, 23, -3]] }].concat(turn(f, .22, -.3, .2 + TAU * ease(t))); },
    stamp: function (t, k) { return turn(slab([[-14, -13], [12, -15], [15, 12], [-12, 15]], -7, 6, k, SAND, 1), -.34 + .5 * bell(t), .46 - 1.0 * bell(t)); },
    mark: function (t, k) { var a = .62 - .95 * bell(t), w = 11, f = []; f.push({ c: k, both: 1, mono: 1, p: [[-w, -20, 0], [w, -20, 0], [w, 1, 0], [-w, 1, 0]] }); var tail = [[-w, 0, 0], [w, 0, 0], [w, 19, 0], [0, 12, 0], [-w, 19, 0]].map(function (p) { var q = rx(p, a); return [q[0], q[1] + 1, q[2]]; }); f.push({ c: GOLD, both: 1, p: tail }); return turn(f, -.18, -.5 + .7 * bell(t), .06); },
    stack: function (t, k) { var f = [], c = [k, MOSS, GOLD, CREAM], s = bell(t); for (var i = 0; i < 4; i++) f = f.concat(turn(slab(ring(19 - i * 4.6, 7, i * .23, 1, .94), 0, 2.2, c[i], SAND), 0, 0, s * i * .42).map(function (q) { return shift([q], 0, 0, i * (3.6 + 3.2 * s) - 6)[0]; })); return turn(f, .74 - .2 * s, 0, -.3); },
    book: function (t, k) { var f = [], o = .30, j; function leaf(a, c, w, h) { return { c: c, both: 1, p: [[0, -h, 0], [Math.cos(a) * w, -h, Math.sin(a) * w], [Math.cos(a) * w, h, Math.sin(a) * w], [0, h, 0]] }; } f.push(leaf(o, k, 20, 14), leaf(Math.PI - o, k, 20, 14), leaf(o + .1, CREAM, 18, 12.5), leaf(Math.PI - o - .1, CREAM, 18, 12.5)); f.push(leaf(o + .2 + (Math.PI - 2 * o - .4) * bell(t), GOLD, 17, 11.5)); j = 10; f.push({ c: TERRA, both: 1, p: [[-j, 6, 4], [j, 6, 4], [0, -3, 13]] }); return turn(f, .72, 0, -.1 + .12 * bell(t)); },
    globe: function (t, k) { var f = [], n = 7, half = []; for (var i = 0; i <= 8; i++) { var a = -Math.PI / 2 + i / 8 * Math.PI; half.push([Math.cos(a) * 16, Math.sin(a) * 18, 0]); } for (i = 0; i < n; i++) f = f.concat(turn([{ c: i % 2 ? CREAM : k, both: 1, p: half }], 0, i / n * TAU)); return turn(f, -.26, .2 + TAU * ease(t)); },
    plane: function (t, k) { var f = [{ c: k, both: 1, p: [[0, -21, 0], [-18, 15, 2], [-4, 13, 0]] }, { c: CREAM, both: 1, p: [[0, -21, 0], [-4, 13, 0], [0, 16, -9]] }, { c: SAND, both: 1, p: [[0, -21, 0], [4, 13, 0], [0, 16, -9]] }, { c: GOLD, both: 1, p: [[0, -21, 0], [18, 15, 2], [4, 13, 0]] }], b = bell(t); return shift(turn(f, .62 - .3 * b, Math.sin(t * TAU) * .75, .62 + .2 * Math.sin(t * TAU)), 2 * b, -3 * b, 0); }
  };
  var NAMES = Object.keys(KINDS), LIGHT = (function () { var a = [-.46, -.62, .64], l = Math.hypot(a[0], a[1], a[2]); return a.map(function (v) { return v / l; }); })();
  function scene(kind, t, k) { // 从后往前排好的面：路径、颜色；mono 是能印字的那一面的矩阵
    var mono = null, out = KINDS[kind](t, k).map(function (f) {
      var p = f.p, u = [p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]], w = [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(n[0], n[1], n[2]) || 1, z = 0, d = '', side = n[2] < 0 ? -1 : 1, lit = (n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) / l * side;
      p.forEach(function (q, i) { var s = 150 / (150 - q[2]); z += q[2] / p.length; d += (i ? 'L' : 'M') + (q[0] * s).toFixed(1) + ' ' + (q[1] * s).toFixed(1); });
      var b = .62 + .46 * Math.max(0, lit), c = f.c.map(function (v) { return Math.round(b <= 1 ? v * b + 26 * (1 - b) : v + (255 - v) * (b - 1) * 1.6); });
      if (f.mono) { var lx = Math.hypot(u[0], u[1], u[2]), e = [p[3][0] - p[0][0], p[3][1] - p[0][1], p[3][2] - p[0][2]], ly = Math.hypot(e[0], e[1], e[2]), m = [0, 0, 0]; p.forEach(function (q) { for (var i = 0; i < 3; i++) m[i] += q[i] / p.length; }); mono = 'matrix(' + [u[0] / lx, u[1] / lx, e[0] / ly, e[1] / ly, m[0], m[1]].map(function (v) { return v.toFixed(3); }).join(' ') + ')'; }
      return { z: z, d: d + 'Z', c: 'rgb(' + c.join(',') + ')' };
    });
    out.sort(function (a, b) { return a.z - b.z; }); return { f: out, mono: mono };
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function svg(kind, color, mono) {
    var s = scene(kind, 0, hex(color));
    return '<svg class="fold" viewBox="-26 -26 52 52" data-fold="' + kind + '" data-k="' + color + '" aria-hidden="true"><ellipse cx="3" cy="21" rx="16" ry="3.600"/><g>' + s.f.map(function (f) { return '<path d="' + f.d + '" fill="' + f.c + '"/>'; }).join('') + '</g>' + (s.mono && mono ? '<text transform="' + s.mono + '" text-anchor="middle" y="' + (mono.length > 1 ? 4 : 5.2) + '" font-size="' + (mono.length > 1 ? 11 : 15) + '">' + esc(mono) + '</text>' : '') + '</svg>';
  }
  function pose(el, t) { var s = scene(el.dataset.fold, t, el._k || (el._k = hex(el.dataset.k))), p = el._p || (el._p = el.querySelectorAll('path')), x = el._x === undefined ? (el._x = el.querySelector('text')) : el._x; for (var i = 0; i < p.length; i++) { p[i].setAttribute('d', s.f[i].d); p[i].setAttribute('fill', s.f[i].c); } if (x && s.mono) x.setAttribute('transform', s.mono); }

  /* 共用的一只时钟：最多四件同时动 */
  var live = [], raf = 0, MAX = 4;
  function tick(now) { raf = 0; live = live.filter(function (a) { var t = (now - a.t0) / a.ms; if (t < 0) t = 0; if (t >= 1 || !a.el.isConnected) { if (a.el.isConnected) pose(a.el, 0); a.el._on = false; return false; } pose(a.el, t); return true; }); if (live.length) raf = requestAnimationFrame(tick); }
  function play(el) { if (!el || el._on || still.matches || live.length >= MAX) return false; el._on = true; live.push({ el: el, t0: performance.now(), ms: 2600 }); if (!raf) raf = requestAnimationFrame(tick); return true; }

  /* 域名：平时是一段普通文字。轮到它时才拆成一个个铅字，走完一遍立刻合回去 */
  function domain(s, hit) { // hit：搜索时命中的位置
    var dot = s.lastIndexOf('.'), out = '', part = [['dn', 0, dot < 0 ? s.length : dot]]; if (dot > -1) part.push(['dd', dot, dot + 1], ['dt', dot + 1, s.length]);
    part.forEach(function (p) { out += '<span class="' + p[0] + '">'; for (var i = p[1]; i < p[2];) { var j = i, on = !!(hit && hit[i]); while (j < p[2] && !!(hit && hit[j]) === on) j++; out += on ? '<mark>' + esc(s.slice(i, j)) + '</mark>' : esc(s.slice(i, j)); i = j; } out += '</span>'; }); return out;
  }
  function type(el) {
    if (!el || el._t || still.matches) return false; var k = 0, was = el.innerHTML, n = el.textContent.length; if (n > 40) return false;
    [].slice.call(el.querySelectorAll('.dn, .dd, .dt')).forEach(function (s) { var w = document.createTreeWalker(s, 4), t = [], q; while ((q = w.nextNode())) t.push(q); t.forEach(function (q) { var f = document.createDocumentFragment(); q.data.split('').forEach(function (c) { var b = document.createElement('b'); b.textContent = b.dataset.c = c; b.style.setProperty('--k', k++); f.append(b); }); q.replaceWith(f); }); });
    el.classList.add('type'); el._was = was; el._t = setTimeout(function () { calm(el); }, 640 + n * 36 + 40); return true;
  }
  function calm(el) { if (!el || !el._t) return; clearTimeout(el._t); el._t = 0; el.classList.remove('type'); el.innerHTML = el._was; }

  /* 值班：只看眼前露着的那几行，隔一会儿挑一家 */
  function Watch(root, rows) {
    var seen = [], last = [], timer = 0, moved = 0, on = false;
    var eye = new IntersectionObserver(function (es) { es.forEach(function (e) { var i = seen.indexOf(e.target); if (e.isIntersecting && i < 0) seen.push(e.target); if (!e.isIntersecting && i > -1) seen.splice(i, 1); }); }, { root: root, rootMargin: '-90px 0px -40px 0px', threshold: .9 });
    function wake(r) { play(r.querySelector('.fold')); type(r.querySelector('.link-card-domain')); }
    function next() { timer = setTimeout(function () { if (!on) return; if (!document.hidden && performance.now() - moved > 320 && !still.matches) { var pool = seen.filter(function (r) { return !r.hidden && last.indexOf(r) < 0; }); if (pool.length) { var r = pool[Math.random() * pool.length | 0]; last.push(r); if (last.length > Math.min(5, seen.length - 1)) last.shift(); wake(r); } } next(); }, 1500 + Math.random() * 1100); }
    function roll() { moved = performance.now(); }
    return { start: function () { if (on) return; on = true; rows.forEach(function (r) { eye.observe(r); }); root.addEventListener('scroll', roll, { passive: true }); next(); }, stop: function () { on = false; clearTimeout(timer); eye.disconnect(); seen = []; root.removeEventListener('scroll', roll); live.forEach(function (a) { if (root.contains(a.el)) a.ms = 1; }); }, wake: wake, rolling: function () { return performance.now() - moved < 160; } };
  }
  // 随机发：洗好的一副牌，相邻和上下都不重样
  function deal(n) { var out = [], bag = []; for (var i = 0; i < n; i++) { if (bag.length < 3) { var b = NAMES.slice(); for (var j = b.length - 1; j > 0; j--) { var r = Math.random() * (j + 1) | 0, t = b[j]; b[j] = b[r]; b[r] = t; } bag = bag.concat(b); } var at = 0; while (at < bag.length - 1 && [1, 2, 3].some(function (d) { return out[i - d] === bag[at]; })) at++; out.push(bag.splice(at, 1)[0]); } return out; }
  window.Folds = { names: NAMES, svg: svg, play: play, pose: pose, domain: domain, type: type, calm: calm, Watch: Watch, deal: deal, busy: function () { return live.length; } };
})();
