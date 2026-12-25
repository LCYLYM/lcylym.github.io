/* 文章归档：一抽屉按时间排好的索引卡。平放时就是原来那张年表，立起来时能一张张往回翻。
   滚动条始终是浏览器自己的：滚到哪儿，抽屉就翻到哪儿；停手后卡片自己站稳，不停在半路。
   底下那把尺子按真实日期刻度，哪几年空着，尺子上就空着。 */
window.Archive = function (opt) {
  var still = opt.still, narrow = opt.narrow, esc = opt.esc, STEP = 120, page = null, mode = '', keptTag = '';
  var $ = function (s, r) { return r.querySelector(s); }, all = function (s, r) { return [].slice.call(r.querySelectorAll(s)); };
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }
  var POSTS = opt.posts, YEARS = opt.years, Y0 = YEARS[YEARS.length - 1].year, Y1 = YEARS[0].year + 1;
  function when(d) { var a = d.split('-'); return (+a[0]) + ((+a[1] || 1) - 1 + ((+a[2] || 15) - 1) / 31) / 12; }
  function onRule(t) { return (t - Y0) / (Y1 - Y0) * 100; }
  var tags = []; POSTS.forEach(function (p) { (p.tags || []).forEach(function (t) { var h = tags.filter(function (q) { return q.t === t; })[0]; if (h) h.n++; else tags.push({ t: t, n: 1 }); }); });
  tags.sort(function (a, b) { return b.n - a.n; });
  function pick() { return mode || (still.matches || innerHeight < 600 ? 'flat' : 'stand'); } // 要少动效、或屏幕太矮，先平放；想立起来随时能立

  function html(c, GO) {
    var n = -1;
    var rule = ''; for (var y = Y0; y < Y1; y++) { var g = YEARS.filter(function (q) { return q.year === y; })[0]; rule += g ? '<button type="button" data-y="' + y + '" aria-label="翻到 ' + y + ' 年，' + g.items.length + ' 篇">' + y + '</button>' : '<span aria-hidden="true">' + y + '</span>'; }
    return '<div class="wrap arc" data-mode="' + pick() + '" style="--n:' + (POSTS.length - 1) + '"><div class="arc-pin">' +
      '<div class="arc-side"><header class="cat-head"><h2 tabindex="-1">' + esc(c.t) + '</h2>' + (c.line ? '<p>' + esc(c.line) + '</p>' : '') + '</header>' +
      '<div class="arc-tools"><div class="arc-acts"><button type="button" class="arc-flip"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-stand" d="M3.500 20h17M6 20V10h12v10M7.500 10l1.200-3.500h4L14 10M9.500 14h5"/><path class="i-flat" d="M4 6h16M4 12h16M4 18h16"/></svg><b></b></button><button type="button" class="arc-find" data-seek><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 4a6.500 6.500 0 1 0 0 13a6.500 6.500 0 0 0 0-13zM15.300 15.300L20 20"/></svg><b>全站搜索</b></button></div>' +
      '<div class="arc-tags" role="group" aria-label="按标签挑">' + tags.map(function (t) { return '<button type="button" data-t="' + esc(t.t) + '" aria-pressed="false">' + esc(t.t) + (t.n > 1 ? '<sup>' + t.n + '</sup>' : '') + '</button>'; }).join('') + '</div><p class="arc-count" role="status"></p></div></div>' +
      '<div class="timeline" data-archive-total="' + POSTS.length + '">' + YEARS.map(function (g) {
        return '<section class="yr-group" data-year="' + g.year + '"><div class="yr-mark"><h3>' + g.year + '</h3><small>' + g.items.length + ' 篇</small></div><ol class="yr-list">' + g.items.map(function (e) {
          n++; var chips = (e.tags || []).map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('');
          return '<li style="--slot:' + (n % 5) + '" data-y="' + g.year + '"><a href="#/keep/' + e.id + '" data-item="' + e.id + '" data-source="' + esc(e.source || '') + '" data-tags="' + esc((e.tags || []).join(',')) + '"' + (e.locked ? ' data-locked="1"' : '') + ' draggable="false"><time>' + esc(e.date.replace(/-/g, '.')) + '</time><div class="tl-main"><div class="tl-top"><span class="src">' + esc(e.source || '归档') + '</span>' + (e.locked ? '<span class="src lock-flag">口令解锁</span>' : '') + '<strong>' + esc(e.t) + '</strong></div><p>' + esc(e.lead) + '</p><div class="tl-tags">' + chips + '</div></div>' + GO + (e.locked ? '<i class="wax" aria-hidden="true"></i>' : '') + '<i class="shade" aria-hidden="true"></i></a></li>';
        }).join('') + '</ol></section>';
      }).join('') + '</div>' +
      '<div class="arc-rule" role="group" aria-label="年份标尺"><div class="arc-strip"><i class="arc-ticks" aria-hidden="true"></i>' + POSTS.map(function (e) { return '<i class="arc-pin-mark" aria-hidden="true" style="left:' + onRule(when(e.date)).toFixed(2) + '%"></i>'; }).join('') + '<div class="arc-years">' + rule + '</div><i class="arc-hand" aria-hidden="true"><b></b></i></div></div>' +
      '</div></div>';
  }

  function Page(el, sc) {
    var arc = $('.arc', el), P = { el: el, sc: sc, arc: arc, on: true }, queued = false, touching = false, idle = 0, self = -1;
    P.cards = all('.yr-list li', arc).map(function (li, i) { var c = { li: li, i: i, e: POSTS[i], a: $('a', li), dim: $('.shade', li).style, was: '' }; c.at = Spring(i, .46, dirty); c.in = Spring(1, .42, dirty); c.at.eps = c.in.eps = .002; return c; });
    P.shown = P.cards.slice(); P.tag = '';
    var marks = all('.yr-mark', arc), pins = all('.arc-pin-mark', arc), strip = $('.arc-strip', arc), hand = $('.arc-hand', arc), line = $('.timeline', arc), count = $('.arc-count', arc), yearBtns = all('.arc-years button', arc), here = -1, W = 0;
    var q = Spring(0, .34, dirty), rise = Spring(1, .95, dirty), look = Spring(0, .6, dirty), tx = Spring(onRule(when(POSTS[0].date)), .42, function (v) { hand.style.transform = 'translate3d(' + (v / 100 * W).toFixed(2) + 'px,0,0)'; }); q.eps = .0015; tx.eps = .02;
    function stand() { return arc.dataset.mode === 'stand'; }
    function dirty() { if (queued) return; queued = true; queueMicrotask(function () { queued = false; paint(); }); }
    // d：离眼前还有几张。大于 0 的站在后面，小于 0 的已经朝人这边倒下去了
    function paint() {
      if (!stand()) return; var small = narrow.matches, gap = small ? 27 : 47, deep = small ? 74 : 112, up = rise.x;
      P.cards.forEach(function (c) {
        var d = c.at.x - q.x, v = c.in.x, s = c.li.style, x = 0, y = 0, z = 0, r = 0, o = 1, dim = 0;
        if (d >= 0) { y = -d * gap; z = -d * deep; r = 5; x = d * look.x * 16; o = 1 - smooth((d - 5.2) / 1.6); dim = Math.min(.62, d * .115); }
        else { var t = Math.min(1, -d); r = 5 * (1 - t) - 93 * t * t; y = 44 * t; z = 26 * t; o = 1 - smooth((t - .5) / .46); }
        var k = smooth(up * 1.9 - Math.max(0, d) * .16); r += (1 - k) * 82; y += (1 - k) * 40; o *= smooth(k * 2.4);
        y += (1 - v) * 90; o *= smooth(v * 1.3); r += (1 - v) * 24;
        var hide = (d < -1.4 || d > 6.9 || v < .01) && Math.abs(c.at.to - q.to) > .5, now = hide ? 'hide' : d < -1 ? 'gone' : // 翻过去的、太靠后的不画；正要翻到的那张例外
           [x, y, z, r, o, dim].map(function (n) { return n.toFixed(2); }).join(); if (now === c.was) return; c.was = now; if (hide !== c.hid) { c.hid = hide; s.visibility = hide ? 'hidden' : ''; } if (hide) return;
        s.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,' + z.toFixed(2) + 'px) rotateX(' + r.toFixed(2) + 'deg)'; s.opacity = o.toFixed(3); c.dim.opacity = dim.toFixed(3); var off = o < .4 || d < -.35; if (off !== c.off) { c.off = off; s.pointerEvents = off ? 'none' : ''; }
      });
      var i = clamp(Math.round(q.x), 0, P.shown.length - 1), cur = P.shown[i]; if (!cur) return;
      var yr = YEARS.map(function (g) { return g.year; }).indexOf(cur.e.year);
      if (cur.i !== here) {
        here = cur.i; P.cards.forEach(function (c) { c.li.classList.toggle('front', c === cur); }); pins.forEach(function (p, j) { p.classList.toggle('at', j === cur.i); });
        marks.forEach(function (m, j) { m.classList.toggle('at', j === yr); m.classList.toggle('gone', j < yr); }); yearBtns.forEach(function (b) { if (+b.dataset.y === cur.e.year) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
        tx.go(onRule(when(cur.e.date)));
      }
    }
    function top() { return clamp(sc.scrollTop / STEP, 0, Math.max(0, P.shown.length - 1)); }
    function settle() { // 停手了：站稳在最近的一张。滚动条悄悄对齐，画面上看不出来
      if (!P.on || !stand() || touching) return; var i = Math.round(top()); q.go(i); if (Math.abs(sc.scrollTop - i * STEP) > 1) { self = i * STEP; sc.scrollTop = self; }
    }
    function goTo(i, now) { i = clamp(i, 0, P.shown.length - 1); self = i * STEP; sc.scrollTop = self; if (now) q.set(i); else q.go(i); }
    sc.addEventListener('scroll', function () { if (!P.on || !stand()) return; if (Math.abs(sc.scrollTop - self) < 1.5) { self = -1; return; } self = -1; q.go(top()); clearTimeout(idle); idle = setTimeout(settle, 150); }, { passive: true });
    sc.addEventListener('touchstart', function () { touching = true; }, { passive: true }); ['touchend', 'touchcancel'].forEach(function (n) { sc.addEventListener(n, function () { touching = false; clearTimeout(idle); idle = setTimeout(settle, 170); }, { passive: true }); });

    function sift(tag, now) {
      P.tag = keptTag = tag; var was = P.shown[clamp(Math.round(q.x), 0, P.shown.length - 1)], fresh = P.shown; P.shown = P.cards.filter(function (c) { return !tag || (c.e.tags || []).indexOf(tag) > -1; });
      P.cards.forEach(function (c) { var j = P.shown.indexOf(c), on = j > -1; if (on) c.li.style.zIndex = 60 - j; if (!on) c.li.setAttribute('data-off', ''); else c.li.removeAttribute('data-off'); c.li.inert = !on; if (on) { if (fresh.indexOf(c) < 0) c.at.set(j); else now ? c.at.set(j) : c.at.go(j); } now ? c.in.set(on ? 1 : 0) : c.in.go(on ? 1 : 0); });
      pins.forEach(function (p, j) { p.classList.toggle('off', P.shown.indexOf(P.cards[j]) < 0); });
      all('.yr-group', arc).forEach(function (s) { s.classList.toggle('none', !s.querySelector('li:not([data-off])')); }); yearBtns.forEach(function (b) { b.disabled = !P.shown.some(function (c) { return c.e.year === +b.dataset.y; }); });
      all('.arc-tags button', arc).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.t === tag); });
      arc.style.setProperty('--n', Math.max(0, P.shown.length - 1)); count.textContent = tag ? '「' + tag + '」' + P.shown.length + ' 篇' : ''; here = -1;
      if (stand()) goTo(Math.max(0, P.shown.indexOf(was)), now); dirty();
    }
    function set(m, quick) {
      var i = clamp(Math.round(q.x), 0, P.shown.length - 1);
      if (arc.dataset.mode === 'flat') { var y = sc.getBoundingClientRect().top + 90; i = 0; P.shown.forEach(function (c, j) { if (c.li.getBoundingClientRect().top < y + 60) i = j; }); }
      arc.dataset.mode = m; label();
      if (m === 'stand') { W = strip.clientWidth; here = -1; q.set(i); goTo(i, true); tx.set(onRule(when(P.shown[i].e.date))); if (!quick && !still.matches) { rise.set(0); rise.go(1); } else { rise.set(1); } paint(); }
      else { rise.set(1); P.cards.forEach(function (c) { c.li.removeAttribute('style'); c.li.style.setProperty('--slot', c.i % 5); c.li.style.zIndex = 60 - c.i; c.was = ''; c.off = c.hid = null; }); var t = P.shown[i]; sc.scrollTop = i ? sc.scrollTop + t.li.getBoundingClientRect().top - sc.getBoundingClientRect().top - 130 : 0; if (!quick && !still.matches) line.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }); }
    }
    function label() { var s = stand(), b = $('.arc-flip', arc); $('b', b).textContent = s ? '放平' : '立起来'; b.setAttribute('aria-label', s ? '放平，看整张年表' : '立起来，一张张翻'); }

    arc.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('arc-flip')) { mode = stand() ? 'flat' : 'stand'; set(mode); }
      else if (b.dataset.t != null) sift(P.tag === b.dataset.t ? '' : b.dataset.t);
      else if (b.dataset.y && !e.detail) year(+b.dataset.y); // 鼠标点尺子由下面的拖动管，这里只接键盘
    });
    function year(y) { for (var i = 0; i < P.shown.length; i++) if (P.shown[i].e.year === y) { if (stand()) goTo(i); else sc.scrollTop += P.shown[i].li.getBoundingClientRect().top - 130; return; } }
    // 尺子能点也能捏着拖，翻到离手指最近的那一篇
    var held = null; function scrub(e) { var r = strip.getBoundingClientRect(), t = Y0 + clamp((e.clientX - r.left) / r.width, 0, .9999) * (Y1 - Y0), best = 0, far = 1e9; P.shown.forEach(function (c, i) { var k = Math.abs(when(c.e.date) - t); if (k < far) { far = k; best = i; } }); if (best !== Math.round(q.to)) goTo(best); }
    strip.addEventListener('pointerdown', function (e) { if (e.button) return; held = { id: e.pointerId, x: e.clientX, go: false, y: e.target.closest('button') }; try { strip.setPointerCapture(e.pointerId); } catch (_) {} });
    strip.addEventListener('pointermove', function (e) { if (!held || e.pointerId !== held.id) return; if (!held.go && Math.abs(e.clientX - held.x) < 5) return; held.go = true; strip.classList.add('held'); scrub(e); });
    ['pointerup', 'pointercancel'].forEach(function (n) { strip.addEventListener(n, function (e) { if (!held || e.pointerId !== held.id) return; var h = held; held = null; strip.classList.remove('held'); if (h.go || n === 'pointercancel') return; if (h.y && !h.y.disabled) year(+h.y.dataset.y); else scrub(e); }); });
    arc.addEventListener('focusin', function (e) { var a = e.target.closest('a[data-item]'); if (!a || !stand() || !a.matches(':focus-visible')) return; P.shown.forEach(function (c, i) { if (c.a === a && Math.round(q.to) !== i) goTo(i); }); });
    line.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' && !still.matches && stand()) { var r = line.getBoundingClientRect(); look.go(clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1) * -1); } }); line.addEventListener('pointerleave', function () { look.go(0); });
    P.key = function (e) { // 上下一张，翻页键一年
      if (!stand() || e.target.closest && e.target.closest('input, textarea')) return false; var i = Math.round(q.to), d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (!d && (e.key === 'PageDown' || e.key === 'PageUp')) { var y = P.shown[i].e.year, j = i; if (e.key === 'PageDown') { while (j < P.shown.length - 1 && P.shown[j].e.year === y) j++; } else { while (j > 0 && P.shown[j].e.year === y) j--; y = P.shown[j].e.year; while (j > 0 && P.shown[j - 1].e.year === y) j--; } d = j - i; }
      if (!d) return false; e.preventDefault(); if (document.activeElement && document.activeElement.matches('[data-item]')) { var c = P.shown[clamp(i + d, 0, P.shown.length - 1)]; c.li.style.visibility = ''; c.hid = false; c.a.focus({ preventScroll: true }); } goTo(i + d); return true;
    };
    P.reveal = function (id) { // 读完一篇合上时，先把它那张翻到眼前，纸才知道缩回哪儿
      var c = P.cards.filter(function (k) { return k.e.id === id; })[0]; if (!c) return false; if (P.shown.indexOf(c) < 0) sift('', true); if (!stand()) return false; goTo(P.shown.indexOf(c), true); rise.set(1); c.at.set(P.shown.indexOf(c)); paint(); return true;
    };
    P.size = function () { W = strip.clientWidth; tx.set(tx.to); if (stand()) { goTo(Math.round(q.to), true); dirty(); } };
    P.ro = new ResizeObserver(P.size);
    P.start = function (quick) { P.cards.forEach(function (c) { c.li.style.zIndex = 60 - c.i; }); label(); if (keptTag) sift(keptTag, true); if (stand()) { W = strip.clientWidth; tx.set(tx.to); if (quick || still.matches) rise.set(1); else { rise.set(.3); rise.go(1); } } paint(); P.ro.observe(arc.parentNode); }; // 页面露面时卡片已经半立着，不先亮一张空桌面
    P.stop = function () { P.on = false; clearTimeout(idle); P.ro.disconnect(); };
    P.again = function () { P.on = true; P.ro.observe(arc.parentNode); };
    P.state = function () { return { mode: arc.dataset.mode, at: q.x, to: q.to, shown: P.shown.length, tag: P.tag, front: P.shown[Math.round(q.x)] && P.shown[Math.round(q.x)].e.id }; };
    return P;
  }
  function enter(el, sc, quick) { if (page && page.el === el) return; leave(); if (el._arc) { page = el._arc; page.again(); return; } page = el._arc = Page(el, sc); page.start(quick); }
  function leave() { if (page) page.stop(); page = null; }
  return { html: html, enter: enter, leave: leave, reveal: function (el, sc, id) { if (!el._arc) { el._arc = Page(el, sc); el._arc.start(true); } return el._arc.reveal(id); }, key: function (e) { return page ? page.key(e) : false; }, get page() { return page; } };
};
