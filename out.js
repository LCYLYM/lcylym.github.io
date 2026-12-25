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
      scan(S.projects, { tint: '#2F6A79' }); scan(window.POSTS, { tint: '#5B6A58' });
    }
    return book[u.href] || null;
  }

  // 普通点击直接打开中转页，组合键和中键交给浏览器处理。
  function guard() {
    var pending = new WeakMap();
    function on(e) {
      if (e.type === 'auxclick' ? e.button !== 1 : e.button !== 0) return;
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      var prev = pending.get(a), real = a.getAttribute('href');
      if (prev && real === prev.dest) real = prev.real;
      var u = check(real);
      if (!u || !outside(u)) return;
      var dest = new URL(relay(u, location.hash.replace(/^#\/?/, '')), location.href).href;
      if (e.type === 'click' && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
        e.preventDefault();
        if (a.target === '_blank') {
          var w = window.open(dest, '_blank');
          if (w) {
            try { w.opener = null; } catch (_) {}
            return;
          }
        }
        location.href = dest;
        return;
      }
      var state = { real: real, dest: dest };
      pending.set(a, state);
      a.setAttribute('href', dest);
      setTimeout(function () {
        if (pending.get(a) !== state) return;
        pending.delete(a);
        if (a.getAttribute('href') === dest) a.setAttribute('href', real);
      }, 800);
    }
    document.addEventListener('click', on, true); document.addEventListener('auxclick', on, true);
  }
  window.Out = { check: check, find: find, relay: relay, guard: guard };
})();
