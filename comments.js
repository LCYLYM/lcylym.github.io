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

  function safeUrl(raw) {
    if (!raw || typeof raw !== 'string') return null;
    if (window.Out && Out.check) return Out.check(raw);
    if (!/^https?:\/\//i.test(raw)) return null;
    try { var u = new URL(raw); return (u.protocol === 'http:' || u.protocol === 'https:') ? u : null; } catch (e) { return null; }
  }
  function linkHTML(raw, label, cls) {
    var u = safeUrl(raw); if (!u) return esc(label || raw);
    var at = location.hash.replace(/^#\/?/, '');
    var href = (window.Out && Out.relay) ? Out.relay(u, at) : u.href;
    return '<a class="' + esc(cls || 'talk-link') + '" href="' + esc(href) + '" data-out-href="' + esc(u.href) + '" target="_blank" rel="noopener noreferrer">' + esc(label || raw) + '</a>';
  }
  function shortHost(raw) {
    var u = safeUrl(raw); if (!u) return '';
    return u.hostname.replace(/^www\./i, '');
  }
  function richTextHTML(raw) {
    var s = String(raw == null ? '' : raw), re = /https?:\/\/[^\s<>"'）\)]+/gi, out = '', last = 0, m;
    while ((m = re.exec(s)) !== null) {
      out += esc(s.slice(last, m.index)).replace(/\n/g, '<br>');
      var hit = m[0], tail = '', t = hit.match(/[.,;，。；、!?！？]+$/);
      if (t) { tail = t[0]; hit = hit.slice(0, -tail.length); }
      out += linkHTML(hit, hit, 'talk-link') + esc(tail);
      last = re.lastIndex;
    }
    out += esc(s.slice(last)).replace(/\n/g, '<br>');
    return out;
  }
  // 旧评论的正文。申请友链的多半写成「名称：…」一行一样，前面那几个字调淡，字一个不改
  function oldTextHTML(raw) {
    return String(raw == null ? '' : raw).split('\n').map(function (l) {
      var m = l.match(/^(\s*[^\s:：，。,.!！?？\/]{1,10}\s*[:：])(?!\/\/)(\s*\S[\s\S]*)$/);
      return '<span class="ln">' + (m ? '<i class="lk">' + esc(m[1]) + '</i>' + richTextHTML(m[2]) : richTextHTML(l) || '&nbsp;') + '</span>';
    }).join('');
  }
  function oldItemHTML(m, root) { // root：这一串的楼主；自己就是楼主时不传
    var host = m.siteUrl ? shortHost(m.siteUrl) : '', cls = 'old-say' + (m.isAuthor ? ' mine' : '') + (root ? ' is-reply' : '');
    var face = m.isAuthor ? '<i class="talk-stamp" aria-hidden="true">生</i>' : window.Postage ? Postage.html(m.author, '', 'talk-post-stamp') : '<i class="talk-stamp" aria-hidden="true"></i>';
    var rep = m.replyNote ? '<em class="talk-reply-note">' + esc(m.replyNote) + '</em>' : root && m.replyTo && m.parentId !== root.id ? '<em class="talk-reply-to">回复 ' + esc(m.replyTo) + '</em>' : ''; // 直接回楼主的，线已经连着了，不再写一遍
    return '<div id="' + esc(m.id) + '" class="' + cls + '">' + face + '<p class="talk-by"><b>' + esc(m.author) + '</b>' + (m.isAuthor ? '<em class="old-role">' + esc(m.role) + '</em>' : '') + rep + (host ? linkHTML(m.siteUrl, host, 'talk-site') : '') +
      '<time datetime="' + esc(m.date.replace(' ', 'T')) + '" title="' + esc(m.date.replace(/-/g, '.')) + '">' + esc(m.date.split(' ')[0].replace(/-/g, '.')) + '</time></p><div class="talk-text">' + oldTextHTML(m.text) + '</div></div>';
  }
  function groupThreads(items) {
    var byId = {}, threads = [], rootOf = {};
    items.forEach(function (m) { byId[m.id] = m; });
    function findRoot(m) {
      if (rootOf[m.id]) return rootOf[m.id];
      var cur = m, guard = 0;
      while (cur.parentId && byId[cur.parentId] && guard < 12) { cur = byId[cur.parentId]; guard++; }
      rootOf[m.id] = cur.id;
      return cur.id;
    }
    var map = {};
    items.forEach(function (m) {
      var rid = findRoot(m);
      if (!map[rid]) { map[rid] = { root: byId[rid], replies: [] }; threads.push(map[rid]); }
      if (m.id !== rid) map[rid].replies.push(m);
    });
    return threads;
  }
  // 一串对话一张信笺，按楼主开口的年份分段；太长就先露五张，剩下的叠在底下
  function oldHTML(o) {
    var items = o.items || [], threads = groupThreads(items), limit = o.collapseAfter || 5, fold = threads.length > limit || items.length > 6, head = fold ? threads.slice(0, limit) : threads, rest = fold ? threads.slice(limit) : [];
    var name = String(o.label).split(' · '), left = rest.reduce(function (n, th) { return n + 1 + th.replies.length; }, 0), years = [], seen = '', faces = [];
    function yearOf(th) { return th.root.date.slice(0, 4); }
    threads.forEach(function (th) { var y = yearOf(th), q = years[years.length - 1]; if (!q || q.y !== y) years.push(q = { y: y, n: 0 }); q.n += 1 + th.replies.length; });
    items.forEach(function (m) { if (!m.isAuthor && faces.indexOf(m.author) < 0) faces.push(m.author); });
    function slip(th) {
      return '<li class="talk-thread"><article class="old-slip">' + oldItemHTML(th.root) + (th.replies.length ? '<ol class="talk-replies">' + th.replies.map(function (m) { return '<li>' + oldItemHTML(m, th.root) + '</li>'; }).join('') + '</ol>' : '') + '</article></li>';
    }
    function run(list) { // 换了一年，就插一枚年份签
      var out = '', on = false; list.forEach(function (th) { var y = yearOf(th); if (y !== seen || !on) { if (on) out += '</ol>'; if (y !== seen && years.length > 1) out += '<h4 class="old-year" data-y="' + y + '"><b>' + y + '</b></h4>'; out += '<ol class="talk-old-list">'; seen = y; on = true; } out += slip(th); });
      return out + (on ? '</ol>' : '');
    }
    return '<section class="talk-old' + (rest.length ? ' has-more' : '') + '" aria-label="' + esc(o.label) + '，只读"><header class="old-head"><h3>' + esc(name[0]) + '<small>' + (years.length > 1 ? items.length + ' 条，' : name[1] ? esc(name[1]) + '，' : '') + '只读</small></h3>' +
      (faces.length > 5 ? '<p class="old-faces" aria-hidden="true">' + faces.slice(0, 7).map(function (n) { return window.Postage ? Postage.html(n) : ''; }).join('') + '</p>' : '') +
      (years.length > 1 ? '<p class="old-years">' + years.map(function (q) { return '<button type="button" class="old-go" data-y="' + q.y + '" aria-label="翻到 ' + q.y + ' 年，' + q.n + ' 条"><b>' + q.y + '</b><i style="--w:' + (q.n / items.length).toFixed(3) + '"></i></button>'; }).join('') + '</p>' : '') +
      '</header><div class="old-body">' + run(head) +
      (rest.length ? '<div class="talk-old-rest" hidden>' + run(rest) + '</div><button class="talk-old-toggle" type="button" aria-expanded="false" data-rest="' + left + '"><i class="old-pile" aria-hidden="true"><u></u><u></u><u></u></i><span>展开其余 ' + left + ' 条</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6l7 4 7-4M5 12l7 4 7-4M5 18l7 4 7-4"/></svg></button>' : '') + '</div></section>';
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
    P.click = function (e) {
      var tog = e.target.closest('.talk-old-toggle');
      if (tog) return toggleOld(P, tog);
      var yr = e.target.closest('.old-go'); if (yr) return goYear(P, yr);
      if (e.target.closest('.talk-fold')) fold(P);
      else if (e.target.closest('.talk-again')) mount(P);
      var b = e.target.closest('.talk-mail'); if (b && opt.mail) { b.classList.add('open'); opt.mail(b); setTimeout(function () { b.classList.remove('open'); }, 1600); } // 信封里折着一只纸飞机
    };
    root.addEventListener('click', P.click);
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
    P.note.innerHTML = '<button class="talk-mail" type="button" aria-label="拆开这封信"><svg viewBox="0 0 88 60" aria-hidden="true"><path class="d" d="M4 12l41-24L82 8z"/><path class="a" d="M4 12l78-4 2 44-79 4z"/><path class="b" d="M4 12l41 25L82 8"/><path class="c" d="M60 40l9-2 3 8-10 3z"/></svg></button><div><p><b>' + (lost ? '评论没连上' : '评论在线上那份里') + '</b>' + (lost ? 'Giscus 或 GitHub 这会儿到不了，正文不受影响。' : '打开 syal.site，用 GitHub 登录就能写。') + '</p><p class="talk-acts">' + (lost ? '<button class="talk-again" type="button">再试一次</button>' : '') + '<a href="' + BOARD + '" target="_blank" rel="noopener" title="' + SET.repo + '">去 GitHub Discussions 看</a></p></div>';
    P.note.hidden = false; state(P, why); if (!lost) return;
    if (!P.again) { P.again = function () { if (page === P && !P.seen) mount(P); }; addEventListener('online', P.again); }
  }

  /* ---------- 旧留言：像一册手风琴，一折折翻下来，再一折折叠回去 ---------- */
  var FLAT = { transform: 'none', opacity: 1 };
  function toggleOld(P, btn, year) {
    var box = btn.closest('.talk-old'), rest = box && $('.talk-old-rest', box), open = rest && rest.hidden, sc = P.sc; if (!rest || P.bend) return;
    function label() { box.toggleAttribute('data-old-open', open); btn.setAttribute('aria-expanded', open); $('span', btn).textContent = open ? '收起' : '展开其余 ' + btn.dataset.rest + ' 条'; }
    function seen() { var h = sc.clientHeight; return [].filter.call(rest.querySelectorAll('.old-slip, .old-year'), function (n) { var r = n.getBoundingClientRect(); return r.bottom > 0 && r.top < h * 1.2; }); }
    if (open) {
      rest.hidden = false; label(); if (year) return; if (still.matches) return;
      var full = rest.offsetHeight, far = Math.min(full, sc.clientHeight * 1.15); // 屏幕外面那截不用演
      P.bend = rest.animate([{ height: '0px' }, { height: far + 'px' }], { duration: 820, easing: 'cubic-bezier(.32,.12,.2,1)' }); rest.classList.add('bending');
      seen().slice(0, 9).forEach(function (n, i) { var d = i % 2 ? 1 : -1; n.animate([{ transform: 'rotateX(' + d * 84 + 'deg)', opacity: 0, filter: 'brightness(.72)', easing: 'linear' }, { transform: 'rotateX(' + d * 74 + 'deg)', opacity: 1, filter: 'brightness(.78)', offset: .14, easing: 'cubic-bezier(.4,.1,.3,1)' }, { transform: 'rotateX(' + d * -6 + 'deg)', opacity: 1, filter: 'brightness(1.01)', offset: .74, easing: 'ease-in-out' }, { transform: 'none', opacity: 1, filter: 'none' }], { duration: 720, delay: i * 74, fill: 'backwards' }); });
      P.bend.onfinish = P.bend.oncancel = function () { P.bend = null; rest.classList.remove('bending'); };
      return;
    }
    function shut() { // 叠好以后，把人带回这叠纸跟前
      P.bend = null; rest.hidden = true; label(); var r = btn.getBoundingClientRect(), y = sc.clientHeight * .6; if (r.top < 120 || r.top > sc.clientHeight - 90) sc.scrollTop += r.top - y;
      if (!still.matches) btn.animate([{ transform: 'translateY(-16px)' }, { transform: 'translateY(4px)', offset: .55 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
    }
    if (still.matches) return shut();
    var list = seen(), n = list.length; list.forEach(function (el, i) { el.animate([FLAT, { transform: 'rotateX(' + (i % 2 ? 82 : -82) + 'deg)', opacity: 0 }], { duration: 230, delay: (n - 1 - i) * 26, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }); });
    P.bend = { cancel: shut }; setTimeout(function () { list.forEach(function (el) { el.getAnimations().forEach(function (a) { a.cancel(); }); }); if (P.bend) shut(); }, 240 + n * 26);
  }
  function goYear(P, b) {
    var box = b.closest('.talk-old'), at = $('.old-year[data-y="' + b.dataset.y + '"]', box), tog = $('.talk-old-toggle', box); if (!at) return;
    if (at.closest('[hidden]')) toggleOld(P, tog, true);
    var top = P.sc.scrollTop + at.getBoundingClientRect().top - (matchMedia('(max-width: 860px)').matches ? 76 : 104); P.sc.scrollTo({ top: top, behavior: still.matches ? 'auto' : 'smooth' });
    if (!still.matches) $('b', at).animate([{ transform: 'none' }, { transform: 'translateY(-9px) rotate(-3deg)', offset: .4 }, { transform: 'none' }], { duration: 560, delay: 380, easing: 'cubic-bezier(.3,.6,.2,1.2)' });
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
