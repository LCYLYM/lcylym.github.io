/* 友链册子：页首一本能翻的活页，中间一条找人的细栏，下面按类记着每一家。
   数据在 links-data.js，这里只管摆和翻。搜索、分组都只是把条目藏起来，不重画，中文输入法打到一半也不会断。 */
window.Friends = function (opt) {
  var D = window.FRIENDS, still = opt.still, SH = window.SHAPE, page = null;
  var $ = function (s, r) { return r.querySelector(s); }, all = function (s, r) { return [].slice.call(r.querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function safe(u) { return /^https?:\/\//i.test(u) ? esc(u) : '#/links'; }
  function norm(s) { s = String(s).toLowerCase(); return s.normalize ? s.normalize('NFKC') : s; }
  var title = {}, INK = { pinned: '#B84B2A', tech: '#18424D', blog: '#5B6A58', archive: '#B9822A', write: '#5B6A58', make: '#A9421F', look: '#B9822A', tool: '#18424D' }, SPARE = ['#B84B2A', '#18424D', '#5B6A58', '#B9822A'], tint = {};
  D.groups.forEach(function (g, i) { title[g.id] = g.t; tint[g.id] = INK[g.id] || SPARE[i % 4]; });
  var F = window.Folds, DEALT = F.deal(D.list.length); // 每次打开重新发一轮纸活，这一趟里不再变，活页和名册上是同一件
  var list = D.list.map(function (f, i) { return { i: i, f: f, v: DEALT[i], key: norm([f.name, f.domain, f.apexDomain || '', f.desc, title[f.group] || '', f.monogram].join('\n')) }; });
  // 四种印面：都是手刻的，边不会一样
  var CUTS = [[[6, 16], [30, 4], [70, 6], [95, 22], [94, 74], [72, 95], [26, 94], [5, 70]], [[8, 8], [54, 3], [92, 12], [97, 52], [88, 92], [46, 97], [9, 88], [3, 46]], [[4, 28], [24, 6], [66, 3], [94, 16], [96, 66], [80, 93], [36, 96], [8, 80]], [[12, 6], [50, 6], [90, 4], [95, 40], [96, 88], [58, 94], [14, 97], [4, 54]]].map(function (p) {
    return 'polygon(' + SH.pebble(p, 0, .36).filter(function (_, i) { return i % 4 === 0; }).map(function (q) { return q[0].toFixed(1) + '% ' + q[1].toFixed(1) + '%'; }).join(',') + ')'; });
  var FIND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 4a6.500 6.500 0 1 0 0 13a6.500 6.500 0 0 0 0-13zM15.300 15.300L20 20"/></svg>', FLIP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 10.500h15v9.500h-15zM8 14h5M8 17h3M7 7a6.200 6.200 0 0 1 10.300-1.700M17.800 2.200v3.600h-3.600"/></svg>', OUT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18L18 6M8 6h10v10"/></svg>';
  function avatarHTML(e, sizeCls) {
    var f = e.f, av = f.avatar && /^https?:\/\//i.test(f.avatar) ? f.avatar : '';
    var badge = seal(e);
    if (!av) return '<span class="link-card-avatar' + (sizeCls ? ' ' + sizeCls : '') + '" data-fallback="1">' + badge + fold(e) + '</span>';
    return '<span class="link-card-avatar' + (sizeCls ? ' ' + sizeCls : '') + '">' + badge + '<img src="' + esc(av) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span>';
  }
  function fold(e) { return F.svg(e.v, tint[e.f.group] || SPARE[0], String(e.f.monogram || e.f.name.charAt(0))); }
  var late = 0;
  function bindAvatarFallback(rootEl) {
    all('.link-card-avatar img', rootEl).forEach(function (im) {
      if (im._bound) return;
      im._bound = true;
      function ok() {
        if (im.naturalWidth > 0) im.classList.add('is-ok');
        else drop();
      }
      function drop() {
        var box = im.parentNode;
        if (box && !box.hasAttribute('data-fallback')) { var host = box.closest('[data-i]'); box.setAttribute('data-fallback', '1'); if (host) { box.insertAdjacentHTML('beforeend', fold(list[+host.dataset.i])); if (late < 5) { late++; setTimeout(function () { late--; }, 600); box.lastElementChild.classList.add('late'); } } } // 头像裂了临时换上的才弹一下，一进门几十件一起弹会占满显存
        im.remove();
      }
      im.addEventListener('load', ok);
      im.addEventListener('error', drop);
      if (im.complete) ok();
    });
  }
  function domainLabel(f) { return f.apexDomain || f.domain || ''; }

  function seal(e) { var m = String(e.f.monogram || e.f.name.charAt(0)); return '<i class="seal' + (m.length > 1 ? ' two' : '') + '" style="--s:' + (tint[e.f.group] || SPARE[0]) + ';--r:' + ((e.i * 37 % 9) - 4) + 'deg" aria-hidden="true"><b style="clip-path:' + CUTS[e.i * 7 % 4] + '">' + esc(m) + '</b></i>'; }
  function html(c) {
    var n = list.length, pinnedN = list.filter(function (e) { return e.f.pinned; }).length;
    var by = D.groups.map(function (g) { return { g: g, li: list.filter(function (e) { return e.f.group === g.id; }) }; });
    return '<header class="wrap book-head"><div class="hello"><h2 tabindex="-1">' + c.t + '</h2><p>' + c.line + '</p></div>' +
      '<div class="deck"><p class="told" aria-live="polite"></p><i class="pile" aria-hidden="true"></i><div class="leaves"></div><i class="rings" aria-hidden="true"></i></div></header>' +
      '<div class="finder"><div class="in"><div class="find-box">' + FIND + '<input type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="找一家" placeholder="站名、域名，或者一句话"><button class="wipe" type="button" aria-label="清空" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button><output class="count" aria-live="polite">' + n + ' 家</output></div>' +
      '<div class="kinds" role="group" aria-label="分组"><i class="under" aria-hidden="true"></i><button type="button" data-g="" aria-pressed="true">全部</button>' + D.groups.map(function (g) { return '<button type="button" data-g="' + esc(g.id) + '" aria-pressed="false">' + esc(g.t) + '</button>'; }).join('') + '</div>' +
      '<button class="draw" type="button"><span class="go">' + FLIP + '</span><b>随机翻一家</b></button></div></div>' +
      '<div class="wrap book-body">' + by.map(function (b) { return '<section class="' + (b.g.id === 'pinned' ? 'is-pinned' : '') + '" data-g="' + esc(b.g.id) + '" style="--s:' + tint[b.g.id] + '"><h3>' + esc(b.g.t) + '<small>' + b.li.length + '</small></h3><ul>' + b.li.map(entry).join('') + '</ul></section>'; }).join('') +
      '<p class="none" hidden><span></span><button type="button" class="wipe-all">清空再找</button></p>' +
      '<aside class="swap"><div><h3>交换友链</h3><p>先把这边记到你那儿，再把这几样写信寄来。</p></div><dl><dt>站名</dt><dd>' + esc(D.me.name) + '</dd><dt>网址</dt><dd>' + esc(D.me.url) + '</dd><dt>简介</dt><dd>' + esc(D.me.desc) + '</dd><dt>信箱</dt><dd><a href="mailto:' + esc(D.me.mail) + '">' + esc(D.me.mail) + '</a></dd></dl><button class="copy" type="button">抄一份</button></aside></div>' +
      '<nav class="end" aria-label="接着看"><div class="home"><a href="#/">回到地图</a><a href="#/about">关于我</a><span>' + (D.sample ? '这一页是示例数据，网址用 example.org 占位，点开没有内容。' : (n + ' 家老友链，其中 ' + pinnedN + ' 家置顶。部分早期站点或头像可能已迁移。')) + '</span></div></nav>';
  }
  function entry(e, n) {
    var f = e.f, apex = domainLabel(f);
    return '<li data-i="' + e.i + '" class="' + (f.pinned ? 'pinned' : '') + '" style="--n:' + n + '"><a href="' + safe(f.url) + '" target="_blank" rel="noopener">' + avatarHTML(e) + '<span class="who"><strong>' + esc(f.name) + '</strong>' + (f.pinned ? '<em class="pin-mark">置顶</em>' : '') + '<small class="link-card-domain" data-apex="' + esc(apex) + '" data-domain="' + esc(f.domain) + '" title="' + esc(f.domain) + '">' + F.domain(apex) + '</small></span><span class="say">' + esc(f.desc) + '</span></a></li>';
  }

  /* ---------- 找：命中的字垫一道黄，剩下的条目从原来的地方挪过去 ---------- */
  function lit(s, terms) { // 在原文上找，转义放最后
    var low = s.toLowerCase(), hit = [], out = '', i = 0; if (low.length !== s.length) return esc(s);
    terms.forEach(function (t) { var p = -1; while ((p = low.indexOf(t, p + 1)) > -1) for (var j = 0; j < t.length; j++) hit[p + j] = 1; });
    while (i < s.length) { var j = i, on = !!hit[i]; while (j < s.length && !!hit[j] === on) j++; out += on ? '<mark>' + esc(s.slice(i, j)) + '</mark>' : esc(s.slice(i, j)); i = j; } return out;
  }
  function marks(s, terms) { var low = s.toLowerCase(), hit = []; terms.forEach(function (t) { var p = -1; while ((p = low.indexOf(t, p + 1)) > -1) for (var j = 0; j < t.length; j++) hit[p + j] = 1; }); return hit; }
  function sift() {
    var P = page; if (!P) return; var terms = norm(P.input.value).split(/\s+/).filter(Boolean), g = P.g, H = innerHeight, before = [], n = 0, move = !still.matches && P.ready;
    if (move) P.rows.forEach(function (r) { if (r.hidden) return; var b = r.getBoundingClientRect(); if (b.bottom > -H * .5 && b.top < H * 1.5) before[r._e.i] = b; }); // 走到一半又改主意，就从眼前的位置接着走
    P.shown = [];
    P.rows.forEach(function (r) {
      var e = r._e, on = (!g || e.f.group === g) && terms.every(function (t) { return e.key.indexOf(t) > -1; }); if (r._a) { r._a.cancel(); r._a = null; } r.hidden = !on; if (!on) return; n++; P.shown.push(e);
      var k = terms.join(' '); if (r._k !== k) { r._k = k; $('strong', r).innerHTML = lit(e.f.name, terms); var dm = $('.link-card-domain', r); F.calm(dm); dm.innerHTML = F.domain(domainLabel(e.f), marks(domainLabel(e.f), terms)); $('.say', r).innerHTML = lit(e.f.desc, terms); }
    });
    P.secs.forEach(function (s) { var c = all('li:not([hidden])', s).length; s.hidden = !c; $('small', s).textContent = c; });
    P.count.textContent = n === list.length ? n + ' 家' : n + ' / ' + list.length + ' 家'; P.wipe.hidden = !P.input.value; P.none.hidden = !!n; P.draw.disabled = !n;
    if (!n) $('span', P.none).textContent = P.input.value.trim() ? '册子里没有「' + P.input.value.trim() + '」。' : '这一类还空着。';
    var stick = P.body.offsetTop - P.finder.offsetHeight - bar(); if (P.sc.scrollTop > stick) P.sc.scrollTop = stick; // 翻到很下面才想起来找，就带回册子开头
    if (move) P.rows.forEach(function (r) {
      if (r.hidden) return; var b = r.getBoundingClientRect(), a = before[r._e.i]; if (b.top > H || b.bottom < 0) return;
      if (a) { var dx = a.left - b.left, dy = a.top - b.top; if (Math.abs(dx) + Math.abs(dy) < 1) return; if (Math.abs(dy) > H * .6) a = null; else r._a = r.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }); }
      if (!a) r._a = r.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.16,1,.3,1)' });
    });
    if (opt.moved) opt.moved();
  }
  function bar() { return opt.narrow.matches ? 60 : 74; }
  function kind(g) { var P = page; P.g = P.g === g ? '' : g; all('.kinds button', P.el).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.g === P.g); }); under(); sift(); }
  function under(now) { var P = page, b = P && $('.kinds [aria-pressed="true"]', P.el); if (!b) return; if (now) { P.ux.set(b.offsetLeft); P.uw.set(b.offsetWidth); } else { P.ux.go(b.offsetLeft); P.uw.go(b.offsetWidth); } }

  /* ---------- 翻：一本夹在两只圈上的活页。一根弹簧推着页码走，翻到一半再点，就接着往后翻 ---------- */
  function leafHTML(e) { var apex = domainLabel(e.f); return '<a data-i="' + e.i + '" href="' + safe(e.f.url) + '" target="_blank" rel="noopener">' + avatarHTML(e, 'lg') + '<strong>' + esc(e.f.name) + '</strong><small class="link-card-domain" data-apex="' + esc(apex) + '" data-domain="' + esc(e.f.domain) + '">' + F.domain(apex) + '</small><span>' + esc(e.f.desc) + '</span><em class="go" aria-hidden="true">' + OUT + '</em></a>'; }
  function turn() {
    var P = page; if (!P) return; var p = Math.max(0, P.at.x + P.peek.x), k0 = Math.floor(p + 1e-4);
    P.leaves.forEach(function (el, j) {
      var k = k0 + ((j - k0) % 3 + 3) % 3, a = k === k0 ? p - k : 0, e = P.seq[k]; // 三张纸轮着用
      if (!e) { el.style.visibility = 'hidden'; return; }
      if (el._k !== k) { el._k = k; el.innerHTML = leafHTML(e); bindAvatarFallback(el); el.style.zIndex = 9 - (k - k0); el.inert = k !== P.seq.length - 1; el.setAttribute('aria-hidden', k !== P.seq.length - 1); } else el.style.zIndex = 9 - (k - k0);
      el.style.visibility = k - k0 > 1 && P.seq[k] ? 'hidden' : ''; a = Math.max(0, a);
      el.style.transform = a > .0005 ? 'rotateX(' + (a * 104).toFixed(2) + 'deg)' : ''; el.style.setProperty('--dim', (Math.min(1, a * 1.3) * .34).toFixed(3));
    });
  }
  function pick() { // 从眼前找出来的这些里翻；刚翻过的先不重样
    var P = page, last = P.seq[P.seq.length - 1], pool = P.shown.filter(function (e) { return P.seen.indexOf(e.i) < 0 && e !== last; });
    if (!pool.length) { P.seen = []; pool = P.shown.filter(function (e) { return e !== last; }); } if (!pool.length) return P.shown[0];
    var e = pool[Math.random() * pool.length | 0]; P.seen.push(e.i); return e;
  }
  function draw() {
    var P = page; if (!P || !P.shown.length) return; var e = pick(), last = P.seq[P.seq.length - 1], far = P.sc.scrollTop > P.deck.offsetTop + P.deck.offsetHeight * .5 - bar();
    if (e !== last) { var mid = P.shown.filter(function (q) { return q !== e && q !== last; }), n = still.matches ? 0 : Math.min(5, mid.length); for (var i = 0; i < n; i++) P.seq.push(mid[(Math.random() * mid.length) | 0]); P.seq.push(e); P.peek.go(0); P.at.response = still.matches ? .1 : .95; P.at.go(P.seq.length - 1); }
    P.rows.forEach(function (r) { r.classList.toggle('here', r._e === e); }); $('.told', P.el).textContent = '翻到了' + e.f.name;
    if (far) { var r = P.rows[e.i], b = r.getBoundingClientRect(), y = P.sc.scrollTop + b.top - innerHeight * .42; if (still.matches) P.sc.scrollTop = y; else { P.roll.set(P.sc.scrollTop); P.rolling = true; P.roll.go(Math.max(0, Math.min(P.sc.scrollHeight - P.sc.clientHeight, y)), function () { P.rolling = false; }); } } // 已经翻到册子里面了，就直接带到那一家
  }

  function enter(el, sc, quick) {
    if (page && page.el === el) return; leave();
    if (el._book) { page = el._book; page.ready = true; page.watch.start(); page.ro.observe($('.kinds', el)); under(true); return; } // 还没收完又点回来：是同一本册子，接着用，别再绑一遍
    var P = page = el._book = { el: el, sc: sc, g: '', input: $('.find-box input', el), count: $('.count', el), wipe: $('.wipe', el), none: $('.none', el), draw: $('.draw', el), finder: $('.finder', el), body: $('.book-body', el), deck: $('.deck', el), rows: all('.book-body li', el), secs: all('section', el), shown: list.slice(), seen: [], seq: [], leaves: [] };
    P.rows.sort(function (a, b) { return a.dataset.i - b.dataset.i; }).forEach(function (r) { r._e = list[+r.dataset.i]; r._k = ''; });
    var u = $('.under', el), put = function () { u.style.transform = 'translate3d(' + P.ux.x.toFixed(2) + 'px,0,0)'; u.style.width = P.uw.x.toFixed(2) + 'px'; }; P.ux = Spring(0, .42, put0); P.uw = Spring(0, .42, put0); P.ux.eps = P.uw.eps = .05; function put0() { if (P.uw) put(); }
    P.at = Spring(0, .95, turn); P.at.eps = .006; P.peek = Spring(0, .5, turn); P.roll = Spring(0, .8, function (v) { if (P.rolling) sc.scrollTop = v; }); P.roll.eps = .4;
    for (var i = 0, box = $('.leaves', el); i < 3; i++) { var d = document.createElement('div'); d.className = 'leaf'; box.append(d); P.leaves.push(d); }
    var now = new Date(), day = Math.floor((now - now.getTimezoneOffset() * 6e4) / 864e5); if (list.length) { P.seq.push(list[day * 41 % list.length]); turn(); } // 每天先摊开的那一家不一样
    el.addEventListener('input', function (e) { if (e.target === P.input) sift(); });
    el.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.dataset.g != null) kind(t.dataset.g); else if (t.classList.contains('draw')) draw(); else if (t.classList.contains('copy')) copy(t);
      else if (t.classList.contains('wipe')) { P.input.value = ''; sift(); P.input.focus(); } else if (t.classList.contains('wipe-all')) { P.input.value = ''; P.g = 'x'; kind(''); if (!opt.touch) P.input.focus(); }
    });
    el.addEventListener('keydown', function (e) {
      if (e.target !== P.input) { if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); P.input.focus(); } return; }
      if (e.isComposing || e.keyCode === 229) { e.stopPropagation(); return; } if (e.key === 'Escape' && P.input.value) { e.stopPropagation(); P.input.value = ''; sift(); } // 有字先清字，没字才轮到回地图
      if (e.key === 'Enter') P.input.blur();
    });
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (n) { sc.addEventListener(n, function () { if (P.rolling) { P.rolling = false; P.roll.set(sc.scrollTop); } }, { passive: true, capture: true }); }); // 人一动手，自动滚就让开
    // 指针停在活页上，纸角先翘一点；移开又落回去
    P.deck.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !still.matches && !P.at.on) P.peek.go(.075); }); P.deck.addEventListener('pointerleave', function () { P.peek.go(0); });
    P.ro = new ResizeObserver(function () { under(true); }); P.ro.observe($('.kinds', el)); under(true); bindAvatarFallback(el);
    P.watch = F.Watch(sc, P.rows); P.watch.start();
    // 指针真的移到一家上才动；停着不动、纸从底下滚过去的不算，不然一滚就是一路的动效
    el.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' || !(e.movementX || e.movementY)) return; var a = e.target.closest('.book-body li a, .leaf a'); if (a === P.hot || a && P.watch.rolling()) return; P.hot = a; if (a) P.watch.wake(a); });
    el.addEventListener('focusin', function (e) { if (e.target.matches('.book-body li a, .leaf a') && e.target.matches(':focus-visible')) P.watch.wake(e.target); });
    if (!still.matches && !quick) { el.classList.add('press'); P.t = setTimeout(function () { el.classList.remove('press'); P.ready = true; }, 1300); } else P.ready = true;
  }
  function copy(b) {
    var m = D.me, s = m.name + '\n' + m.url + '\n' + m.desc, ok = function () { b.textContent = '抄好了'; clearTimeout(b._t); b._t = setTimeout(function () { b.textContent = '抄一份'; }, 1800); };
    function old() { var t = document.createElement('textarea'); t.value = s; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); var y = false; try { y = document.execCommand('copy'); } catch (e) {} t.remove(); b.focus({ preventScroll: true }); if (y) ok(); else b.textContent = '请手动选中'; }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(s).then(ok, old); else old();
  }
  function leave() { if (!page) return; clearTimeout(page.t); page.el.classList.remove('press'); if (page.ro) page.ro.disconnect(); page.watch.stop(); page.rolling = false; page = null; }
  function read() { if (!page) return 0; var h = page.sc.scrollHeight - page.sc.clientHeight; return h > 40 ? Math.max(0, Math.min(1, page.sc.scrollTop / h)) : 0; }
  return { html: html, enter: enter, leave: leave, read: read, get page() { return page; } };
};
