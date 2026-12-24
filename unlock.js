/* 纯 JS SHA-256 + Base64 + XOR 解码器（纯本地同步实现，100% 兼容 file:// 离线双击）。
   用于口令解锁彩蛋文章，避免明文正文直接暴露在 HTML/JS 中。 */
(function () {
  function rrot(n, x) { return (x >>> n) | (x << (32 - n)); }
  function utf8Bytes(str) {
    var out = [], i, c;
    for (i = 0; i < str.length; i++) {
      c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else if (c < 0xd800 || c >= 0xe000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      else {
        i++;
        c = 0x10000 + (((c & 0x3ff) << 10) | (str.charCodeAt(i) & 0x3ff));
        out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 0x3f), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      }
    }
    return out;
  }
  function bytesToUtf8(bytes) {
    if (window.TextDecoder) return new TextDecoder('utf-8').decode(new Uint8Array(bytes));
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += '%' + ('0' + bytes[i].toString(16)).slice(-2);
    return decodeURIComponent(s);
  }
  function b64ToBytes(b64) {
    var bin = atob(b64), out = new Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  var K = [
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
  ];
  function sha256Bytes(str) {
    var m = utf8Bytes(str), bitLen = m.length * 8;
    m.push(0x80);
    while ((m.length % 64) !== 56) m.push(0);
    var hi = Math.floor(bitLen / 0x100000000), lo = bitLen >>> 0;
    m.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255, (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var W = new Array(64), i, j;
    for (i = 0; i < m.length; i += 64) {
      for (j = 0; j < 16; j++) W[j] = (m[i + j * 4] << 24) | (m[i + j * 4 + 1] << 16) | (m[i + j * 4 + 2] << 8) | m[i + j * 4 + 3];
      for (j = 16; j < 64; j++) {
        var s0 = rrot(7, W[j - 15]) ^ rrot(18, W[j - 15]) ^ (W[j - 15] >>> 3);
        var s1 = rrot(17, W[j - 2]) ^ rrot(19, W[j - 2]) ^ (W[j - 2] >>> 10);
        W[j] = (W[j - 16] + s0 + W[j - 7] + s1) >>> 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (j = 0; j < 64; j++) {
        var S1 = rrot(6, e) ^ rrot(11, e) ^ rrot(25, e);
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[j] + W[j]) >>> 0;
        var S0 = rrot(2, a) ^ rrot(13, a) ^ rrot(22, a);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    var out = [];
    for (i = 0; i < 8; i++) out.push((H[i] >>> 24) & 255, (H[i] >>> 16) & 255, (H[i] >>> 8) & 255, H[i] & 255);
    return out;
  }
  function hex(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += ('0' + bytes[i].toString(16)).slice(-2);
    return s;
  }
  var unlocked = {};
  window.SYAL_UNLOCK = {
    isOpen: function (id) { return !!unlocked[id]; },
    data: function (id) { return unlocked[id] || null; },
    tryOpen: function (post, input) {
      var pass = String(input == null ? '' : input).trim();
      if (!post || !post.locked || !pass) return null;
      if (hex(sha256Bytes(post.salt + ':' + pass)) !== post.check) return null;
      var ct = b64ToBytes(post.cipher), ks = [], counter = 0;
      while (ks.length < ct.length) {
        ks = ks.concat(sha256Bytes(pass + ':' + post.salt + ':' + counter));
        counter++;
      }
      var pt = new Array(ct.length);
      for (var i = 0; i < ct.length; i++) pt[i] = ct[i] ^ ks[i];
      try {
        var obj = JSON.parse(bytesToUtf8(pt));
        unlocked[post.id] = obj;
        return obj;
      } catch (e) { return null; }
    }
  };
})();
