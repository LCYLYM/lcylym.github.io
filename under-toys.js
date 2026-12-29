/* 纸底下的四样玩意儿，都是那只猫的：放纸飞机、拿尾巴插电、收邮票、顶球。
   每样都是一个小场景：step 走一步（返回还有没有东西在动）、draw 画一遍；没有东西在动，画布就停在那儿。
   坐标从纸边往下量，全部现画，没有图片素材；字只有数字和一句怎么玩。 */
window.UnderToys = (function () {
  var TAU = Math.PI * 2, css = getComputedStyle(document.documentElement), SERIF = css.getPropertyValue('--serif') || 'serif', SANS = css.getPropertyValue('--sans') || 'sans-serif', INK = '#1E201F', TERRA = '#B84B2A', GOLD = '#DFAC46', TEAL = '#18424D', SEA = '#2F6A79', CREAM = '#FBF3E2', SAND = '#E0CFAE';
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; } function rnd(a, b) { return a + Math.random() * (b - a); } function any(a) { return a[Math.random() * a.length | 0]; }
  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function mix(a, b, t) { a = hex(a); b = hex(b); return '#' + a.map(function (v, i) { return ('0' + Math.round(v + (b[i] - v) * t).toString(16)).slice(-2); }).join(''); }
  // 小弹簧：hz 越大越硬，z 小于 1 会多晃两下，e 是「算停了」的尺度
  function Sp(x, hz, z, e) { e = e || .003; var w = TAU * hz; return { x: x, v: 0, to: x, step: function (h) { if (this.x === this.to && !this.v) return false; this.v += (-w * w * (this.x - this.to) - 2 * z * w * this.v) * h; this.x += this.v * h; if (Math.abs(this.x - this.to) < e && Math.abs(this.v) < e * 14) { this.x = this.to; this.v = 0; } return true; }, set: function (v) { this.x = this.to = v; this.v = 0; } }; }
  function steps(dt, f) { var n = Math.max(1, Math.ceil(dt / .0084)), h = dt / n, busy = false; if (!dt) return true; while (n--) busy = f(h) || busy; return busy; } // 按小步走，掉帧也不会散架
  function sheet(w, h, d, f) { var c = document.createElement('canvas'), g; c.width = Math.ceil(w * d); c.height = Math.ceil(h * d); g = c.getContext('2d'); g.scale(d, d); g.lineJoin = g.lineCap = 'round'; f(g); return c; }
  function poly(p) { var q = new Path2D(); p.forEach(function (a, i) { q[i ? 'lineTo' : 'moveTo'](a[0], a[1]); }); q.closePath(); return q; }
  function rect(x, y, w, h, r) { var q = new Path2D(); r = Math.min(r || 0, w / 2, h / 2); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + h, r); q.arcTo(x + w, y + h, x, y + h, r); q.arcTo(x, y + h, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); return q; }
  function disc(x, y, r) { var q = new Path2D(); q.arc(x, y, r, 0, TAU); return q; }
  function cut(g, p, c, dx, dy, a) { if (dx || dy) { g.save(); g.translate(dx, dy); g.fillStyle = 'rgba(30,16,6,' + (a || .2) + ')'; g.fill(p); g.restore(); } g.fillStyle = c; g.fill(p); } // 一片剪纸：先落影子，再贴上去
  function type(g, s, x, y, px, c, o) { o = o || {}; g.font = (o.w || 700) + ' ' + px + 'px ' + (o.sans ? SANS : SERIF); g.textAlign = o.at || 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = c; g.fillText(s, x, y); }

  /* ---------- 那只猫：和图标、顶栏上的是同一张脸 ---------- */
  // x 是脸的正中，y 是下巴；w 是脸宽。眼睛 0 睡着、1 平时那副表情、1.3 吓一跳
  function Cat(x, y, w) {
    var s = w / 454, c = { x: x, y: y, w: w, l: Sp(0, 5, .3), r: Sp(0, 5, .3), eye: Sp(1, 3.4, .8), gx: Sp(0, 3.4, 1), gy: Sp(0, 3.4, 1), sq: Sp(0, 4.4, .34), tilt: Sp(0, 3, .5), dim: 0 };
    c.step = function (h) { var b = false; [c.l, c.r, c.eye, c.gx, c.gy, c.sq, c.tilt].forEach(function (q) { b = q.step(h) || b; }); return b; };
    c.top = function () { return c.y - 374 * s; }; // 两只耳朵中间的头顶
    c.look = function (px, py) { var dx = px - c.x, dy = py - (c.y - 190 * s), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / (w * .9)); c.gx.to = dx / d * k; c.gy.to = dy / d * k; };
    c.flick = function (side, v) { (side < 0 ? c.l : c.r).v += v || 13; };
    c.bump = function (v) { c.sq.v -= v || 3; };
    c.hit = function (px, py) { return Math.abs(px - c.x) < w * .5 && py > c.y - 440 * s && py < c.y; };
    c.lids = [];
    function eye(g, side, o, night) {
      g.save(); if (side > 0) g.transform(-1, 0, 0, 1, 518, 0); var up = Math.max(0, o - 1) * -46, k = Math.max(0, o), m = -.1296, r = 300.85, q = Math.min(1, k); g.translate(0, up);
      if (k > .04) {
        g.save(); g.transform(1, (1 - k) * m, 0, k, 0, (1 - k) * r); g.beginPath(); g.moveTo(90, 290); g.lineTo(230, 272); g.bezierCurveTo(236, 322, 208, 354, 168, 355); g.bezierCurveTo(126, 356, 94, 334, 90, 290); g.closePath(); g.fillStyle = tone('#FFF7E8', night); g.fill(); g.clip();
        g.beginPath(); g.ellipse(168 - side * c.gx.x * 27, 297 + c.gy.x * 22, 37 - Math.max(0, o - 1) * 30, 43, 0, 0, TAU); g.fillStyle = INK; g.fill(); g.restore();
      }
      g.beginPath(); g.moveTo(76, 291 + (1 - q) * 6); g.quadraticCurveTo(157, 280.5 + (1 - q) * 74, 238, 270 + (1 - q) * 22); g.strokeStyle = INK; g.lineWidth = 27 - (1 - q) * 5; g.stroke(); g.restore();
    }
    function tone(col, n) { return n ? mix(col, '#12303A', n) : col; }
    c.draw = function (g) {
      var a = c.l.x, b = c.r.x, n = c.dim, f = new Path2D(); // 耳朵各自能抖，脸不动
      f.moveTo(66.3 - a * 9, 63 + a * 16); f.quadraticCurveTo(74 - a * 14, 34 + a * 22, 98.1 - a * 10, 51.9 + a * 18); f.lineTo(162.7, 99.8); f.quadraticCurveTo(190, 120, 223.8, 116.2); f.lineTo(295.6, 113); f.quadraticCurveTo(332, 114, 358.5, 92.6); f.lineTo(422.7 + b * 10, 40.8 + b * 18); f.quadraticCurveTo(446 + b * 14, 22 + b * 22, 451.7 + b * 9, 51.5 + b * 16); f.lineTo(466.6, 128.9); f.quadraticCurveTo(476, 178, 479.6, 227.9); f.lineTo(481.2, 250.8); f.quadraticCurveTo(486, 318, 463, 375.6); f.quadraticCurveTo(438, 438, 386.2, 461); f.quadraticCurveTo(330, 486, 265.7, 487); f.quadraticCurveTo(196, 488, 139.4, 466.9); f.quadraticCurveTo(78, 444, 54, 387.4); f.quadraticCurveTo(28, 326, 32.8, 251.1); f.lineTo(34.8, 219.9); f.quadraticCurveTo(38, 170, 50.8, 121.7); f.closePath();
      g.save(); g.translate(c.x, c.y); g.rotate(c.tilt.x); g.scale(s * (1 - c.sq.x * .5), s * (1 + c.sq.x)); g.translate(-257, -487);
      g.save(); g.translate(26, 30); g.fillStyle = 'rgba(30,16,6,.2)'; g.fill(f); g.restore(); g.save(); g.translate(0, 16); g.fillStyle = tone('#7F2F17', n); g.fill(f); g.restore(); g.fillStyle = tone(TERRA, n); g.fill(f);
      g.save(); g.clip(f); g.fillStyle = 'rgba(60,16,4,.1)'; g.fillRect(262, 0, 260, 520); g.fillStyle = tone('#8F3719', n); g.fill(poly([[96 - a * 9, 84 + a * 16], [139, 114], [85, 134]])); g.fill(poly([[421 + b * 9, 73 + b * 16], [375, 110], [434, 129]])); g.restore(); // 中线折过一道，右半边背光
      g.save(); g.translate(257, 306); g.scale(1.13, 1.13); g.translate(-257, -312); eye(g, -1, c.eye.x + (c.lids[0] || 0), n * .5); eye(g, 1, c.eye.x + (c.lids[1] || 0), n * .5); g.restore();
      g.translate(0, 14); var nose = poly([[259, 380], [279, 411], [239, 411]]); g.fillStyle = g.strokeStyle = tone('#FFF7E8', n * .7); g.lineWidth = 8; g.fill(nose); g.stroke(nose); g.restore();
    };
    return c;
  }

  /* ---------- 一、放纸飞机 ---------- */
  function fly(S) {
    var W = S.W, H = S.H, u = H / 300, G = H - 30 * u, X = W * (S.small ? .26 : .24), P = 1536, mode = 'ready', cat = Cat(X, G + 14 * u, 96 * u), hold = false, score = 0, run = 0, scroll = 0, v = 0, next = 0, seen = 0, obs = [], gifts = [], trail = [], far = 0, record = false, t = 0, wait = 0;
    var p = { x: X, y: 0, vy: 0, a: 0, roll: Sp(0, 2.6, .5) }, ball = null, num = Sp(0, 5, .4), hint = 1; cat.gy.set(-.7); cat.gx.set(.3);
    function perch() { p.x = cat.x + 4 * u; p.y = cat.top() - 7 * u; p.a = -.16; p.vy = 0; } perch();
    // 远近几层山，先画好，飞的时候只挪
    var bg = null, grained = false, tiles; function hills(top, amp, seed, c, line) { return sheet(P, H, S.d > 1 ? 1.5 : 1, function (g) { var x, q = new Path2D(); q.moveTo(-40, H + 40); for (x = -40; x <= P + 40; x += 8) { var a = x / P * TAU; q.lineTo(x, top + (Math.sin(a * 2 + seed) * .55 + Math.sin(a * 5 + seed * 2.1) * .3 + Math.sin(a * 9 + seed * 3.7) * .15) * amp); } q.lineTo(P + 40, H + 40); q.closePath(); g.save(); g.shadowColor = 'rgba(40,24,8,.34)'; g.shadowBlur = 13 * u; g.shadowOffsetY = -3; g.fillStyle = c; g.fill(q); g.restore(); g.strokeStyle = line; g.lineWidth = 2; g.stroke(q); g.save(); g.clip(q); S.grain(g, P, H); g.restore(); }); }
    function peaks() { return sheet(P, H, S.d > 1 ? 1.5 : 1, function (g) { var m = [[90, 74, 190], [330, 104, 250], [560, 62, 170], [790, 118, 280], [1040, 70, 200], [1260, 96, 230], [1430, 80, 210]]; g.save(); g.shadowColor = 'rgba(20,12,6,.4)'; g.shadowBlur = 12 * u; g.shadowOffsetY = -2; m.forEach(function (q) { [-P, 0, P].forEach(function (o) { g.fillStyle = SEA; g.fill(poly([[q[0] + o - q[2] * .7, H + 20], [q[0] + o, G - q[1] * u], [q[0] + o + q[2] * .7, H + 20]])); }); }); g.restore(); m.forEach(function (q) { [-P, 0, P].forEach(function (o) { var x = q[0] + o, y = G - q[1] * u; g.fillStyle = '#245562'; g.fill(poly([[x, y], [x + q[2] * .7, H + 20], [x + q[2] * .12, H + 20], [x + q[2] * .2, G - q[1] * u * .42], [x - q[2] * .03, G - q[1] * u * .5]])); }); }); S.grain(g, P, H); }); }
    function paint() {
      grained = !!S.grain(document.createElement('canvas').getContext('2d'), 1, 1); tiles = [hills(H * .52, 26 * u, 1, '#B4BC9F', '#C6CDB4'), hills(H * .68, 24 * u, 4, '#8A987E', '#9DA991'), peaks()];
      bg = sheet(W, H, S.d, function (g) { g.fillStyle = '#EBD9B3'; g.fillRect(0, 0, W, H); var x = W * (S.small ? .72 : .7), y = H * .36; [[74, '#EFDFBC'], [56, '#F0D08C'], [38, GOLD]].forEach(function (q) { cut(g, disc(x, y, q[0] * u), q[1], 2, 4, .1); }); S.grain(g, W, H); });
    }
    function add(x) { // 从地上长出来的、从纸边垂下来的；越往后空当越窄
      var hard = Math.min(1, run / 5200), gap = (150 - 34 * hard) * u, k = Math.random(), mid = rnd(96, 190) * u, o = { x: x, lo: 0, hi: 0, k: Sp(1, 3, .8), c: any([TERRA, GOLD, SEA, '#5B6A58']), n: Math.random() };
      if (seen++ < 2) k = seen === 1 ? .2 : .6; if (k < .42 || k > .8) { o.low = any(['pencil', 'books', 'tent']); o.lo = k > .8 ? mid + gap / 2 : rnd(132, 178) * u; if (o.low === 'books') o.lo = G - Math.max(2, Math.round((G - o.lo) / (19 * u))) * 19 * u; } if (k >= .42) { o.high = any(['plug', 'star']); o.hi = k > .8 ? mid - gap / 2 : rnd(104, 152) * u; }
      o.w = o.low === 'books' ? 84 * u : o.low === 'tent' ? 92 * u : 30 * u; obs.push(o); var n = 3 + (Math.random() * 2 | 0), i, y = o.low && !o.high ? o.lo - 56 * u : o.high && !o.low ? o.hi + 60 * u : mid, side = any([0, 1]); for (i = 0; i < n; i++) gifts.push({ x: x + (side ? 150 : 0) * u + (i - (n - 1) / 2) * 34 * u, y: clamp(y + (side ? 0 : Math.abs(i - (n - 1) / 2) * 9 * u), 40 * u, G - 40 * u), c: any([TERRA, SEA, GOLD]), r: rnd(-.2, .2) });
      return x + (rnd(300, 390) - 40 * hard) * u;
    }
    function solid(o, x, y, r) { // 撞没撞上：按样子大致量，边角宽松一点
      var dx = x - o.x; function box(l, t, w, h) { var a = clamp(dx, l, l + w), b = clamp(y, t, t + h); return (dx - a) * (dx - a) + (y - b) * (y - b) < r * r; }
      if (o.low === 'pencil' && (box(-11 * u, o.lo + 26 * u, 22 * u, H) || box(-4 * u, o.lo + 6 * u, 8 * u, 30 * u))) return true; if (o.low === 'books' && box(-36 * u, o.lo + 2 * u, 72 * u, H)) return true;
      if (o.low === 'tent') for (var i = 1; i < 5; i++) if (box(-44 * u * i / 5, o.lo + (G - o.lo) * i / 5, 88 * u * i / 5, H)) return true;
      if (o.high === 'plug' && (box(-15 * u, o.hi - 46 * u, 30 * u, 32 * u) || box(-9 * u, o.hi - 16 * u, 18 * u, 14 * u) || box(-2 * u, -40, 4 * u, o.hi))) return true; return o.high === 'star' && (Math.hypot(dx, y - o.hi + 20 * u) < 17 * u + r || box(-1, -40, 2, o.hi - 20 * u));
    }
    function go() {
      if (mode === 'fly') return; mode = 'fly'; score = run = 0; seen = 0; record = false; num.set(0); hint = 0; trail = []; if (ball) ball.gone = true; perch(); p.vy = -150 * u; v = 0; obs.forEach(function (o) { o.gone = true; o.k.to = 0; }); gifts = []; next = Math.max(W * .82, cat.x + 330 * u); cat.bump(2.6); cat.flick(-1); cat.flick(1); cat.eye.to = 1.18; cat.gy.to = -.8; cat.gx.to = .8;
    }
    function crash() {
      mode = 'crash'; ball = { x: p.x, y: p.y, vx: 70 * u, vy: Math.min(-120 * u, p.vy * -.3), a: 0, w: 9, r: 17 * u, n: rnd(0, 9) }; record = S.best(Math.floor(score)) && score > 30; num.v = 7; hold = false; wait = .5; S.burst(p.x, p.y, { n: 9, colors: ['#FBF3E2', '#E0CFAE', GOLD], power: 240 }); S.nudge(-90);
      cat = Cat(clamp(p.x + (S.small ? 104 : 150) * u, 0, W - 60 * u), G + 130 * u, 96 * u); cat.rise = Sp(130 * u, 2.2, .62, .2); cat.rise.to = 0; cat.eye.set(1.2); cat.look(p.x, G);
    }
    function step(dt, open) {
      if (!open && mode === 'fly') { mode = 'crash'; ball = { x: p.x, y: p.y, vx: 0, vy: 0, a: 0, w: 3, r: 17 * u, n: 1 }; hold = false; }
      return steps(dt, function (h) {
        var busy = cat.step(h); t += h; busy = num.step(h) || busy; if (cat.rise) { busy = cat.rise.step(h) || busy; cat.y = G + 14 * u + cat.rise.x; if (Math.abs(cat.rise.x) < 30 * u && cat.eye.to > 1) cat.eye.to = .82; }
        obs = obs.filter(function (o) { busy = o.k.step(h) || busy; return o.x > -90 * u && !(o.gone && o.k.x < .02); });
        if (mode === 'fly') {
          var top = (250 + 130 * Math.min(1, run / 6000)) * u, d; v += (top - v) * Math.min(1, h * 3.2); p.vy = clamp(p.vy + (hold ? -920 : 640) * u * h, -245 * u, 285 * u); p.y += p.vy * h; if (p.y < 15 * u) { p.y = 15 * u; p.vy = Math.max(p.vy, 0); }
          p.a += (clamp(p.vy / (440 * u), -.55, .62) - p.a) * Math.min(1, h * 11); p.roll.to = hold ? -.5 : .16; p.roll.step(h); p.x += (X - p.x) * Math.min(1, h * 2.2); d = v * h; run += d; scroll += d; score += d / (10 * u);
          if (ball) ball.x -= d; cat.x -= d; obs.forEach(function (o) { o.x -= d; }); gifts.forEach(function (o) { o.x -= d; }); next -= d; if (next < W + 80 * u) next = add(next); far += d; if (far > 13) { far = 0; trail.push([p.x - 20 * u, p.y + 3 * u]); if (trail.length > 24) trail.shift(); } trail.forEach(function (q) { q[0] -= d; });
          gifts = gifts.filter(function (o) { if (Math.abs(o.x - p.x) < 24 * u && Math.abs(o.y - p.y) < 22 * u) { score += 10; num.v = 5; S.burst(o.x, o.y, { n: 3, colors: [o.c, CREAM], power: 130, life: 520, size: 8 }); return false; } return o.x > -30; });
          if (p.y > G - 5 * u || obs.some(function (o) { return !o.gone && (solid(o, p.x + 15 * u * Math.cos(p.a), p.y + 15 * u * Math.sin(p.a), 4 * u) || solid(o, p.x - 8 * u, p.y, 6 * u)); })) crash(); return true;
        }
        if (ball && !ball.gone && mode === 'crash') { // 揉成一团，弹两下，滚停
          v *= Math.exp(-h * 5); scroll += v * h; obs.concat(gifts).forEach(function (o) { o.x -= v * h; }); trail.forEach(function (q) { q[0] -= v * h; }); ball.vy += 1500 * u * h; ball.x += ball.vx * h; ball.y += ball.vy * h; ball.a += ball.w * h; if (ball.y > G - ball.r) { ball.y = G - ball.r; if (ball.vy > 60 * u) { ball.vy *= -.46; ball.vx *= .7; } else ball.vy = 0; ball.w += (ball.vx / ball.r - ball.w) * .3; ball.vx *= Math.exp(-h * 2.6); if (!ball.vy && Math.abs(ball.vx) < 3 * u) ball.vx = ball.w = 0; }
          cat.look(ball.x, ball.y); wait -= h; if (wait < 0 && !ball.vx && !ball.vy && !busy) { mode = 'done'; ball.vx = 0; return false; } return true;
        }
        return busy;
      });
    }
    function thing(g, o) {
      var i, y, c = o.c, dk = mix(c, INK, .3), lt = mix(c, CREAM, .22), sink = (1 - o.k.x); g.save(); g.translate(o.x, 0);
      if (o.low) { g.save(); g.translate(0, sink * (H - o.lo + 20)); y = o.lo;
        if (o.low === 'pencil') { var w = 15 * u; cut(g, poly([[-w, H + 9], [-w, y + 34 * u], [0, y], [w, y + 34 * u], [w, H + 9]]), dk, 7 * u, 5 * u); g.fillStyle = c; g.fill(poly([[-w * .36, H + 9], [-w * .36, y + 32 * u], [w * .44, y + 32 * u], [w * .44, H + 9]])); g.fillStyle = lt; g.fill(poly([[-w, H + 9], [-w, y + 34 * u], [-w * .36, y + 32 * u], [-w * .36, H + 9]])); g.fillStyle = '#EFD9B0'; g.fill(poly([[-w, y + 35 * u], [0, y], [w, y + 35 * u], [w * .7, y + 31 * u], [w * .4, y + 36 * u], [0, y + 31 * u], [-w * .4, y + 36 * u], [-w * .7, y + 31 * u]])); g.fillStyle = INK; g.fill(poly([[-5.2 * u, y + 12 * u], [0, y], [5.2 * u, y + 12 * u]])); }
        if (o.low === 'books') { var b = [TERRA, CREAM, SEA, GOLD, '#5B6A58', TEAL], n = Math.round((G - y) / (19 * u)); for (i = 0; i < n + 1; i++) { var q = b[(i + (o.n * 6 | 0)) % 6], off = Math.sin(i * 2.4 + o.n * 9) * 6 * u, by = y + i * 19 * u; cut(g, rect(-38 * u + off, by, 76 * u, 18.4 * u, 3 * u), q, 6 * u, 4 * u, .16); g.fillStyle = mix(q, q === CREAM ? SAND : CREAM, .55); g.fillRect(-38 * u + off + 9 * u, by, 4 * u, 18.4 * u); g.fillStyle = '#F7ECD6'; g.fillRect(28 * u + off, by + 3 * u, 10 * u, 12 * u); } }
        if (o.low === 'tent') { cut(g, poly([[-46 * u, H + 9], [0, y], [46 * u, H + 9]]), CREAM, 8 * u, 5 * u); g.fillStyle = '#DCC79C'; g.fill(poly([[6 * u, H + 9], [0, y], [46 * u, H + 9]])); g.save(); g.clip(poly([[-46 * u, H + 9], [0, y], [6 * u, H + 9]])); g.fillStyle = c; g.fillRect(-60 * u, y + (G - y) * .56, 80 * u, 9 * u); g.fillRect(-60 * u, y + (G - y) * .56 + 15 * u, 80 * u, 4 * u); g.restore(); }
        g.restore(); }
      if (o.high) { g.save(); g.translate(0, -sink * (o.hi + 20)); y = o.hi; g.strokeStyle = o.high === 'plug' ? '#F3E8D2' : 'rgba(60,40,20,.5)'; g.lineWidth = (o.high === 'plug' ? 4 : 1.4) * u; g.beginPath(); g.moveTo(0, -50); g.lineTo(0, y - 44 * u); g.stroke();
        if (o.high === 'plug') { g.fillStyle = '#EDE3CF'; g.fillRect(-9 * u, y - 17 * u, 5 * u, 17 * u); g.fillRect(4 * u, y - 17 * u, 5 * u, 17 * u); cut(g, rect(-17 * u, y - 48 * u, 34 * u, 33 * u, 7 * u), c === SEA ? GOLD : c, 6 * u, 5 * u); g.fillStyle = 'rgba(255,248,230,.22)'; g.fill(rect(-17 * u, y - 48 * u, 11 * u, 33 * u, 6 * u)); }
        else { var st = [], k; for (k = 0; k < 10; k++) { var r = (k % 2 ? 10.5 : 23) * u, a = k / 10 * TAU - TAU / 4 + (o.n - .5) * .5; st.push([Math.cos(a) * r, y - 20 * u + Math.sin(a) * r]); } g.lineWidth = 1.4 * u; cut(g, poly(st), GOLD, 5 * u, 5 * u); g.fillStyle = '#C99431'; for (k = 0; k < 10; k += 2) g.fill(poly([[0, y - 20 * u], st[k], st[k + 1]])); }
        g.restore(); }
      g.restore();
    }
    var V = [[31, 0, 0], [-24, -5, -24], [-24, -5, 24], [-20, 0, -3.4], [-20, 0, 3.4], [-19, 12, 0]], FACE = [[0, 1, 3, '#E9D9B6', '#FFFBF2'], [0, 2, 4, '#D9C59A', '#FFFFFF'], [0, 3, 5, '#7F2F17', '#A9421F'], [0, 4, 5, '#8F3719', '#C4552F']];
    function plane(g, x, y, a, roll) { // 四片纸折的，真的有三个方向，按受光上色；龙骨是红的，好认
      var e = .5, q = V.map(function (n) { var cr = Math.cos(roll), sr = Math.sin(roll), Y = n[1] * cr - n[2] * sr, Z = n[1] * sr + n[2] * cr, ca = Math.cos(a), sa = Math.sin(a), X = n[0] * ca - Y * sa; Y = n[0] * sa + Y * ca; return [X, Y * Math.cos(e) + Z * Math.sin(e), Z * Math.cos(e) - Y * Math.sin(e)]; });
      g.save(); g.translate(x, y); g.scale(u, u); FACE.map(function (f) { var A = q[f[0]], B = q[f[1]], C = q[f[2]], ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], wx = C[0] - A[0], wy = C[1] - A[1], wz = C[2] - A[2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, l = Math.hypot(nx, ny, nz) || 1; if (nz < 0) l = -l; return { p: [A, B, C], z: A[2] + B[2] + C[2], c: f, k: clamp((nx * -.3 + ny * -.72 + nz * .62) / l * .5 + .5, 0, 1) }; }).sort(function (m, n) { return m.z - n.z; }).forEach(function (f) { var P2 = poly(f.p); g.fillStyle = g.strokeStyle = mix(f.c[3], f.c[4], f.k); g.lineWidth = .7; g.fill(P2); g.stroke(P2); }); g.restore();
    }
    function crumple(g, b) { g.save(); g.translate(b.x, b.y); g.rotate(b.a); var o = [], i, r; for (i = 0; i < 9; i++) { r = b.r * (.86 + .16 * Math.sin(i * 2.7 + b.n)); o.push([Math.cos(i / 9 * TAU) * r, Math.sin(i / 9 * TAU) * r]); } g.fillStyle = '#F6ECD8'; g.fill(poly(o)); [[0, 1, '#FFFBF2'], [2, 3, '#D9C59C'], [4, 6, '#E6D6B4'], [7, 8, '#C8B185']].forEach(function (q) { g.fillStyle = q[2]; g.fill(poly([[b.r * .16, -b.r * .1], o[q[0]], o[q[1]]])); }); g.restore(); }
    function draw(g) {
      if (!bg || !grained && S.grained()) paint(); g.drawImage(bg, 0, 0, W, H); var sc = S.still ? 0 : scroll; tiles.forEach(function (m, i) { var x = -(sc * [.08, .2, .42][i] + [200, 700, 0][i]) % P; for (; x < W; x += P) g.drawImage(m, x, 0, P, H); });
      g.save(); g.shadowColor = 'rgba(14,8,4,.4)'; g.shadowBlur = 8 * S.d; g.fillStyle = '#12323B'; g.fillRect(-20, G, W + 40, H - G + 90); g.restore(); g.fillStyle = '#2B5A66'; for (var x = -(scroll % (58 * u)); x < W; x += 58 * u) g.fillRect(x, G + 12 * u, 24 * u, 2.4 * u);
      if (mode === 'fly') { var sh = clamp(1 - (G - p.y) / (270 * u), .15, 1); g.fillStyle = 'rgba(0,0,0,' + .3 * sh + ')'; g.beginPath(); g.ellipse(p.x, G + 5 * u, 22 * u * (1.3 - sh * .4), 3.4 * u, 0, 0, TAU); g.fill(); }
      obs.forEach(function (o) { thing(g, o); }); g.save(); g.beginPath(); g.rect(-30, -90, W + 60, G + 96); g.clip(); cat.draw(g); g.restore();
      gifts.forEach(function (o) { g.save(); g.translate(o.x, o.y); g.rotate(o.r); var a = 10.5 * u, i, q = new Path2D(); cut(g, rect(-a, -a, a * 2, a * 2, 1), CREAM, 3 * u, 3 * u); for (i = 0; i < 4; i++) { [-.62, 0, .62].forEach(function (k) { var X1 = i % 2 ? (i > 1 ? -a : a) : k * a, Y1 = i % 2 ? k * a : (i ? a : -a); q.moveTo(X1 + 1.9 * u, Y1); q.arc(X1, Y1, 1.9 * u, 0, TAU); }); } g.fillStyle = CREAM; g.fill(q); g.fillStyle = o.c; g.fillRect(-a * .66, -a * .66, a * 1.32, a * 1.32); g.fillStyle = mix(o.c, CREAM, .4); g.fill(poly([[-a * .66, a * .66], [0, -a * .2], [a * .66, a * .66]])); g.restore(); });
      trail.forEach(function (q, i) { g.fillStyle = 'rgba(251,243,226,' + (i / trail.length * .9) + ')'; g.beginPath(); g.arc(q[0], q[1], 1.7 * u, 0, TAU); g.fill(); });
      if (ball && (!ball.gone || ball.x > -30)) crumple(g, ball); if (mode === 'ready' || mode === 'fly') plane(g, p.x, p.y, p.a, p.roll.x);
      var big = mode === 'crash' || mode === 'done', x0 = S.small ? 20 : 44, px = (big ? 58 : 40) * u * (1 + num.x * .1); if (mode !== 'ready') { type(g, String(Math.floor(score)), x0, 62 * u, px, record && big ? TERRA : '#3B2C1C'); if (big) { type(g, record ? '新纪录' : '最远 ' + S.best(), x0 + 2, 88 * u, 15, '#5A4631', { sans: 1, w: 500 }); again(g, x0 + 11, 112 * u, 9, '#5A4631'); } } else type(g, '按住升高，松开滑翔', S.small ? 22 : X - 46 * u, S.small ? 52 * u : 92 * u, 15.5, '#4A3823', { sans: 1, w: 500 });
    }
    return { label: '放纸飞机：按住升高，松开滑翔，空格也行', step: step, draw: draw, down: function () { if (mode === 'crash' && wait > 0) return; if (mode !== 'fly') go(); hold = true; }, up: function () { hold = false; }, move: function (x, y) { if (mode === 'fly') return false; if (mode === 'ready') cat.look(x, y); return mode === 'ready'; }, key: function (k, on) { if (k !== ' ' && k !== 'ArrowUp') return; if (on) this.down(); else hold = false; }, shut: function () { hold = false; }, grab: function () { return 'pointer'; },
      state: function () { var a = obs.filter(function (o) { return !o.gone && o.x > p.x - o.w; })[0]; return { mode: mode, score: Math.floor(score), best: S.best(), record: record, y: p.y / u, vy: p.vy / u, ahead: a ? { dx: (a.x - p.x) / u, lo: a.low ? a.lo / u : G / u, hi: a.high ? a.hi / u : 0 } : null, floor: G / u }; } };
  }
  function again(g, x, y, r, c) { g.beginPath(); g.arc(x, y, r, -.4, TAU - 1.3); g.strokeStyle = c; g.lineWidth = 2; g.stroke(); g.fillStyle = c; var a = -.4; g.fill(poly([[x + Math.cos(a) * r - 5, y + Math.sin(a) * r + 1], [x + Math.cos(a) * r + 5, y + Math.sin(a) * r + 1], [x + Math.cos(a) * r + .6, y + Math.sin(a) * r - 6.5]])); }

  /* ---------- 二、拿尾巴插电 ---------- */
  function plug(S) {
    var W = S.W, H = S.H, u = H / 300, R = H - 40 * u, F = H - 74 * u, cw = (S.small ? 118 : 150) * u, cat = Cat(W * (S.small ? .3 : .25), R + 12 * u, cw), on = false, held = null, lit = Sp(0, .62, 1), t = 0, calm = 0, nap = 0, wink = 0, N = 24, rope = [], swing = { a: 0, v: 0 };
    var root = [cat.x + cw * .62, R - 12 * u], sock = [W * (S.small ? .86 : .74), F - 78 * u], goal = [sock[0] - 42 * u, sock[1]], L = Math.hypot(goal[0] - 24 * u - root[0], goal[1] - root[1]) * 1.05, seg = L / (N - 1), lamp = { x: W * (S.small ? .56 : .5), len: 62 * u }, q = { x: 0, y: 0, a: .1 }, bg = null, grained;
    cat.eye.set(0); cat.dim = .42; cat.gy.set(.3);
    var i, bend = S.small ? 2 : 3, amp = 0, lay = function (k, a) { return [root[0] + (goal[0] - root[0]) * k * .7, k < .02 ? root[1] : R + 3 * u + Math.sin(k * TAU * bend) * a * Math.min(1, k * 5) * Math.min(1, (1 - k) * 6)]; }, long = function (a) { for (var t = 0, k = 1, p = lay(0, a), q; k <= 60; k++, p = q) { q = lay(k / 60, a); t += Math.hypot(q[0] - p[0], q[1] - p[1]); } return t; };
    while (amp < 25 * u && long(amp) < L * .985) amp += u; for (i = 0; i < N; i++) { var k = i / (N - 1), at = lay(k, amp); rope.push({ x: at[0], y: at[1], px: at[0], py: at[1], f: at[1] }); } // 先在地上盘几道弯，长度刚好够到插座
    function tail(h) { // 一截一截牵着走的绳子：重力、地板、每节长度不变
      var i, j, a, b, dx, dy, d, m, e = rope[N - 1], fast = 0, g2 = 1500 * u * h * h; for (i = 1; i < N; i++) { a = rope[i]; if (i === N - 1 && (held || on)) continue; dx = (a.x - a.px) * .985; dy = (a.y - a.py) * .985; if (a.y >= a.f - .5) dx *= .4; a.px = a.x; a.py = a.y; a.x += dx; a.y += dy + g2; fast = Math.max(fast, Math.abs(dx) + Math.abs(dy)); }
      for (j = 0; j < 14; j++) { rope[0].x = root[0]; rope[0].y = root[1]; for (i = 1; i < N; i++) { a = rope[i - 1]; b = rope[i]; dx = b.x - a.x; dy = b.y - a.y; d = Math.hypot(dx, dy) || 1; m = (d - seg) / d * .5; var fa = i === 1 ? 0 : 1, fb = i === N - 1 && (held || on) ? 0 : 1, s = fa + fb || 1; a.x += dx * m * 2 * fa / s; a.y += dy * m * 2 * fa / s; b.x -= dx * m * 2 * fb / s; b.y -= dy * m * 2 * fb / s; } for (i = 2; i < N; i++) { a = rope[i - 2]; b = rope[i]; dx = b.x - a.x; dy = b.y - a.y; d = Math.hypot(dx, dy) || 1; if (d < seg * 1.6) { m = (seg * 1.6 - d) / d * .2; a.x -= dx * m; a.y -= dy * m; if (i < N - 1 || !(held || on)) { b.x += dx * m; b.y += dy * m; } } } for (i = 1; i < N; i++) if (rope[i].y > rope[i].f) rope[i].y = rope[i].f; } return fast;
    }
    function pose(h) { // 插头跟着绳头走；捏着的时候绳头跟着插头走
      var e = rope[N - 1], b = rope[N - 4], a = Math.atan2(e.y - b.y, e.x - b.x), near = Math.hypot(q.x - goal[0], q.y - goal[1]) < 90 * u; if (on) { q.x = goal[0]; q.y = goal[1]; a = 0; } else if (held && near) a = 0; else if (held) a = clamp(a, -1.1, 1.1); else a = clamp(a, -.5, .5); q.a += (a - q.a) * Math.min(1, h * 14);
      if (held || on) { e.x = q.x - 24 * u * Math.cos(q.a); e.y = q.y - 24 * u * Math.sin(q.a); e.px = e.x; e.py = e.y; } else { q.x = e.x + 24 * u * Math.cos(q.a); q.y = Math.min(e.y + 24 * u * Math.sin(q.a), R - 6 * u); }
    }
    for (i = 0; i < 260; i++) { tail(.0084); pose(.0084); }
    function power(v) {
      if (on === v) return; on = v; lit.to = v ? 1 : 0; calm = 0; if (v) { held = null; S.burst(sock[0] - 30 * u, sock[1], { n: 10, colors: [GOLD, CREAM, TERRA], angle: Math.PI, spread: 2.2, power: 300 }); swing.v += 1.6; cat.eye.to = 1.32; cat.l.v = cat.r.v = -11; cat.bump(-2.4); nap = .8; S.nudge(60); } else { cat.eye.to = .45; nap = 1.1; }
    }
    function step(dt) {
      return steps(dt, function (h) {
        t += h; var busy = cat.step(h), f; busy = lit.step(h) || busy; cat.dim = .42 * (1 - lit.x);
        if (held) { var dx = held[0] - q.x, dy = held[1] - q.y; if (!on) { q.x += dx * Math.min(1, h * 26); q.y += dy * Math.min(1, h * 26); var mx = q.x - 24 * u - root[0], my = q.y - root[1], d = Math.hypot(mx, my), M = L * 1.01; if (d > M) { q.x = root[0] + 24 * u + mx * M / d; q.y = root[1] + my * M / d; } q.y = Math.min(q.y, R - 6 * u); if (Math.hypot(q.x - goal[0], q.y - goal[1]) < 26 * u) power(true); } if (!on) cat.gx.to = 0; busy = true; }
        f = tail(h); pose(h); if (f > .06 * u) calm = 0; else calm += h; if (calm < .3) busy = true; swing.v += (-30 * Math.sin(swing.a) - 1.5 * swing.v) * h; swing.a += swing.v * h; if (Math.abs(swing.a) + Math.abs(swing.v) > .012) busy = true; else swing.a = swing.v = 0;
        if (nap > 0) { nap -= h; busy = true; if (nap <= 0) { cat.eye.to = on ? 1 : 0; if (!on) { cat.gx.to = 0; cat.gy.to = .3; } } } if (wink > 0) { wink -= h; busy = true; if (wink <= 0) cat.lids = []; }
        if (!on && t < 5 && !S.still) { cat.sq.to = Math.sin(t * 2.6) * .022 * Math.min(1, 5 - t); busy = true; } else cat.sq.to = 0; return busy; // 刚掀开时看得见它在喘气，过一会儿就静了
      });
    }
    function lampAt() { return [lamp.x + Math.sin(swing.a) * (lamp.len + 34 * u), Math.cos(swing.a) * (lamp.len + 34 * u)]; }
    function draw(g) {
      var k = lit.x, b = lampAt(), t2 = function (c, d) { return mix(c, '#12303A', (d || .58) * (1 - k)); }, i;
      g.fillStyle = mix('#17343E', '#2A5764', k); g.fillRect(-20, -90, W + 40, H + 180);
      if (k > .002) [[330, '#4E6A5C'], [232, '#A98A4C'], [146, '#DDB05A'], [74, '#F3D696']].forEach(function (q, i) { var r = q[0] * u * clamp(k * 1.5 - i * .12, 0, 1); if (r > 1) cut(g, disc(b[0], b[1], r), q[1], 0, 3 * u, .12); });
      // 窗、画框、搁板：灯没亮的时候只剩轮廓
      var w0 = W * (S.small ? .04 : .06), ww = (S.small ? 62 : 104) * u, wh = (S.small ? 74 : 104) * u, wy = 34 * u; cut(g, rect(w0, wy, ww, wh, 5 * u), t2('#EBDDC0'), 5 * u, 6 * u); g.fillStyle = '#0F2A34'; g.fillRect(w0 + 7 * u, wy + 7 * u, ww - 14 * u, wh - 14 * u); g.save(); g.beginPath(); g.rect(w0 + 7 * u, wy + 7 * u, ww - 14 * u, wh - 14 * u); g.clip(); g.fillStyle = '#EBC476'; g.beginPath(); g.arc(w0 + ww * .62, wy + wh * .4, 17 * u, 0, TAU); g.fill(); g.fillStyle = '#0F2A34'; g.beginPath(); g.arc(w0 + ww * .62 + 8 * u, wy + wh * .4 - 5 * u, 15 * u, 0, TAU); g.fill(); g.fillStyle = '#F3E3BC'; [[.24, .3], [.36, .62], [.8, .7], [.2, .78]].forEach(function (s) { g.beginPath(); g.arc(w0 + ww * s[0], wy + wh * s[1], 1.6 * u, 0, TAU); g.fill(); }); g.restore(); g.fillStyle = t2('#EBDDC0'); g.fillRect(w0 + ww / 2 - 2 * u, wy, 4 * u, wh); g.fillRect(w0, wy + wh / 2 - 2 * u, ww, 4 * u);
      if (!S.small) { [[.86, 40, 66, 82, SEA, GOLD], [.925, 62, 50, 60, TERRA, CREAM]].forEach(function (f) { var x = W * f[0], y = f[1] * u, w = f[2] * u, h = f[3] * u; cut(g, rect(x, y, w, h, 2), t2(CREAM), 5 * u, 6 * u); g.fillStyle = t2(f[4]); g.fillRect(x + 7 * u, y + 7 * u, w - 14 * u, h - 14 * u); g.fillStyle = t2(f[5]); g.fill(poly([[x + 7 * u, y + h - 7 * u], [x + w * .45, y + h * .4], [x + w - 7 * u, y + h - 7 * u]])); }); }
      g.fillStyle = mix('#0E252D', '#1B4350', k); g.fillRect(-20, F, W + 40, H); if (k > .01) { g.save(); g.beginPath(); g.rect(-20, F, W + 40, H); g.clip(); [[430, '#4B5A48'], [290, '#8D7440'], [170, '#C99B4E']].forEach(function (q) { g.fillStyle = q[1]; g.beginPath(); g.ellipse(b[0], F + 16 * u, q[0] * u * k, q[0] * .2 * u * k, 0, 0, TAU); g.fill(); }); g.restore(); } g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-20, F, W + 40, 3 * u);
      // 从插座走到灯上的那根线，电是真的顺着它走过去的
      var wire = new Path2D(); wire.moveTo(sock[0] + 6 * u, sock[1] - 26 * u); wire.lineTo(sock[0] + 6 * u, 22 * u); wire.quadraticCurveTo(sock[0] + 6 * u, 12 * u, sock[0] - 6 * u, 12 * u); wire.lineTo(lamp.x, 12 * u); g.lineWidth = 3 * u; g.strokeStyle = t2('#EBDDC0', .45); g.stroke(wire); if (k > .002) { var WL = sock[1] - 40 * u + sock[0] - lamp.x; g.save(); g.setLineDash([WL * clamp(k * 3, 0, 1), WL * 2]); g.strokeStyle = GOLD; g.stroke(wire); g.restore(); }
      // 灯
      g.save(); g.translate(lamp.x, 0); g.rotate(-swing.a); g.strokeStyle = t2('#EBDDC0', .45); g.lineWidth = 2.6 * u; g.beginPath(); g.moveTo(0, -80); g.lineTo(0, lamp.len); g.stroke(); g.fillStyle = k > .05 ? '#FFF6DC' : '#6B7A74'; g.beginPath(); g.arc(0, lamp.len + 31 * u, 10 * u, 0, TAU); g.fill(); cut(g, poly([[-13 * u, lamp.len], [13 * u, lamp.len], [37 * u, lamp.len + 31 * u], [-37 * u, lamp.len + 31 * u]]), t2(TERRA, .5), 0, 4 * u); g.fillStyle = t2('#8F3719', .5); g.fill(poly([[3 * u, lamp.len], [13 * u, lamp.len], [37 * u, lamp.len + 31 * u], [10 * u, lamp.len + 31 * u]])); g.restore();
      // 猫的身子，尾巴，插头
      var bw = cw * 1.5, bx = cat.x + cw * .12, body = new Path2D(); body.moveTo(bx - bw * .42, R + 10 * u); body.bezierCurveTo(bx - bw * .46, R - cw * .62, bx - bw * .1, R - cw * .7, bx + bw * .12, R - cw * .62); body.bezierCurveTo(bx + bw * .44, R - cw * .5, bx + bw * .48, R - cw * .16, bx + bw * .44, R + 10 * u); body.closePath(); cut(g, body, mix('#9C3D20', '#12303A', cat.dim), 7 * u, 5 * u, .24);
      var line = new Path2D(); line.moveTo(rope[0].x, rope[0].y); for (i = 1; i < N - 1; i++) line.quadraticCurveTo(rope[i].x, rope[i].y, (rope[i].x + rope[i + 1].x) / 2, (rope[i].y + rope[i + 1].y) / 2); line.lineTo(rope[N - 1].x, rope[N - 1].y); g.save(); g.translate(4 * u, 6 * u); g.lineWidth = 12 * u; g.strokeStyle = 'rgba(10,8,4,.24)'; g.stroke(line); g.restore(); g.lineWidth = 12 * u; g.strokeStyle = mix('#7F2F17', '#12303A', cat.dim); g.stroke(line); g.lineWidth = 8.4 * u; g.strokeStyle = mix(TERRA, '#12303A', cat.dim); g.stroke(line);
      if (!on && !held) { g.save(); g.setLineDash([7 * u, 7 * u]); g.lineWidth = 2.4 * u; g.strokeStyle = '#D9774E'; g.beginPath(); g.moveTo(q.x + 32 * u, q.y); g.quadraticCurveTo((q.x + goal[0]) / 2 + 20 * u, q.y, sock[0] - 40 * u, sock[1] + 6 * u); g.stroke(); g.restore(); }
      g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.fillStyle = mix('#EDE3CF', '#12303A', (1 - k) * .2); g.fill(rect(8 * u, -9 * u, 20 * u, 5.4 * u, 1)); g.fill(rect(8 * u, 3.6 * u, 20 * u, 5.4 * u, 1)); cut(g, rect(-24 * u, -15 * u, 35 * u, 30 * u, 7 * u), mix(GOLD, '#12303A', (1 - k) * .14), 4 * u, 6 * u); g.fillStyle = 'rgba(255,248,230,.28)'; g.fill(rect(-24 * u, -15 * u, 35 * u, 10 * u, 6 * u)); g.restore();
      cut(g, rect(sock[0] - 27 * u, sock[1] - 29 * u, 58 * u, 58 * u, 8 * u), mix('#D3C19C', '#12303A', (1 - k) * .4), 6 * u, 7 * u, .26); g.fillStyle = mix('#FBF3E2', '#12303A', (1 - k) * .3); g.fill(rect(-27 * u + sock[0], sock[1] - 29 * u, 50 * u, 54 * u, 7 * u)); g.fillStyle = INK; g.fillRect(sock[0] - 16 * u, sock[1] - 12 * u, 17 * u, 6 * u); g.fillRect(sock[0] - 16 * u, sock[1] + 5 * u, 17 * u, 6 * u);
      var rx = sock[0] + 50 * u, ry = sock[1]; if (on) { cut(g, disc(rx, ry, 11 * u), GOLD, 2 * u, 3 * u); g.beginPath(); g.moveTo(rx - 5 * u, ry); g.lineTo(rx - 1.4 * u, ry + 4 * u); g.lineTo(rx + 5.4 * u, ry - 4.4 * u); g.strokeStyle = INK; g.lineWidth = 2.8 * u; g.stroke(); } else if (!S.small || rx + 12 * u < W) { g.beginPath(); g.arc(rx, ry, 8.6 * u, 0, TAU); g.lineWidth = 4 * u; g.strokeStyle = '#D9774E'; g.stroke(); }
      cat.draw(g);
    }
    function onPlug(x, y) { return Math.hypot(x - q.x, y - q.y) < 40 * u; } function onLamp(x, y) { var b = lampAt(); return Math.hypot(x - b[0], y - b[1] + 14 * u) < 40 * u; } var from = null;
    return { label: '猫睡着了，尾巴是一根电线：把插头拖到插座上', step: step, draw: draw,
      down: function (x, y) { calm = 0; if (onPlug(x, y)) { held = [x, y]; from = [x, y]; return; } if (onLamp(x, y)) { swing.v += x < lamp.x ? 3.4 : -3.4; return; } if (cat.hit(x, y)) { cat.flick(x < cat.x ? -1 : 1, 16); if (on) { cat.bump(2.6); cat.eye.v -= 14; } else if (!(wink > 0)) { cat.lids = x < cat.x ? [.5, 0] : [0, .5]; wink = .9; } } },
      move: function (x, y) { if (held) { held = [x, y]; if (on && Math.hypot(x - from[0], y - from[1]) > 34 * u) { q.x = x; q.y = y; power(false); held = [x, y]; } return true; } if (on) { cat.look(x, y); return true; } return false; }, up: function () { held = null; }, key: function (k, down) { if (down && (k === ' ' || k === 'ArrowRight' || k === 'ArrowLeft')) { if (on) { q.x -= 40 * u; power(false); } else { q.x = goal[0]; q.y = goal[1]; power(true); } } }, shut: function () { held = null; }, grab: function (x, y) { return held ? 'grabbing' : onPlug(x, y) ? 'grab' : onLamp(x, y) || cat.hit(x, y) ? 'pointer' : ''; },
      state: function () { return { on: on, lit: lit.x, eye: cat.eye.x, plug: [q.x, q.y], goal: goal, lamp: swing.a, cat: [cat.x, cat.y - cw * .4] }; } };
  }

  /* ---------- 三、收邮票：都是友链里的人 ---------- */
  function seals(S) {
    var W = S.W, H = S.H, u = H / 300, R = H - 26 * u, A = (S.small ? 52 : 62) * u, cat = Cat(W * (S.small ? .66 : .63), H + 6 * u, (S.small ? 118 : 146) * u), list = [], held = null, tag = null, since = 0, still = 0, eyes = 0, press = null, all = (window.FRIENDS && FRIENDS.list || []).slice(), n = Math.min(S.small ? 9 : 17, all.length), bg = null, grained;
    while (list.length < n) (function (f, i) { var im = new Image(), b = { f: f, im: im, x: rnd(.07, .93) * W, y: -A * rnd(.8, 1.4), vx: rnd(-60, 60) * u, vy: 0, a: rnd(-1.2, 1.2), w: rnd(-4, 4), wait: .12 + i * .075 }; im.onload = function () { b.ok = true; S.wake(); }; im.src = 'data:image/svg+xml,' + encodeURIComponent(window.Postage.svg(f.name, f.monogram)); list.push(b); })(all.splice(Math.random() * all.length | 0, 1)[0], list.length);
    var heads = function () { var w = cat.w, s = w / 454; return [[cat.x, cat.y - 374 * s + w * .47, w * .47], [cat.x - 176 * s, cat.y - 398 * s, 24 * s], [cat.x + 184 * s, cat.y - 400 * s, 24 * s]]; };
    function hop(v) { list.forEach(function (b) { b.vy -= rnd(.5, 1) * v * u; b.vx += rnd(-90, 90) * u; b.w += rnd(-6, 6); }); still = since = 0; }
    function step(dt) {
      return steps(dt, function (h) {
        since = held ? 0 : since + h; var busy = cat.step(h), go = still < .4, i, j, b, c, d, dx, dy, m, e = 0, drag = since > 3.4 ? Math.exp(-h * (since - 3.4) * 3) : 1; if (eyes > 0) { eyes -= h; busy = true; if (eyes <= 0) cat.eye.to = 1; } if (!go && !held) return busy;
        list.forEach(function (b) {
          if (b.wait > 0) { b.wait -= h; e = 9; return; } if (b === held) { b.vx += ((b.tx - b.x) * 20 - b.vx) * Math.min(1, h * 30); b.vy += ((b.ty - b.y) * 20 - b.vy) * Math.min(1, h * 30); b.w += (-b.a * 60 + b.vx / u * .05 - b.w * 9) * h; } else b.vy += 1500 * u * h;
          b.vx *= drag; b.vy *= drag; b.w *= drag; b.x += b.vx * h; b.y += b.vy * h; b.a += b.w * h; b.on = false; var half = A / 2 * (Math.abs(Math.cos(b.a)) + Math.abs(Math.sin(b.a))); if (b.x < A / 2) { b.x = A / 2; b.vx = Math.abs(b.vx) * .4; } if (b.x > W - A / 2) { b.x = W - A / 2; b.vx = -Math.abs(b.vx) * .4; }
          if (b.y > R - half) { b.y = R - half; b.on = true; if (b.vy > 90 * u) { b.vy *= -.34; b.w += b.vx / A * .4; } else b.vy = Math.min(0, b.vy); b.vx *= Math.exp(-h * 7); d = b.a - Math.round(b.a / (Math.PI / 2)) * Math.PI / 2; b.w += -d * 300 * h; b.w *= Math.exp(-h * 13); }
        });
        for (j = 0; j < 2; j++) for (i = 0; i < list.length; i++) { b = list[i]; if (b.wait > 0) continue;
          for (var k = i + 1; k < list.length; k++) { c = list[k]; if (c.wait > 0) continue; dx = c.x - b.x; dy = c.y - b.y; d = Math.hypot(dx, dy) || 1; m = A * 1.02 - d; if (m > 0) { dx /= d; dy /= d; var wb = b === held ? 0 : 1, wc = c === held ? 0 : 1, s = wb + wc, rv = (c.vx - b.vx) * dx + (c.vy - b.vy) * dy; m = m * .55 / s; b.x -= dx * m * wb; b.y -= dy * m * wb; c.x += dx * m * wc; c.y += dy * m * wc; if (rv < 0) { rv = -rv * (rv < -120 * u ? 1.24 : 1) / s; b.vx -= dx * rv * wb; b.vy -= dy * rv * wb; c.vx += dx * rv * wc; c.vy += dy * rv * wc; } b.w *= .995; c.w *= .995; } }
          if (b !== held) heads().forEach(function (q, z) { dx = b.x - q[0]; dy = b.y - q[1]; d = Math.hypot(dx, dy) || 1; m = q[2] + A * .5 - d; if (m > 0 && dy < q[2] * .9) { dx /= d; dy /= d; b.x += dx * m; b.y += dy * m; var rv = b.vx * dx + b.vy * dy; if (rv < 0) { if (rv < -240 * u) { cat.bump(Math.min(3.4, -rv / u * .007)); cat.eye.to = .25; eyes = .28; if (z) cat.flick(z === 1 ? -1 : 1, 12); } rv *= rv < -120 * u ? 1.4 : 1; b.vx -= dx * rv; b.vy -= dy * rv; } b.w *= .97; } }); }
        list.forEach(function (b) { if (b.wait > 0) return; e = Math.max(e, (Math.abs(b.vx) + Math.abs(b.vy)) / u / 14, Math.abs(b.w) / .35); }); still = e > 1 || held ? 0 : still + h; if (still >= .4 || since > 6.5) { still = 1; list.forEach(function (b) { b.vx = b.vy = b.w = 0; }); } // 都躺稳了就全停下
        return true;
      });
    }
    function paint() { grained = !!S.grain(document.createElement('canvas').getContext('2d'), 1, 1); bg = sheet(W, H, S.d, function (g) { // 背后是一页空着的集邮册
      g.fillStyle = '#7E8F7C'; g.fillRect(0, 0, W, H); var a = A * 1.22, gap = A * .42, c = Math.floor((W - 40) / (a + gap)), x0 = (W - c * (a + gap) + gap) / 2, x, y; for (y = 0; y < 3; y++) { g.fillStyle = 'rgba(40,50,38,.16)'; g.fillRect(-9, 22 * u + (y + 1) * (a + gap) - gap * .72, W + 18, 2.4 * u); for (x = 0; x < c; x++) { g.setLineDash([4 * u, 5 * u]); g.lineWidth = 1.7 * u; g.strokeStyle = 'rgba(247,238,216,.4)'; g.strokeRect(x0 + x * (a + gap), 22 * u + y * (a + gap) - 4 * u, a, a); } } g.setLineDash([]); S.grain(g, W, H); g.save(); g.shadowColor = 'rgba(20,14,6,.4)'; g.shadowBlur = 10; g.fillStyle = TEAL; g.fillRect(-20, R, W + 40, 90); g.restore(); }); }
    function draw(g) {
      if (!bg || !grained && S.grained()) paint(); g.drawImage(bg, 0, 0, W, H); g.fillStyle = TEAL; g.fillRect(-20, H - 1, W + 40, 90); cat.draw(g); g.fillStyle = TEAL; g.fillRect(cat.x - cat.w * .7, H - 12 * u, cat.w * 1.4, 90);
      list.forEach(function (b) { if (b.wait > 0 || b === held) return; one(g, b); }); if (held) one(g, held, 1);
      if (tag) { var b = tag; g.font = '500 15px ' + SANS; var s = b.f.name, w = g.measureText(s).width + 26, x = clamp(b.x - w / 2, 10, W - w - 10), y = Math.max(8, b.y - A * .74 - 38), px = clamp(b.x, x + 14, x + w - 14); var p = rect(x, y, w, 32, 4); p.addPath(poly([[px - 7, y + 31], [px + 7, y + 31], [px, y + 40]])); cut(g, p, CREAM, 2, 5, .3); g.textAlign = 'left'; g.fillStyle = INK; g.fillText(s, x + 13, y + 21.5); }
    }
    function one(g, b, up) { g.save(); g.translate(b.x, b.y); g.rotate(b.a); if (b.ok) { if (up) { g.shadowColor = 'rgba(20,12,6,.4)'; g.shadowBlur = 16 * S.d; g.shadowOffsetY = 10 * S.d; } g.drawImage(b.im, -A * .61, -A * .61, A * 1.22, A * 1.22); } else { g.fillStyle = CREAM; g.fillRect(-A / 2, -A / 2, A, A); } g.restore(); }
    function at(x, y) { var m = null, d = A * .66; list.forEach(function (b) { var q = Math.hypot(b.x - x, b.y - y); if (!(b.wait > 0) && q < d) { d = q; m = b; } }); return m; }
    return { label: '一堆朋友的邮票：可以拎起来扔，点一下看是谁', step: step, draw: draw,
      down: function (x, y) { var b = at(x, y); press = { x: x, y: y, b: b, far: 0 }; if (b) { held = b; b.tx = x; b.ty = y; tag = null; list.splice(list.indexOf(b), 1); list.push(b); still = since = 0; } else if (cat.hit(x, y)) { cat.bump(3); cat.flick(x < cat.x ? -1 : 1, 15); cat.eye.to = .2; eyes = .35; tag = null; } else { tag = null; hop(620); S.nudge(-70); } },
      move: function (x, y) { cat.look(x, y); if (press) press.far = Math.max(press.far, Math.hypot(x - press.x, y - press.y)); if (held) { held.tx = x; held.ty = Math.min(y, R - A / 2); } return true; },
      up: function () { var p = press; press = null; if (held) { if (p && p.far < 7) { tag = held; held.vy = -210 * u; held.vx = 0; } else { held.vx = clamp(held.vx, -1500 * u, 1500 * u); held.vy = clamp(held.vy, -1300 * u, 1300 * u); } held = null; still = since = 0; } },
      key: function (k, on) { if (on) { tag = null; hop(620); if (k === 'ArrowLeft' || k === 'ArrowRight') list.forEach(function (b) { b.vx += (k === 'ArrowLeft' ? -1 : 1) * 260 * u; }); } }, shut: function () { held = null; tag = null; }, grab: function (x, y) { return held ? 'grabbing' : at(x, y) ? 'grab' : 'pointer'; },
      state: function () { return { n: list.length, landed: list.filter(function (b) { return !(b.wait > 0) && b.y > 0; }).length, rest: still >= .4, tag: tag ? tag.f.name : '', held: held ? held.f.name : '', at: list.map(function (b) { return [Math.round(b.x), Math.round(b.y), b.f.name]; }) }; } };
  }

  /* ---------- 四、顶球 ---------- */
  function ball(S) {
    var W = S.W, H = S.H, u = H / 300, R = H - 22 * u, cat = Cat(W / 2, H + 20 * u, 136 * u), r = 19 * u, s = cat.w / 454, mode = 'ready', n = 0, record = false, last = 1, dir = 0, aim = Sp(W / 2, 2.7, 1, .2), num = Sp(0, 4.6, .4), g0 = 900 * u, b = { x: W / 2, y: 0, vx: 0, vy: 0, a: .3, w: 0 }, bg = null, grained, sad = 0;
    function seat() { b.x = cat.x + 4 * s; b.y = cat.top() - r * .82; b.vx = b.vy = b.w = 0; } seat(); cat.gy.set(-.9); cat.gx.set(.02);
    function grav() { return g0 * (1 + Math.min(.55, n * .018)); }
    function toss() { // 从头上顶起来；落在地上的，自己蹦回来
      n = 0; record = false; num.set(0); if (mode === 'ready') { b.vy = -Math.sqrt(2 * g0 * 128 * u); b.vx = rnd(-26, 26) * u; b.w = rnd(-3, 3); cat.bump(-3); } else { var T = .82; b.vx = (cat.x - b.x) / T; b.vy = (cat.top() - r - b.y - .5 * g0 * T * T) / T; b.w = b.vx / r; } mode = 'play'; last = 0; cat.eye.to = 1.12; sad = 0;
    }
    function step(dt, open) {
      if (!open && mode === 'play') mode = 'done';
      return steps(dt, function (h) {
        if (dir) aim.to = clamp(aim.to + dir * W * .72 * h, cat.w * .4, W - cat.w * .4); var busy = aim.step(h), G = grav(); busy = !!dir || busy; cat.x = aim.x; cat.tilt.to = clamp(aim.v / (2600 * u), -.16, .16); busy = cat.step(h) || busy; busy = num.step(h) || busy; last += h; if (sad > 0) { sad -= h; busy = true; if (sad <= 0) cat.eye.to = .8; }
        if (mode === 'ready') { seat(); return busy; } if (mode === 'rest') { cat.look(b.x, b.y); return busy; }
        b.vy += G * h; b.x += b.vx * h; b.y += b.vy * h; b.a += b.w * h; cat.look(b.x, b.y);
        if (b.x < r) { b.x = r; b.vx = Math.abs(b.vx) * .86; b.w *= -.6; } if (b.x > W - r) { b.x = W - r; b.vx = -Math.abs(b.vx) * .86; b.w *= -.6; } if (b.y < r + 4 * u && b.vy < 0) { b.vy = -b.vy * .5; S.nudge(120); } // 顶到纸边，整张纸会跟着一颤
        if (mode === 'play') [[cat.x, cat.top() + cat.w * .5, cat.w * .5, 0], [cat.x - 176 * s, cat.y - 402 * s, 20 * s, -1], [cat.x + 184 * s, cat.y - 404 * s, 20 * s, 1]].some(function (q) {
          var dx = b.x - q[0], dy = b.y - q[1], d = Math.hypot(dx, dy) || 1; if (d > q[2] + r || dy > q[2] * .35) return false; dx /= d; dy /= d; b.x = q[0] + dx * (q[2] + r); b.y = q[1] + dy * (q[2] + r); if (b.vx * dx + b.vy * dy > 0 && last < .12) return true;
          b.vy = -Math.sqrt(2 * G * rnd(122, 148) * u); b.vx = clamp(b.vx * .55 + dx * (190 + n * 4) * u + aim.v * .22 + rnd(-24, 24) * u, -330 * u, 330 * u); b.w = b.vx / r * .7; if (last > .12) { n++; num.v = 7; cat.bump(3.2); if (q[3]) cat.flick(q[3], 15); S.burst(b.x, b.y + r, { n: 3, colors: [GOLD, CREAM, TERRA], power: 150, life: 520, size: 8 }); } last = 0; return true;
        });
        if (b.y > R - r) { b.y = R - r; if (mode === 'play') { mode = 'done'; record = n > 0 && S.best(n); cat.eye.to = 1.3; sad = .7; num.v = n ? 5 : 0; } if (b.vy > 70 * u) { b.vy *= -.56; b.vx *= .82; } else b.vy = 0; b.w += (b.vx / r - b.w) * .4; b.vx *= Math.exp(-h * 1.5); if (!b.vy && Math.abs(b.vx) < 4 * u) { b.vx = b.w = 0; mode = 'rest'; } }
        return true;
      });
    }
    function paint() { grained = !!S.grain(document.createElement('canvas').getContext('2d'), 1, 1); bg = sheet(W, H, S.d, function (g) { g.fillStyle = '#5B6A58'; g.fillRect(0, 0, W, H); [[W * .5, H * .62, 260, '#63735F'], [W * .5, H * .62, 190, '#6B7B67']].forEach(function (q) { cut(g, disc(q[0], q[1], q[2] * u), q[3], 0, 4 * u, .12); }); [[.08, 150, 1], [.2, 96, 0], [.82, 104, 0], [.93, 160, 1]].forEach(function (q) { if (S.small && q[2] < 1) return; var x = W * q[0], h = q[1] * u; cut(g, poly([[x - h * .42, R + 9], [x, R - h], [x + h * .42, R + 9]]), '#4C5B4C', 6 * u, 4 * u, .14); g.fillStyle = '#435143'; g.fill(poly([[x, R - h], [x + h * .42, R + 9], [x + h * .1, R + 9]])); }); S.grain(g, W, H); }); }
    function draw(g) {
      if (!bg || !grained && S.grained()) paint(); g.drawImage(bg, 0, 0, W, H); g.save(); g.shadowColor = 'rgba(20,14,6,.4)'; g.shadowBlur = 8 * S.d; g.fillStyle = '#2C3A33'; g.fillRect(-20, R, W + 40, H - R + 90); g.restore();
      if (mode !== 'ready') { var z = 1 + num.x * .06; type(g, String(n), W / 2 + 3, H * .62 + 3, 168 * u * z, 'rgba(30,20,8,.16)', { at: 'center', w: 900 }); type(g, String(n), W / 2, H * .62, 168 * u * z, record && mode !== 'play' ? GOLD : '#8E9D88', { at: 'center', w: 900 }); } else type(g, '左右挪，别让它落地', W / 2, 56 * u, 15.5, '#F3EAD6', { sans: 1, w: 500, at: 'center' });
      if (mode === 'done' || mode === 'rest') { if (S.best()) type(g, record ? '新纪录' : '最多 ' + S.best(), W / 2 + (S.small ? 78 : 124) * u, H * .3, 15, '#F3EAD6', { sans: 1, w: 500 }); again(g, W / 2 + (S.small ? 78 : 124) * u + 10, H * .3 + 26, 9, '#F3EAD6'); }
      var k = clamp(1 - (R - b.y) / (260 * u), .1, 1); if (mode !== 'ready') { g.fillStyle = 'rgba(0,0,0,' + .34 * k + ')'; g.beginPath(); g.ellipse(b.x, R + 4 * u, r * (1.5 - k * .5), 3.4 * u, 0, 0, TAU); g.fill(); }
      cat.draw(g); g.fillStyle = '#2C3A33'; g.fillRect(cat.x - cat.w * .75, H - 7 * u, cat.w * 1.5, 99);
      g.save(); g.translate(b.x, b.y); cut(g, disc(0, 0, r), GOLD, 5 * u, 6 * u, .24); g.save(); g.clip(disc(0, 0, r)); g.save(); g.rotate(b.a); g.fillStyle = CREAM; g.beginPath(); g.ellipse(0, 0, r * .42, r * 1.02, 0, 0, TAU); g.fill(); g.fillStyle = TERRA; g.beginPath(); g.ellipse(0, 0, r * .13, r * 1.02, 0, 0, TAU); g.fill(); g.restore(); g.fillStyle = 'rgba(70,34,4,.18)'; g.beginPath(); g.arc(0, 0, r * 1.02, 0, TAU); g.arc(-r * .3, -r * .34, r * 1.06, 0, TAU, true); g.fill('evenodd'); g.restore(); g.restore();
    }
    function play() { if (mode !== 'play') toss(); }
    return { label: '顶球：左右挪动那只猫，别让球落地，方向键也行', step: step, draw: draw, down: function (x) { aim.to = clamp(x, cat.w * .4, W - cat.w * .4); if (mode === 'done') return; play(); }, move: function (x, y, bt) { if (mode === 'ready' && !bt) { cat.look(x, y); return true; } aim.to = clamp(x, cat.w * .4, W - cat.w * .4); return true; }, up: function () {}, key: function (k, on) { if (k === 'ArrowLeft' || k === 'ArrowRight') { var d = k === 'ArrowLeft' ? -1 : 1; if (on) { dir = d; if (mode === 'ready') play(); } else if (dir === d) dir = 0; } else if (on && mode !== 'done') play(); }, shut: function () { dir = 0; }, grab: function () { return mode === 'play' ? 'none' : 'pointer'; },
      state: function () { return { mode: mode, n: n, best: S.best(), record: record, ball: [b.x, b.y], v: [b.vx, b.vy], cat: cat.x, r: r }; } };
  }
  return { fly: fly, plug: plug, seals: seals, ball: ball };
})();
