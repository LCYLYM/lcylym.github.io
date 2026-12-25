/* 一根临界阻尼弹簧：不回弹，随时能改目标，速度接得上，跟屏幕刷新率无关。 */
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)'), live = [], raf = 0, last = 0;
  function tick(now) {
    // 这一帧的时间戳可能比启动动画的那一刻还早（页面刚忙完时常见）。负的时间差会让弹簧倒着冲过头：
    // 新页面瞬间盖满屏、退回去、再长一遍，看起来就是闪屏。所以早于起点的一律当作还没开始。
    var dt = 0; if (now > last) { dt = Math.min((now - last) / 1000, .05); last = now; }
    // 走这一帧的途中可能又启动了别的弹簧，先收着，再并进来
    var now_ = live; live = [];
    now_ = now_.filter(function (s) { return s.step(dt); });
    live = now_.concat(live.filter(function (s) { return now_.indexOf(s) < 0; }));
    raf = live.length ? requestAnimationFrame(tick) : 0;
  }
  window.Spring = function (x, response, draw) {
    var s = { x: x, v: 0, to: x, response: response, on: false, rest: null };
    s.step = function (dt) {
      if (!s.on) return false;
      var w = 6.2832 / s.response, d = s.x - s.to, e = Math.exp(-w * dt), q = (s.v + w * d) * dt;
      s.x = s.to + (d + q) * e; s.v = (s.v - w * q) * e;
      if (Math.abs(s.x - s.to) < s.eps && Math.abs(s.v) < s.eps * 12) { s.x = s.to; s.v = 0; s.on = false; }
      draw(s.x);
      if (!s.on && s.rest) { var f = s.rest; s.rest = null; f(); }
      return s.on;
    };
    s.eps = .0008;
    s.go = function (to, rest) {
      s.to = to; s.rest = rest || null;
      if (still.matches) return s.set(to);
      if (!s.on) { s.on = true; if (live.indexOf(s) < 0) live.push(s); }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    // 直接放到某个位置（拖动时用），v 是松手那一刻要接上的速度
    s.set = function (x, v) { s.x = s.to = x; s.v = v || 0; s.on = false; draw(x); if (s.rest) { var f = s.rest; s.rest = null; f(); } };
    return s;
  };
})();
