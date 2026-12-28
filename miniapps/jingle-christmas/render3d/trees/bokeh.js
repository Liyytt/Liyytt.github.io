/**
 * S2 流萤散景树（Firefly Aperture Tree）
 *   ｜母题：焦外光斑 → 约 310 片"八边形光圈"按 3D 深度层叠成单棵树，近景大而柔、远景小而亮
 *   ｜3D：每片光圈是面向相机的八边形公告板，带独立深度、大小、软硬、颜色与相位
 *   ｜掌风：光圈按景深层差被吹开、打旋，风停后弹性回落（越靠近镜头移动越大）
 *   ｜OK：光圈化作流萤向外上方飞散，再聚回成树
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../glutil.js'));
  else root.TreeBokeh = factory(root.GLU);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (GLU) {
  'use strict';

  var H = 3.0, R = 0.93;
  var N_BODY = 330, N_FIREFLY = 20;

  var VS = [
    'attribute vec3 aCenter; attribute vec3 aBud; attribute vec3 aColor; attribute vec2 aCorner; attribute vec4 aParam;',
    'uniform mat4 uProj; uniform mat4 uView;',
    'uniform float uTime; uniform float uOpen; uniform float uWind; uniform float uDissolve; uniform float uAlpha; uniform float uScale; uniform float uLit;',
    'varying vec2 vP; varying vec3 vColor; varying float vAlpha; varying float vSoft; varying float vSeed;',
    'void main(){',
    '  float seed = aParam.w;',
    '  vec3 p = mix(aBud, aCenter, uOpen);',
    '  float layer = clamp(0.55 + 0.62 * p.z, 0.30, 1.70);',
    '  float t = uTime;',
    '  float ph = fract(seed * 7.31);',
    '  float flut = sin(t * (1.0 + 0.9 * ph) + seed * 41.0);',
    '  p.x += uWind * (0.20 + 0.90 * ph) * layer * 0.62;',
    '  p.x += 0.035 * flut * (0.35 + 0.65 * layer) * (0.30 + abs(uWind));',
    '  p.y += 0.030 * cos(t * (0.8 + seed) + seed * 17.0) * (0.30 + 0.50 * layer);',
    '  p.z += uWind * 0.12 * flut * layer;',
    '  vec3 dir = normalize(vec3(p.x, (p.y - 1.4) * 0.55, p.z) + vec3(0.0001, 0.0001, 0.0001));',
    '  p += dir * (uDissolve * (0.45 + 1.25 * fract(seed * 3.71))) + vec3(0.0, uDissolve * 0.35, 0.0);',
    '  p *= uScale;',
    '  vec4 vc = uView * vec4(p, 1.0);',
    '  float s = aParam.x * mix(0.64, 1.0, uOpen) * (1.0 + 0.10 * uDissolve);',
    '  vc.xy += aCorner * s;',
    '  gl_Position = uProj * vc;',
    '  vP = aCorner;',
    '  vColor = aColor;',
    '  vAlpha = aParam.y * uAlpha * mix(0.40, 1.0, uLit) * (1.0 - 0.72 * smoothstep(0.62, 1.0, uDissolve));',
    '  vSoft = aParam.z;',
    '  vSeed = seed;',
    '}'
  ].join('\n');

  var FS = [
    'precision highp float;',
    'varying vec2 vP; varying vec3 vColor; varying float vAlpha; varying float vSoft; varying float vSeed;',
    'uniform float uLit;',
    'void main(){',
    '  vec2 q = abs(vP);',
    '  float d = max(max(q.x, q.y), (q.x + q.y) * 0.70710678);',
    '  float edgeW = mix(0.07, 0.80, vSoft);',
    '  float m = 1.0 - smoothstep(1.0 - edgeW, 1.0, d);',
    '  float rim = smoothstep(0.42, 0.92, d) * (1.0 - 0.70 * vSoft);',
    '  float body = 0.90 + 0.14 * rim;',
    '  vec3 col = vColor * body;',
    '  float lum = dot(vColor, vec3(0.299, 0.587, 0.114));',
    '  vec3 unlit = mix(vec3(0.14, 0.34, 0.42), vec3(0.62, 0.70, 0.78), lum * 0.65) * 0.78;',
    '  col = mix(unlit, col, uLit);',
    '  col += vec3(1.0, 0.92, 0.78) * 0.05 * vSoft;',
    '  float a = m * vAlpha;',
    '  gl_FragColor = vec4(col * a, a);',
    '}'
  ].join('\n');

  var PALETTE = [
    { c: [1.00, 0.76, 0.40], w: 0.30 },  // 琥珀金
    { c: [0.96, 0.62, 0.26], w: 0.10 },  // 深琥珀
    { c: [1.00, 0.91, 0.76], w: 0.14 },  // 暖象牙
    { c: [0.16, 0.74, 0.70], w: 0.22 },  // 孔雀青
    { c: [0.42, 0.84, 0.80], w: 0.06 },  // 浅青
    { c: [0.52, 0.42, 0.88], w: 0.14 },  // 暮紫
    { c: [0.72, 0.56, 0.94], w: 0.04 }   // 浅紫
  ];
  function pickColor(rnd) {
    var r = rnd(), acc = 0;
    for (var i = 0; i < PALETTE.length; i++) {
      acc += PALETTE[i].w;
      if (r <= acc) return PALETTE[i].c;
    }
    return PALETTE[0].c;
  }

  function build() {
    var N = N_BODY + N_FIREFLY;
    var list = [];
    var rnd = GLU.rng(4242);
    for (var i = 0; i < N_BODY; i++) {
      var t = Math.pow(rnd(), 0.86);
      var y = 0.62 + t * 2.42;
      var maxR = R * Math.pow(1 - t, 0.95) + 0.018;
      var kind = rnd();
      var r, x, z, size, alpha, soft, c;
      if (kind < 0.86) {
        // 树体光圈
        r = maxR * (0.10 + 0.92 * Math.pow(rnd(), 0.58));
        if (rnd() < 0.16) r = maxR * (0.90 + 0.12 * rnd());   // 一部分压在外轮廓上，让树形更清晰
        var thB = rnd() * Math.PI * 2;
        x = r * Math.cos(thB);
        z = (rnd() * 2 - 1) * maxR * 0.72;
        size = (0.052 + rnd() * 0.054) * (0.82 + 0.22 * (r / (maxR + 0.02)));
        alpha = 0.80 + rnd() * 0.15;
        soft = rnd() * 0.16;
        c = pickColor(rnd);
      } else {
        // 细碎亮点：让树心更通透
        r = maxR * (0.08 + 0.90 * rnd());
        var thS = rnd() * Math.PI * 2;
        x = r * Math.cos(thS);
        z = (rnd() * 2 - 1) * maxR * 0.7;
        size = 0.020 + rnd() * 0.024;
        alpha = 0.94;
        soft = 0;
        var g = rnd();
        c = g < 0.45 ? [1.0, 0.86, 0.56] : (g < 0.72 ? [0.70, 0.90, 0.86] : [1.0, 0.95, 0.84]);
      }
      list.push({ x: x, y: y, z: z, size: size, alpha: alpha, soft: soft, c: c, seed: rnd(), ff: false });
    }
    // 树干：树冠下方的一截暖光木干（小光圈密排成细柱）
    for (var tr = 0; tr < 26; tr++) {
      var ty = 0.06 + (tr / 25) * 0.50;
      var ta = rnd() * Math.PI * 2;
      var trr = 0.028 + rnd() * 0.038;
      list.push({
        x: trr * Math.cos(ta), y: ty + (rnd() - 0.5) * 0.018, z: trr * Math.sin(ta),
        size: 0.026 + rnd() * 0.026, alpha: 0.55 + rnd() * 0.25, soft: 0.26 + rnd() * 0.30,
        c: rnd() < 0.6 ? [0.95, 0.72, 0.40] : [0.99, 0.87, 0.64], seed: rnd(), ff: false
      });
    }
    // 树外的流萤（稀疏小光点）
    for (var f = 0; f < N_FIREFLY; f++) {
      var side = rnd() < 0.5 ? -1 : 1;
      var fx = side * (0.72 + rnd() * 0.55);
      var fy = 0.35 + rnd() * 2.35;
      var fz = -0.35 + rnd() * 0.9;
      list.push({
        x: fx, y: fy, z: fz,
        size: 0.016 + rnd() * 0.016, alpha: 0.45 + rnd() * 0.25, soft: 0.6,
        c: rnd() < 0.5 ? [0.86, 0.82, 0.38] : [0.98, 0.80, 0.45], seed: rnd(), ff: true
      });
    }
    // 从远到近排序（画家算法）
    list.sort(function (a, b) { return a.z - b.z; });

    var total = list.length;
    var v = new Float32Array(total * 4 * 16);
    var idx = new Uint16Array(total * 6);
    var corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    var o = 0, io = 0;
    for (var k = 0; k < total; k++) {
      var d = list[k];
      // 收拢态：向 (0,1.44,0) 聚成光核花苞
      var bx = d.x * 0.25, by = 1.44 + (d.y - 1.44) * 0.36, bz = d.z * 0.25;
      for (var q = 0; q < 4; q++) {
        v[o++] = d.x; v[o++] = d.y; v[o++] = d.z;
        v[o++] = bx; v[o++] = by; v[o++] = bz;
        v[o++] = d.c[0]; v[o++] = d.c[1]; v[o++] = d.c[2];
        v[o++] = corners[q][0]; v[o++] = corners[q][1];
        v[o++] = d.size; v[o++] = d.alpha; v[o++] = d.soft; v[o++] = d.seed;
      }
      var b = k * 4;
      idx[io++] = b; idx[io++] = b + 1; idx[io++] = b + 2;
      idx[io++] = b; idx[io++] = b + 2; idx[io++] = b + 3;
    }
    return { vertices: v, indices: idx, count: idx.length };
  }

  function create(gl) {
    var prog = GLU.createProgram(gl, VS, FS);
    var flare = GLU.createFlare(gl);
    var geo = build();
    var vbuf = GLU.buffer(gl, geo.vertices);
    var ibuf = GLU.buffer(gl, geo.indices, gl.ELEMENT_ARRAY_BUFFER);
    var layout = [['aCenter', 3], ['aBud', 3], ['aColor', 3], ['aCorner', 2], ['aParam', 4]];

    return {
      draw: function (env, L) {
        var t = env.time, open = L.open, lit = L.lit, dis = L.dissolve;
        var alpha = L.alpha, sc = L.scale, wind = env.wind;

        // 光圈（预乘 alpha 普通混合，从远到近）
        GLU.begin(gl, prog);
        GLU.blendPremul(gl);
        GLU.attribs(gl, prog, vbuf, layout);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf);
        gl.uniformMatrix4fv(prog.u('uProj'), false, env.proj);
        gl.uniformMatrix4fv(prog.u('uView'), false, env.view);
        gl.uniform1f(prog.u('uTime'), t);
        gl.uniform1f(prog.u('uOpen'), open);
        gl.uniform1f(prog.u('uWind'), wind);
        gl.uniform1f(prog.u('uDissolve'), dis);
        gl.uniform1f(prog.u('uAlpha'), alpha);
        gl.uniform1f(prog.u('uScale'), sc);
        gl.uniform1f(prog.u('uLit'), lit);
        gl.drawElements(gl.TRIANGLES, geo.count, gl.UNSIGNED_SHORT, 0);

        // 树干暖光
        flare.draw(env, {
          x: 0, y: GLU.lerp(1.28, 0.32, open), z: 0.06, sx: 0.080 * sc, sy: GLU.lerp(0.18, 0.40, open) * sc,
          spikes: 0, rays: 0, halo: 1.2, coreW: 0.55, hard: 0.55,
          core: [1.0, 0.85, 0.58], edge: [1.0, 0.63, 0.31],
          intensity: (0.05 + 0.15 * lit) * (0.35 + 0.65 * open) * (1 - 0.7 * dis), alpha: alpha
        });

        // 顶星（八边柔芒 + 大光晕）
        var starY = GLU.lerp(2.32, 3.05, open);
        var starX = (wind * 0.12 + 0.02 * Math.sin(t * 0.8)) * open;
        var ss = GLU.lerp(0.19, 0.36, open) * sc;
        flare.draw(env, {
          x: starX, y: starY, z: 0.05, sx: ss, sy: ss,
          spikes: 8, rot: t * 0.06 + 0.15, sharp: 5.4, woven: 0.55, halo: 1.35, rays: 1.0,
          coreW: 0.85, hard: 0.22,
          core: [1.0, 0.94, 0.78], edge: [1.0, 0.68, 0.34],
          intensity: GLU.lerp(0.28, 0.74, lit) * (1 - 0.25 * dis), alpha: alpha
        });

        // 收拢态的光核
        if (open < 0.985) {
          var k = 1 - open;
          flare.draw(env, {
            x: 0, y: 1.46, z: 0.25, sx: 0.55 * sc, sy: 0.62 * sc,
            spikes: 0, rays: 0, halo: 1.4, coreW: 0.5, hard: 0.35,
            core: [1.0, 0.90, 0.70], edge: [1.0, 0.62, 0.30],
            intensity: k * (0.18 + 0.46 * lit), alpha: alpha
          });
        }
      }
    };
  }

  return { create: create, title: '流萤散景树' };
});
