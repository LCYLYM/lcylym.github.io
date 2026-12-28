/* 去别的站：所有外链先到 go.html 走一段，再过去。
   只认 http 和 https；自动倒计时只给本站自己列出来的网址，别人拼一个陌生地址挂在 go.html 后面，不会被悄悄带走。 */
(function () {
  function check(raw) { // 过得了才给一个解析好的地址，过不了一律 null
    if (typeof raw !== 'string' || raw.length > 2048 || !/^https?:\/\//i.test(raw) || /[\u0000-\u0020\u007f\\]/.test(raw)) return null;
    var u; try { u = new URL(raw); } catch (e) { return null; }
    if (u.protocol !== 'http:' && u.protocol !== 'https:' || !u.hostname || u.username || u.password) return null; // 带账号的写法常用来冒充域名
    return u;
  }
  function outside(u) { return !(/^https?:$/.test(location.protocol) && u.host === location.host); } // 自己家的不算外链
  function relay(u, at) { return 'go.html#to=' + encodeURIComponent(u.href) + (at ? '&at=' + encodeURIComponent(at) : ''); }
  function atNow() { return location.hash.replace(/^#\/?/, ''); }

  /* 本站列出来的全部外链：工具桌、友链、项目、文章、关于我，连正文里写到的网址也算 */
  var book = null, TINT = { pinned: '#B84B2A', tech: '#18424D', blog: '#5B6A58', archive: '#B9822A' };
  function add(raw, o) { var u = check(raw); if (u && !book[u.href]) book[u.href] = o; }
  function scan(v, o) { if (typeof v === 'string') (v.match(/https?:\/\/[^\s<>"')）\]]+/g) || []).forEach(function (s) { add(s.replace(/[.,;，。；、]+$/, ''), o); }); else if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { scan(v[k], o); }); }
  function find(u) {
    if (!book) {
      book = Object.create(null); var S = window.SITE || {}, F = window.FRIENDS || { list: [] };
      if (window.DESK) [window.DESK].concat(window.DESK.tools).forEach(function (t) { add(t.u, { name: t.t, tint: t.c }); });
      F.list.forEach(function (f) { add(f.url, { name: f.name, avatar: f.avatar, mono: f.monogram, tint: TINT[f.group] }); });
      (S.projects || []).forEach(function (p) { var t = p.g === 'sys' ? '#2F6A79' : '#A9421F'; if (p.r) add('https://github.com/LCYLYM/' + p.r, { name: p.cn, tint: t }); (p.links || []).forEach(function (l) { add(l.u, { name: p.cn, tint: t }); }); });
      (window.LINKS || []).forEach(function (l) { add(l.u, { name: l.t, tint: '#18424D' }); });
      (window.POSTS || []).forEach(function (p) { (p.links || []).forEach(function (l) { add(l.u, { name: l.t, tint: '#5B6A58' }); }); add(p.from, { tint: '#5B6A58' }); });
      add('https://github.com/LCYLYM/lcylym.github.io/discussions', { name: '评论区', tint: '#B84B2A' }); // 评论连不上时那张纸上的链接
      scan(S.projects, { tint: '#2F6A79' }); scan(window.POSTS, { tint: '#5B6A58' });
    }
    return book[u.href] || null;
  }

  function linkOf(t) {
    if (!t) return null;
    if (t.nodeType === 3) t = t.parentElement;
    return t && t.closest ? t.closest('a[href]') : null;
  }

  function rewrite(a) {
    if (!a || a.nodeType !== 1 || a.tagName !== 'A') return null;
    var cur = a.getAttribute('href');
    if (cur == null) return null;
    var raw = cur.indexOf('go.html#to=') === 0 ? a.getAttribute('data-out-href') : cur;
    var u = check(raw);
    if (!u || !outside(u)) {
      if (a.hasAttribute('data-out-href')) a.removeAttribute('data-out-href');
      return null;
    }
    if (a.getAttribute('data-out-href') !== raw) a.setAttribute('data-out-href', raw);
    var dest = relay(u, atNow());
    if (cur !== dest) a.setAttribute('href', dest);
    return dest;
  }

  function sweep(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.tagName === 'A') rewrite(root);
    var list = root.querySelectorAll ? root.querySelectorAll('a[href]') : [];
    for (var i = 0; i < list.length; i++) rewrite(list[i]);
  }

  // 把页面里和动态插入的外链统一改写为 go.html，普通点击、中键、组合键、右键新标签、手机长按都走浏览器原生跳转。
  var guarded = false;
  function guard() {
    if (guarded) return;
    guarded = true;
    sweep(document.body || document.documentElement);
    if (window.MutationObserver && document.body) {
      new MutationObserver(function (records) {
        for (var i = 0; i < records.length; i++) {
          var r = records[i];
          if (r.type === 'attributes') rewrite(r.target);
          else for (var j = 0; j < r.addedNodes.length; j++) sweep(r.addedNodes[j]);
        }
      }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
    }
    function refresh(e) {
      var a = linkOf(e.target);
      if (a) rewrite(a);
    }
    ['pointerdown', 'mousedown', 'click', 'auxclick', 'contextmenu', 'keydown'].forEach(function (ev) {
      document.addEventListener(ev, refresh, true);
    });
    addEventListener('hashchange', function () { sweep(document.body || document.documentElement); });
  }
  window.Out = { check: check, find: find, relay: relay, guard: guard, rewrite: rewrite };
})();
