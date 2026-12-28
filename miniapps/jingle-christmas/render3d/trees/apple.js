/**
 * S7 苹果礼盒树（Apple & Gift Tree）
 *   ｜母题：圣诞苹果与礼物 → 三股暖金色灯丝螺旋缠成树体，枝头挂满透光红苹果与金铃，树下堆着礼盒
 *   ｜3D：灯丝是面向相机的螺旋带状网格（世界宽 0.02）；苹果 / 金铃 / 礼盒是公告板饰件；金粉与暖灯珠是点云
 *   ｜掌风：灯丝亮波自下而上扫过、苹果与金铃随风摇摆并加亮、礼盒丝带闪动
 *   ｜OK：灯丝与金粉向外飞散成暖色光屑，再聚回成树
 *   ｜收拢：灯丝卷成细茧，苹果聚成暖光果核
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../glutil.js'), require('./adorn.js'), require('./spark.js'));
  else root.TreeApple = factory(root.GLU, root.TreeAdorn, root.TreeSpark);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (GLU, Adorn, Spark) {
  'use strict';

  var H = 3.0, R = 0.93, STRANDS = 3, SEG = 64, TURNS = 2.35;
  var CAM = [0, 1.66, 8.8];
  var N_APPLE = 27, N_BELL = 12, N_DUST = 160, N_BULB = 44;

  var WIRE_VS = [
    'attribute vec3 aPos; attribute vec3 aBud; attribute vec2 aUV; attribute vec2 aInfo;',
    'uniform mat4 uProj; uniform mat4 uView;',
    'uniform float uTime; uniform float uOpen; uniform float uWind; uniform float uDissolve; uniform float uAlpha; uniform float uScale;',
    'varying vec2 vUV; varying float vSeed; varying float vWave; varying float vAlpha;',
    'void main(){',
    '  vec3 p = mix(aBud, aPos, uOpen);',
    '  float ph = aInfo.x; float seed = aInfo.y;',
    '  float h = clamp(p.y / 3.0, 0.0, 1.0);',
    '  p.x += (0.18 * uWind + 0.014 * sin(uTime * 1.8 + ph * 31.0)) * h * h * 1.2;',
    '  p.z += 0.05 * uWind * h;',
    '  p.y += uDissolve * 0.35;',
    '  p *= uScale;',
    '  float sgn = uWind >= 0.0 ? 1.0 : -1.0;',
    '  float wp = fract(ph - uTime * 0.55 * sgn);',
    '  float dd = (wp - 0.5) * 4.0;',
    '  float wave = exp(-dd * dd) * clamp(abs(uWind) * 1.8, 0.0, 1.0);',
    '  gl_Position = uProj * uView * vec4(p, 1.0);',
    '  vUV = aUV; vSeed = seed; vWave = wave;',
    '  vAlpha = uAlpha * (1.0 - 0.80 * smoothstep(0.35, 1.0, uDissolve));',
    '}'
  ].join('\n');

  var WIRE_FS = [
    'precision highp float;',
    'varying vec2 vUV; varying float vSeed; varying float vWave; varying float vAlpha;',
    'uniform vec3 uCore; uniform vec3 uEdge; uniform vec3 uUnlit; uniform float uLit;',
    'void main(){',
    '  float core = clamp(1.0 - abs(vUV.y), 0.0, 1.0);',
    '  float body = pow(core, 1.5);',
    '  float hot = pow(core, 6.0);',
    '  float seg = 0.76 + 0.24 * sin(vUV.x * 150.0 + vSeed * 31.0);',
    '  float sb = 0.62 + 0.38 * fract(vSeed * 7.3);',
    '  vec3 litCol = mix(uEdge, uCore, hot);',
    '  float bright = (mix(0.24, 0.92, uLit) + vWave * (0.55 + 0.45 * uLit) * step(0.02, vUV.x)) * sb;',
    '  vec3 col = mix(uUnlit, litCol, uLit) * bright;',
    '  col += vec3(1.0, 0.93, 0.74) * vWave * 0.45 * hot;',
    '  float a = (body * 0.42 + hot * 0.72) * seg * vAlpha;',
    '  gl_FragColor = vec4(col * a, a * 0.42);',
    '}'
  ].join('\n');

  var APPLE_COLORS = [[1.0, 0.30, 0.36], [1.0, 0.40, 0.30], [0.97, 0.24, 0.32], [1.0, 0.46, 0.34]];
  var GIFT_COLORS = [[0.95, 0.22, 0.28], [0.95, 0.72, 0.32], [0.16, 0.50, 0.34], [0.95, 0.88, 0.78], [0.80, 0.14, 0.24]];
  var GOLD = [1.0, 0.82, 0.42];

  function shrink(x, y, z) {
    return [x * 0.22, 1.45 + (y - 1.45) * 0.32, z * 0.22];
  }

  function openPos(t, th0) {
    t = GLU.clamp(t, 0, 1);
    var r = R * Math.pow(1 - t, 0.98) * (1 + 0.02 * Math.sin(t * 26 + th0 * 2.0));
    var th = th0 + TURNS * Math.PI * 2 * t;
    return [r * Math.cos(th), 0.34 + t * 2.62, r * Math.sin(th)];
  }
  function budPos(t, th0) {
    t = GLU.clamp(t, 0, 1);
    var rb = 0.30 * Math.pow(1 - t, 0.9) + 0.012;
    var th = th0 + Math.PI * 2 * 1.9 * t + 0.5;
    return [rb * Math.cos(th), 1.06 + t * 1.36, rb * Math.sin(th)];
  }
  function ribbonFrame(fnA, fnB, t, th0, width, extra) {
    var P = fnA(t, th0), P1 = fnA(t - 0.004, th0), P2 = fnA(t + 0.004, th0);
    var T = GLU.vnorm(GLU.vsub(P2, P1));
    var V = GLU.vnorm(GLU.vsub(CAM, P));
    var side = GLU.vnorm(GLU.vcross(T, V));
    var Pb = fnB(t, th0), Pb1 = fnB(t - 0.004, th0), Pb2 = fnB(t + 0.004, th0);
    var Tb = GLU.vnorm(GLU.vsub(Pb2, Pb1));
    var Vb = GLU.vnorm(GLU.vsub(CAM, Pb));
    var sideB = GLU.vnorm(GLU.vcross(Tb, Vb));
    return {
      A: GLU.vadd(P, GLU.vscale(side, width)), B: GLU.vsub(P, GLU.vscale(side, width)),
      Ab: GLU.vadd(Pb, GLU.vscale(sideB, width * 0.8)), Bb: GLU.vsub(Pb, GLU.vscale(sideB, width * 0.8)),
      ph: extra.ph, seed: extra.seed
    };
  }

  function buildWires() {
    var per = (SEG + 1) * 2;
    var total = STRANDS * per;
    var v = new Float32Array(total * 10);
    var idx = new Uint16Array(STRANDS * SEG * 6);
    var rnd = GLU.rng(7171);
    var o = 0;
    for (var k = 0; k < STRANDS; k++) {
      var th0 = (k / STRANDS) * Math.PI * 2;
      var seed = rnd(), ph = k / STRANDS;
      for (var i = 0; i <= SEG; i++) {
        var t = i / SEG;
        var w = 0.014 * (0.42 + 0.58 * Math.sin(Math.PI * GLU.clamp(0.05 + t * 0.93, 0, 1)));
        var fr = ribbonFrame(openPos, budPos, t, th0, w, { ph: ph, seed: seed });
        var uu = t * (1 + k * 0.03);
        var verts = [fr.A, fr.B], bv = [fr.Ab, fr.Bb];
        for (var q = 0; q < 2; q++) {
          v[o++] = verts[q][0]; v[o++] = verts[q][1]; v[o++] = verts[q][2];
          v[o++] = bv[q][0]; v[o++] = bv[q][1]; v[o++] = bv[q][2];
          v[o++] = uu; v[o++] = q === 0 ? 1 : -1;
          v[o++] = ph; v[o++] = seed;
        }
      }
    }
    var io = 0;
    for (var k2 = 0; k2 < STRANDS; k2++) {
      var base = k2 * per;
      for (var i2 = 0; i2 < SEG; i2++) {
        var a = base + i2 * 2, b = a + 1, c = a + 2, d = a + 3;
        idx[io++] = a; idx[io++] = b; idx[io++] = c;
        idx[io++] = b; idx[io++] = d; idx[io++] = c;
      }
    }
    return { vertices: v, indices: idx, count: idx.length };
  }

  function buildItems() {
    var rnd = GLU.rng(7273);
    var adorn = [], dust = [];
    // 红苹果：沿圆锥外表面悬挂
    for (var i = 0; i < N_APPLE; i++) {
      var t = 0.10 + rnd() * 0.80;
      var y = 0.46 + t * 2.20;
      var maxR = R * Math.pow(1 - t, 0.98) + 0.02;
      var th = rnd() * Math.PI * 2;
      var r = maxR * (0.86 + 0.12 * rnd());
      var x = r * Math.cos(th), z = r * Math.sin(th);
      var b = shrink(x, y, z);
      var rad = 0.060 + 0.036 * rnd();
      adorn.push({
        x: x, y: y, z: z, bx: b[0], by: b[1], bz: b[2],
        color: APPLE_COLORS[Math.floor(rnd() * APPLE_COLORS.length)],
        w: rad, h: rad * 0.96, kind: 0, seed: rnd(), rot: (rnd() - 0.5) * 0.3, alpha: 0.94 + 0.06 * rnd()
      });
    }
    // 金铃：挂在苹果间略低处
    for (var k = 0; k < N_BELL; k++) {
      var tk = 0.14 + rnd() * 0.74;
      var yk = 0.44 + tk * 2.18;
      var mk = R * Math.pow(1 - tk, 0.98) + 0.02;
      var thk = rnd() * Math.PI * 2;
      var rk = mk * (0.90 + 0.08 * rnd());
      var xk = rk * Math.cos(thk), zk = rk * Math.sin(thk);
      var bk = shrink(xk, yk, zk);
      var hb = 0.040 + 0.022 * rnd();
      adorn.push({
        x: xk, y: yk - 0.08, z: zk, bx: bk[0], by: bk[1] - 0.02, bz: bk[2],
        color: GOLD, w: hb, h: hb * 1.08, kind: 2, seed: rnd(), rot: 0, alpha: 0.92
      });
    }
    // 树下礼盒
    var boxes = [
      { x: -0.40, y: 0.16, z: 0.34, s: 0.16, c: 0 }, { x: 0.42, y: 0.14, z: 0.30, s: 0.14, c: 1 },
      { x: -0.08, y: 0.19, z: 0.50, s: 0.17, c: 2 }, { x: 0.20, y: 0.10, z: 0.62, s: 0.11, c: 3 },
      { x: -0.66, y: 0.10, z: 0.20, s: 0.105, c: 4 }
    ];
    for (var g = 0; g < boxes.length; g++) {
      var bx = boxes[g];
      var bb = shrink(bx.x, bx.y, bx.z);
      adorn.push({
        x: bx.x, y: bx.y, z: bx.z, bx: bb[0], by: bb[1], bz: bb[2],
        color: GIFT_COLORS[bx.c], w: bx.s, h: bx.s * 0.92, kind: 1, seed: rnd(), rot: (rnd() - 0.5) * 0.24, alpha: 0.96
      });
    }
    // 灯丝金粉 + 螺旋暖灯珠
    for (var d = 0; d < N_DUST; d++) {
      var td = Math.pow(rnd(), 0.82);
      var yd = 0.38 + td * 2.56;
      var md = R * Math.pow(1 - td, 0.96) + 0.02;
      var thd = rnd() * Math.PI * 2;
      var rd = md * (0.30 + 0.74 * rnd());
      var xd = rd * Math.cos(thd), zd = rd * Math.sin(thd);
      var bd = shrink(xd, yd, zd);
      var warm = rnd();
      dust.push({
        x: xd, y: yd, z: zd, bx: bd[0], by: bd[1], bz: bd[2],
        color: warm < 0.5 ? [1.0, 0.84, 0.48] : (warm < 0.8 ? [1.0, 0.70, 0.36] : [1.0, 0.94, 0.78]),
        size: 0.026 + 0.046 * Math.pow(rnd(), 1.3), seed: rnd(), kind: 0, tw: 1.2 + 1.4 * rnd()
      });
    }
    for (var q = 0; q < N_BULB; q++) {
      var tq = q / (N_BULB - 1);
      var mq = R * Math.pow(1 - tq, 0.97) + 0.02;
      var thq = tq * Math.PI * 2 * 4.2;
      var xq = mq * 1.0 * Math.cos(thq), zq = mq * Math.sin(thq);
      var yq = 0.40 + tq * 2.52;
      var bq = shrink(xq, yq, zq);
      dust.push({
        x: xq, y: yq, z: zq, bx: bq[0], by: bq[1], bz: bq[2],
        color: q % 3 === 0 ? [1.0, 0.93, 0.72] : [1.0, 0.80, 0.42],
        size: 0.042 + 0.026 * rnd(), seed: rnd(), kind: 2, tw: 1.4 + 1.2 * rnd()
      });
    }
    return { adorn: adorn, dust: dust };
  }

  function create(gl) {
    var prog = GLU.createProgram(gl, WIRE_VS, WIRE_FS);
    var adorn = Adorn.create(gl), spark = Spark.create(gl), flare = GLU.createFlare(gl);
    var wires = buildWires(), items = buildItems();
    var wireBuf = GLU.buffer(gl, wires.vertices);
    var wireIdx = GLU.buffer(gl, wires.indices, gl.ELEMENT_ARRAY_BUFFER);
    var adornBatch = adorn.makeBatch(items.adorn);
    var dustBatch = spark.makeBatch(items.dust);

    return {
      draw: function (env, L) {
        var t = env.time, open = L.open, lit = L.lit, dis = L.dissolve;
        var alpha = L.alpha, sc = L.scale, wind = env.wind, quality = env.quality;

        // 1. 地面暖光
        flare.draw(env, {
          x: 0, y: 0.03, z: 0.1, sx: 1.5 * sc, sy: 0.46 * sc,
          spikes: 0, rays: 0, halo: 1.5, coreW: 0.35, hard: 0.55,
          core: [1.0, 0.88, 0.62], edge: [1.0, 0.58, 0.26],
          intensity: (0.15 + 0.50 * lit) * (1 - dis) * (0.5 + 0.5 * open), alpha: alpha
        });

        // 2. 暖金灯丝
        GLU.begin(gl, prog);
        GLU.blendAdd(gl);
        GLU.attribs(gl, prog, wireBuf, [['aPos', 3], ['aBud', 3], ['aUV', 2], ['aInfo', 2]]);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, wireIdx);
        gl.uniformMatrix4fv(prog.u('uProj'), false, env.proj);
        gl.uniformMatrix4fv(prog.u('uView'), false, env.view);
        gl.uniform1f(prog.u('uTime'), t);
        gl.uniform1f(prog.u('uOpen'), open);
        gl.uniform1f(prog.u('uWind'), wind);
        gl.uniform1f(prog.u('uDissolve'), dis);
        gl.uniform1f(prog.u('uAlpha'), alpha);
        gl.uniform1f(prog.u('uScale'), sc);
        gl.uniform1f(prog.u('uLit'), lit);
        gl.uniform3f(prog.u('uCore'), 1.0, 0.93, 0.72);
        gl.uniform3f(prog.u('uEdge'), 1.0, 0.58, 0.20);
        gl.uniform3f(prog.u('uUnlit'), 0.36, 0.44, 0.50);
        gl.drawElements(gl.TRIANGLES, wires.count, gl.UNSIGNED_SHORT, 0);

        // 3. 苹果 / 金铃 / 礼盒
        adornBatch.draw(env, L, 1.0);

        // 4. 金粉与灯珠
        var total = N_DUST + N_BULB;
        dustBatch.draw(env, { open: open, lit: lit, dissolve: dis, alpha: alpha, scale: sc, count: quality === 'low' ? Math.round(total * 0.62) : total }, 1.0);

        // 5. 树干
        var trunkK = (0.25 + 0.75 * open) * (1 - 0.7 * dis);
        flare.draw(env, {
          x: 0, y: GLU.lerp(1.10, 0.30, open), z: 0, sx: 0.10 * sc, sy: GLU.lerp(0.20, 0.44, open) * sc,
          spikes: 0, rays: 0, halo: 1.25, coreW: 0.42, hard: 0.55,
          core: [1.0, 0.86, 0.60], edge: [1.0, 0.64, 0.32],
          intensity: (0.10 + 0.22 * lit) * trunkK, alpha: alpha
        });

        // 6. 顶星：暖金五角星
        var starY = GLU.lerp(2.46, 3.08, open);
        var starX = (wind * 0.15 + 0.03 * Math.sin(t * 0.9)) * open;
        var ss = GLU.lerp(0.26, 0.50, open) * sc;
        flare.draw(env, {
          x: starX, y: starY, z: 0, sx: ss, sy: ss,
          spikes: 5, rot: t * 0.06 + 0.1, sharp: 7.2, woven: 0.9, halo: 0.95, rays: 1.0, coreW: 0.95, hard: 0.3,
          core: [1.0, 0.95, 0.78], edge: [1.0, 0.64, 0.24],
          intensity: GLU.lerp(0.32, 0.78, lit) * (1 - 0.25 * dis), alpha: alpha
        });

        // 7. 收拢态暖光果核
        if (open < 0.985) {
          var k = 1 - open;
          flare.draw(env, {
            x: 0, y: 1.40, z: 0.2, sx: 0.60 * sc, sy: 0.58 * sc,
            spikes: 0, rays: 0, halo: 1.35, coreW: 0.55, hard: 0.35,
            core: [1.0, 0.88, 0.62], edge: [1.0, 0.56, 0.22],
            intensity: k * (0.20 + 0.50 * lit), alpha: alpha
          });
        }
      }
    };
  }

  return { create: create, title: '苹果礼盒树' };
});
