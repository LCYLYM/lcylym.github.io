/* 纸底下：每张内页拉到底，再拉一下，纸边会被掀起来。底下住着图标上那只猫，每一页它在忙的事不一样（under-toys.js）。
   到底的时候先露一对耳朵，点它也能掀。盖回去：往上滚、按 Esc、点一下纸面，或者点右上角的小叉。
   滚动的是每一层自己的 .scroll：到底之前滚轮和手指全归页面，一点不碰；到底以后才量「又拉了多少」。
   只有一只时钟，画完没有东西在动就停；没掀开的时候连画布都没有。 */
window.Under = function (opt) {
  var still = opt.still, narrow = opt.narrow, TOYS = window.UnderToys, page = null, raf = 0, last = 0, KEY = 'syal:under', kept = {};
  try { kept = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  function best(k, v) { if (v === undefined) return +kept[k] || 0; if (v > (+kept[k] || 0)) { kept[k] = v; try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch (e) {} return true; } return false; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  var OWN = { essays: 'fly', keep: 'fly', sys: 'plug', fun: 'plug', links: 'seals', about: 'ball' }, ALL = ['fly', 'plug', 'seals', 'ball'];
  var grain = null; function texture() { if (grain) return; grain = new Image(); grain.onload = function () { grain.ok = true; if (page && page.toy) wake(); }; grain.src = 'assets/art/paper.webp'; }

  function tall() { return narrow.matches ? 246 : clamp(innerHeight * .35, 250, 330) | 0; }
  function end(P) { return P.sc.scrollTop + P.sc.clientHeight >= P.sc.scrollHeight - 2; }

  /* ---------- 挂到一页上 ---------- */
  var EARS = '<svg viewBox="0 0 512 300" aria-hidden="true"><g class="a"><path d="M66.300 63Q74 34 98.1 51.9L162.700 99.8Q190 120 223.8 116.2L227.400 115.8Q262 112 295.6 113L298.400 113Q332 114 358.5 92.6L422.700 40.8Q446 22 451.7 51.5L466.600 128.9Q476 178 479.6 227.9L486 320H28L34.800 219.9Q38 170 50.8 121.7Z" fill="#B84B2A" stroke="#FFF7E8" stroke-width="26" stroke-linejoin="round" paint-order="stroke"/><path d="M96 82L139 113 84 132zM420 71L374 109 433 127z" fill="#8F3719"/></g><path d="M60 246L240 224M458 246L278 224" fill="none" stroke="#1E201F" stroke-width="30" stroke-linecap="round"/></svg>';
  function enter(el, sc, id, x, quick) {
    leave(); wipe(el, sc); if (!OWN[id]) return;
    var P = page = { el: el, sc: sc, id: id, own: OWN[id], turn: 0, open: false, at: false, lift: { x: 0, v: 0, to: 0 }, gx: innerWidth / 2, amp: 0, w: { last: -1e9, acc: 0, home: false, was: 0 }, wheel: false };
    var ears = P.ears = document.createElement('button'); ears.type = 'button'; ears.className = 'peek'; ears.setAttribute('aria-label', '纸底下有动静，掀开看看'); ears.innerHTML = EARS; ears.tabIndex = -1; el.append(ears);
    P.on = [[sc, 'scroll', function () { look(P); }, { passive: true }], [sc, 'wheel', function (e) { rolled(P, e); }, { passive: true, capture: true }], [sc, 'touchstart', function (e) { touch(P, e, 0); }, { passive: true }], [sc, 'touchend', function () { touch(P, null, 2); }, { passive: true }], [sc, 'touchcancel', function () { touch(P, null, 2); }, { passive: true }], [ears, 'click', function () { P.gx = ears.getBoundingClientRect().left + 40; lift(P); }], [el, 'click', function (e) { if (P.open && !e.target.closest('.below, .peek, a, button')) shut(P); }]];
    P.on.forEach(function (q) { q[0].addEventListener(q[1], q[2], q[3]); }); P.haul = function (e) { haul(P, e); }; P.tug = function (e) { touch(P, e, 1); };
    P.t = setTimeout(function () { P.ready = true; look(P); }, still.matches || quick ? 500 : 1100);
  }
  function look(P, force) { // 到底了没有：到了才接管滚轮，离开底边立刻还回去
    if (page !== P || !P.ready) return; var on = end(P) || P.open; if (on === P.at && !force) return; P.at = on; ears(P);
    P.sc.style.overscrollBehaviorY = on ? 'none' : ''; ['wheel', 'touchmove'].forEach(function (n, i) { P.sc[on ? 'addEventListener' : 'removeEventListener'](n, i ? P.tug : P.haul, { passive: false }); });
    if (!on && P.lift.to) { P.lift.to = 0; wake(); }
  }
  function ears(P) { var on = P.at && !P.open; P.ears.classList.toggle('on', on); P.ears.tabIndex = on ? 0 : -1; }
  function leave() {
    var P = page; if (!P) return; page = null; clearTimeout(P.t); clearTimeout(P.rest); if (raf) cancelAnimationFrame(raf); raf = 0; P.on.forEach(function (q) { q[0].removeEventListener(q[1], q[2], q[3]); });
    P.sc.removeEventListener('wheel', P.haul, { passive: false }); P.sc.removeEventListener('touchmove', P.tug, { passive: false }); P.ears.classList.remove('on'); P.ears.tabIndex = -1;
    P.el._under = setTimeout(function () { wipe(P.el, P.sc); }, 700); // 这页正在淡出，先别让它往下掉
  }
  function wipe(el, sc) { clearTimeout(el._under); sc.style.transform = sc.style.overscrollBehaviorY = ''; [].slice.call(el.children).forEach(function (n) { if (n.matches('.below, .peek')) n.remove(); }); }

  /* ---------- 又拉了一下 ---------- */
  function pull(P, a) { P.lift.to = 118 * (1 - Math.exp(-Math.max(0, a) / 170)); build(P); wake(); }
  function relax(P, ms) { clearTimeout(P.rest); P.rest = setTimeout(function () { P.w.acc = 0; if (page === P && !P.open && P.lift.to) { P.lift.to = 0; wake(); } }, ms); }
  function rolled(P, e) { // 一次手势从哪儿开始的：到底之前就在滚的，多半是惯性，只轻轻顶一下
    var w = P.w, gap = e.timeStamp - w.last; if (gap > 170) { var home = end(P); if (home !== w.home || gap > 650) w.acc = 0; w.home = home; w.up = 0; } w.last = e.timeStamp; P.gx = e.clientX;
  }
  function haul(P, e) {
    if (e.ctrlKey) return; var u = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1, dy = e.deltaY * u, w = P.w, notch = Math.abs(dy) >= 40 && Math.abs(dy) === w.was; w.was = Math.abs(dy); if (!dy || Math.abs(e.deltaX * u) > Math.abs(dy)) return;
    if (P.open) { if (e.cancelable) e.preventDefault(); if (dy < 0 && (w.up += -dy) > 36) shut(P); return; }
    if (dy < 0) { if (P.lift.to) { P.w.acc = 0; P.lift.to = 0; wake(); } return; }
    if (!end(P)) return; if (e.cancelable) e.preventDefault();
    if (!w.home && !notch) { w.acc = Math.min(w.acc + dy * .25, 34); pull(P, w.acc); return relax(P, 130); }
    w.acc += Math.min(dy, 130); if (w.acc > (w.home ? 170 : 420)) return lift(P); pull(P, w.acc * (w.home ? 1 : .5)); relax(P, w.home ? 480 : 160);
  }
  function touch(P, e, step) {
    if (step === 0) { var t = e.touches[0]; P.f = e.touches.length > 1 ? null : { y: t.clientY, x: t.clientX, base: null, pull: 0 }; return; }
    var f = P.f; if (!f) return;
    if (step === 2) { P.f = null; if (P.open) { if (f.pull < -54) shut(P); return; } if (f.pull > 96) lift(P); else if (P.lift.to) { P.lift.to = 0; wake(); } return; }
    var q = e.touches[0], y = q.clientY; if (e.touches.length > 1) { P.f = null; return; } if (f.base == null) { if (!end(P)) return; f.base = y; } P.gx = q.clientX; f.pull = f.base - y;
    if (Math.abs(q.clientX - f.x) > Math.abs(y - f.y) * 1.3 && Math.abs(f.pull) < 12) { P.f = null; return; } // 横着划的不算
    if (P.open) { if (e.cancelable) e.preventDefault(); return; }
    if (f.pull > 3) { if (e.cancelable) e.preventDefault(); pull(P, f.pull * 1.15); } else if (P.lift.to) { P.lift.to = 0; wake(); }
  }

  /* ---------- 掀开、盖回去 ---------- */
  function build(P, kind) {
    kind = kind || P.kind || P.own; if (P.box && P.kind === kind) return; if (P.box) P.box.remove(); texture();
    P.kind = kind; var box = P.box = document.createElement('div'), c = P.canvas = document.createElement('canvas'), x = document.createElement('button'); box.className = 'below'; c.setAttribute('role', 'img'); c.tabIndex = -1;
    x.type = 'button'; x.className = 'below-x'; x.setAttribute('aria-label', '把纸盖回去'); x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>'; x.addEventListener('click', function () { shut(P); }); box.append(c, x); P.el.append(box);
    P.W = P.el.clientWidth; P.H = tall(); P.top = 74; P.d = Math.min(devicePixelRatio || 1, 2); c.width = P.W * P.d; c.height = (P.H + P.top) * P.d; box.style.height = P.H + P.top + 'px'; P.g = c.getContext('2d'); P.g.lineJoin = P.g.lineCap = 'round';
    P.toy = TOYS[kind]({ W: P.W, H: P.H, d: P.d, small: narrow.matches, still: still.matches, best: function (v) { return best(kind, v); }, wake: wake, grained: function () { return !!(grain && grain.ok); }, grain: function (g, w, h) { if (!grain || !grain.ok) return false; g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, w, h); return true; }, nudge: function (v) { if (!still.matches && P.open) P.lift.v += v; },
      burst: function (x, y, o) { var r = c.getBoundingClientRect(); window.Bits.burst(r.left + x, r.top + P.top + y, o); } });
    c.setAttribute('aria-label', P.toy.label);
    function at(e) { var r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top - P.top]; }
    c.addEventListener('pointerdown', function (e) { if (!P.open || e.button) return; var p = at(e); if (p[1] < -6) return shut(P); e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (_) {} P.toy.down(p[0], p[1]); wake(); });
    c.addEventListener('pointermove', function (e) { if (!P.open) return; var p = at(e); if (P.toy.move(p[0], p[1], e.buttons)) wake(); c.style.cursor = P.toy.grab ? P.toy.grab(p[0], p[1]) : ''; });
    ['pointerup', 'pointercancel'].forEach(function (n) { c.addEventListener(n, function (e) { if (!P.open) return; var p = at(e); P.toy.up(p[0], p[1]); wake(); }); });
  }
  function lift(P, kind) {
    if (page !== P || P.open) return; clearTimeout(P.rest);
    var next = kind || (P.turn ? ALL[(ALL.indexOf(P.own) + P.turn) % ALL.length] : P.own); P.turn++; build(P, next); // 同一页第二次掀开，底下换一样
    P.open = true; P.box.classList.add('open'); ears(P); P.lift.to = P.H; P.w.acc = P.w.up = 0; if (P.toy.open) P.toy.open(); if (still.matches) { P.lift.x = P.H; P.lift.v = 0; } P.canvas.focus({ preventScroll: true }); wake();
  }
  function shut(P) {
    if (!P.open) return; P.open = false; P.box.classList.remove('open'); if (P.toy.shut) P.toy.shut(); P.lift.to = 0; P.w.acc = 0; P.w.home = false; P.f = null; if (still.matches) P.lift.x = P.lift.v = 0; if (P.box.contains(document.activeElement)) { P.sc.focus({ preventScroll: true }); } look(P, true); wake();
  }

  /* ---------- 一帧 ---------- */
  function wake() { if (!raf && page && page.toy) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0; var P = page; if (!P || !P.toy) return; var dt = clamp((now - last) / 1000, 0, .034); last = now; var L = P.lift, w = 6.2832 / (P.open ? .5 : L.to ? .16 : .4), z = P.open || !L.to ? .74 : 1, n, s;
    for (n = Math.max(1, Math.ceil(dt / .009)), s = dt / n; n--;) { L.v += (-w * w * (L.x - L.to) - 2 * z * w * L.v) * s; L.x += L.v * s; } if (L.x < 0) { L.x = 0; L.v *= -.2; }
    var on = Math.abs(L.x - L.to) > .3 || Math.abs(L.v) > 4; if (!on) { L.x = L.to; L.v = 0; } P.sc.style.transform = L.x ? 'translate3d(0,' + -L.x.toFixed(2) + 'px,0)' : '';
    var amp = P.open ? 5 + clamp(L.v * .012, -4, 14) : Math.min(17, L.x * .2); P.amp += (amp - P.amp) * Math.min(1, dt * 16); if (Math.abs(amp - P.amp) > .2) on = true;
    var busy = P.toy.step(dt, P.open) && (P.open || L.x > 0); if (!L.x && !P.open && !on) { P.box.remove(); P.box = P.toy = P.kind = null; return; } // 盖严实了，画布也收走
    paint(P); if (on || busy) raf = requestAnimationFrame(frame);
  }
  function paint(P) {
    var g = P.g, W = P.W, H = P.H, T = P.top, y0 = H - P.lift.x, step = 24, x, gx = P.gx, wide = Math.min(420, W * .42); g.setTransform(P.d, 0, 0, P.d, 0, T * P.d); g.clearRect(0, -T, W, H + T); if (P.lift.x < .5) return;
    function edge() { g.moveTo(-20, y0 + 2); for (x = 0; x <= W + step; x += step) { var k = (x - gx) / wide; g.lineTo(x, y0 - P.amp * Math.exp(-k * k)); } g.lineTo(W + 30, y0 + 2); } // 手拉着的那一处翘得高一点
    g.save(); g.beginPath(); edge(); g.lineTo(W + 30, H + 4); g.lineTo(-20, H + 4); g.closePath(); g.clip();
    g.save(); g.translate(0, Math.max(0, y0) * .52); P.toy.draw(g); g.restore(); // 底下的东西比纸走得慢一点，像是真在下面
    [[44, .05], [26, .07], [12, .12]].forEach(function (q) { g.beginPath(); edge(); g.strokeStyle = 'rgba(30,16,6,' + q[1] + ')'; g.lineWidth = q[0]; g.stroke(); }); g.beginPath(); edge(); g.strokeStyle = '#CDBD9F'; g.lineWidth = 7; g.stroke(); g.beginPath(); edge(); g.strokeStyle = '#F1E7D3'; g.lineWidth = 3; g.stroke(); g.restore();
  }

  /* ---------- 键盘：掀开的时候归它，盖上就一个键也不碰 ---------- */
  function key(e) {
    var P = page; if (!P || !P.open || e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return; if (document.querySelector('.seek:not([hidden])') || e.target.closest && e.target.closest('input, textarea')) return;
    var k = e.key, on = e.type === 'keydown'; if (k === 'Escape') { if (on) shut(P); e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (!/^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight| |Spacebar)$/.test(k) || k !== 'ArrowUp' && k[0] !== 'A' && e.target.closest && e.target.closest('button')) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) { P.toy.key(k === 'Spacebar' ? ' ' : k, on); wake(); }
  }
  addEventListener('keydown', key, true); addEventListener('keyup', key, true);
  addEventListener('resize', function () { var P = page; if (!P) return; if (P.box && P.el.clientWidth !== P.W) { P.open = false; P.box.remove(); P.box = P.toy = P.kind = null; P.lift.x = P.lift.v = P.lift.to = 0; P.sc.style.transform = ''; } look(P, true); });
  // 评论连不上时那只信封：拆开来，折成飞机，带人去底下飞一程
  function mail(from) {
    var P = page; if (!P) return; var r = from.getBoundingClientRect(); P.gx = r.left + r.width / 2; window.Bits.plane(r.left + r.width / 2, r.top + r.height / 2, 1.1, '#1E201F');
    P.sc.scrollTo({ top: P.sc.scrollHeight, behavior: still.matches ? 'auto' : 'smooth' }); setTimeout(function () { if (page !== P) return; P.ready = true; look(P); lift(P, 'fly'); }, still.matches ? 60 : 720);
  }
  return { enter: enter, leave: leave, mail: mail, lift: function (k) { if (page) { page.ready = true; look(page); lift(page, k); } }, shut: function () { if (page) shut(page); }, state: function () { var P = page; return P ? { at: P.at, open: P.open, kind: P.kind || '', lift: P.lift.x, running: !!raf, box: !!P.box, toy: P.toy ? P.toy.state() : null } : null; } };
};
