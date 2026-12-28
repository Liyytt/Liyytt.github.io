/**
 * WebGL 基础设施（与平台无关，可在微信小程序 <canvas type="webgl"> 与浏览器中共用）
 *   - 列主序 mat4（perspective / lookAt）
 *   - 着色器编译与 program 封装
 *   - 通用星芒/光晕公告板着色器（flare）
 *   - 程序化贴图（墨刷飞白纹理、宣纸纹理）
 *   - 随机数与插值工具
 *
 * 混合约定（画布按预乘 alpha 合成）：
 *   - 加色光效：blendFunc(ONE, ONE)，片元输出 vec4(rgb * a, a * k)
 *   - 普通透明：片元输出预乘 vec4(col * a, a)，blendFunc(ONE, ONE_MINUS_SRC_ALPHA)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GLU = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // ============================================================ 标量 / 向量
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(a, b, x) {
    var t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vscale(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function vdot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function vcross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function vnorm(a) {
    var l = Math.sqrt(vdot(a, a)) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  }

  // 确定性随机（mulberry32）
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ============================================================ mat4（列主序 Float32Array）
  function perspective(fovy, aspect, near, far) {
    var f = 1 / Math.tan(fovy / 2);
    var nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function lookAt(eye, target, up) {
    var z = vnorm(vsub(eye, target));
    var x = vnorm(vcross(up, z));
    var y = vcross(z, x);
    return new Float32Array([
      x[0], y[0], z[0], 0,
      x[1], y[1], z[1], 0,
      x[2], y[2], z[2], 0,
      -vdot(x, eye), -vdot(y, eye), -vdot(z, eye), 1
    ]);
  }

  // ============================================================ WebGL 封装
  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      var log = gl.getShaderInfoLog(s);
      try { gl.deleteShader(s); } catch (e) { /* ignore */ }
      throw new Error('着色器编译失败: ' + log);
    }
    return s;
  }

  function createProgram(gl, vsSrc, fsSrc) {
    var vs = compile(gl, gl.VERTEX_SHADER, vsSrc);
    var fs = compile(gl, gl.FRAGMENT_SHADER, fsSrc);
    var p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      var log = gl.getProgramInfoLog(p);
      throw new Error('着色器链接失败: ' + log);
    }
    try { gl.deleteShader(vs); gl.deleteShader(fs); } catch (e) { /* ignore */ }
    var uCache = {}, aCache = {};
    return {
      program: p,
      u: function (n) {
        if (!(n in uCache)) uCache[n] = gl.getUniformLocation(p, n);
        return uCache[n];
      },
      a: function (n) {
        if (!(n in aCache)) aCache[n] = gl.getAttribLocation(p, n);
        return aCache[n];
      }
    };
  }

  function begin(gl, prog) {
    gl.useProgram(prog.program);
    for (var i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
  }

  function buffer(gl, data, target) {
    var b = gl.createBuffer();
    var tg = target || gl.ARRAY_BUFFER;
    gl.bindBuffer(tg, b);
    gl.bufferData(tg, data, gl.STATIC_DRAW);
    return b;
  }

  // 绑定一个浮点属性缓冲（stride/offset 以 float 为单位；0 表示紧密排列）
  function attrib(gl, prog, name, buf, size, stride, offset) {
    var loc = prog.a(name);
    if (loc === undefined || loc < 0) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, (stride || 0) * 4, (offset || 0) * 4);
  }

  // 绑定交错顶点缓冲：layout = [[name, size], ...]
  function attribs(gl, prog, buf, layout) {
    var stride = 0, i;
    for (i = 0; i < layout.length; i++) stride += layout[i][1];
    var off = 0;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    for (i = 0; i < layout.length; i++) {
      var loc = prog.a(layout[i][0]);
      if (loc !== undefined && loc >= 0) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, layout[i][1], gl.FLOAT, false, stride * 4, off * 4);
      }
      off += layout[i][1];
    }
  }

  function blendAdd(gl) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
  }
  function blendPremul(gl) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  function createTexture(gl, w, h, data, wrapS, wrapT, filter) {
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapS || gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrapT || gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter || gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter || gl.LINEAR);
    return tex;
  }

  // ============================================================ 通用星芒 / 光晕（广告牌四边形）
  var FLARE_VS = [
    'attribute vec2 aCorner;',
    'uniform mat4 uProj; uniform mat4 uView;',
    'uniform vec3 uCenter; uniform vec2 uSize;',
    'varying vec2 vP;',
    'void main(){',
    '  vec4 vc = uView * vec4(uCenter, 1.0);',
    '  vc.xy += aCorner * uSize;',
    '  gl_Position = uProj * vc;',
    '  vP = aCorner;',
    '}'
  ].join('\n');

  var FLARE_FS = [
    'precision highp float;',
    'varying vec2 vP;',
    'uniform vec3 uCore; uniform vec3 uEdge;',
    'uniform float uSpikes; uniform float uRot; uniform float uSharp;',
    'uniform float uHalo; uniform float uRaysW; uniform float uWoven;',
    'uniform float uCoreW; uniform float uIntensity; uniform float uAlpha; uniform float uSquash;',
    'void main(){',
    '  vec2 p = vP;',
    '  float r = length(p);',
    '  float a = atan(p.y, p.x) + uRot;',
    '  float k = uSpikes * 0.5;',
    '  float rays = pow(abs(cos(a * k)), uSharp);',
    '  float raysB = pow(abs(cos(a * k + 0.785398)), uSharp * 1.7) * uWoven;',
    '  float fall = pow(max(0.0, 1.0 - r), 1.55);',
    '  float star = (rays + raysB) * fall * uRaysW;',
    '  float halo = exp(-r * r * 5.0) * uHalo;',
    '  float core = exp(-r * r * (10.0 + 28.0 * uSquash)) * uCoreW;',
    '  float a2 = star * 0.95 + halo * 0.5 + core;',
    '  vec3 col = mix(uEdge, uCore, clamp(core * 1.2 + star * 0.55, 0.0, 1.0));',
    '  float outA = clamp(a2, 0.0, 3.0) * uIntensity * uAlpha;',
    '  gl_FragColor = vec4(col * outA, outA * 0.55);',
    '}'
  ].join('\n');

  function createFlare(gl) {
    var prog = createProgram(gl, FLARE_VS, FLARE_FS);
    var buf = buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    return {
      draw: function (env, o) {
        begin(gl, prog);
        blendAdd(gl);
        attrib(gl, prog, 'aCorner', buf, 2);
        gl.uniformMatrix4fv(prog.u('uProj'), false, env.proj);
        gl.uniformMatrix4fv(prog.u('uView'), false, env.view);
        gl.uniform3f(prog.u('uCenter'), o.x, o.y, o.z);
        gl.uniform2f(prog.u('uSize'), o.sx, o.sy === undefined ? o.sx : o.sy);
        var cc = o.core || [1, 0.95, 0.8], ce = o.edge || [1, 0.7, 0.35];
        gl.uniform3f(prog.u('uCore'), cc[0], cc[1], cc[2]);
        gl.uniform3f(prog.u('uEdge'), ce[0], ce[1], ce[2]);
        gl.uniform1f(prog.u('uSpikes'), o.spikes === undefined ? 8 : o.spikes);
        gl.uniform1f(prog.u('uRot'), o.rot || 0);
        gl.uniform1f(prog.u('uSharp'), o.sharp === undefined ? 7 : o.sharp);
        gl.uniform1f(prog.u('uHalo'), o.halo === undefined ? 1 : o.halo);
        gl.uniform1f(prog.u('uRaysW'), o.rays === undefined ? 1 : o.rays);
        gl.uniform1f(prog.u('uWoven'), o.woven === undefined ? 0.7 : o.woven);
        gl.uniform1f(prog.u('uCoreW'), o.coreW === undefined ? 1.0 : o.coreW);
        gl.uniform1f(prog.u('uSquash'), o.hard === undefined ? 0.3 : o.hard);
        gl.uniform1f(prog.u('uIntensity'), o.intensity === undefined ? 1 : o.intensity);
        gl.uniform1f(prog.u('uAlpha'), o.alpha === undefined ? 1 : o.alpha);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    };
  }

  // ============================================================ 程序化贴图
  // 墨刷纹理：R = 沿笔锋方向的鬃毛条纹（飞白来源），G = 细颗粒
  function makeInkTextureData() {
    var W = 128, H = 128, d = new Uint8Array(W * H * 4);
    var rnd = rng(1337);
    var G = 64, grid = new Float32Array(G * G);
    for (var i = 0; i < G * G; i++) grid[i] = rnd();
    function n2(x, y) {
      var x0 = Math.floor(x), y0 = Math.floor(y);
      var tx = x - x0, ty = y - y0;
      tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
      var xa = ((x0 % G) + G) % G, xb = (xa + 1) % G, ya = ((y0 % G) + G) % G, yb = (ya + 1) % G;
      var a = grid[ya * G + xa], b = grid[ya * G + xb], c = grid[yb * G + xa], e = grid[yb * G + xb];
      return a * (1 - tx) * (1 - ty) + b * tx * (1 - ty) + c * (1 - tx) * ty + e * tx * ty;
    }
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var u = x / W, v = y / H;
        // 沿笔锋方向拉长的鬃毛条纹：横向高频、纵向低频、带轻微摆动
        var s1 = n2(v * 24 + 0.9 * Math.sin(u * 6.283), u * 3 + 0.7 * Math.sin(u * 6.283 * 2 + 1.0));
        var s2 = n2(v * 56 + 3.3, u * 7 + 1.9);
        var s3 = n2(v * 8 + 1.1, u * 2 + 4.4);
        var r = clamp(0.50 * s1 + 0.30 * s2 + 0.20 * s3, 0, 1);
        r = clamp((r - 0.38) * 2.4 + 0.40, 0, 1);
        var g = n2(v * 28 + 9.1, u * 28 + 2.2);
        var idx = (y * W + x) * 4;
        d[idx] = Math.round(r * 255);
        d[idx + 1] = Math.round(g * 255);
        d[idx + 2] = 255;
        d[idx + 3] = 255;
      }
    }
    return { width: W, height: H, data: d };
  }

  // 宣纸纹理：R = 1.0 附近的明暗（含纤维与云斑），G = 细噪声
  function makePaperData() {
    var W = 256, H = 256, d = new Uint8Array(W * H * 4);
    var rnd = rng(20261225);
    var G = 17, grid = [];
    for (var i = 0; i < G * G; i++) grid.push(rnd());
    function vnoise(x, y) {
      var fx = x * (G - 1), fy = y * (G - 1);
      var ix = Math.floor(fx), iy = Math.floor(fy);
      var tx = fx - ix, ty = fy - iy;
      if (ix >= G - 1) ix = G - 2;
      if (iy >= G - 1) iy = G - 2;
      if (ix < 0) ix = 0;
      if (iy < 0) iy = 0;
      tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
      var a = grid[iy * G + ix], b = grid[iy * G + ix + 1];
      var c = grid[(iy + 1) * G + ix], e = grid[(iy + 1) * G + ix + 1];
      return a * (1 - tx) * (1 - ty) + b * tx * (1 - ty) + c * (1 - tx) * ty + e * tx * ty;
    }
    var R = new Float32Array(W * H);
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var u = x / W, v = y / H;
        var n = vnoise(u, v) * 0.55 + vnoise(u * 2.7 % 1, v * 2.7 % 1) * 0.3 + vnoise(u * 6.1 % 1, v * 6.1 % 1) * 0.15;
        R[y * W + x] = 0.87 + 0.18 * n + (rnd() - 0.5) * 0.03;
      }
    }
    // 纸纤维
    for (var f = 0; f < 260; f++) {
      var x0 = rnd() * W, y0 = rnd() * H;
      var ang = (rnd() - 0.5) * 1.4 + (rnd() < 0.28 ? 1.5708 : 0);
      var len = 6 + rnd() * 26, bend = (rnd() - 0.5) * 0.7;
      var val = (rnd() - 0.5) * 0.16;
      var xx = x0, yy = y0;
      for (var s = 0; s < len; s++) {
        var tt = s / len;
        xx = ((Math.round(xx + Math.cos(ang + bend * tt)) % W) + W) % W;
        yy = ((Math.round(yy + Math.sin(ang + bend * tt)) % H) + H) % H;
        R[yy * W + xx] = clamp(R[yy * W + xx] + val * (1 - tt * 0.5), 0, 1);
      }
    }
    for (var y2 = 0; y2 < H; y2++) {
      for (var x2 = 0; x2 < W; x2++) {
        var idx = (y2 * W + x2) * 4;
        d[idx] = Math.round(clamp(R[y2 * W + x2], 0, 1) * 255);
        d[idx + 1] = Math.round(clamp(0.5 + (rnd() - 0.5) * 0.35, 0, 1) * 255);
        d[idx + 2] = 255;
        d[idx + 3] = 255;
      }
    }
    return { width: W, height: H, data: d };
  }

  return {
    clamp: clamp, lerp: lerp, smoothstep: smoothstep,
    vsub: vsub, vadd: vadd, vscale: vscale, vdot: vdot, vcross: vcross, vnorm: vnorm,
    rng: rng,
    perspective: perspective, lookAt: lookAt,
    createProgram: createProgram, begin: begin, buffer: buffer,
    attrib: attrib, attribs: attribs,
    blendAdd: blendAdd, blendPremul: blendPremul,
    createTexture: createTexture,
    createFlare: createFlare,
    makeInkTextureData: makeInkTextureData,
    makePaperData: makePaperData
  };
});
