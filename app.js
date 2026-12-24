(function () {
  var S = window.SITE, CATS = window.CATS, ESSAYS = window.ESSAYS, POSTS = window.POSTS || ESSAYS, ARCHIVE = window.ARCHIVE_DATA || { years: [] }, $ = function (s, r) { return (r || document).querySelector(s); }, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var home = $('#home'), board = $('#faces'), layers = $('#layers'), bar = $('#bar'), video = $('video.room');
  var narrow = matchMedia('(max-width: 860px)'), still = matchMedia('(prefers-reduced-motion: reduce)');
  var SH = window.SHAPE, pebble = SH.pebble, css = SH.css, rectShape = SH.rect, preview = /[?&]preview/.test(location.search), touch = !matchMedia('(hover: hover)').matches;
  var cat = {}, byId = {};
  CATS.forEach(function (c) { cat[c.id] = c; }); S.projects.forEach(function (p) { byId[p.id] = p; });
  function isPostCat(id) { return id === 'essays' || id === 'keep'; }
  function items(id) { return id === 'essays' ? ESSAYS : id === 'keep' ? POSTS : S.projects.filter(function (p) { return p.g === id; }); }
  var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18L18 6M8 6h10v10"/></svg>', GO = '<span class="go">' + ARROW + '</span>';
  var OCTO = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.580 0 0 3.580 0 8c0 3.540 2.290 6.530 5.470 7.590.4.070.550-.170.550-.380 0-.190-.010-.820-.010-1.490-2.010.370-2.530-.490-2.690-.940-.090-.230-.480-.940-.820-1.130-.280-.150-.680-.520-.010-.530.630-.010 1.080.580 1.230.820.720 1.210 1.870.870 2.330.660.070-.520.280-.870.510-1.070-1.780-.2-3.640-.890-3.640-3.950 0-.870.310-1.590.820-2.150-.080-.2-.360-1.020.080-2.120 0 0 .670-.210 2.200.820a7.600 7.600 0 0 1 4 0c1.530-1.040 2.200-.820 2.200-.820.440 1.100.160 1.920.080 2.120.510.560.820 1.270.820 2.150 0 3.070-1.870 3.750-3.650 3.950.290.250.540.730.540 1.480 0 1.070-.010 1.930-.010 2.200 0 .210.150.460.550.380A8.010 8.010 0 0 0 16 8c0-4.420-3.580-8-8-8z"/></svg>';

  /* ---------- 首页：纸模型在画布上，字和链接仍是网页自己的，跟着纸面一起倾斜 ---------- */
  var lifts = {}, spots = {}, roomHome = $('#room'), mark = $('#mark'), markTo = $('b', mark), inn = 0, spot = '';
  var draw = window.Mark($('svg', mark), CATS), scene = window.Scene({ canvas: $('#paper'), stage: home, narrow: narrow, still: still, touch: touch, onbuild: dress, onframe: paintMark, onmove: posture, onflat: function () { document.documentElement.classList.add('flat'); label(); } });
  var peep = Spring(0, .6, function () { if (inn) paintMark(); }); // 在内页里，小标记会朝指针那边转一点
  function paintMark() { draw(scene.T() * (1 - inn) + .62 * inn, scene.yaw() * (1 - inn) + peep.x * inn, spot, inn); }
  addEventListener('pointermove', function (e) { if (stack.length && e.pointerType === 'mouse' && !still.matches) peep.go((.5 - e.clientX / innerWidth) * 1.1); }, { passive: true });
  function posture(t) { // 立着的时候，手指归模型；平放的时候，手指归页面
    var up = t > .2 || scene.to() === 1; if (up === home.classList.contains('up')) return; home.classList.toggle('up', up); hold(); label();
  }
  function hold() { document.body.classList.toggle('hold', narrow.matches && !stack.length && home.classList.contains('up')); }
  function label() { var on = scene.to() === 1; markTo.textContent = stack.length ? '地图' : on ? '放平' : '立起来'; mark.setAttribute('aria-label', stack.length ? '回到地图' : on ? '把地图放平' : '让地图立起来'); if (stack.length) mark.removeAttribute('aria-pressed'); else mark.setAttribute('aria-pressed', on); }
  CATS.forEach(function (c) {
    var id = c.id, el = $('.cell[data-cell="' + id + '"]', board), n = id === 'about' || id === 'links' ? '' : items(id).length + (isPostCat(id) ? ' 篇' : id === 'fun' ? ' 个工具' : ' 个项目'), L = lifts[id] = { el: el, on: false };
    var homeLabel = id === 'sys' ? 'Agent ·<br>项目' : id === 'fun' ? '好玩 ·<br>工具' : c.t;
    el.style.setProperty('--c', c.c); el.style.setProperty('--fg', c.fg); el.draggable = false;
    if (id === 'links') { el.setAttribute('aria-label', '友链'); el.innerHTML = ''; } // 字印在口袋的贴图上，跟着口袋一起站，拱门挡住时也一起被挡
    else el.innerHTML = '<span class="tag ' + id + '"><b>' + homeLabel + '</b><em>' + n + GO + '</em></span>';
    L.hot = function (on) { if (on === L.on) return; L.on = on; el.classList.toggle('hot', on); board.classList.toggle('pick', !!$('.cell.hot', board)); scene.hover(id, on && !still.matches ? 1 : 0); };
    listen(el, L); el.addEventListener('focus', function () { if (el.matches(':focus-visible')) L.hot(true); }); el.addEventListener('blur', function () { L.hot(false); });
  });
  function listen(el, L) {
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !pull) L.hot(true); }); el.addEventListener('pointerleave', function () { L.hot(false); });
    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }
  // 场景搭好（或换成手机排法）后，把字和点击区域按各自的纸面摆上去
  function dress(L) {
    var F = scene.faces, M = scene.M; F.length = 0; all('.hit', board).forEach(function (h) { h.remove(); });
    function fit(el, poly) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; poly.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }); el.style.width = x1 - x0 + 'px'; el.style.height = y1 - y0 + 'px'; el.style.clipPath = css(poly.map(function (p) { return [p[0] - x0, p[1] - y0]; })); return [x0, y0]; }
    F.push({ el: roomHome, at: scene.room }); roomHome.style.width = L.P.room.w + 'px';
    F.push({ el: $('.title', board), at: function () { return narrow.matches ? M.move(0, -20 * Math.min(1, scene.T()), 0) : M.id(); } /* 手机上立起来时往上让一点，别压着拱门 */ }, { el: $('#room-spot'), at: scene.spotOf });
    CATS.forEach(function (c) { var el = lifts[c.id].el, o = fit(el, L.out[c.id]), face = scene.faceOf(c.id); el.style.setProperty('--x', -o[0] + 'px'); el.style.setProperty('--y', -o[1] + 'px'); F.push({ el: el, at: function () { return M.mul(face(), M.move(o[0], o[1], 0)); } }); });
    // 站起来的画也能点，和它那一块是同一个入口
    L.hits.forEach(function (h) { var a = document.createElement('a'), o; a.className = 'hit ' + h.id; a.href = '#/' + h.id; a.tabIndex = -1; a.setAttribute('aria-hidden', 'true'); a.draggable = false; o = fit(a, h.poly); listen(a, lifts[h.id]); board.append(a); F.push({ el: a, at: function () { return M.mul(h.at(), M.move(o[0], o[1], 0)); } }); });
  }
  function cellShape(id) { return scene.outline(id); }

  // 拖：往上推，图就一点点立起来；左右是转。松手时顺着手上的速度落到最近的一头
  var pull = null, hush = 0;
  home.addEventListener('pointerdown', function (e) {
    if (e.button || stack.length || !scene.ok) return;
    pull = { id: e.pointerId, x: e.clientX, y: e.clientY, t: scene.T(), a: scene.yaw(), up: scene.to() === 1, mouse: e.pointerType === 'mouse', go: false, log: [] }; var r = home.getBoundingClientRect(); scene.origin = scene.board(e.clientX - r.left, e.clientY - r.top);
  });
  addEventListener('pointermove', function (e) {
    if (!pull) { if (e.pointerType === 'mouse' && !still.matches && !stack.length) scene.look(.5 - e.clientX / innerWidth, .5 - e.clientY / innerHeight); return; }
    if (e.pointerId !== pull.id) return; var dx = e.clientX - pull.x, dy = e.clientY - pull.y;
    if (!pull.go) { if (Math.hypot(dx, dy) < 6) return; if (!pull.mouse && !pull.up && Math.abs(dx) < Math.abs(dy) * 1.2) { pull = null; return; } /* 竖着划是在翻页 */ pull.go = true; var six = 6 / Math.hypot(dx, dy); pull.x += dx * six; pull.y += dy * six; dx -= dx * six; dy -= dy * six; /* 只扣掉起步的 6 像素：手快或机器忙时，整下快划可能只来一次移动 */ try { home.setPointerCapture(pull.id); } catch (_) {} home.classList.add('grab'); CATS.forEach(function (c) { lifts[c.id].hot(false); }); if (scene.T() < .001) scene.order.apply(null, scene.origin); }
    var free = pull.mouse || pull.up, t = Math.max(0, Math.min(1, pull.t + (free ? -dy / (innerHeight * .5) : Math.abs(dx) / (innerWidth * .62)))), a = pull.a - dx / innerWidth * (free ? 1.7 : .5); // 横着划是为了立起来，只带一点角度
    pull.log.push([e.timeStamp, t, a]); if (pull.log.length > 6) pull.log.shift(); scene.drag(t, a);
  });
  function letgo(e) {
    if (!pull || e.pointerId !== pull.id) return; var p = pull; pull = null; if (!p.go) return; home.classList.remove('grab'); hush = e.timeStamp;
    var a = p.log[0], b = p.log[p.log.length - 1], dt = a && b ? (b[0] - a[0]) / 1000 : 0, live = dt > .008 && e.timeStamp - b[0] < 80, vt = live ? (b[1] - a[1]) / dt : 0, vy = live ? (b[2] - a[2]) / dt : 0, t = scene.T() + vt * .12;
    scene.settle(e.type !== 'pointercancel' ? t > (p.up ? .7 : .2) : p.up, vt, vy); label();
  }
  addEventListener('pointerup', letgo); addEventListener('pointercancel', letgo);
  home.addEventListener('click', function (e) { if (hush && e.timeStamp - hush < 60) { e.preventDefault(); e.stopPropagation(); } hush = 0; }, true);

  // 滚轮：往下滚立起来，往上滚放平，和往上推、往下推同一个方向。一次手势最多翻一次面：
  // 轻轻一滚（≥ ENOUGH 或停顿前已明显推动）就利落触发，不再粘在半路或探头缩回；
  // 翻过以后，触控板剩下的同向惯性全部吞掉，等它停稳、或者明确反向滚动（≥ BACK），才算下一次。
  var ENOUGH = 24, BACK = 20, TAP = 6, QUIET = 110, LOCK = 110, PAUSE = 55;
  var roll = null, after_ = 0, slid = -1e9;
  addEventListener('scroll', function () { slid = performance.now(); }, { passive: true });
  function flip(on, r, dy, now) {
    var raw = Math.abs(r.acc) / Math.max(32, now - r.t0) * 1.25;
    var v = Math.min(3.0, Math.max(1.3, raw));
    clearTimeout(after_);
    r.done = true; r.dir = Math.sign(dy) || (on ? 1 : -1); r.hit = now; r.back = 0;
    if (on) scene.origin = r.at;
    scene.raise(on, 0, on ? v : -v);
    label();
  }
  addEventListener('wheel', function (e) { if (stack.length || dying.length) roll = { last: e.timeStamp, done: true, dir: 0, back: 0, hit: e.timeStamp }; }, { passive: true, capture: true }); // 在内页里滚的，回到地图后惯性还没停也不算数
  home.addEventListener('wheel', function (e) {
    if (e.ctrlKey || preview || !scene.ok || stack.length) return; // 按着 ctrl 是双指缩放
    var u = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1, dx = e.deltaX * u, dy = e.deltaY * u, now = e.timeStamp, up = scene.to() === 1, r = roll;
    if (!dx && !dy) return;
    if (!r || now - r.last > QUIET) r = roll = begin();
    function begin() { // 只在手势开始时量一次容器位置，避免每次滚轮事件触发同步布局；窄窗口里先让页面滚到头
      var box = home.getBoundingClientRect();
      return { t0: now, acc: 0, n: 0, back: 0, side: Math.abs(dx) > Math.abs(dy) * 1.2, page: !up && (narrow.matches ? now - slid < 250 || (dy > 0 ? scrollY + innerHeight < document.documentElement.scrollHeight - 2 : scrollY > 1) : dy < 0 && scrollY > 1), at: scene.board(e.clientX - box.left, e.clientY - box.top) };
    }
    r.last = now; if (r.page || (r.side && !up)) return;
    if (e.cancelable) e.preventDefault(); if (pull) return;
    if (r.side) { scene.turn(dx / innerWidth * 1.2); return; }
    if (r.done) { // 同向惯性全部吞掉；抬手偶发的小反向抖动不算，明确反向滚动（≥ BACK）则反悔翻回
      if (!r.dir || !dy) return;
      if (Math.sign(dy) === r.dir) { r.back = 0; return; }
      r.back += Math.abs(dy);
      if (r.back < BACK) return;
      if (now - r.hit < LOCK) {
        clearTimeout(after_);
        after_ = setTimeout(function () {
          if (roll === r && r.back >= BACK && !stack.length) {
            var target = -r.dir > 0;
            if (target !== (scene.to() === 1)) { r.acc = -r.dir * r.back; r.t0 = r.hit; flip(target, r, -r.dir, r.last); }
          }
        }, LOCK - (now - r.hit));
        return;
      }
      r = roll = begin(); r.page = false; r.last = now;
    }
    r.n++; r.acc += dy; var on = r.acc > 0, far = Math.abs(r.acc); clearTimeout(after_);
    if (on !== up && far >= ENOUGH) return flip(on, r, dy, now);
    // 没达到阈值时轻轻跟手倾斜；到头继续滚只给极轻的弹性让位
    scene.lean((on ? 1 : -1) * (on === up ? .038 * (1 - Math.exp(-far / 140)) : .18 * far / ENOUGH));
    after_ = setTimeout(function () { // 停手收尾：单格/轻拨（≥ TAP 且明确停下，或累计 ≥ 14px）直接利落翻面；极轻误碰才回弹
      if (roll === r && !r.done && !stack.length && on !== up && (far >= 14 || (far >= TAP && r.n <= 2))) flip(on, r, dy, r.last);
      else scene.lean(0);
    }, PAUSE);
  }, { passive: false });
  addEventListener('scroll', function () { if (scene.T() && !stack.length) scene.dirty(); }, { passive: true });
  mark.addEventListener('click', function () { if (stack.length) { from = null; location.hash = '#/'; return; } scene.raise(scene.to() !== 1); label(); });

  /* ---------- 页面内容 ---------- */
  var inside = window.Inside({ root: layers, still: still, narrow: narrow, touch: touch });
  var friends = window.Friends({ still: still, narrow: narrow, touch: touch, moved: function () { progress(); } });
  // 归档抽屉、长文版面、全站搜索：跟着 inside 一起进出，三条渲染的路（进页、翻篇、解锁）都会走到
  var archive = window.Archive({ still: still, narrow: narrow, esc: esc, posts: POSTS, years: ARCHIVE.years }), reader = window.Reader({ still: still });
  var seek = window.Seek({ projects: S.projects, posts: POSTS, still: still, touch: touch, esc: esc, unlock: window.SYAL_UNLOCK, go: function (u) { from = null; location.hash = u; }, same: function () { var L = top(); if (L) seek.landed(L.el, L.sc, L.item, true); }, local: function () { var L = top(), i = L && L.id === 'links' && $('.find-box input', L.el); if (i) i.focus(); return !!i; } });
  (function (enter, leave, read) {
    inside.enter = function (el, sc, id, x, quick) { enter(el, sc, id, x, quick); reader.enter(el, sc, x); if (id === 'keep' && !x) archive.enter(el, sc, quick); else archive.leave(); seek.landed(el, sc, x, quick); };
    inside.leave = function () { leave(); reader.leave(); archive.leave(); seek.clear(); };
    inside.read = function () { read(); reader.read(); };
  })(inside.enter, inside.leave, inside.read);
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function linkify(s) {
    return esc(s).replace(/https?:\/\/[^\s<>"')）\]]+/g, function (u) {
      var trail = '', m = u.match(/[.,;，。；、]+$/);
      if (m) { trail = m[0]; u = u.slice(0, -trail.length); }
      return '<a href="' + u + '" target="_blank" rel="noopener">' + u + '</a>' + trail;
    });
  }
  function length(e) {
    var arr = (e.locked && window.SYAL_UNLOCK && window.SYAL_UNLOCK.isOpen(e.id)) ? (window.SYAL_UNLOCK.data(e.id).p || []) : (e.p || []);
    return arr.join('').replace(/```[\s\S]*?```/g, '').replace(/[\s>#\-]/g, '').length;
  }
  function minutes(e) { return Math.max(1, Math.round(length(e) / 380)); }
  function hasPlate(id) { return !!(window.PLATES && window.PLATES[id]); }
  function thumb(p) { var s = p.shots || window.SHOTS[p.id]; return s && s.length ? '<img src="' + s[0] + '" alt="" decoding="async">' : (hasPlate(p.id) ? inside.plate(p.id) : ''); }
  function projCard(id, p, cls) {
    var meta = [p.l, p.badge].filter(Boolean).join(' · ');
    return '<li' + (cls ? ' class="' + cls + '"' : '') + '><a href="#/' + id + '/' + p.id + '" data-item="' + p.id + '"><span class="card"><span class="pic' + (p.id === 'quota' ? ' wide-bar' : '') + '">' + thumb(p) + '</span></span><strong>' + esc(p.cn) + '</strong>' + (meta ? '<span class="pmeta">' + esc(meta) + '</span>' : '') + '<span class="d">' + esc(p.d) + '</span></a></li>';
  }
  function renderBody(lines, heads) {
    var out = [], i = 0, run = 0, last = ''; // run：连着多少字没有喘气的地方了
    while (i < lines.length) {
      var t = lines[i]; if (/^(```|## |>|- |\d+\.\s)/.test(t)) { run = 0; last = ''; }
      if (heads && heads[i]) out.push('<h3>' + esc(heads[i]) + '</h3>');
      if (t.indexOf('```') === 0) {
        var code = t.replace(/^```[^\n]*\n?/, '').replace(/\n?```$/, '');
        out.push('<pre class="code"><code>' + esc(code) + '</code></pre>'); i++; continue;
      }
      if (t.indexOf('## ') === 0) { out.push('<h3>' + esc(t.slice(3)) + '</h3>'); i++; continue; }
      if (t[0] === '>') { out.push('<blockquote>' + linkify(t.slice(1)) + '</blockquote>'); i++; continue; }
      if (t.indexOf('- ') === 0) {
        var ul = [];
        while (i < lines.length && lines[i].indexOf('- ') === 0) { ul.push('<li>' + linkify(lines[i].slice(2)) + '</li>'); i++; }
        out.push('<ul>' + ul.join('') + '</ul>'); continue;
      }
      if (/^\d+\.\s/.test(t)) {
        var ol = [];
        while (i < lines.length && /^\d+\.\s/.test(lines[i])) { ol.push('<li>' + linkify(lines[i].replace(/^\d+\.\s/, '')) + '</li>'); i++; }
        out.push('<ol>' + ol.join('') + '</ol>'); continue;
      }
      var cls = last === 'p' && run >= 460 ? 'breath' : !out.length && t.length > 60 && /^[\u4e00-\u9fff]/.test(t) && lines.join('').length > 600 ? 'lede' : ''; if (cls === 'breath') run = 0; run += t.length; last = 'p';
      out.push('<p' + (cls ? ' class="' + cls + '"' : '') + '>' + linkify(t) + '</p>'); i++;
    }
    return out.join('');
  }
  function catHTML(id) {
    if (id === 'links') return friends.html(cat.links);
    var c = cat[id], li = items(id);
    if (id === 'about') return '<div class="wrap me"><span class="face"><img src="img/avatar.webp" alt="生鱼安乐的头像"></span><div><h2 tabindex="-1">生鱼安乐</h2>' + S.about.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '<div class="out">' + window.LINKS.map(function (l, i) { return '<a class="repo" href="' + l.u + '" target="_blank" rel="noopener">' + (i ? '' : OCTO) + esc(l.t) + '</a>'; }).join('') + (S.mail ? '<a class="repo ghost" href="mailto:' + esc(S.mail) + '">' + esc(S.mail) + '</a>' : '') + '<a class="repo ghost" href="#/links">友链</a><a class="repo ghost" href="#/keep">文章归档</a></div></div></div>';
    var head = '<header class="cat-head"><h2 tabindex="-1">' + esc(c.t) + '</h2>' + (c.line ? '<p>' + esc(c.line) + '</p>' : '') + '</header>';
    if (id === 'essays') {
      return '<div class="wrap">' + head + '<ul class="rows">' + li.map(function (e) {
        var tags = (e.tags || []).slice(0, 2).join(' / ');
        return '<li><a href="#/essays/' + e.id + '" data-item="' + e.id + '"><span class="peak" data-id="' + e.id + '" aria-hidden="true"><canvas></canvas></span><span><strong>' + esc(e.t) + '</strong><p>' + esc(e.lead) + '</p><small>' + esc(e.date) + ' · ' + esc(e.source || '随笔') + (tags ? ' · ' + esc(tags) : '') + ' · ' + minutes(e) + ' 分钟</small></span>' + GO + '</a></li>';
      }).join('') + '</ul><div class="archive-jump"><a class="linked" href="#/keep">查看全部 ' + POSTS.length + ' 篇文章的时间线归档（含 2019—2022 旧站记录）' + ARROW + '</a></div></div>';
    }
    if (id === 'keep') return archive.html(c, GO);
    if (id === 'sys') {
      var works = li.filter(function (p) { return p.kind === 'portfolio'; });
      var repos = li.filter(function (p) { return p.kind !== 'portfolio'; });
      return '<div class="wrap">' + head +
        '<section class="proj-sec"><h3 class="sec-t">精选作品集 <small>脱敏公开展示</small></h3><ul class="tiles few five">' + works.map(function (p) { return projCard(id, p, p.featured ? 'feat' : ''); }).join('') + '</ul></section>' +
        '<section class="proj-sec"><h3 class="sec-t">开源仓库 <small>对照 GitHub 真实 README</small></h3><ul class="tiles two">' + repos.map(function (p) { return projCard(id, p); }).join('') + '</ul></section></div>';
    }
    if (id === 'fun') {
      return '<div class="wrap">' + head + '<ul class="tiles fun-grid">' + li.map(function (p, idx) { return projCard(id, p, idx === 0 && p.featured ? 'hero-tool' : ''); }).join('') + '</ul></div>';
    }
    return '<div class="wrap">' + head + '<ul class="tiles">' + li.map(function (p) { return projCard(id, p); }).join('') + '</ul></div>';
  }
  function endHTML(id, i) {
    var li = items(id), a = li[i - 1], b = li[i + 1], w = isPostCat(id) ? '篇' : '个', T = function (x) { return x.cn || x.t; };
    var L = '<svg class="l" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4M10 6l-6 6 6 6"/></svg>', R = '<svg class="r" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>';
    return '<nav class="end" aria-label="接着看"><div class="turns">' + (a ? '<a class="prev" href="#/' + id + '/' + a.id + '"><small>' + L + '上一' + w + '</small><strong>' + esc(T(a)) + '</strong></a>' : '') + (b ? '<a class="next' + (a ? '' : ' solo') + '" href="#/' + id + '/' + b.id + '"><small>下一' + w + R + '</small><strong>' + esc(T(b)) + '</strong></a>' : '') + '</div><div class="home"><a href="#/' + id + '">回到' + esc(cat[id].t) + '</a><a href="#/">回到地图</a></div></nav>';
  }
  function itemHTML(id, x) {
    var i = items(id).indexOf(x), html;
    if (isPostCat(id)) {
      var ref = x.ref && byId[x.ref];
      var isLocked = !!(x.locked && !(window.SYAL_UNLOCK && window.SYAL_UNLOCK.isOpen(x.id)));
      var openBody = x.locked && !isLocked ? (window.SYAL_UNLOCK.data(x.id).p || []) : x.p;
      var extLinks = (x.links || []).map(function (l) { return '<a class="repo ghost sm" href="' + l.u + '" target="_blank" rel="noopener">' + esc(l.t) + '</a>'; }).join('');
      var tags = (x.tags || []).map(function (t) { return '<span class="chip dark">' + esc(t) + '</span>'; }).join('');
      var metaStat = isLocked ? '<span>口令保护</span>' : '<span>' + length(x) + ' 字，约 ' + minutes(x) + ' 分钟</span>';
      var bodyHTML = isLocked
        ? '<form class="lock-card" data-unlock-id="' + esc(x.id) + '" autocomplete="off"><p class="lock-title">这篇旧站开篇收在信封里</p><p class="lock-sub">输入口令即可当场解锁阅读（纯本地解码，不联网）。</p><div class="lock-row"><input type="text" name="pass" inputmode="text" placeholder="输入口令" aria-label="输入口令"><button class="repo" type="submit">解锁</button></div><p class="lock-err" role="alert" hidden></p></form>'
        : renderBody(openBody, x.h) + (x.note ? '<p class="post-note">' + esc(x.note) + '</p>' : '') + (x.locked ? '<p class="post-note">已解锁 2019 年建站起点记录（仅当前打开期间可见，刷新页后恢复上锁）。</p>' : '');
      html = '<article class="wrap read"><h2 tabindex="-1">' + esc(x.t) + '</h2>' + (x.lead ? '<p class="stand">' + esc(x.lead) + '</p>' : '') +
        '<p class="meta"><span>' + esc(x.date.replace(/-/g, '.')) + '</span><span>' + esc(x.source || '归档') + '</span>' + metaStat + (x.from ? '<a href="' + x.from + '" target="_blank" rel="noopener">原文在 loli.by</a>' : '') + tags + '</p>' +
        (extLinks ? '<div class="post-links">' + extLinks + '</div>' : '') +
        '<div class="body">' + bodyHTML + '</div>' +
        (ref ? '<a class="kin" href="#/' + ref.g + '/' + ref.id + '">' + (hasPlate(ref.id) ? inside.plate(ref.id) : '') + '<span class="linked">相关的项目：' + esc(ref.cn) + '</span></a>' : '') +
        '<div class="beside"><div class="nook" aria-hidden="true"></div><button class="hill" type="button" aria-label="换一座纸山"><canvas></canvas></button></div></article>';
    } else {
      var s = x.shots || window.SHOTS[x.id] || [], alts = x.shotAlts || [], e = POSTS.filter(function (y) { return y.ref === x.id; })[0];
      var metaParts = [x.badge, x.n, x.l, x.y, typeof x.stars === 'number' && x.stars > 0 ? x.stars + ' Star' : ''].filter(Boolean);
      var secHtml = (x.sections || []).map(function (sec) { return '<h3>' + esc(sec.h) + '</h3><p>' + linkify(sec.p) + '</p>'; }).join('');
      var actionBtns = '';
      if (x.privateRepo) actionBtns += '<span class="repo muted" role="note">私有仓库（源码不公开）</span>';
      else if (x.r) actionBtns += '<a class="repo" href="https://github.com/LCYLYM/' + x.r + '" target="_blank" rel="noopener">' + OCTO + '在 GitHub 上看</a>';
      (x.links || []).forEach(function (l) { actionBtns += '<a class="repo ghost" href="' + l.u + '" target="_blank" rel="noopener">' + esc(l.t) + '</a>'; });
      var postLink = e ? '<a class="linked" href="#/' + (e.year === 2026 ? 'essays' : 'keep') + '/' + e.id + '">写过一篇：' + esc(e.t) + '</a>' : '';
      var figs = s.length ? s.map(function (f, idx) {
        var alt = alts[idx] || (x.cn + '的截图');
        var isSvg = /\.svg$/i.test(f);
        var cls = 'shot' + (isSvg ? ' vec' : ' pix') + (/power-(overview|analysis|charts)|power1|kff-map|ziranji-(home|tonight|review|share)|draft916/.test(f) ? ' tall' : '');
        return '<figure class="' + cls + '"><span class="card"><img src="' + f + '" alt="' + esc(alt) + '" decoding="async" draggable="false"></span>' + (alts[idx] ? '<figcaption>' + esc(alts[idx]) + '</figcaption>' : '') + '</figure>';
      }).join('') : (hasPlate(x.id) ? '<figure class="shot">' + inside.plate(x.id) + '</figure>' : '');
      html = '<article class="wrap read project"><h2 tabindex="-1">' + esc(x.cn) + '</h2><div class="side"><p class="meta">' + metaParts.map(function (m) { return '<span>' + esc(m) + '</span>'; }).join('') + '</p><div class="body"><p>' + linkify(x.d) + '</p>' + (x.m ? '<p>' + linkify(x.m) + '</p>' : '') + secHtml + '</div><div class="actions">' + actionBtns + '</div>' + postLink + (s.length && hasPlate(x.id) ? '<div class="toy">' + inside.plate(x.id) + '</div>' : '') + '</div><div class="figs">' + figs + '</div></article>';
    }
    return html + endHTML(id, i);
  }

  /* ---------- 一层层的纸：每层挂一根弹簧，开到一半也能合 ---------- */
  var stack = [], dying = [], from = null, lastKey = '';
  function full() { var w = innerWidth, h = innerHeight; return pebble([[-60, -60], [w + 60, -60], [w + 60, h + 60], [-60, h + 60]], 0, .03); }
  function make(key, id, x) {
    var el = document.createElement('section'), c = cat[id], L = { key: key, id: id, item: x || null, el: el };
    el.className = 'layer' + (x || c.pale ? ' sheet' : '') + (id === 'links' ? ' book' : ''); el.setAttribute('aria-label', x ? x.cn || x.t : c.t);
    el.style.setProperty('--c', c.c); el.style.setProperty('--fg', c.fg); el.style.setProperty('--acc', id === 'about' ? '#B84B2A' : id === 'sys' ? '#B84B2A' : c.c);
    el.innerHTML = '<div class="scroll' + (id === 'about' ? ' mid' : '') + '">' + (x ? itemHTML(id, x) : catHTML(id)) + '</div>'; L.sc = el.firstChild; L.sc.tabIndex = -1;
    L.sc.addEventListener('scroll', function () { if (top() === L) progress(); }, { passive: true });
    L.sp = Spring(0, .62, function (t) {
      if (t >= 1) { el.style.clipPath = ''; el.style.opacity = ''; L.sc.style.opacity = ''; L.sc.style.transform = ''; return; }
      if (!L.a) return; el.style.opacity = t < .1 ? (t * 10).toFixed(3) : ''; // 贴着那一块时淡进淡出，画面不会突然换掉
      el.style.clipPath = css(L.a.map(function (p, i) { return [p[0] + (L.b[i][0] - p[0]) * t, p[1] + (L.b[i][1] - p[1]) * t]; }));
      var o = Math.max(0, Math.min(1, (t - .3) / .45)); L.sc.style.opacity = o.toFixed(3); L.sc.style.transform = 'translate3d(0,' + ((1 - t) * 26).toFixed(2) + 'px,0)';
    });
    return L;
  }
  function top() { return stack[stack.length - 1]; }
  function grow(L, shape, done) { L.a = shape; L.b = full(); L.sp.response = .62; L.sp.eps = .008; /* 四边多留了 60px，盖满屏幕就算到了 */ if (L.sp.x === 0) L.sp.set(0); L.sp.go(1, done); }
  function shrink(L, shape, done) { L.a = shape; L.b = full(); L.sp.response = .5; L.sp.eps = .001; L.el.inert = true; dying.push(L); L.sp.go(0, function () { drop(L); if (done && !stack.length) done(); }); }
  function drop(L) { var i = dying.indexOf(L); if (i > -1) dying.splice(i, 1); if (stack.indexOf(L) < 0) { park(L); L.el.remove(); } }
  // 不在台面上、也不在收回途中的纸，一律清掉（连着改主意时会剩下几张）
  function sweep() {
    if (stack.length && !dying.length) scene.away(true);
    if (stack[0]) stack[0].el.style.visibility = '';
    var keep = stack.concat(dying).map(function (L) { return L.el; });
    [].slice.call(layers.children).forEach(function (el) { if (keep.indexOf(el) < 0) { park({ el: el }); el.remove(); } });
  }
  function origin(id, x) {
    var r; if (from && from.isConnected && (r = from.getBoundingClientRect()).width && r.bottom > 0 && r.top < innerHeight) return rectShape(r, 4);
    if (x) { var t = $('.tabs [data-c="' + id + '"]'); r = t && t.getBoundingClientRect(); if (r && r.width) return rectShape(r); }
    return cellShape(id);
  }
  function itemRect(L, x) {
    var a = $('[data-item="' + x.id + '"]', L.el); if (!a) return null; var set = L.id === 'keep' && archive.reveal(L.el, L.sc, x.id), r = a.getBoundingClientRect();
    if (!set && (r.top < 74 || r.bottom > innerHeight - 20)) { L.sc.scrollTop += r.top - innerHeight * .3; r = a.getBoundingClientRect(); }
    var p = $('.pic', a); return rectShape((p || a).getBoundingClientRect(), p ? 0 : 6);
  }
  // 看书的房间只有一个：在首页就在首页，读随笔时搬到正文旁边
  var toggle = $('.room-toggle'), playing = true;
  function seat() {
    var L = top(), n = L && L.item && isPostCat(L.id) && $('.nook', L.el), show = n && getComputedStyle(n).display !== 'none', to = show ? n : null, was = !video.paused;
    if (show) { if (!n.contains(video)) { n.innerHTML = '<div class="hole"></div>'; n.firstChild.append(video); n.append(toggle); n.removeAttribute('aria-hidden'); var w = n.clientWidth, h = n.clientHeight; n.firstChild.style.clipPath = css(pebble([[4, h * .3], [w * .3, 2], [w * .78, 6], [w - 2, h * .34], [w * .94, h * .84], [w * .55, h - 2], [w * .12, h * .9]], 0, .46)); } }
    else if (!roomHome.contains(video)) { roomHome.append(video); $('#room-spot').append(toggle); }
    if (was || (playing && video.paused && !still.matches && !toggle.dataset.stop)) { var p = video.play(); if (p) p.catch(function () {}); }
  }
  function park(L) { if (L.el.contains(video)) { roomHome.append(video); $('#room-spot').append(toggle); if (!toggle.dataset.stop && !still.matches) { var p = video.play(); if (p) p.catch(function () {}); } } }
  toggle.addEventListener('click', function () { if (video.paused) toggle.dataset.stop = 1; else delete toggle.dataset.stop; });

  function go(id, x) {
    var key = id ? id + (x ? '/' + x.id : '') : '', now = top(), first = lastKey === '' && !now && !go.ran; go.ran = true;
    if (key === (now ? now.key : '') && !first) return;
    var focusBack = null;
    if (!id) { // 回地图：缩回它自己那一块
      var L = stack.pop(); stack = [];
      if (L) { scene.away(false); shrink(L, cellShape(L.id), function () { scene.drop(L.id); }); sweep(); focusBack = lifts[L.id].el; }
    } else if (now && x && now.item && now.id === id) { // 同一类里上一篇、下一篇：纸不动，字换掉
      swap(now, id, x, key);
    } else if (now && !x && now.item && now.id === id && stack.length > 1) { // 读完回到分类：纸缩回它那一格
      stack.pop(); stack[0].el.style.visibility = ''; var s = itemRect(stack[0], now.item); shrink(now, s || cellShape(id)); focusBack = $('[data-item="' + now.item.id + '"]', stack[0].el);
    } else {
      var old = stack.slice(), again = dying.filter(function (d) { return d.key === key; })[0], n = again || make(key, id, x), under = null;
      if (again) { dying.splice(dying.indexOf(again), 1); again.el.inert = false; }
      if (x) under = old.filter(function (o) { return o.key === id; })[0] || make(id, id);
      var shape = first || (!old.length && !from) ? cellShape(id) : origin(id, x);
      if (!again) layers.append(n.el); else layers.append(n.el);
      if (x && old.indexOf(under) < 0) { layers.insertBefore(under.el, n.el); under.el.style.visibility = 'hidden'; under.sp.set(1); }
      stack = under ? [under, n] : [n];
      var done = sweep;
      if (first) { n.sp.set(1); done(); } else grow(n, shape, done);
    }
    lastKey = key; from = null; after(id, x, first, focusBack);
  }
  var turning = false;
  function swap(L, id, x, key) {
    var li = items(id), d = li.indexOf(x) > li.indexOf(L.item) ? 1 : -1, sc = L.sc;
    if (L.el.contains(video)) { park(L); }
    inside.leave(); turning = true;
    L.key = key; L.item = x; L.el.setAttribute('aria-label', x.cn || x.t);
    var put = function () { if (L.item !== x) return; sc.innerHTML = itemHTML(id, x); sc.scrollTop = 0; turning = false; seat(); inside.enter(L.el, sc, id, x, still.matches); progress(); $('h2', sc).focus({ preventScroll: true }); if (!still.matches) sc.animate([{ opacity: 0, transform: 'translate3d(' + d * 46 + 'px,0,0)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' }); };
    if (still.matches) return put();
    sc.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(' + d * -26 + 'px,0,0)' }], { duration: 150, easing: 'ease-in', fill: 'none' }).onfinish = put;
  }
  function after(id, x, first, back) {
    home.inert = !!id; document.body.classList.toggle('away', !!id);
    stack.forEach(function (o, i) { o.el.inert = i < stack.length - 1; });
    CATS.forEach(function (c) { lifts[c.id].hot(false); }); hold();
    document.title = (x ? (x.cn || x.t) + '，' : id ? cat[id].t + '，' : '') + '生鱼安乐';
    paintBar(id, x, first); seat(); if (!id) { turning = false; inside.leave(); } else if (!turning) inside.enter(top().el, top().sc, id, x, first); if (id === 'links') friends.enter(top().el, top().sc, first); else friends.leave(); progress();
    if (back) back.focus({ preventScroll: true, focusVisible: false }); else if (id && !first) { var h = $('h2', top().el); if (h) h.focus({ preventScroll: true }); }
  }

  /* ---------- 顶栏 ---------- */
  var tabs = $('#tabs'), px = Spring(0, .5, pill), pw = Spring(100, .5, pill), show = Spring(0, .5, function (v) { bar.style.transform = 'translate3d(0,' + ((v - 1) * 100).toFixed(2) + '%,0)'; tabs.style.transform = 'translate3d(0,' + ((narrow.matches ? 1 - v : v - 1) * 120).toFixed(2) + '%,0)'; });
  px.eps = pw.eps = .05; var inn_ = Spring(0, .55, function (v) { inn = v; paintMark(); });
  tabs.innerHTML = '<i class="pill" aria-hidden="true"></i>' + CATS.map(function (c) { return '<a href="#/' + c.id + '" data-c="' + c.id + '">' + c.tab + '</a>'; }).join('');
  function pill() { var p = $('.pill', tabs); p.style.transform = 'translate3d(' + px.x.toFixed(2) + 'px,0,0)'; p.style.width = pw.x.toFixed(2) + 'px'; }
  function paintBar(id, x, first) {
    spot = id || spot; inn_.go(id ? 1 : 0); document.body.classList.toggle('in', !!id); label();
    if (!id) { show.go(0, function () { bar.hidden = tabs.hidden = true; }); bar.inert = tabs.inert = true; return; }
    var c = cat[id], fresh = bar.hidden, pale = x || c.pale; bar.hidden = tabs.hidden = false; bar.inert = tabs.inert = false; var root = document.documentElement;
    root.style.setProperty('--bc', pale ? '#f6f0e4' : c.c); root.style.setProperty('--bf', pale ? '#1E201F' : c.fg);
    root.style.setProperty('--tc', pale ? c.c : c.fg); root.style.setProperty('--tf', pale ? c.fg : c.c); root.style.setProperty('--lc', id === 'sys' ? '#B84B2A' : c.c);
    all('a', tabs).forEach(function (a) { var on = a.dataset.c === id; if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); if (on) { if (fresh) { px.set(a.offsetLeft); pw.set(a.offsetWidth); } else { px.go(a.offsetLeft); pw.go(a.offsetWidth); } } });
    $('#crumb').innerHTML = x ? '<a href="#/' + id + '">' + c.t + '</a><i></i><span aria-current="page">' + (x.cn || x.t) + '</span>' : '<span aria-current="page">' + c.t + '</span>';
    if (first) { show.set(1); inn_.set(1); } else show.go(1);
  }
  var read = Spring(0, .16, function (v) { $('#line').style.transform = 'scaleX(' + v.toFixed(4) + ')'; });
  function progress() {
    var L = top(), v = 0;
    if (L && L.item) { var a = $('article', L.sc), h = a.offsetHeight + 74 - innerHeight; v = h > innerHeight * .25 ? Math.max(0, Math.min(1, L.sc.scrollTop / h)) : 0; }
    if (L && L.id === 'links') v = friends.read(); // 册子没有正文，按整页滚到哪儿算
    read.go(v); inside.read();
  }

  /* ---------- 路由与键盘 ---------- */
  function route() {
    var h = location.hash.split('/'), id = h[1], x = null;
    if (!cat[id]) return go('');
    if (h[2] && id !== 'about') x = items(id).filter(function (i) { return i.id === h[2]; })[0] || null;
    go(id, x);
  }
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#/"]'); if (!a) return; from = a.closest('#home') ? null : ($('.pic', a) || a); }, true);
  // 口令彩蛋文章：本地纯 JS SHA-256 + XOR 解码（100% 兼容 file://）
  layers.addEventListener('submit', function (e) {
    var form = e.target.closest('form.lock-card'); if (!form) return;
    e.preventDefault();
    var id = form.dataset.unlockId, post = POSTS.filter(function (p) { return p.id === id; })[0];
    var inp = $('input[name="pass"]', form), err = $('.lock-err', form);
    if (!post || !window.SYAL_UNLOCK) return;
    var res = window.SYAL_UNLOCK.tryOpen(post, inp ? inp.value : '');
    if (!res) {
      if (err) { err.hidden = false; err.textContent = '口令不对，再想想这个站点的名字。'; }
      if (inp) { inp.focus(); inp.select(); }
      return;
    }
    var L = top();
    if (L && L.item && L.item.id === id) {
      L.sc.innerHTML = itemHTML(L.id, L.item);
      seat();
      inside.enter(L.el, L.sc, L.id, L.item, true);
      progress();
      var h = $('h2', L.sc); if (h) h.focus({ preventScroll: true });
    }
  });
  addEventListener('hashchange', route);
  addEventListener('keydown', function (e) {
    var L = top(); if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (!L) { if (scene.to() !== 1) return; if (e.key === 'Escape') { scene.raise(false); label(); } if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); scene.turn(e.key === 'ArrowLeft' ? .2 : -.2); } return; }
    if (!L.item && L.id === 'keep' && archive.key(e)) return;
    if (e.key === 'Escape') { from = null; location.hash = L.item ? '#/' + L.id : '#/'; }
    if (L.item && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { var a = $(e.key === 'ArrowRight' ? '.end .next' : '.end .prev', L.el); if (a) { from = null; location.hash = a.hash; } }
  });
  addEventListener('resize', function () { if (!stack.length) scene.layout(); else scene.dirty(); seat(); progress(); fitPill(); });
  function fitPill() { var a = $('a[aria-current]', tabs); if (a && !tabs.hidden) { px.set(a.offsetLeft); pw.set(a.offsetWidth); } }
  new ResizeObserver(fitPill).observe(tabs);
  var FACE = css(pebble([[30, 110], [150, 14], [300, 24], [392, 130], [384, 290], [290, 388], [120, 380], [16, 268]], 0, .46));
  document.documentElement.style.setProperty('--face', FACE);
  // 读随笔时，指针在小窗上移动，能往屋里多看一点
  var nx = Spring(0, .7, nook), ny = Spring(0, .7, nook); function nook() { var L = top(), f = L && L.id === 'about' && $('.face img', L.el), v = nx.x || ny.x ? (nx.x * 26).toFixed(2) + 'px ' + (ny.x * 12).toFixed(2) + 'px' : ''; if (f) f.style.translate = v; else video.style.translate = v; }
  layers.addEventListener('pointermove', function (e) { if (still.matches || e.pointerType !== 'mouse') return; var n = e.target.closest('.nook, .face'); if (!n) { if (nx.to || ny.to) { nx.go(0); ny.go(0); } return; } var r = n.getBoundingClientRect(); nx.go(.5 - (e.clientX - r.left) / r.width); ny.go(.5 - (e.clientY - r.top) / r.height); });

  scene.ready.then(function () {
    if (!scene.ok) document.documentElement.classList.add('flat');
    var intro = !still.matches && !preview && scene.ok && !cat[location.hash.split('/')[1]]; show.set(0); inn_.set(0);
    scene.layout(); if (intro) scene.jump(1); route(); label();
    // 开场：模型先立着，再自己躺平成一张图。人就知道它能立起来
    // 第一帧就画了快一秒，说明机器吃力，别演了，直接平放
    if (intro) setTimeout(function lie() { if (stack.length || pull || roll || scene.T() < 1 || scene.to() !== 1) return; var w = scene.waiting(); if (Math.max(w, scene.cost()) > 900) { scene.jump(0); label(); } else if (w) setTimeout(lie, 120); else { scene.raise(false, 1.5); label(); } }, 520);
    document.documentElement.classList.add('ready');
  });
})();
