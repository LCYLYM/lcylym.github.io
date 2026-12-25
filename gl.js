/* 一台只画纸的小渲染器：卡纸有厚度，太阳有方向，影子是真投出来的。
   画布上可以给视频留一个洞（uMode 2），视频仍是普通的 <video>，压在画布下面。 */
(function () {
  var M4 = window.M4 = {
    id: function () { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
    mul: function (a, b) { var o = new Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
    move: function (x, y, z) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z || 0, 1]; },
    scale: function (x, y, z) { return [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]; },
    rx: function (a) { var c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
    ry: function (a) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
    rz: function (a) { var c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
    at: function (m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14], m[3] * x + m[7] * y + m[11] * z + m[15]]; }
  };

  function area(p) { var s = 0; for (var i = 0, n = p.length; i < n; i++) { var a = p[i], b = p[(i + 1) % n]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }
  // 剪耳朵：把任意不自交的外形切成三角
  function cut(p) {
    var idx = p.map(function (_, i) { return i; }), out = [], guard = 0, sg = area(p) > 0 ? 1 : -1;
    function cr(a, b, c) { return ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) * sg; }
    while (idx.length > 3 && guard++ < 4000) {
      var hit = false;
      for (var i = 0; i < idx.length; i++) {
        var n = idx.length, ia = idx[(i + n - 1) % n], ib = idx[i], ic = idx[(i + 1) % n], a = p[ia], b = p[ib], c = p[ic], k = cr(a, b, c);
        if (k < -1e-9) continue;
        var ok = true;
        if (k > 1e-9) for (var j = 0; j < n; j++) { var q = idx[j]; if (q === ia || q === ib || q === ic) continue; q = p[q]; if (cr(a, b, q) >= 0 && cr(b, c, q) >= 0 && cr(c, a, q) >= 0) { ok = false; break; } }
        if (!ok) continue;
        if (k > 1e-9) out.push(ia, ib, ic); idx.splice(i, 1); hit = true; break;
      }
      if (!hit) break;
    }
    if (idx.length === 3) out.push(idx[0], idx[1], idx[2]);
    return out;
  }
  // 顶点：位置3 法线3 贴图2 切口1。厚度一律做成 0..1，真正的高度放在矩阵里，随时能压平
  function wall(v, p, flip) {
    var n = p.length, sg = (area(p) > 0 ? 1 : -1) * (flip ? -1 : 1);
    for (var i = 0; i < n; i++) {
      var a = p[i], b = p[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l * sg, ny = -dx / l * sg;
      [[a, 0], [b, 0], [b, 1], [a, 0], [b, 1], [a, 1]].forEach(function (q) { v.push(q[0][0], q[0][1], q[1], nx, ny, 0, 0, 0, 1); });
    }
  }
  function face(v, p, tri, box) { tri.forEach(function (i) { var q = p[i]; v.push(q[0], q[1], 1, 0, 0, 1, box ? (q[0] - box[0]) / box[2] : 0, box ? (q[1] - box[1]) / box[3] : 0, 0); }); }
  window.Card = {
    solid: function (p, box) { var v = []; face(v, p, cut(p), box); v.top = v.length / 9; wall(v, p); return v; },
    // 内外两圈点数相同，中间是空的
    ring: function (a, b) {
      var v = [], n = a.length;
      for (var i = 0; i < n; i++) { var j = (i + 1) % n; [a[i], a[j], b[j], a[i], b[j], b[i]].forEach(function (q) { v.push(q[0], q[1], 1, 0, 0, 1, 0, 0, 0); }); }
      v.top = v.length / 9; wall(v, a); wall(v, b, true); return v;
    },
    top: function (p, box) { var v = []; face(v, p, cut(p), box); v.top = v.length / 9; return v; }
  };

  var VS = '#version 300 es\nlayout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec2 t;layout(location=3) in float e;uniform mat4 uV,uM,uL;uniform vec4 uBox;out vec3 vn,vl;out vec2 vt,vp;out float ve;void main(){vec4 w=uM*vec4(p,1.);vn=mat3(uM)*(e>.5?n:vec3(0.,0.,1.));vec3 q=normalize(vn)*1.7;vl=(uL*vec4(w.xyz+q,1.)).xyz*.5+.5;vt=t;vp=p.xy;ve=e;gl_Position=uV*w;}';
  var FS = '#version 300 es\nprecision highp float;precision highp sampler2D;in vec3 vn,vl;in vec2 vt,vp;in float ve;out vec4 o;uniform vec3 uC,uE,uSun;uniform float uGrain,uTexOn,uZ,uTexel,uGlow;uniform int uMode,uSoft;uniform sampler2D uT,uG,uD;' +
    'const vec2 K[16]=vec2[16](vec2(.14,-.14),vec2(-.94,-.40),vec2(.95,-.77),vec2(-.09,-.93),vec2(.34,.29),vec2(-.92,.46),vec2(-.82,-.88),vec2(-.38,.28),vec2(.97,.76),vec2(.44,-.98),vec2(.54,-.47),vec2(-.26,-.42),vec2(.79,.19),vec2(-.24,1.),vec2(-.81,.91),vec2(.20,.79));' +
    // 先找挡光的纸离得多远，离得越远影子越软
    'float sun(){if(vl.x<0.||vl.y<0.||vl.x>1.||vl.y>1.||vl.z<0.||vl.z>1.)return 1.;float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;float ca=cos(a),sa=sin(a);mat2 R=mat2(ca,sa,-sa,ca);float z=vl.z-1.1/uZ,s=0.,c=0.;' +
    'int nb=uSoft>0?8:5,nl=uSoft>0?12:6;for(int i=0;i<nb;i++){float d=texture(uD,vl.xy+R*K[i]*uTexel*13.).r;if(d<z){s+=d;c+=1.;}}if(c<.5)return 1.;float w=clamp((z-s/c)*uZ*.085,.7,13.),l=0.;' +
    'for(int i=0;i<nl;i++)l+=texture(uD,vl.xy+R*K[i]*uTexel*w).r<z?0.:1.;return l/float(nl);}' +
    'void main(){vec3 N=normalize(vn);float d=clamp(dot(N,uSun)/uSun.z,0.,1.12);' +
    'if(uMode==2){float k=(1.-sun())*.24;o=vec4(vec3(.16,.09,.05)*k,k);return;}' +
    'float s=d>.001?sun():0.;' +
    'vec3 c=ve>.5?uE:uC;if(ve<.5&&uTexOn>.5){vec4 t=texture(uT,vt);c=mix(c,t.rgb/max(t.a,.004),t.a);}' +
    'if(uMode==1)c=texture(uG,vp/512.).rgb;else{float g=(texture(uG,vp/430.).r*2.-1.)*uGrain*(ve>.5?.4:1.);c=g>0.?mix(c,vec3(1.,.98,.94),g):mix(c,vec3(.05),-g);}' +
    'vec3 shade=vec3(.655,.600,.575);c*=mix(shade,vec3(1.),d*s)*(1.+uGlow);o=vec4(c,1.);}';
  var DS = '#version 300 es\nlayout(location=0) in vec3 p;uniform mat4 uM,uL;void main(){gl_Position=uL*uM*vec4(p,1.);}', DF = '#version 300 es\nprecision mediump float;void main(){}';

  window.Paper = function (canvas) {
    var g = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!g) return null;
    function prog(a, b) { var p = g.createProgram(); [[g.VERTEX_SHADER, a], [g.FRAGMENT_SHADER, b]].forEach(function (s) { var h = g.createShader(s[0]); g.shaderSource(h, s[1]); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(h)); g.attachShader(p, h); }); g.linkProgram(p); var u = {}; for (var i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) || 0; i < n; i++) { var k = g.getActiveUniform(p, i).name; u[k] = g.getUniformLocation(p, k); } return { p: p, u: u }; }
    var main = prog(VS, FS), deep = prog(DS, DF), SIZE = Math.min(1024, g.getParameter(g.MAX_TEXTURE_SIZE)), white;
    var dt = g.createTexture(); g.bindTexture(g.TEXTURE_2D, dt); g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, SIZE, SIZE);
    [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(function (a) { g.texParameteri(g.TEXTURE_2D, a[0], a[1]); });
    var fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, dt, 0); g.drawBuffers([g.NONE]); g.bindFramebuffer(g.FRAMEBUFFER, null);
    var aniso = g.getExtension('EXT_texture_filter_anisotropic');
    function texture(src, repeat) {
      var t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      if (src) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
      g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
      var w = repeat ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, w); if (aniso) g.texParameterf(g.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      return t;
    }
    white = texture(null);
    function mesh(v) {
      var a = g.createVertexArray(), b = g.createBuffer(); g.bindVertexArray(a); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STATIC_DRAW);
      [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 1, 32]].forEach(function (s) { g.enableVertexAttribArray(s[0]); g.vertexAttribPointer(s[0], s[1], g.FLOAT, false, 36, s[2]); });
      g.bindVertexArray(null); return { a: a, b: b, n: v.length / 9, top: v.top };
    }
    // 太阳是平行光，把整块桌面框进一张正方形的深度图
    function sunbox(sun, lo, hi) {
      var f = sun, r = [f[1], -f[0], 0], l = Math.hypot(r[0], r[1]); r = [r[0] / l, r[1] / l, 0]; var u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]], ax = [r, u, [-f[0], -f[1], -f[2]]], mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
      for (var i = 0; i < 8; i++) { var q = [i & 1 ? lo[0] : hi[0], i & 2 ? lo[1] : hi[1], i & 4 ? lo[2] : hi[2]]; ax.forEach(function (a, k) { var d = a[0] * q[0] + a[1] * q[1] + a[2] * q[2]; mn[k] = Math.min(mn[k], d); mx[k] = Math.max(mx[k], d); }); }
      var m = new Array(16).fill(0), span = Math.max(mx[0] - mn[0], mx[1] - mn[1]); m[15] = 1;
      ax.forEach(function (a, k) { var s = 2 / (k < 2 ? span : mx[k] - mn[k]); for (var c = 0; c < 3; c++) m[c * 4 + k] = a[c] * s; m[12 + k] = -(mn[k] + mx[k]) / 2 * s; });
      return { m: m, z: mx[2] - mn[2], texel: 1 / span };
    }
    function draw(list, view, S, skipShadow) {
      if (g.isContextLost()) return;
      g.enable(g.DEPTH_TEST); g.disable(g.BLEND);
      if (!skipShadow) {
        g.bindFramebuffer(g.FRAMEBUFFER, fb); g.viewport(0, 0, SIZE, SIZE); g.clear(g.DEPTH_BUFFER_BIT); g.useProgram(deep.p); g.uniformMatrix4fv(deep.u.uL, false, S.box.m);
        for (var i = 0; i < list.length; i++) { var sd = list[i]; if (sd.hide || sd.noShadow) continue; g.uniformMatrix4fv(deep.u.uM, false, sd.m); g.bindVertexArray(sd.mesh.a); g.drawArrays(g.TRIANGLES, 0, sd.mesh.n); }
      }
      g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, canvas.width, canvas.height); if (S.clip) { g.enable(g.SCISSOR_TEST); g.scissor(0, canvas.height - S.clip[1], canvas.width, S.clip[1] - S.clip[0]); } g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.useProgram(main.p);
      var u = main.u; g.uniformMatrix4fv(u.uV, false, view); g.uniformMatrix4fv(u.uL, false, S.box.m); g.uniform3fv(u.uSun, S.sun); g.uniform1f(u.uZ, S.box.z); g.uniform1f(u.uTexel, S.box.texel); g.uniform1i(u.uT, 0); g.uniform1i(u.uG, 1); g.uniform1i(u.uD, 2); g.uniform1i(u.uSoft, S.fast ? 0 : 1);
      g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, dt);
      var lastT0 = null, lastT1 = null, lastMode = -1, lastGrain = -1, lastTexOn = -1, lastGlow = -1, desk = null;
      function paintOne(d) {
        var m = d.mode || 0, tx = d.tex || white, tg = m === 1 ? S.paper : S.grain, ton = d.tex ? 1 : 0, glw = d.glow || 0;
        g.uniformMatrix4fv(u.uM, false, d.m); g.uniform3fv(u.uC, d.c); g.uniform3fv(u.uE, d.e);
        if (m !== lastMode) { g.uniform1i(u.uMode, m); lastMode = m; }
        if (d.grain !== lastGrain) { g.uniform1f(u.uGrain, d.grain); lastGrain = d.grain; }
        if (ton !== lastTexOn) { g.uniform1f(u.uTexOn, ton); lastTexOn = ton; }
        if (glw !== lastGlow) { g.uniform1f(u.uGlow, glw); lastGlow = glw; }
        if (tx !== lastT0) { g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tx); lastT0 = tx; }
        if (tg !== lastT1) { g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, tg); lastT1 = tg; }
        g.bindVertexArray(d.mesh.a); g.drawArrays(g.TRIANGLES, 0, S.flat ? d.mesh.top : d.mesh.n); // 完全平放时没有侧面可看
      }
      // 先画立起来和叠在桌上的纸片，桌面放到最后，让硬件 Early-Z 跳过被遮住的桌面像素（省掉大片软阴影采样）
      for (var j = 0; j < list.length; j++) { var d = list[j]; if (d.hide) continue; if (d.mode === 1) { desk = d; continue; } paintOne(d); }
      if (desk) paintOne(desk);
      g.bindVertexArray(null); g.disable(g.SCISSOR_TEST);
    }
    return { g: g, mesh: mesh, texture: texture, sunbox: sunbox, draw: draw };
  };
})();
