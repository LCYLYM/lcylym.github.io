/* 点一下、划一下，纸面给的那点回应：纸屑、墨点、折痕、邮戳，和鼠标快走时身后的一小段虚线。
   没有画布，也没有自己的循环：几十个循环用的小节点，动画整段交给浏览器，播完就藏起来，页面静着的时候什么都不跑。
   只听不拦：不抢指针、不挡点击；划着选字、拖着转模型的时候不出声。要少动效的人看不到这些。 */
window.Bits = (function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)'), box = null, pool = [], MAX = 72, live = 0, TAU = Math.PI * 2;
  var TONE = { essays: ['#5B6A58', '#A9B49E', '#DFAC46'], sys: ['#1E201F', '#C4552F', '#D8C6A0'], fun: ['#A9421F', '#DFAC46', '#F2ECE1'], keep: ['#18424D', '#8FB0B4', '#DFAC46'], about: ['#1E201F', '#B84B2A', '#F7F1E6'], links: ['#B84B2A', '#DFAC46', '#2F6A79'], '': ['#B84B2A', '#DFAC46', '#2F6A79', '#A9B49E'] };
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function any(a) { return a[Math.random() * a.length | 0]; }
  function place() { return location.hash.split('/')[1] || ''; }
  function poly(p) { return 'polygon(' + p.map(function (q) { return q[0].toFixed(1) + '% ' + q[1].toFixed(1) + '%'; }).join(',') + ')'; }
  var CUT = ['polygon(0 12%, 92% 0, 64% 100%)', 'polygon(8% 0, 100% 14%, 90% 100%, 0 82%)', 'polygon(0 30%, 100% 0, 96% 62%, 6% 100%)', 'polygon(0 0, 100% 34%, 40% 100%)'];
  var HEART = (function () { var p = [], i; for (i = 0; i < 26; i++) { var t = i / 26 * TAU, s = Math.sin(t); p.push([50 + 3.1 * 16 * s * s * s, 46 - 3.1 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); } return poly(p); })();

  function take(cls) { // 拿一个闲着的小节点；都在忙就算了，少一片没人看得出来
    var i, n; if (!box) { box = document.createElement('div'); box.className = 'bits'; box.setAttribute('aria-hidden', 'true'); document.body.append(box); }
    for (i = 0; i < pool.length; i++) if (!pool[i]._on) { n = pool[i]; break; }
    if (!n) { if (pool.length >= MAX) return null; n = document.createElement('i'); pool.push(n); box.append(n); }
    n._on = true; live++; n.className = cls; n.style.cssText = ''; n.textContent = ''; return n;
  }
  function run(n, frames, ms, ease, delay) {
    var a = n.animate(frames, { duration: ms, easing: ease || 'linear', delay: delay || 0, fill: 'both' });
    a.onfinish = a.oncancel = function () { if (!n._on) return; a.onfinish = a.oncancel = null; n.className = 'off'; n._on = false; live--; a.cancel(); };
  }
  // 一把纸屑：先被弹起来，再被空气托住，翻着面飘下去
  function burst(x, y, o) {
    if (still.matches) return; o = o || {}; var n = o.n || 6, col = o.colors || TONE[place()] || TONE[''], g = o.g || 620, k, i;
    for (i = 0; i < n; i++) {
      var el = take('scrap'); if (!el) return; var s = rnd(.75, 1.25) * (o.size || 11), a = (o.angle == null ? -Math.PI / 2 : o.angle) + rnd(-.5, .5) * (o.spread || 4.6), v = rnd(.5, 1) * (o.power || 260), vx = Math.cos(a) * v, vy = Math.sin(a) * v, ms = rnd(.8, 1.15) * (o.life || 780), T = ms / 1000, D = 3.4, f = [], ax = rnd(-1, 1).toFixed(2), ay = rnd(-1, 1).toFixed(2), spin = rnd(260, 620) * any([-1, 1]), sway = rnd(-7, 7), tip = rnd(-24, 24);
      el.style.width = s.toFixed(1) + 'px'; el.style.height = (o.heart ? s : s * rnd(.6, 1)).toFixed(1) + 'px'; el.style.setProperty('--k', any(col)); el.style.clipPath = o.heart ? HEART : any(CUT);
      for (k = 0; k <= 9; k++) { var t = k / 9 * T, e = (1 - Math.exp(-D * t)) / D; f.push({ transform: 'translate3d(' + (x - s / 2 + vx * e + Math.sin(t * 7) * sway).toFixed(1) + 'px,' + (y - s / 2 + vy * e + g * (t - e) / D).toFixed(1) + 'px,0) ' + (o.heart ? 'rotate(' + (tip + Math.sin(t * 6 + tip) * 14).toFixed(0) + 'deg) scale(' + (k ? 1 : .4) + ')' : 'rotate3d(' + ax + ',' + ay + ',.6,' + (spin * k / 9).toFixed(0) + 'deg)'), opacity: k < 6 ? 1 : (1 - (k - 5) / 4).toFixed(2) }); }
      run(el, f, ms);
    }
  }
  // 墨点：落下来，洇开一圈，再淡掉
  function ink(x, y, c) {
    if (still.matches) return; var i, el, p, j, s, q;
    for (i = 0; i < 3; i++) {
      el = take('blot'); if (!el) return; s = i ? rnd(2.5, 5) : rnd(14, 19); p = []; var h1 = rnd(0, 6), h2 = rnd(0, 6); for (j = 0; j < 28; j++) { q = 50 * (i ? 1 : .84 + .1 * Math.sin(j / 28 * TAU * 3 + h1) + .06 * Math.sin(j / 28 * TAU * 5 + h2)); p.push([50 + Math.cos(j / 28 * TAU) * q, 50 + Math.sin(j / 28 * TAU) * q]); }
      el.style.width = el.style.height = s + 'px'; el.style.clipPath = poly(p); if (c) el.style.setProperty('--k', c); var a = rnd(0, TAU), d = i ? rnd(11, 19) : 0, at = 'translate3d(' + (x - s / 2 + Math.cos(a) * d).toFixed(1) + 'px,' + (y - s / 2 + Math.sin(a) * d).toFixed(1) + 'px,0) ';
      run(el, [{ transform: at + 'scale(.1)', opacity: .82, easing: 'cubic-bezier(.1,.8,.3,1)' }, { transform: at + 'scale(1)', opacity: .62, offset: .3 }, { transform: at + 'scale(1.16)', opacity: 0 }], 1050, 'linear', i * 26);
    }
  }
  // 折痕：指尖在纸上按出来的一个小叉，一边亮一边暗
  function crease(x, y) { if (still.matches) return; var el = take('crease'); if (!el) return; var at = 'translate3d(' + (x - 21) + 'px,' + (y - 21) + 'px,0) rotate(' + rnd(-24, 24).toFixed(0) + 'deg) '; run(el, [{ transform: at + 'scale(.3)', opacity: 1 }, { transform: at + 'scale(1)', opacity: 1, offset: .22 }, { transform: at + 'scale(1.04)', opacity: 0 }], 900, 'cubic-bezier(.2,.8,.3,1)'); }
  // 邮戳：盖的是今天
  function mark(x, y, c) {
    if (still.matches) return; var el = take('postmark'); if (!el) return; var d = new Date(), at = 'translate3d(' + (x - 24) + 'px,' + (y - 24) + 'px,0) rotate(' + rnd(-26, 10).toFixed(0) + 'deg) '; if (c) el.style.setProperty('--k', c); el.textContent = (d.getMonth() + 1) + '.' + d.getDate();
    run(el, [{ transform: at + 'scale(1.7)', opacity: 0, easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: at + 'scale(.93)', opacity: .9, offset: .14 }, { transform: at + 'scale(1)', opacity: .8, offset: .24 }, { transform: at + 'scale(1)', opacity: .66, offset: .6 }, { transform: at + 'scale(1)', opacity: 0 }], 1250);
  }
  function dot(x, y, c, delay, ms) { var el = take('dot'); if (!el) return; if (c) el.style.color = c; var at = 'translate3d(' + (x - 1.3).toFixed(1) + 'px,' + (y - 1.3).toFixed(1) + 'px,0)'; run(el, [{ transform: at, opacity: .55 }, { transform: at, opacity: .4, offset: .4 }, { transform: at + ' scale(.4)', opacity: 0 }], ms || 520, 'linear', delay); }
  // 一只小纸飞机：顺着甩出去的方向，划一道弧，散在半路
  function plane(x, y, a, c) {
    if (still.matches) return; var el = take('dart'); if (!el) return; el.innerHTML = '<svg viewBox="-17 -13 34 26"><path d="M16 0L-14-11-7-1.5z" fill="#FFFAF0"/><path d="M16 0L-7 1.5-14 11z" fill="#E3D3B1"/><path d="M16 0L-7-1.5-10 4.5z" fill="#B9A277"/></svg>';
    var f = [], N = 18, bend = (Math.cos(a) >= 0 ? -1 : 1) * rnd(.7, 1.5), v = rnd(470, 620), ms = 1500, i, px = x, py = y, h = a;
    for (i = 0; i <= N; i++) { var t = i / N; f.push({ transform: 'translate3d(' + (px - 17).toFixed(1) + 'px,' + (py - 13).toFixed(1) + 'px,0) rotate(' + (h * 57.2958).toFixed(1) + 'deg) rotateX(' + (Math.sin(t * 7) * 30).toFixed(0) + 'deg)', opacity: t < .08 ? t / .08 : t > .74 ? Math.max(0, (1 - t) / .26) : 1 }); if (i > 1 && i < N - 3) { dot(px - Math.cos(h) * 16, py - Math.sin(h) * 16, c, t * ms, 760); dot(px - Math.cos(h) * 2, py - Math.sin(h) * 2, c, t * ms + 40, 760); } var sp = v * (1.5 - t) / N; px += Math.cos(h) * sp; py += Math.sin(h) * sp; h += bend / N * (.4 + 1.6 * t); }
    run(el, f, ms);
  }

  /* ---------- 点 ---------- */
  var down = null, HUSH = 'input, textarea, select, iframe, .below, .peek, .pen, .arc-strip, .lens, .seek';
  function picked() { var s = getSelection(); return !!(s && !s.isCollapsed && String(s)); }
  addEventListener('pointerdown', function (e) { down = e.isPrimary && !e.button ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null; }, { passive: true, capture: true });
  addEventListener('pointercancel', function () { down = null; }, { passive: true, capture: true });
  addEventListener('pointerup', function (e) {
    var d = down, t = e.target; down = null; if (!d || still.matches || !t || !t.closest || e.timeStamp - d.t > 700 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > (e.pointerType === 'mouse' ? 5 : 10) || t.closest(HUSH) || picked()) return; // 拖过、划过字的，都不算点
    var x = e.clientX, y = e.clientY, id = place(), finger = e.pointerType !== 'mouse', act = t.closest('a, button');
    if (finger) return burst(x, y, { n: 4, power: 210, life: 620, size: 8 });
    if (!id) { var c = t.closest('.cell, .hit'), k = c && (c.dataset.cell || c.classList[1]); burst(x, y, { n: c ? 7 : 5, colors: TONE[k] || TONE[''] }); if (!c && !act) crease(x, y); return; }
    if (act) return burst(x, y, { n: 6 });
    if (t.closest('.body, .stand, .talk-text, .me p, .old-slip')) return ink(x, y);
    if (id === 'links') return mark(x, y);
    crease(x, y); burst(x, y, { n: 4, power: 190 });
  }, { passive: true, capture: true });

  /* ---------- 划：走得快，身后留几个点；猛地一甩，甩出一只纸飞机 ---------- */
  var last = null, path = [], owed = 0, tint = '', sent = -1e9, READ = '.body, .talk-text, .talk-sheet, .shot, .plate, .toc, .me p, ' + HUSH;
  addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || e.buttons || still.matches) { last = null; return; }
    var x = e.clientX, y = e.clientY, now = e.timeStamp, p = last; last = { x: x, y: y, t: now }; if (!p || now - p.t > 90) { path = [last]; owed = 0; tint = ''; return; }
    var dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy), v = d / Math.max(1, now - p.t), t = e.target; path.push(last); while (path.length > 2 && now - path[0].t > 110) path.shift();
    if (v < .7 || !t || !t.closest || t.closest(READ)) { owed = 0; return; }
    if (!tint) tint = getComputedStyle(t).color; // 一笔只问一次颜色：底下的字是什么色，点就是什么色
    for (owed += d; owed > 19; owed -= 19) { var q = Math.min(1, owed / d); dot(x - dx * q, y - dy * q, tint); }
    var a = path[0], far = Math.hypot(x - a.x, y - a.y); if (now - sent > 11000 && far > 300 && far / Math.max(1, now - a.t) > 3.4) { sent = now; plane(x, y, Math.atan2(y - a.y, x - a.x), tint); }
  }, { passive: true });

  return { burst: burst, ink: ink, crease: crease, mark: mark, plane: plane, tone: TONE, state: function () { return { live: live, pool: pool.length }; } };
})();
