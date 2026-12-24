/* 长文的版面：节次目录、页边的刻度尺、读到哪儿的小指针。
   正文里不插一个字：读者自己划的线是按字数记位置的，多一个字就会全错开。 */
window.Reader = function (opt) {
  var still = opt.still, page = null;
  var $ = function (s, r) { return r.querySelector(s); }, all = function (s, r) { return [].slice.call(r.querySelectorAll(s)); };
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function enter(el, sc, x) {
    leave(); if (!x) return; var art = $('article', el), body = art && $('.body', art); if (!body || $('.lock-card', body)) return;
    var P = page = { el: el, sc: sc, body: body }, heads = all('h3', body), beside = $('.beside', art), g = $('.gauge', body);
    if (!g) { g = document.createElement('div'); g.className = 'gauge'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = '<i class="scale"></i><i class="hand"></i>'; body.append(g); }
    P.gauge = g; P.hand = $('.hand', g); P.at = Spring(0, .2, function (v) { P.hand.style.transform = 'translate3d(0,' + v.toFixed(1) + 'px,0)'; }); P.at.eps = .2;
    if (beside && heads.length > 2 && !$('.toc', beside)) { // 三节以上才值得有目录
      var nav = document.createElement('nav'); nav.className = 'toc'; nav.setAttribute('aria-label', '这篇的目录');
      heads.forEach(function (h) { var b = document.createElement('button'); b.type = 'button'; b.textContent = h.textContent; nav.append(b); }); beside.append(nav);
      nav.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var h = heads[[].indexOf.call(nav.children, b)], y = sc.scrollTop + h.getBoundingClientRect().top - 112; sc.scrollTo({ top: y, behavior: still.matches ? 'auto' : 'smooth' }); });
    }
    P.heads = heads; P.toc = beside ? all('.toc button', beside) : []; P.now = -1;
    P.ro = new ResizeObserver(function () { lay(P); }); P.ro.observe(body);
  }
  function lay(P) { // 每段开头一道短刻度，小标题一道长的
    if (page !== P) return; var top = P.body.getBoundingClientRect().top, a = []; P.h = P.body.offsetHeight;
    all(':scope > p, :scope > h3, :scope > blockquote, :scope > ul, :scope > ol, :scope > pre', P.body).forEach(function (n) { var q = document.createRange(), y; q.selectNodeContents(n); q = q.getClientRects()[0]; if (!q) return; y = n.className === 'lede' ? n.getBoundingClientRect().top + 17 : q.top + q.height / 2; a.push('<b' + (n.tagName === 'H3' ? ' class="long"' : '') + ' style="top:' + (y - top).toFixed(1) + 'px"></b>'); });
    $('.scale', P.gauge).innerHTML = a.join(''); P.tops = P.heads.map(function (h) { return h.getBoundingClientRect().top - top; }); read();
  }
  function read() {
    var P = page; if (!P || !P.tops) return; var y = innerHeight * .4 - P.body.getBoundingClientRect().top, end = P.sc.scrollTop + P.sc.clientHeight >= P.sc.scrollHeight - 3; P.at.go(end ? P.h : clamp(y / P.h) * P.h);
    var n = -1; P.tops.forEach(function (t, i) { if (t < y) n = i; }); if (end && P.toc.length && y > P.h) n = P.toc.length - 1; if (n === P.now) return; P.now = n; P.toc.forEach(function (b, i) { if (i === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  }
  function leave() { if (page && page.ro) page.ro.disconnect(); page = null; }
  return { enter: enter, leave: leave, read: read };
};
