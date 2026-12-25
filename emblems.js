/* 随笔列表右侧的小纸活：每篇按写的是什么剪一件，外形、颜色、动法都不一样。
   一件就是一小段内联 SVG：影子、纸边、纸面三层叠出厚度，不用滤镜也不用画布，列表滚起来没有额外负担。
   新写的随笔不用管：在文章数据里写 icon: '名字' 可以指定，不写就按标签挑，同一页里不重样。 */
(function () {
  var CREAM = '#F4EDDF', SAND = '#E0CFAE', INK = '#1E201F', TEAL = '#18424D', SEA = '#2F6A79', GOLD = '#DFAC46', TERRA = '#B84B2A', RUST = '#D9774E', SAGE = '#A9B49E';
  var EDGE = {}; EDGE[CREAM] = '#CDBD9F'; EDGE[SAND] = '#B9A277'; EDGE[INK] = '#4A4B48'; EDGE[TEAL] = '#0E2C36'; EDGE[SEA] = '#1C4854'; EDGE[GOLD] = '#AD7F26'; EDGE[TERRA] = '#7F2F17'; EDGE[RUST] = '#A34E2A'; EDGE[SAGE] = '#7C8D78';
  function d(s) { return s.charAt(0) === 'M' ? s : 'M' + s.replace(/ (?=[\d.-]+,)/g, 'L') + 'Z'; } // 直接给一串点，或者现成的路径
  function cut(s, c, k) { s = d(s); k = k || 2.2; return '<path d="' + s + '" transform="translate(2.4 ' + (k + 2.6) + ')" fill="#140C06" fill-opacity=".24"/><path d="' + s + '" transform="translate(0 ' + k + ')" fill="' + (EDGE[c] || c) + '"/><path d="' + s + '" fill="' + c + '"/>'; }
  function flat(s, c) { return '<path d="' + d(s) + '" fill="' + c + '"/>'; }
  function line(s, c, w, cls) { return '<path d="' + s + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"' + (cls ? ' class="' + cls + '" pathLength="1"' : '') + '/>'; }
  function dot(x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'; }
  function part(n, s) { return '<g class="p' + n + '">' + s + '</g>'; }
  function pix(rows, x, y, k, c) { var o = ''; rows.forEach(function (r, j) { r.split('').forEach(function (v, i) { if (v === '1') o += 'M' + (x + i * k) + ' ' + (y + j * k) + 'h' + k + 'v' + k + 'h-' + k + 'z'; }); }); return '<path d="' + o + '" fill="' + c + '"/>'; }

  var KIT = {
    // 墨水屏：屏上是一把像素伞，旁边冒出一句话
    ink: function () { return cut('30,88 44,60 62,62 58,90', SAND) + part(1, cut('10,32 78,24 85,80 16,88', CREAM, 3) + flat('18,39 71,33 76,70 23,76', '#CFC8B6') + '<g transform="rotate(-6.500 46 55)">' + pix(['..11111..', '.1111111.', '111111111', '1.1.1.1.1', '....1....', '....1....', '..1.1....', '...1.....'], 25, 41, 2.9, INK) + pix(['11111', '.....', '111..', '.....', '1111.'], 56, 44, 2.9, INK) + '</g>' + dot(73, 78, 2.3, TERRA)) + part(2, cut('70,8 111,5 114,34 96,36 85,47 86,37 72,37', GOLD) + '<g fill="' + INK + '"><rect class="b" x="80" y="18" width="3.600" height="9" rx="1.800"/><rect class="b" x="87" y="13.500" width="3.600" height="18" rx="1.800"/><rect class="b" x="94" y="16.500" width="3.600" height="12" rx="1.800"/><rect class="b" x="101" y="19" width="3.600" height="7" rx="1.800"/></g>'); },
    // 小工房：锯齿屋顶，一把锤子靠在门边
    shop: function () { return cut('16,50 88,46 90,90 18,92', CREAM, 3) + cut('10,54 12,26 36,44 37,24 61,42 62,22 87,40 96,48 95,52', TERRA, 2.6) + flat('26,62 45,61 46,91 27,91.500', TEAL) + dot(41, 77, 1.7, GOLD) + part(1, flat('56,60 78,59 79,75 57,76', GOLD) + line('M67.500 59.500l.6 16M56.500 68l22-1', CREAM, 1.8)) + part(2, cut('88,36 94,35 99,92 92,93', SAND) + cut('76,22 104,17 107,31 100,33 80,37 72,31', INK, 2.4)); },
    // 夏夜的一场电影：月亮底下，胶片走着走着，那句话聊歪了
    film: function () { return cut('14,14 74,8 82,20 80,74 20,82 10,70', SEA, 2.6) + part(1, flat('M44 24a17 17 0 1 0 17 25a15 15 0 0 1-17-25z', GOLD)) + dot(66, 26, 1.8, CREAM) + dot(24, 36, 1.5, CREAM) + dot(70, 44, 1.4, CREAM) + part(2, cut('2,70 112,56 115,86 5,100', INK, 2.4) + ['12,76.500 34,73.700 36.200,89.500 14.200,92.300', '42,72.700 64,69.900 66.200,85.700 44.200,88.500', '72,68.900 94,66.100 96.200,81.900 74.200,84.700'].map(function (q, i) { return flat(q, [CREAM, GOLD, SAGE][i]); }).join('') + line('M7 74.500l100-12.700M10 97l100-12.700', CREAM, 2.2).replace('/>', ' stroke-dasharray="1 7"/>')) + part(3, cut('78,14 110,20 106,42 92,41 82,50 83,39 74,37', CREAM) + line('M83 25.500l18 3.500M82 32l11 2', TERRA, 2.4)); },
    // 物理隔离：手机塞进纸盒，外面挂把锁
    box: function () { return cut('20,40 92,34 96,56 24,62', '#8E7446', 2) + part(1, cut('42,10 70,7 76,64 48,67', INK, 2.6) + flat('45.500,15 68,12.600 72.500,56 50,58.500', SEA) + part(3, dot(68, 14, 6, TERRA) + line('M68 11v3.400M68 17v.1', CREAM, 1.8))) + cut('14,46 98,40 102,88 20,95', SAND, 3) + line('M57 43.500l3.600 48', '#C6B084', 6) + cut('14,46 4,58 18,62 26,45.500', CREAM) + cut('98,40 112,49 101,56 88,41', CREAM) + '<g transform="translate(58 58)">' + part(2, line('M-7 8v-6a7.500 7.500 0 0 1 15 0v6', INK, 3.4)) + cut('-12,7 12,5 14,24 -10,26', GOLD, 2) + dot(1.5, 14, 2.6, INK) + line('M1.500 15l.3 4', INK, 2.2) + '</g>'; },
    // 从乱麻到柱子：左边绕成一团，右边一根根长起来
    count: function () { return cut('12,14 104,8 109,84 18,92', CREAM, 3) + flat('12,14 104,8 104.900,20 13,26', TEAL) + [24, 40, 56, 72, 88].map(function (x) { return dot(x, 19.5 - (x - 24) * .065, 2.3, CREAM); }).join('') + line('M24 52c-3-14 18-18 20-6s-20 16-18 3 22-9 17 4-17 10-14 1 12-8 13 0 5 9 12 8', TERRA, 2.4, 'yarn') + line('M54 80.500l48-3.200', INK, 2) + part(1, flat('60,62 68,61.500 69,79 61,79.500', SEA)) + part(2, flat('73,51 81,50.500 82.500,78 74.500,78.600', GOLD)) + part(3, flat('86,37 94,36.500 96.500,77 88.500,77.700', TERRA)); },
    // 电纸书和一把起子
    book: function () { return cut('10,30 52,38 54,92 12,82', CREAM, 3) + cut('54,38 98,26 98,79 54,92', SAND, 3) + line('M18 42l28 5.500M18 51l28 5.500M18 60l20 4', '#8A8271', 2) + part(1, cut('78,8 88,5 104,48 98,51', TERRA, 2) + cut('97,50 104,47 107,56 110,70 106,71 102,58', SAGE, 1.6)); },
    // 场记板
    clap: function () { return cut('14,40 102,40 102,90 14,90', INK, 3) + line('M24 56h34M24 67h50M24 78h26', SAGE, 2.6) + dot(86, 74, 8, GOLD) + part(1, cut('12,34 100,18 103,31 15,40', CREAM, 2) + flat('24,32 38,29.500 31,37.300 18,39.200', INK) + flat('50,27.300 64,24.800 57,33 43,35.300', INK) + flat('76,22.500 90,20 83,28.600 69,31', INK)); },
    // 相框歪了，拿滚筒重新刷一遍
    paint: function () { return cut('12,22 78,16 84,78 18,84', CREAM, 3) + flat('20,29 71,24.300 76,71.500 25,76', SAGE) + flat('25.500,75.800 44,48 56,62 66,52 76,71.500', TEAL) + part(1, cut('70,6 112,14 109,30 67,22', RUST, 2.4) + line('M110 22l5 2-3 14-20-2v10', INK, 2.6) + cut('86,46 97,46 98,72 86,72', GOLD, 2)); },
    // 一封信，邮戳盖在角上
    post: function () { return cut('10,34 104,26 109,82 15,90', CREAM, 3) + line('M12 36l50 28 40-35', '#B9A98A', 2.4) + part(1, cut('74,40 98,38 100,60 76,62', TERRA, 1.6) + flat('80,45 93,44 94,55 81,56', GOLD)) + part(2, '<g fill="none" stroke="' + TEAL + '" stroke-width="2"><circle cx="70" cy="66" r="12"/><path d="M50 62c6-4 8 4 14 0M50 69c6-4 8 4 14 0"/></g>'); },
    // 热茶
    cup: function () { return part(1, line('M40 28c-6-8 6-10 0-20M56 26c-6-8 6-10 0-20', CREAM, 3.4)) + cut('M78 46c26-6 26 28-4 27l1.500-8c16 0 15-15 2-12z', RUST, 2) + cut('16,38 82,36 76,80 64,88 34,88 22,80', TERRA, 3) + flat('19,43 80,41 79,49 20.500,51', GOLD) + cut('8,90 92,88 88,96 14,98', CREAM, 2); },
    // 纸片小人
    bot: function () { return part(1, line('M58 22V9', INK, 3) + dot(58, 8, 4.6, TERRA)) + cut('24,24 92,20 97,68 28,72', SAGE, 3) + flat('33,34 84,31 86.500,54 35.500,57', TEAL) + part(2, dot(49, 45, 4.8, GOLD) + dot(71, 43.6, 4.8, GOLD)) + line('M53 63l16-1', INK, 2.6) + cut('36,78 86,75 92,94 32,96', CREAM, 2.4) + cut('10,40 21,38 23,56 13,58', RUST, 2) + cut('99,34 109,34 111,51 101,53', RUST, 2); },
    // 都不像，就插一面小旗
    flag: function () { return cut('M8 88C24 52 44 44 58 62C70 40 92 48 112 86L110 94L10 96Z', SEA, 3) + flat('M34 95C46 70 62 64 74 78C82 72 94 80 102 94Z', SAGE) + line('M58 62V14', INK, 3) + part(1, cut('58,12 94,18 84,28 93,38 58,38', TERRA, 2)); }
  };
  var BY_ID = { 'note4-studio': 'ink', 'tools': 'shop', 'reflect-20260324': 'film', 'reflect-20260323': 'box', 'reflect-20260322': 'count' };
  var BY_TAG = [['ink', /墨水屏/], ['book', /硬件|教程|阅读/], ['clap', /影评|电影/], ['paint', /WordPress|前端|主题|设计/i], ['bot', /AI|Agent|开源/i], ['shop', /工具/], ['box', /执行|专注/], ['count', /方法|数据/], ['post', /博客|记录|友链/], ['cup', /日常|反思|随笔/]];
  var used = [];
  function choose(e, i) {
    if (!i) used = []; var tags = (e.tags || []).join(' '), all = Object.keys(KIT), pick = e.icon && KIT[e.icon] ? e.icon : BY_ID[e.id];
    if (!pick) BY_TAG.some(function (r) { if (r[1].test(tags) && used.indexOf(r[0]) < 0) pick = r[0]; return pick; });
    if (!pick) { var h = 0, left = all.filter(function (k) { return used.indexOf(k) < 0; }); if (!left.length) left = all; e.id.split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); pick = left[h % left.length]; }
    used.push(pick); return pick;
  }
  window.Emblem = function (e, i) { var k = choose(e, i); return '<span class="emb ' + k + '" aria-hidden="true"><svg viewBox="0 0 120 104">' + KIT[k]() + '</svg></span>'; };
  window.Emblem.names = Object.keys(KIT); window.Emblem.kit = { cut: cut, flat: flat, line: line, dot: dot, part: part, edge: EDGE }; // 工具桌也用这套剪法
  window.Emblem.svg = function (k) { return '<span class="emb ' + k + '"><svg viewBox="0 0 120 104">' + KIT[k]() + '</svg></span>'; };
})();
