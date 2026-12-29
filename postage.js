/* 没有头像的人，每人一枚邮票：齿孔纸边，一方底色，上面立着一件折纸。
   昵称决定一切：同一个名字在哪一页、哪一次打开都是同一枚；不联网，也不存任何东西。
   票面上的折纸就是友链页那八件纸活（figures.js），结构没变，所以照样会动。
   博主不在这里：他盖的是朱红的「生」字印，所以票面底色里没有红。 */
(function () {
  var F = window.Folds;
  // 底色、同色压深一档、同色提亮一档、折纸可用的颜色
  var INKS = [
    ['#18424D', '#113640', '#2B5A66', ['#DFAC46', '#D9774E', '#A9B49E']], ['#2F6A79', '#245562', '#4A8492', ['#DFAC46', '#E4D3AE', '#D9774E']],
    ['#5B6A58', '#49574A', '#75856F', ['#DFAC46', '#D9774E', '#E4D3AE']], ['#A9B49E', '#92A088', '#C1CAB6', ['#18424D', '#B84B2A', '#5B6A58']],
    ['#DFAC46', '#C99431', '#EBC476', ['#18424D', '#2F6A79', '#5B6A58']], ['#D8C6A0', '#C6B187', '#E8DBBF', ['#2F6A79', '#5B6A58', '#B84B2A']],
    ['#34383A', '#25292A', '#4E5452', ['#DFAC46', '#A9B49E', '#D9774E']], ['#8FB0B4', '#77999E', '#ABC7CA', ['#18424D', '#B9822A', '#B84B2A']]
  ];
  // 票面上的底纹，都是大块的剪纸，缩到指甲盖大小也认得出
  var PRINTS = [
    function (d, l) { return '<circle cx="24" cy="23" r="14" fill="' + l + '"/>'; },
    function (d, l) { return '<path d="M7 32L16 21l7 8 8-12 10 15v9H7z" fill="' + l + '"/><path d="M7 37l10-7 9 6 8-6 7 5v6H7z" fill="' + d + '"/>'; },
    function (d, l) { var o = '', i; function at(n) { var a = n / 16 * 6.2832, c = Math.cos(a), t = Math.sin(a), r = 17 / Math.max(Math.abs(c), Math.abs(t)); return (24 + c * r).toFixed(1) + ' ' + (24 + t * r).toFixed(1); } for (i = 0; i < 16; i += 2) o += 'M24 24L' + at(i) + 'L' + at(i + 1) + 'Z'; return '<path d="' + o + '" fill="' + l + '"/>'; },
    function (d, l) { return '<path d="M7 7h34L7 41z" fill="' + l + '"/>'; },
    function (d, l) { return '<path d="M7 7h11.300v11.300H7zM29.700 7H41v11.300H29.700zM18.300 18.3h11.400v11.400H18.300zM7 29.7h11.300V41H7zM29.700 29.7H41V41H29.700z" fill="' + l + '"/>'; },
    function (d, l) { return '<path d="M24 7l17 17-17 17L7 24z" fill="' + d + '"/><path d="M24 12l12 12-12 12-12-12z" fill="' + l + '"/>'; },
    function (d, l) { return '<path d="M7 41V27a17 17 0 0 1 34 0v14z" fill="' + l + '"/><path d="M14 41V28a10 10 0 0 1 20 0v13z" fill="' + d + '"/>'; }
  ];
  // 齿孔：四边各六个半圆口
  var EDGE = (function () { var n = 6, a = 3, b = 45, s = (b - a) / n, r = 1.75, g = s / 2 - r, o = 'M' + a + ' ' + a, i; function side(dx, dy) { for (i = 0; i < n; i++) o += 'l' + (dx * g).toFixed(2) + ' ' + (dy * g).toFixed(2) + 'a' + r + ' ' + r + ' 0 0 0 ' + dx * r * 2 + ' ' + dy * r * 2 + 'l' + (dx * g).toFixed(2) + ' ' + (dy * g).toFixed(2); } side(1, 0); side(0, 1); side(-1, 0); side(0, -1); return o + 'Z'; })();
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function seed(name) { var s = String(name == null ? '' : name).trim(), h = 2166136261, i; if (s.normalize) s = s.normalize('NFKC'); s = s.toLowerCase(); for (i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; }
  function pick(name) { // 一个名字拆成几样：哪种底色、哪种底纹、哪件折纸、什么颜色、贴得多歪
    var h = seed(name), take = function (n) { var v = h % n; h = Math.floor(h / n); return v; }, ink = take(INKS.length), fold = take(F.names.length), print = take(PRINTS.length), k = take(3), tilt = take(7) - 3;
    return { ink: ink, fold: F.names[fold], print: print, k: INKS[ink][3][k], tilt: tilt, key: [ink, fold, print, k].join('-') };
  }
  function html(name, mono, cls) {
    var p = pick(name), c = INKS[p.ink], m = mono || Array.from(String(name || '').trim())[0] || '';
    return '<span class="postage' + (cls ? ' ' + cls : '') + '" data-postage="' + p.key + '" style="--tilt:' + p.tilt + 'deg" aria-hidden="true"><svg class="postage-paper" viewBox="0 0 48 48"><path d="' + EDGE + '" transform="translate(1 1.9)" fill="#48301A" fill-opacity=".2"/><path d="' + EDGE + '" transform="translate(0 .9)" fill="#CDBD9F"/><path d="' + EDGE + '" fill="#FFFAF0"/><g transform="translate(24 24) scale(1.04) translate(-24 -24)"><path d="M7 7h34v34H7z" fill="' + c[0] + '"/>' + PRINTS[p.print](c[1], c[2]) + '</g></svg>' + F.svg(p.fold, p.k, esc(m).length > 1 ? m : m.toUpperCase()) + '</span>';
  }
  // 单独一张、不靠样式表的邮票，给画布用（友链页纸底下那一堆）
  function svg(name, mono) { return '<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="-5 -5 58 58">' + html(name, mono).replace(/^<span[^>]*>|<\/span>$/g, '').replace('class="postage-paper"', 'width="48" height="48" overflow="visible"').replace('class="fold"', 'x="-4" y="-4" width="56" height="56" overflow="visible" font-family="serif" font-weight="700" font-size="15" fill="#FBF6EC"').replace('<ellipse ', '<ellipse fill="#48301A" fill-opacity=".17" ') + '</svg>'; }
  window.Postage = { html: html, pick: pick, svg: svg };
})();
