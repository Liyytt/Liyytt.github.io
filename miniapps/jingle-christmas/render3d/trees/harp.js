/**
 * S1 金弦光轨树（Golden Harp Tree）
 *   ｜母题：长曝光光轨 → 22 根螺旋光弦绕成的单棵"竖琴树"，顶端八芒"织星"
 *   ｜3D：每条光弦是一条面向相机的带状网格（世界空间宽 0.06），收拢时卷成"弦茧"
 *   ｜掌风：一道亮波按弦序（40–80ms/根）依次传过，同时整树轻摆、火星被吹斜
 *   ｜OK：光弦淡出，火星向外上方飞散再聚回
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../glutil.js'));
  else root.TreeHarp = factory(root.GLU);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (GLU) {
  'use strict';

  var H = 3.0, R = 0.95, STRINGS = 22, SEG = 56, TURNS = 1.85;
  var CAM = [0, 1.66, 8.8];

  var VS = [
    'attribute vec3 aPos; attribute vec3 aBud; attribute vec2 aUV; attribute vec2 aInfo;',
    'uniform mat4 uProj; uniform mat4 uView;',
    'uniform float uTime; uniform float uOpen; uniform float uWind; uniform float uDissolve; uniform float uAlpha; uniform float uScale;',
    'varying vec2 vUV; varying float vSeed; varying float vWave; varying float vAlpha;',
    'void main(){',
    '  vec3 p = mix(aBud, aPos, uOpen);',
    '  float ph = aInfo.x; float seed = aInfo.y;',
    '  float h = clamp(p.y / 3.0, 0.0, 1.0);',
    '  p.x += (0.20 * uWind + 0.016 * sin(uTime * 2.0 + ph * 37.0)) * h * h * 1.25;',
    '  p.z += 0.06 * uWind * h;',
    '  p *= uScale;',
    '  float sgn = uWind >= 0.0 ? 1.0 : -1.0;',
    '  float wp = fract(ph - uTime * 0.62 * sgn);',
    '  float dd = (wp - 0.5) * 4.2;',
    '  float wave = exp(-dd * dd) * clamp(abs(uWind) * 1.8, 0.0, 1.0);',
    '  gl_Position = uProj * uView * vec4(p, 1.0);',
    '  vUV = aUV; vSeed = seed; vWave = wave; vAlpha = uAlpha;',
    '}'
  ].join('\n');

  var FS = [
    'precision highp float;',
    'varying vec2 vUV; varying float vSeed; varying float vWave; varying float vAlpha;',
    'uniform vec3 uCore; uniform vec3 uEdge; uniform vec3 uUnlit;',
    'uniform float uLit; uniform float uDissolve;',
    'void main(){',
    '  float across = abs(vUV.y);',
    '  float core = clamp(1.0 - across, 0.0, 1.0);',
    '  float body = pow(core, 1.55);',
    '  float hot = pow(core, 6.0);',
    '  float seg = 0.76 + 0.24 * sin(vUV.x * 150.0 + vSeed * 31.0);',
    '  float ash = 0.72 + 0.28 * sin(vUV.x * 23.0 - vSeed * 17.0);',
    '  float sb = 0.62 + 0.38 * fract(vSeed * 7.3);',
    '  vec3 litCol = mix(uEdge, uCore, hot);',
    '  float bright = (mix(0.24, 0.92, uLit) + vWave * (0.55 + 0.45 * uLit) * step(0.02, vUV.x)) * sb;',
    '  vec3 col = mix(uUnlit, litCol, uLit) * bright;',
    '  col += vec3(1.0, 0.92, 0.75) * vWave * 0.45 * hot;',
    '  float a = (body * 0.44 + hot * 0.78) * seg * ash * (1.0 - 0.82 * uDissolve) * vAlpha;',
    '  gl_FragColor = vec4(col * a, a * 0.42);',
    '}'
  ].join('\n');

  var PT_VS = [
    'attribute vec3 aPos; attribute vec3 aBud; attribute vec3 aDir; attribute vec3 aColor; attribute vec2 aInfo;',
    'uniform mat4 uProj; uniform mat4 uView;',
    'uniform float uTime; uniform float uOpen; uniform float uWind; uniform float uDissolve; uniform float uAlpha; uniform float uScale; uniform float uSizeScale; uniform float uLit;',
    'varying vec3 vColor; varying float vA;',
    'void main(){',
    '  float seed = aInfo.y;',
    '  vec3 p = mix(aBud, aPos, uOpen);',
    '  float h = clamp(p.y / 3.0, 0.0, 1.0);',
    '  p.x += (0.22 * uWind + 0.02 * sin(uTime * 1.7 + seed * 31.0)) * h * h;',
    '  float ang = uTime * (0.25 + 0.4 * seed) + seed * 40.0;',
    '  p.x += 0.06 * sin(ang) * (0.3 + 0.7 * h);',
    '  p.z += 0.05 * cos(ang) * (0.3 + 0.7 * h);',
    '  p.y += 0.045 * sin(uTime * (0.8 + 0.7 * seed) + seed * 20.0);',
    '  p += aDir * (uDissolve * (0.55 + 1.7 * seed));',
    '  p.y += uDissolve * uDissolve * 0.5;',
    '  p *= uScale;',
    '  vec4 vp = uView * vec4(p, 1.0);',
    '  gl_Position = uProj * vp;',
    '  float tw = 0.65 + 0.35 * sin(uTime * (1.6 + 2.4 * seed) + seed * 60.0);',
    '  gl_PointSize = aInfo.x * uSizeScale * (0.8 + 0.45 * tw) * (1.0 + 0.7 * uDissolve) / max(1.2, -vp.z);',
    '  vColor = aColor;',
    '  vA = (1.0 - smoothstep(0.55, 1.0, uDissolve)) * uAlpha * mix(0.34, 0.9, uLit) * (0.55 + 0.45 * tw);',
    '}'
  ].join('\n');

  var PT_FS = [
    'precision highp float;',
    'varying vec3 vColor; varying float vA;',
    'void main(){',
    '  vec2 q = gl_PointCoord - 0.5; q.y = -q.y;',
    '  float d = length(q) * 2.0;',
    '  float halo = 1.0 - smoothstep(0.0, 1.0, d);',
    '  float core = halo * halo * halo;',
    '  float a = (core * 1.15 + halo * 0.30) * vA;',
    '  vec3 col = mix(vColor, vec3(1.0, 0.97, 0.9), core * 0.65);',
    '  gl_FragColor = vec4(col * a * 1.8, a * 0.5);',
    '}'
  ].join('\n');

  function openPos(t, th0, k) {
    var r = R * Math.pow(1 - t, 1.02) * (1 + 0.025 * Math.sin(t * 26 + k * 1.7));
    var th = th0 + TURNS * 2 * Math.PI * t;
    return [r * Math.cos(th), H * t * 0.975, r * Math.sin(th)];
  }
  function openPosAt(t, th0, k) { return openPos(GLU.clamp(t, 0, 1), th0, k); }

  // 收拢态：不是纺锤茧，而是一棵小一号的锥形光树（保持树的轮廓）
  function budPos(t, th0) {
    var rb = 0.36 * Math.pow(1 - t, 0.92) * (1 + 0.035 * Math.sin(t * 24 + 1.1)) + 0.012;
    var th = th0 + 2 * Math.PI * 2.2 * t + 0.6;
    var y = 1.02 + 1.40 * t;
    return [rb * Math.cos(th), y, rb * Math.sin(th)];
  }
  function budPosAt(t, th0) { return budPos(GLU.clamp(t, 0, 1), th0); }

  function ribbonFrame(fnA, fnB, t, th0, k, width, cam, extra) {
    var P = fnA(t, th0, k);
    var P1 = fnA(t - 0.004, th0, k);
    var P2 = fnA(t + 0.004, th0, k);
    var T = GLU.vnorm(GLU.vsub(P2, P1));
    var V = GLU.vnorm(GLU.vsub(cam, P));
    var side = GLU.vnorm(GLU.vcross(T, V));
    // 收拢态用同一套相机的朝向
    var Pb = fnB(t, th0);
    var Pb1 = fnB(t - 0.004, th0);
    var Pb2 = fnB(t + 0.004, th0);
    var Tb = GLU.vnorm(GLU.vsub(Pb2, Pb1));
    var Vb = GLU.vnorm(GLU.vsub(cam, Pb));
    var sideB = GLU.vnorm(GLU.vcross(Tb, Vb));
    return {
      A: GLU.vadd(P, GLU.vscale(side, width)),
      B: GLU.vsub(P, GLU.vscale(side, width)),
      Ab: GLU.vadd(Pb, GLU.vscale(sideB, width * 0.82)),
      Bb: GLU.vsub(Pb, GLU.vscale(sideB, width * 0.82)),
      ph: extra.ph, seed: extra.seed
    };
  }

  function buildRibbons() {
    var perString = (SEG + 1) * 2;
    var total = STRINGS * perString;
    var v = new Float32Array(total * 10);
    var idx = new Uint16Array(STRINGS * SEG * 6);
    var rnd = GLU.rng(77);
    var o = 0;
    for (var k = 0; k < STRINGS; k++) {
      var th0 = (k / STRINGS) * Math.PI * 2;
      var seed = rnd();
      var ph = k / STRINGS;
      for (var i = 0; i <= SEG; i++) {
        var t = i / SEG;
        // 两端略收细、中段饱满；掌风拨弦亮波按弦序传过
        var w = 0.031 * (0.34 + 0.66 * Math.sin(Math.PI * GLU.clamp(0.04 + t * 0.94, 0, 1)));
        var fr = ribbonFrame(openPosAt, budPosAt, t, th0, k, w, CAM, { ph: ph, seed: seed });
        var uu = t;
        var verts = [fr.A, fr.B];
        var bv = [fr.Ab, fr.Bb];
        // 交错布局：aPos(3) aBud(3) aUV(2) aInfo(2)
        for (var q = 0; q < 2; q++) {
          var pp = verts[q];
          var bb = bv[q];
          v[o++] = pp[0]; v[o++] = pp[1]; v[o++] = pp[2];
          v[o++] = bb[0]; v[o++] = bb[1]; v[o++] = bb[2];
          v[o++] = uu; v[o++] = q === 0 ? 1 : -1;
          v[o++] = ph; v[o++] = seed;
        }
      }
    }
    var io = 0;
    for (var k2 = 0; k2 < STRINGS; k2++) {
      var base = k2 * perString;
      for (var i2 = 0; i2 < SEG; i2++) {
        var a = base + i2 * 2, b = a + 1, c = a + 2, d = a + 3;
        idx[io++] = a; idx[io++] = b; idx[io++] = c;
        idx[io++] = b; idx[io++] = d; idx[io++] = c;
      }
    }
    return { vertices: v, indices: idx, count: idx.length };
  }

  function buildSparks() {
    var N = 460;
    var rnd = GLU.rng(918);
    var v = new Float32Array(N * 14);
    var colors = [
      [1.0, 0.80, 0.42], [1.0, 0.90, 0.66], [1.0, 0.64, 0.26], [1.0, 0.95, 0.82]
    ];
    var o = 0;
    for (var i = 0; i < N; i++) {
      var seed = rnd();
      var t = Math.pow(rnd(), 0.72);
      var r, y, th;
      if (i < N * 0.2) {
        // 地面金粉
        r = 0.25 + rnd() * 1.05;
        y = 0.02 + rnd() * 0.10;
        th = rnd() * Math.PI * 2;
      } else {
        r = R * Math.pow(1 - t, 1.0) * (0.70 + 0.62 * rnd());
        y = t * H * 0.98 + (rnd() - 0.5) * 0.08;
        th = rnd() * Math.PI * 2;
      }
      var x = r * Math.cos(th), z = r * Math.sin(th);
      // 收拢态：火星也聚进小锥形树里
      var bt = GLU.clamp(y / (H * 0.98), 0, 1);
      var horiz = Math.sqrt(x * x + z * z) || 0.001;
      var br = 0.36 * Math.pow(1 - bt, 0.92) * (0.70 + 0.42 * rnd()) * (horiz / (R * Math.pow(1 - bt, 1.0) + 0.001));
      if (br > 0.42) br = 0.30 + rnd() * 0.12;
      var bth = Math.atan2(z, x);
      var bx = br * Math.cos(bth) + (rnd() - 0.5) * 0.05;
      var by = 1.02 + 1.40 * bt + (rnd() - 0.5) * 0.07;
      var bz = br * Math.sin(bth) + (rnd() - 0.5) * 0.05;
      // 飞散方向：向外 + 向上
      var dir = GLU.vnorm([x, (y - 1.2) * 0.55 + 0.35 + rnd() * 0.4, z]);
      var c = colors[Math.floor(rnd() * colors.length)];
      var size = i < N * 0.2 ? 0.010 + rnd() * 0.018 : 0.011 + rnd() * 0.022;
      v[o++] = x; v[o++] = y; v[o++] = z;
      v[o++] = bx; v[o++] = by; v[o++] = bz;
      v[o++] = dir[0]; v[o++] = dir[1]; v[o++] = dir[2];
      v[o++] = c[0]; v[o++] = c[1]; v[o++] = c[2];
      v[o++] = size; v[o++] = seed;
    }
    return { vertices: v, count: N };
  }

  function create(gl) {
    var prog = GLU.createProgram(gl, VS, FS);
    var ptProg = GLU.createProgram(gl, PT_VS, PT_FS);
    var flare = GLU.createFlare(gl);
    var rib = buildRibbons();
    var spk = buildSparks();
    var ribBuf = GLU.buffer(gl, rib.vertices);
    var ribIdx = GLU.buffer(gl, rib.indices, gl.ELEMENT_ARRAY_BUFFER);
    var spkBuf = GLU.buffer(gl, spk.vertices);
    var ctx = {};

    return {
      draw: function (env, L) {
        var t = env.time, open = L.open, lit = L.lit, dis = L.dissolve;
        var alpha = L.alpha, sc = L.scale, wind = env.wind, quality = env.quality;

        // 1. 地面暖光
        flare.draw(env, {
          x: 0, y: 0.03, z: 0.1, sx: 1.5 * sc, sy: 0.46 * sc,
          spikes: 0, rays: 0, halo: 1.5, coreW: 0.35, hard: 0.55,
          core: [1.0, 0.88, 0.62], edge: [1.0, 0.60, 0.24],
          intensity: (0.16 + 0.52 * lit) * (1 - dis) * (0.5 + 0.5 * open), alpha: alpha
        });

        // 2. 光弦
        GLU.begin(gl, prog);
        GLU.blendAdd(gl);
        GLU.attribs(gl, prog, ribBuf, [['aPos', 3], ['aBud', 3], ['aUV', 2], ['aInfo', 2]]);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ribIdx);
        gl.uniformMatrix4fv(prog.u('uProj'), false, env.proj);
        gl.uniformMatrix4fv(prog.u('uView'), false, env.view);
        gl.uniform1f(prog.u('uTime'), t);
        gl.uniform1f(prog.u('uOpen'), open);
        gl.uniform1f(prog.u('uWind'), wind);
        gl.uniform1f(prog.u('uDissolve'), dis);
        gl.uniform1f(prog.u('uAlpha'), alpha);
        gl.uniform1f(prog.u('uScale'), sc);
        gl.uniform1f(prog.u('uLit'), lit);
        gl.uniform3f(prog.u('uCore'), 1.0, 0.94, 0.74);
        gl.uniform3f(prog.u('uEdge'), 1.0, 0.56, 0.15);
        gl.uniform3f(prog.u('uUnlit'), 0.34, 0.46, 0.52);
        gl.drawElements(gl.TRIANGLES, rib.count, gl.UNSIGNED_SHORT, 0);

        // 3. 火星
        var count = quality === 'low' ? 260 : spk.count;
        GLU.begin(gl, ptProg);
        GLU.blendAdd(gl);
        GLU.attribs(gl, ptProg, spkBuf, [['aPos', 3], ['aBud', 3], ['aDir', 3], ['aColor', 3], ['aInfo', 2]]);
        gl.uniformMatrix4fv(ptProg.u('uProj'), false, env.proj);
        gl.uniformMatrix4fv(ptProg.u('uView'), false, env.view);
        gl.uniform1f(ptProg.u('uTime'), t);
        gl.uniform1f(ptProg.u('uOpen'), open);
        gl.uniform1f(ptProg.u('uWind'), wind);
        gl.uniform1f(ptProg.u('uDissolve'), dis);
        gl.uniform1f(ptProg.u('uAlpha'), alpha);
        gl.uniform1f(ptProg.u('uScale'), sc);
        gl.uniform1f(ptProg.u('uLit'), lit);
        gl.uniform1f(ptProg.u('uSizeScale'), env.sizeScale);
        gl.drawArrays(gl.POINTS, 0, count);

        // 3.5 树干：螺旋弦在底部收拢成的一束暖光木干
        var trunkK = (0.25 + 0.75 * open) * (1 - 0.7 * dis);
        flare.draw(env, {
          x: 0, y: GLU.lerp(1.10, 0.30, open), z: 0, sx: 0.105 * sc, sy: GLU.lerp(0.20, 0.46, open) * sc,
          spikes: 0, rays: 0, halo: 1.25, coreW: 0.42, hard: 0.55,
          core: [1.0, 0.86, 0.60], edge: [1.0, 0.64, 0.32],
          intensity: (0.10 + 0.22 * lit) * trunkK, alpha: alpha
        });
        flare.draw(env, {
          x: 0, y: GLU.lerp(1.10, 0.30, open), z: 0.01, sx: 0.038 * sc, sy: GLU.lerp(0.16, 0.36, open) * sc,
          spikes: 0, rays: 0, halo: 1.1, coreW: 0.9, hard: 0.4,
          core: [1.0, 0.93, 0.74], edge: [1.0, 0.72, 0.40],
          intensity: (0.14 + 0.30 * lit) * trunkK, alpha: alpha
        });

        // 4. 顶端八芒织星
        var starY = GLU.lerp(2.46, 3.06, open);
        var starX = (wind * 0.15 + 0.03 * Math.sin(t * 0.9)) * open;
        var ss = GLU.lerp(0.26, 0.50, open) * sc;
        flare.draw(env, {
          x: starX, y: starY, z: 0, sx: ss, sy: ss,
          spikes: 8, rot: t * 0.10 + 0.2, sharp: 9.5, woven: 0.85, halo: 0.55, rays: 1.0,
          coreW: 0.85, hard: 0.3,
          core: [1.0, 0.95, 0.80], edge: [1.0, 0.64, 0.26],
          intensity: GLU.lerp(0.30, 0.72, lit) * (1 - 0.25 * dis), alpha: alpha
        });

        // 5. 星苞 / 暖芯（小树底部的暖光）
        if (open < 0.985) {
          var k = (1 - open);
          flare.draw(env, {
            x: 0, y: 1.28, z: 0, sx: 0.62 * sc, sy: 0.52 * sc,
            spikes: 0, rays: 0, halo: 1.3, coreW: 0.5, hard: 0.35,
            core: [1.0, 0.86, 0.58], edge: [1.0, 0.54, 0.2],
            intensity: k * (0.20 + 0.52 * lit), alpha: alpha
          });
        }
      }
    };
  }

  return { create: create, title: '金弦光轨树' };
});
