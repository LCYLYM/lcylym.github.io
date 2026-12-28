/* 评论：页尾夹的一张回信纸，里面是真的 Giscus（GitHub Discussions）。
   没有用官方的 client.js：它每次都往 window 上挂一个摘不掉的 message 监听，登录回来还会把地址里 # 后面那段抹掉，
   这个站靠 # 换页，两样都受不了。这里按同样的参数自己建同一个 iframe，进页挂上，离页拆干净。
   只在 syal.site 上连 Giscus；双击打开、本机服务、断网时，换成一张说明纸，绝不摆假评论。 */
window.Talk = function (opt) {
  var still = opt.still, esc = opt.esc, OLD = window.COMMENTS_ARCHIVE || {}, HOST = 'https://giscus.app', KEY = 'giscus-session', WAIT = 12000;
  var LIVE = location.protocol === 'https:' && /^(www\.)?syal\.site$/.test(location.hostname);
  var SET = { repo: 'LCYLYM/lcylym.github.io', repoId: 'R_kgDOQeBtbg', category: 'General', categoryId: 'DIC_kwDOQeBtbs4CzIBq', mapping: 'specific', strict: '1', reactionsEnabled: '1', emitMetadata: '1', theme: 'https://syal.site/giscus-theme.css', lang: 'zh-CN', loading: 'lazy' };
  var BOARD = 'https://github.com/' + SET.repo + '/discussions';
  var SAY = { post: '读完说两句', project: '想问的、想提的，写这儿', about: '来打个招呼', links: '路过留个话，换链接也写这儿' };
  var page = null, folded = false, back = false; // folded：折起来以后，这一趟里翻到别的页也先折着
  var $ = function (s, r) { return r.querySelector(s); };

  function store(v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(KEY)) || ''; if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch (e) {} return ''; }
  // 从 GitHub 登录回来，地址里带着 ?giscus=…：收好，再从地址栏拿掉，# 后面的页面留着
  (function () {
    var q = new URLSearchParams(location.search), s = q.get('giscus'); if (!s) return;
    if (LIVE) { store(s); back = true; } q.delete('giscus'); q = q.toString(); history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + location.hash);
  })();

  function kindOf(id, x) { return x ? (id === 'essays' || id === 'keep' ? 'post' : 'project') : id; }
  function termOf(id, x) { return x ? kindOf(id, x) + ':' + x.id : 'page:' + id; } // 同一篇从随笔或归档进来，都是同一个 term
  function has(id, x) { return !!x || id === 'about' || id === 'links'; }
  function dash(k) { return k.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }); }

  function oldHTML(o) {
    return '<section class="talk-old" aria-label="' + esc(o.label) + '，只读"><h3>' + esc(o.label) + '<small>只读</small></h3><ol>' + o.items.map(function (m) {
      return '<li id="' + esc(m.id) + '"' + (m.isAuthor ? ' class="mine"' : '') + '><i class="talk-stamp" aria-hidden="true">' + (m.isAuthor ? '生' : '') + '</i><p class="talk-by"><b>' + esc(m.author) + '</b>' + (m.isAuthor ? '<em>' + esc(m.role) + '</em>' : '') + '<time datetime="' + esc(m.date.replace(' ', 'T')) + '">' + esc(m.date.replace(/-/g, '.')) + '</time></p><p class="talk-text">' + esc(m.text) + '</p></li>';
    }).join('') + '</ol></section>';
  }
  function html(id, x) {
    if (!has(id, x)) return ''; var kind = kindOf(id, x), term = termOf(id, x), old = OLD[term];
    var data = Object.keys(SET).map(function (k) { return ' data-' + dash(k) + '="' + esc(SET[k]) + '"'; }).join('');
    return '<section class="post-comments talk talk-' + kind + '" aria-label="评论" data-state="idle"' + (folded ? ' data-folded' : '') + '>' + (old ? oldHTML(old) : '') +
      '<header class="talk-head"><h3>' + SAY[kind] + '</h3><p class="talk-n" role="status"></p><button class="talk-fold" type="button" aria-expanded="' + !folded + '" aria-label="' + (folded ? '展开评论' : '折起评论') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14.500l6-6 6 6"/></svg></button></header>' +
      '<div class="talk-sheet"><div class="talk-in"><div class="giscus"' + data + ' data-term="' + esc(term) + '"></div><div class="talk-lines" aria-hidden="true"><i></i><i></i><i></i></div><div class="talk-note" hidden></div></div></div></section>';
  }

  /* ---------- 挂上、拆掉 ---------- */
  function enter(el, sc, id, x, quick) {
    leave(); var root = $('.post-comments', el); if (!root) return; if ($('.lock-card', el)) { root.remove(); return; } // 信封没拆开，不露评论
    var P = page = { root: root, sc: sc, box: $('.giscus', root), n: $('.talk-n', root), note: $('.talk-note', root), sheet: $('.talk-sheet', root), fold: $('.talk-fold', root), route: location.hash, frame: null, seen: false };
    if (id === 'links') { P.over = new IntersectionObserver(function (es) { sc.classList.toggle('talking', es[es.length - 1].isIntersecting); }, { root: sc, rootMargin: '0px 0px -72% 0px' }); P.over.observe(root); } // 翻到留言这儿，找人的细栏先收上去
    P.click = function (e) { if (e.target.closest('.talk-fold')) fold(P); else if (e.target.closest('.talk-again')) mount(P); }; root.addEventListener('click', P.click);
    state(P, 'idle'); P.n.textContent = ''; root.removeAttribute('data-some'); if (root.hasAttribute('data-folded') !== folded) show(P);
    P.t = setTimeout(function () { // 等纸铺开、字站稳了再说，不跟换页抢
      if (page !== P) return;
      if (back) { back = false; if (folded) fold(P); sc.scrollTo({ top: sc.scrollTop + $('.talk-head', root).getBoundingClientRect().top - 118, behavior: still.matches ? 'auto' : 'smooth' }); } // 登录回来，直接带到刚才要写字的地方
      P.eye = new IntersectionObserver(function (es) { if (!es[es.length - 1].isIntersecting || folded) return; P.eye.disconnect(); P.eye = null; mount(P); }, { root: sc, rootMargin: '600px 0px' }); P.eye.observe(P.sheet);
    }, still.matches || quick ? 80 : 560);
  }
  function drop(P) { // 只拆 iframe 和听消息的那只耳朵
    clearTimeout(P.late); if (P.hear) removeEventListener('message', P.hear); if (P.frame) P.frame.remove(); P.hear = P.frame = null; P.seen = false;
    if (P.again) { removeEventListener('online', P.again); P.again = null; }
  }
  function leave() {
    var P = page; if (!P) return; page = null; clearTimeout(P.t); if (P.eye) P.eye.disconnect(); if (P.over) { P.over.disconnect(); P.sc.classList.remove('talking'); } if (P.anim) P.anim.cancel();
    if (P.frame) P.box.style.minHeight = P.box.offsetHeight + 'px'; // 这页还要淡出一小会儿，高度先撑着，别突然塌下去
    drop(P); P.root.removeEventListener('click', P.click);
  }

  function mount(P) {
    drop(P); P.box.style.minHeight = '';
    if (!LIVE) return note(P, 'away'); if (navigator.onLine === false) return note(P, 'lost');
    state(P, 'wait'); P.note.hidden = true;
    var d = P.box.dataset, here = location.origin + '/' + P.route, f = P.frame = document.createElement('iframe');
    // origin 是登录后回来的地址，带上 #，才能回到这一页；backLink 会写进自动建的那条 Discussion
    f.src = HOST + '/' + d.lang + '/widget?' + new URLSearchParams({ origin: here, session: store(), theme: d.theme, reactionsEnabled: d.reactionsEnabled, emitMetadata: d.emitMetadata, inputPosition: 'bottom', repo: d.repo, repoId: d.repoId, category: d.category, categoryId: d.categoryId, strict: d.strict, description: document.title, backLink: here, term: d.term });
    f.className = 'giscus-frame'; f.title = '评论'; f.setAttribute('scrolling', 'no'); f.setAttribute('allow', 'clipboard-write');
    P.hear = function (e) { if (e.origin === HOST && P.frame && e.source === P.frame.contentWindow && e.data && typeof e.data === 'object' && e.data.giscus) heard(P, e.data.giscus); };
    addEventListener('message', P.hear); P.late = setTimeout(function () { if (!P.seen) note(P, 'lost'); }, WAIT); P.box.append(f);
  }
  function heard(P, m) {
    if (m.resizeHeight) { P.frame.style.height = m.resizeHeight + 'px'; if (m.resizeHeight > 100) ready(P); } // 还在转圈时只有几十像素高
    if (m.signOut) { store(''); return mount(P); }
    if (m.discussion) { var n = (m.discussion.totalCommentCount || 0) + (m.discussion.totalReplyCount || 0); P.n.textContent = n ? n + ' 条' : '还没有人写'; P.root.toggleAttribute('data-some', n > 0); ready(P); }
    if (m.error) {
      if (/Bad credentials|Invalid state value|State has expired/.test(m.error)) { if (store()) { store(''); mount(P); } return; } // 登录过期了，按没登录重来
      if (/Discussion not found/.test(m.error)) { P.n.textContent = '还没有人写'; return; } // 第一个人写的时候，那边会自己建好
      if (/rate limit/i.test(m.error)) { P.n.textContent = '看的人多，登录后再看'; return ready(P); }
      note(P, 'lost');
    }
  }
  function ready(P) { if (P.seen) return; P.seen = true; clearTimeout(P.late); P.note.hidden = true; state(P, 'on'); }
  function state(P, s) { P.root.dataset.state = s; }

  // 连不上时的那张纸：away 是本来就不在线上，lost 是在线上但没连通
  function note(P, why) {
    var lost = why === 'lost'; if (lost && !P.seen && P.frame) clearTimeout(P.late); // iframe 先留着，晚到也认
    P.note.innerHTML = '<svg viewBox="0 0 88 60" aria-hidden="true"><path class="a" d="M4 12l78-4 2 44-79 4z"/><path class="b" d="M4 12l41 25L82 8"/><path class="c" d="M60 40l9-2 3 8-10 3z"/></svg><div><p><b>' + (lost ? '评论没连上' : '评论在线上那份里') + '</b>' + (lost ? 'Giscus 或 GitHub 这会儿到不了，正文不受影响。' : '打开 syal.site，用 GitHub 登录就能写。') + '</p><p class="talk-acts">' + (lost ? '<button class="talk-again" type="button">再试一次</button>' : '') + '<a href="' + BOARD + '" target="_blank" rel="noopener" title="' + SET.repo + '">去 GitHub Discussions 看</a></p></div>';
    P.note.hidden = false; state(P, why); if (!lost) return;
    if (!P.again) { P.again = function () { if (page === P && !P.seen) mount(P); }; addEventListener('online', P.again); }
  }

  function show(P) { P.root.toggleAttribute('data-folded', folded); P.fold.setAttribute('aria-expanded', !folded); P.fold.setAttribute('aria-label', folded ? '展开评论' : '折起评论'); P.sheet.firstElementChild.inert = folded; }

  /* ---------- 折起来：纸往上合成薄薄一叠 ---------- */
  function fold(P) {
    var s = P.sheet, a = s.offsetHeight, b, inn = s.firstElementChild; if (P.anim) P.anim.cancel(); folded = !folded; show(P);
    if (!folded && !P.frame && P.root.dataset.state === 'idle') { if (P.eye) { P.eye.disconnect(); P.eye = null; } mount(P); }
    b = s.offsetHeight; if (still.matches) return;
    var o = { duration: 460, easing: 'cubic-bezier(.32,.72,0,1)' }, shut = { transform: 'rotateX(-64deg)', opacity: 0 }, flat = { transform: 'none', opacity: 1 };
    P.anim = s.animate([{ height: a + 'px' }, { height: b + 'px' }], o); inn.animate(folded ? [flat, shut] : [shut, flat], o);
  }

  return { html: html, enter: enter, leave: leave, get page() { return page; } };
};
