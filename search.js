/* 全站搜索：一张从顶上抽下来的目录卡。12 篇文章和全部项目都在这一份里找，不请求任何东西。
   / 或 Ctrl/⌘ + K 打开，上下键选，回车去，Esc 收。首页上不放按钮，只认快捷键。 */
window.Seek = function (opt) {
  var P = opt.projects, POSTS = opt.posts, still = opt.still, esc = opt.esc, open = false, back = null, rows = [], at = -1, kind = '', tag = '', more = false, wish = null;
  function norm(s) { s = String(s).toLowerCase(); return s.normalize ? s.normalize('NFKC') : s; }
  function plain(a) { return (a || []).map(function (s) { return s.replace(/^```[^\n]*\n?/, '').replace(/\n?```$/, '').replace(/^(## |>|- |\d+\.\s)/, ''); }).join(' '); }
  var KIND = [['', '全部'], ['post', '文章'], ['folio', '作品集'], ['open', '开源项目'], ['desk', '在线工具']];
  var all_ = POSTS.map(function (p) { return { id: p.id, kind: ['post'], t: p.t, lead: p.lead || '', side: p.date.replace(/-/g, '.'), src: p.source || '归档', tags: p.tags || [], u: '#/' + (p.year === 2026 ? 'essays' : 'keep') + '/' + p.id, c: p.year === 2026 ? '#5B6A58' : '#18424D', post: p,
    body: function () { return p.locked ? (opt.unlock && opt.unlock.isOpen(p.id) ? plain(opt.unlock.data(p.id).p) : '') : plain(p.p) + ' ' + (p.note || ''); } }; // 没解锁的那篇只认标题和标签，不露正文
  }).concat(P.map(function (p) {
    var k = []; if (p.kind === 'portfolio') k.push('folio'); if (p.kind !== 'portfolio' || /开源/.test(p.badge || '')) k.push('open');
    var text = [p.m].concat((p.sections || []).map(function (s) { return s.h + ' ' + s.p; }), (p.links || []).map(function (l) { return l.t + ' ' + l.u; })).filter(Boolean).join(' '); // 链接的字和地址也能搜到
    return { id: p.id, kind: k, t: p.cn, alias: p.n || '', lead: p.d || '', side: p.y || '', src: k[0] === 'folio' ? '作品集' : '开源项目', tags: String(p.l || '').split(/\s*\/\s*/).filter(Boolean), u: '#/' + p.g + '/' + p.id, c: p.g === 'sys' ? '#1E201F' : '#A9421F', body: function () { return text; } };
  })).concat((opt.desk ? [opt.desk].concat(opt.desk.tools) : []).map(function (t) { // 在线工具：点了直接去，路上照样过中转页
    return { id: 'desk-' + t.host, kind: ['desk'], out: true, t: t.t, lead: t.d, side: t.host, src: '工具桌', tags: t.k ? [t.k] : [], u: t.u, c: t.c, body: function () { return t.u; } };
  }));
  var tags = []; all_.forEach(function (e) { e.tags.forEach(function (t) { var h = tags.filter(function (q) { return q.t === t; })[0]; if (h) { h.n++; e.kind.forEach(function (k) { h.k[k] = 1; }); } else { h = { t: t, n: 1, k: {} }; e.kind.forEach(function (k) { h.k[k] = 1; }); tags.push(h); } }); }); tags.sort(function (a, b) { return b.n - a.n; });

  var box = document.createElement('div'); box.className = 'seek'; box.hidden = true;
  box.innerHTML = '<div class="seek-veil"></div><div class="seek-card" role="dialog" aria-modal="true" aria-label="全站搜索"><div class="seek-kinds" role="group" aria-label="范围">' + KIND.map(function (k) { return '<button type="button" data-kind="' + k[0] + '" aria-pressed="' + !k[0] + '">' + k[1] + '<sup>' + all_.filter(function (e) { return !k[0] || e.kind.indexOf(k[0]) > -1; }).length + '</sup></button>'; }).join('') + '</div>' +
    '<div class="seek-sheet"><div class="seek-box"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 4a6.500 6.500 0 1 0 0 13a6.500 6.500 0 0 0 0-13zM15.300 15.300L20 20"/></svg><input type="text" inputmode="search" enterkeyhint="go" autocomplete="off" autocapitalize="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="seek-list" aria-label="搜文章和项目" placeholder="标题、正文、技术栈，都能搜"><output class="seek-n" aria-live="polite"></output><button type="button" class="seek-x" aria-label="收起搜索"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button></div>' +
    '<div class="seek-tags" role="group" aria-label="标签"></div><ul class="seek-list" id="seek-list" role="listbox" aria-label="结果"></ul><p class="seek-none" hidden></p><p class="seek-foot" aria-hidden="true"><kbd>上下键</kbd>选<kbd>回车</kbd>打开<kbd>Esc</kbd>收起</p></div></div>';
  document.body.append(box);
  function $(s) { return box.querySelector(s); }
  var card = $('.seek-card'), veil = $('.seek-veil'), input = $('input'), list = $('.seek-list'), tagBox = $('.seek-tags');
  var sp = Spring(0, .36, function (v) { var k = Math.max(0, Math.min(1, v)); card.style.transform = v >= 1 ? '' : 'translate3d(0,' + ((1 - v) * -46).toFixed(2) + 'px,0) rotateX(' + ((1 - v) * -16).toFixed(2) + 'deg)'; card.style.opacity = Math.min(1, k * 1.8).toFixed(3); veil.style.opacity = k.toFixed(3); });

  function hits(s, terms) { var low = s.toLowerCase(), h = []; if (low.length !== s.length) return h; terms.forEach(function (t) { var p = -1; while ((p = low.indexOf(t, p + 1)) > -1) for (var j = 0; j < t.length; j++) h[p + j] = 1; }); return h; }
  function lit(s, terms) { var h = hits(s, terms), out = '', i = 0; while (i < s.length) { var j = i, on = !!h[i]; while (j < s.length && !!h[j] === on) j++; out += on ? '<mark>' + esc(s.slice(i, j)) + '</mark>' : esc(s.slice(i, j)); i = j; } return out; }
  function clip(s, terms) { // 正文里命中的那一句，前后各留一点
    var low = s.toLowerCase(), p = -1; terms.some(function (t) { p = low.indexOf(t); return p > -1; }); if (p < 0) return ''; var a = Math.max(0, p - 22), b = Math.min(s.length, p + 62); return (a ? '…' : '') + s.slice(a, b) + (b < s.length ? '…' : '');
  }
  function sift() {
    var terms = norm(input.value).split(/\s+/).filter(Boolean), out = [];
    all_.forEach(function (e, i) {
      if (kind && e.kind.indexOf(kind) < 0 || tag && e.tags.indexOf(tag) < 0) return; var t = norm(e.t + ' ' + (e.alias || '')), g = norm(e.tags.join(' ') + ' ' + e.src + ' ' + e.side), l = norm(e.lead), body = e.body(), b = norm(body), score = 0, deep = false;
      if (!terms.every(function (q) { var k = t.indexOf(q) > -1 ? 100 : g.indexOf(q) > -1 ? 40 : l.indexOf(q) > -1 ? 20 : b.indexOf(q) > -1 ? 8 : 0; if (k === 8) deep = true; score += k; return k; })) return;
      out.push({ e: e, i: i, s: score, deep: deep, snip: deep ? clip(body, terms.filter(function (q) { return b.indexOf(q) > -1 && (t + g + l).indexOf(q) < 0; })) : '' });
    });
    if (terms.length) out.sort(function (a, b) { return b.s - a.s || a.i - b.i; });
    list.innerHTML = out.map(function (r, i) {
      var e = r.e; return '<li role="option" id="seek-' + i + '" aria-selected="false"><a href="' + e.u + '"' + (e.out ? ' target="_blank" rel="noopener"' : '') + ' tabindex="-1" data-i="' + i + '" style="--k:' + e.c + '"><i class="seek-chip" aria-hidden="true"></i><span class="seek-main"><strong>' + lit(e.t, terms) + '</strong><span class="seek-say">' + lit(r.snip || e.lead, terms) + '</span><small><span>' + esc(e.src) + '</span>' + (e.side ? '<span>' + lit(e.side, terms) + '</span>' : '') + e.tags.map(function (t) { return '<span class="chip dark">' + lit(t, terms) + '</span>'; }).join('') + (e.post && e.post.locked ? '<span>口令解锁</span>' : '') + '</small></span></a></li>';
    }).join('');
    rows = out; list.scrollTop = 0; $('.seek-n').textContent = out.length + ' 条'; var none = $('.seek-none'); none.hidden = !!out.length; if (!out.length) none.textContent = '没找到' + (input.value.trim() ? '「' + input.value.trim() + '」' : '') + '，换个词，或者放宽标签试试。';
    choose(out.length ? 0 : -1, true);
  }
  function choose(i, quiet) {
    var o = list.children[at]; if (o) { o.classList.remove('at'); o.setAttribute('aria-selected', 'false'); } at = i; o = list.children[i]; if (!o) { input.removeAttribute('aria-activedescendant'); return; } o.classList.add('at'); o.setAttribute('aria-selected', 'true'); input.setAttribute('aria-activedescendant', o.id);
    if (!quiet) { var t = o.offsetTop, b = t + o.offsetHeight; if (t < list.scrollTop) list.scrollTop = t; else if (b > list.scrollTop + list.clientHeight) list.scrollTop = b - list.clientHeight; }
  }
  function drawTags() { var can = tags.filter(function (t) { return !kind || t.k[kind]; }), n = more ? can.length : 9, show = can.slice(0, n); if (tag && !show.some(function (t) { return t.t === tag; })) show.push(can.filter(function (t) { return t.t === tag; })[0] || { t: tag, n: 0 }); tagBox.innerHTML = show.map(function (t) { return '<button type="button" data-tag="' + esc(t.t) + '" aria-pressed="' + (t.t === tag) + '">' + esc(t.t) + '</button>'; }).join('') + (can.length > 9 ? '<button type="button" class="seek-more" aria-expanded="' + more + '">' + (more ? '收起' : '全部 ' + can.length + ' 个标签') + '</button>' : ''); }
  function show(o) {
    if (open) return; open = true; back = document.activeElement; tag = o && o.tag || ''; kind = ''; more = false; input.value = ''; paintKind(); drawTags(); sift(); box.hidden = false; box.inert = false; sp.response = .36; sp.go(1); input.focus({ preventScroll: true });
  }
  function hide(gone) { if (!open) return; open = false; box.inert = true; sp.response = .26; sp.go(0, function () { if (!open) box.hidden = true; }); if (!gone && back && back.isConnected) back.focus({ preventScroll: true, focusVisible: false }); back = null; }
  function paintKind() { [].forEach.call(box.querySelectorAll('[data-kind]'), function (b) { b.setAttribute('aria-pressed', b.dataset.kind === kind); }); }
  function visit(i) { var r = rows[i]; if (!r) return; wish = { id: r.e.id, terms: norm(input.value).split(/\s+/).filter(Boolean), deep: r.deep }; hide(true); if (location.hash === r.e.u) opt.same(); else opt.go(r.e.u); }

  box.addEventListener('click', function (e) {
    var a = e.target.closest('a'), b = e.target.closest('button'); if (a) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; if (rows[+a.dataset.i].e.out) { hide(); return; } e.preventDefault(); e.stopPropagation(); return visit(+a.dataset.i); }
    if (!b) { if (e.target === veil) hide(); return; }
    if (b.dataset.kind != null) { kind = b.dataset.kind; if (tag && kind && !tags.some(function (t) { return t.t === tag && t.k[kind]; })) tag = ''; paintKind(); drawTags(); sift(); }
    else if (b.dataset.tag != null) { tag = tag === b.dataset.tag ? '' : b.dataset.tag; drawTags(); sift(); } else if (b.classList.contains('seek-more')) { more = !more; drawTags(); } else if (b.classList.contains('seek-x')) return hide();
    if (!opt.touch) input.focus({ preventScroll: true });
  });
  list.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var li = e.target.closest('li'); if (li && !li.classList.contains('at')) choose([].indexOf.call(list.children, li), true); });
  input.addEventListener('input', sift);
  box.addEventListener('wheel', function (e) { if (!e.target.closest('.seek-list')) e.preventDefault(); }, { passive: false });
  // 开着的时候键盘归它：不然 Esc 会顺手退回上一页，左右键会翻文章
  addEventListener('keydown', function (e) {
    var k = e.key, typing = e.target.closest && e.target.closest('input, textarea, [contenteditable]');
    if (!open) {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && (k === 'k' || k === 'K')) { e.preventDefault(); e.stopPropagation(); show(); }
      else if (k === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey && !opt.local()) { e.preventDefault(); e.stopPropagation(); show(); } return;
    }
    e.stopPropagation(); if (e.isComposing || e.keyCode === 229) return;
    if (k === 'Escape') { e.preventDefault(); if (input.value) { input.value = ''; sift(); } else hide(); }
    else if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); if (rows.length) choose((at + (k === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length); }
    else if (k === 'Enter' && e.target === input) { e.preventDefault(); if (rows[at] && rows[at].e.out) list.children[at].querySelector('a').click(); else visit(at); }
    else if ((e.metaKey || e.ctrlKey) && (k === 'k' || k === 'K')) { e.preventDefault(); hide(); }
    else if (k === 'Tab') { var f = [].slice.call(box.querySelectorAll('button, input')), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
  }, true);
  document.addEventListener('click', function (e) { if (e.target.closest('[data-seek]')) show(); });

  /* 到了那一页：把搜的字垫上黄；命中的是正文，就直接带到那一句。只标记、不改网页里的字 */
  var HL = window.CSS && CSS.highlights && window.Highlight;
  function clear() { if (HL) CSS.highlights.delete('seek'); }
  function landed(el, sc, x, quick) {
    clear(); var w = wish; wish = null; if (!w || !x || x.id !== w.id || !w.terms.length) return; var art = el.querySelector('article'); if (!art) return;
    setTimeout(function () {
      if (!art.isConnected) return; var walk = document.createTreeWalker(art, 4), n, found = [], body = art.querySelector('.body'), first = null;
      while ((n = walk.nextNode())) { if (n.parentNode.closest('.toc, .beside')) continue; var low = n.data.toLowerCase(); if (low.length !== n.data.length) continue; w.terms.forEach(function (t) { var p = -1; while ((p = low.indexOf(t, p + 1)) > -1) { var r = document.createRange(); r.setStart(n, p); r.setEnd(n, p + t.length); found.push(r); if (!first && body && body.contains(n)) first = r; } }); }
      if (HL && found.length) CSS.highlights.set('seek', new (Function.prototype.bind.apply(Highlight, [null].concat(found)))());
      if (w.deep && first) { var y = sc.scrollTop + first.getBoundingClientRect().top - innerHeight * .38; if (y > 40) sc.scrollTo({ top: y, behavior: still.matches ? 'auto' : 'smooth' }); }
    }, quick || still.matches ? 80 : 700);
  }
  return { show: show, hide: hide, landed: landed, clear: clear, get open() { return open; }, get size() { return all_.length; }, entries: all_ };
};
