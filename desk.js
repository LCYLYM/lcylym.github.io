/* 「好玩 · 工具」最上面那张工具桌：桌上摆四件在线工具，每件剪一样小物。
   文字、网址在 data.js 的 DESK 里改；这里只管怎么剪、怎么摆。 */
(function () {
  var K = window.Emblem.kit, cut = K.cut, flat = K.flat, line = K.line, dot = K.dot, part = K.part;
  var CREAM = '#F4EDDF', WHITE = '#FFFAF0', SAND = '#E0CFAE', INK = '#1E201F', TEAL = '#18424D', SEA = '#2F6A79', GOLD = '#DFAC46', TERRA = '#B84B2A', SAGE = '#A9B49E', PALE = '#D6CBB3';
  K.edge[WHITE] = '#CDBD9F';
  function disc(x, y, r, c, e) { return '<circle cx="' + (x + 2.4) + '" cy="' + (y + 5) + '" r="' + r + '" fill="#140C06" fill-opacity=".2"/>' + dot(x, y + 2.6, r, e) + dot(x, y, r, c); }
  var KIT = {
    // 薪动：一张收入条，进度往前走；旁边一只钟
    xd: function () { return cut('26,16 104,8 113,106 36,112', WHITE, 3) + flat('26,16 104,8 105.700,27 27.900,35', SAGE) + line('M37 25.500l22-2.200', WHITE, 3.4) + line('M46 46l8.500 12.500 7.500-14M54.500 58.500l1.500 16M46 62.500l17-1.600M46.700 69.500l17-1.600', SEA, 3.6) + line('M75 50l24-2.300M75.800 59l16-1.600', PALE, 3.4) + line('M44 93l60-5.800', '#E3DCCB', 7) + part(2, line('M44 93l34-3.300', TERRA, 7)) + disc(124, 86, 23, GOLD, '#AD7F26') + '<circle cx="124" cy="86" r="16" fill="none" stroke="' + INK + '" stroke-opacity=".5" stroke-width="1.600"/>' + part(1, line('M124 86V74.500', INK, 3.2)) + line('M124 86l8 5', INK, 3.2) + dot(124, 86, 2.4, INK); },
    // 墨阅：一页文稿，井号开头，底下一张小流程图；铅笔靠着
    md: function () { return cut('44,20 118,14 126,106 52,112', SAND, 2) + cut('32,12 88,6 108,22 114,106 40,113', WHITE, 3) + flat('88,6 108,22 89.700,24', '#DED2BA') + line('M47 28.500l-2.500 17M55.500 27.600l-2.500 17M41.500 34l16-1.700M41 40.500l16-1.700', TERRA, 2.6) + line('M66 36.500l28-2.900', INK, 4.4) + line('M46 56l55-5.700M46.800 64l44-4.600M47.500 72l50-5.200', PALE, 3) + flat('50,83 66,81.300 67.200,93 51.200,94.700', SAGE) + flat('86,79.200 102,77.500 103.200,89.200 87.200,90.900', GOLD) + line('M69 87.300l14-1.500M79 82.500l4.500 3.200-3.800 4', SEA, 2) + part(1, cut('134,28 144,33 118,92 107,86', GOLD, 2) + flat('134,28 137.500,20 147.500,25 144,33', TERRA) + flat('107,86 118,92 106.500,102', SAND) + flat('107,95 111,97 106.500,102', INK)); },
    // 聚时：日历上圈出大家都有空的那一天
    ju: function () { return cut('26,22 128,14 136,104 34,111', WHITE, 3) + flat('26,22 128,14 130,36 28,44', TERRA) + line('M52 12.500l1.300 15M102 8.500l1.300 15', INK, 6) + [[46, 60], [68, 58.300], [90, 56.600], [112, 54.900], [48, 78], [70, 76.300], [114, 72.900], [50, 96], [72, 94.300], [94, 92.600], [116, 90.900]].map(function (q, i) { return dot(q[0], q[1], 5.4, i === 2 || i === 8 ? SAGE : PALE); }).join('') + part(1, disc(92, 74.600, 14.500, SEA, '#1C4854') + line('M85.500 75l5 5 9-10.500', WHITE, 3.6)) + part(2, cut('128,58 150,55 152,74 141,75 134,83 134.500,75.600 130,76', GOLD, 2) + line('M135 65l11-1.500', INK, 2.4)); },
    // 围桌：两张牌、一颗骰子
    zy: function () { return part(1, cut('22,30 66,20 84,96 40,106', GOLD, 3) + '<path d="M32 36.500L61 30l14.500 60L46.500 96.500z" fill="none" stroke="' + INK + '" stroke-opacity=".55" stroke-width="1.600" stroke-dasharray="4 4"/>') + part(2, cut('74,12 120,18 110,98 64,92', WHITE, 3) + flat('94,34 104.500,56 88,74 78,52', TERRA) + flat('79,20 84,20.700 83.200,27 78.200,26.300', TERRA)) + part(3, cut('100,68 137,62 144,99 107,106', CREAM, 4) + dot(111, 77.500, 3.6, INK) + dot(130, 74.500, 3.6, INK) + dot(114, 95, 3.6, INK) + dot(133, 92, 3.6, INK) + dot(122, 84.800, 3.8, TERRA)); }
  };
  window.Desk = function (D, esc, GO) {
    function out(u, cls, body) { return '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + u + '" target="_blank" rel="noopener">' + body + '</a>'; }
    return '<section class="desk" aria-labelledby="desk-t"><header><div><h3 id="desk-t">' + esc(D.full) + ' <span><b>· </b>' + esc(D.host) + '</span></h3><p>' + esc(D.d) + '</p></div>' + out(D.u, 'desk-go', '<span>打开工具桌</span>' + GO) + '</header>' +
      '<ul>' + D.tools.map(function (t) { return '<li>' + out(t.u, '', '<span class="emb desk-' + t.id + '" aria-hidden="true"><svg viewBox="0 0 160 118">' + KIT[t.id]() + '</svg></span><strong>' + esc(t.t) + '</strong><i>' + esc(t.k) + '</i><span class="d">' + esc(t.d) + '</span><small>' + esc(t.host) + '</small>') + '</li>'; }).join('') + '</ul></section>';
  };
})();
