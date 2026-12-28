/**
 * S6 铅字诗行树（Letterpress Poem Tree）· 参考「字体构成树」
 *   ｜母题：黑底上由一行行发光的「活字」排成的圣诞树——每枚字是一块 3×4 微字格（片元里用哈希点亮笔画，
 *   ｜     远看像真的汉字/字母），行宽自下而上收窄成塔，行内由象牙白、琥珀、橙、青灰、橄榄绿等色段拼成
 *   ｜3D：诗行沿锥面卷绕（字贴在锥面，z = R·cosθ），背侧一层稀疏暗字，旋转有真实锥体体积感
 *   ｜掌风：整树如被翻动的书页，诗行左右错位，一道「翻页光」自迎风侧扫到背风侧，点亮经过的字
 *   ｜点亮：所有字提亮、偏暖，树顶金色圆章与顶行更亮
 *   ｜OK：字块像被风掀起的活字般四散下坠，再聚回成诗行
 *   ｜收拢态：收成一叠竖排字条（星苞 = 一枚小活字版）
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../glutil.js'));
  else root.TreeType = factory(root.GLU);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (GLU) {
  'use strict';

  var ROWS = 31;
  var Y_BASE = 0.64, Y_TOP = 2.96;
  var ROW_STEP = (Y_TOP - Y_BASE) / (ROWS - 1);
  var GLYPH_DX = 0.0258;
  var HALF_W = 0.0129, HALF_H = 0.0232;   // 字形板半宽 / 半高（世界单位）
  var ARC = 1.9;                           // 诗行沿锥面卷绕的前弧半角（弧度，约 109°）

  // 收拢态：收成一叠竖排字条
  function budMap(p) { return [p.x * 0.15, 1.02 + p.y * 0.34, p.z * 0.20]; }

  // ---------------------------------------------------------------- 调色板
  var IVORY = [0.90, 0.86, 0.78];
  var WHITE = [0.98, 0.96, 0.92];
  var GOLD = [0.96, 0.80, 0.50];
  var AMBER = [0.96, 0.70, 0.36];
  var ORANGE = [0.95, 0.47, 0.20];
  var TEAL = [0.40, 0.58, 0.66];
  var DEEP_TEAL = [0.26, 0.44, 0.55];
  var OLIVE = [0.55, 0.61, 0.40];
  var SAGE = [0.66, 0.70, 0.52];

  // 行主色（偏素）/ 行内点缀色（偏亮）
  var ROW_PAL = [IVORY, IVORY, IVORY, WHITE, WHITE, OLIVE, OLIVE, SAGE, SAGE, TEAL, DEEP_TEAL, GOLD];
  var ACCENT_PAL = [AMBER, AMBER, ORANGE, ORANGE, GOLD, WHITE, TEAL];

  // ---------------------------------------------------------------- 几何
  function buildGlyphs() {
    var rnd = GLU.rng(20261225);
    var list = [];

    function pushGlyph(px, py, pz, col, bright, sizeK, phase, dimK) {
      var seed = rnd();
      var dir = GLU.vnorm([px + (rnd() - 0.5) * 0.5, (py - 1.4) * 0.5 + 0.30 + rnd() * 0.45, pz * 0.8 + 0.35 + rnd() * 0.45]);
      var bx = px * 0.15, by = 1.02 + py * 0.34, bz = pz * 0.20;
      list.push({
        x: px, y: py, z: pz, bx: bx, by: by, bz: bz,
        dir: dir, c: col, bright: bright * (dimK || 1), seed: seed, phase: phase % 1, sizeK: sizeK
      });
    }

    // 把一行诗沿半径 R 的锥面卷绕：u 为弧长坐标，θ = u / R，字贴在锥面上（x = R·sinθ，z = R·cosθ）
    function place(u, R, y, jy, col, bright, sizeK, rowPhase) {
      var th = u / R;
      var rj = R * (1 + (rnd() - 0.5) * 0.12);   // 半径抖动，锥面不是完美曲面
      var phase = (th / (2 * ARC) + 0.5) * 0.94 + rowPhase * 0.06;
      pushGlyph(rj * Math.sin(th), y + jy, rj * Math.cos(th), col, bright, sizeK, phase, 1);
    }

    for (var r = 0; r < ROWS; r++) {
      var k = r / (ROWS - 1);
      var y = Y_BASE + k * (Y_TOP - Y_BASE);
      // 轮廓：上窄下宽的塔形，叠 5 层「枝层」锯齿轮廓
      var tierPos = k * 5.15;
      var saw = tierPos - Math.floor(tierPos);
      var prof = 1.06 * Math.pow(1 - k, 1.04) + 0.045;
      var R = prof * (0.80 + 0.20 * Math.pow(1 - saw, 0.85)) * (0.86 + 0.14 * rnd());
      if (R < 0.055) R = 0.055;
      var rowPhase = rnd();
      var rowCol = ROW_PAL[Math.floor(rnd() * ROW_PAL.length)];
      if (k > 0.80) rowCol = rnd() < 0.55 ? WHITE : (rnd() < 0.5 ? GOLD : IVORY);
      var rowAccent = ACCENT_PAL[Math.floor(rnd() * ACCENT_PAL.length)];
      var rowBaseBright = 0.54 + 0.30 * rnd();
      // 弧长坐标上的行首尾参差
      var halfU = R * ARC;
      var u0 = -halfU + (rnd() < 0.55 ? GLYPH_DX * rnd() * 1.6 : 0);
      var u1 = halfU - (rnd() < 0.55 ? GLYPH_DX * rnd() * 1.6 : 0);

      var u = u0;
      var segLeft = 0;
      var segCol = rowCol, segBright = rowBaseBright, segSize = 1.0;
      var guard = 0;
      while (u <= u1 && guard++ < 400) {
        if (segLeft <= 0) {
          // 新的一段「词」：以行主色为主，偶尔插入一段点缀色；亮度 / 字号略有变化
          if (rnd() < 0.26) {
            segCol = rowAccent;
            segBright = 0.80 + 0.20 * rnd();
          } else {
            segCol = rnd() < 0.86 ? rowCol : ROW_PAL[Math.floor(rnd() * ROW_PAL.length)];
            segBright = rowBaseBright * (0.72 + 0.50 * rnd());
          }
          segSize = 0.86 + 0.18 * rnd();
          segLeft = 3 + Math.floor(rnd() * 9);
          if (rnd() < 0.20) { u += GLYPH_DX * (1 + Math.floor(rnd() * 3)); continue; }  // 词间空格
        }
        if (rnd() < 0.055) { u += GLYPH_DX; segLeft--; continue; }  // 缺字 / 留白
        place(u + (rnd() - 0.5) * 0.004, R, y, (rnd() - 0.5) * 0.008, segCol, segBright, segSize * (0.92 + 0.14 * rnd()), rowPhase);
        u += GLYPH_DX;
        segLeft--;
      }

      // 背侧与侧面整圈补齐：与正面诗行完全相同的排字节奏 / 亮度分布，
      // 整圈虚实一致，任何角度都是同样密实的锥面
      var thB = ARC + 0.05;
      var segLeftB = 0, segColB = rowCol, segBrightB = rowBaseBright, segSizeB = 1.0;
      while (thB < Math.PI * 2 - ARC - 0.05) {
        if (segLeftB <= 0) {
          if (rnd() < 0.26) {
            segColB = rowAccent;
            segBrightB = 0.80 + 0.20 * rnd();
          } else {
            segColB = rnd() < 0.86 ? rowCol : ROW_PAL[Math.floor(rnd() * ROW_PAL.length)];
            segBrightB = rowBaseBright * (0.72 + 0.50 * rnd());
          }
          segSizeB = 0.86 + 0.18 * rnd();
          segLeftB = 3 + Math.floor(rnd() * 9);
          if (rnd() < 0.20) { thB += GLYPH_DX * (1 + Math.floor(rnd() * 3)); continue; }  // 词间空格
        }
        if (rnd() < 0.055) { thB += GLYPH_DX; segLeftB--; continue; }  // 缺字 / 留白
        var rjB = R * (1 + (rnd() - 0.5) * 0.12);
        var thJ = thB + (rnd() - 0.5) * 0.004 / Math.max(R, 0.06);
        var phaseB = (thJ / (2 * ARC) + 0.5) * 0.94 + rowPhase * 0.06;
        pushGlyph(rjB * Math.sin(thJ), y + (rnd() - 0.5) * 0.008, rjB * Math.cos(thJ),
          segColB, segBrightB, segSizeB * (0.92 + 0.14 * rnd()), phaseB, 1);
        thB += GLYPH_DX;
        segLeftB--;
      }
    }

    // 树顶竖排「虚线」与树脚竖干（单列小字）
    var y;
    for (y = Y_TOP + 0.075; y <= Y_TOP + 0.46; y += 0.072) {
      pushGlyph((rnd() - 0.5) * 0.008, y, 0.16, GOLD, 0.86 + 0.2 * rnd(), 0.72, 0.5, 1);
    }
    // 树干：冠底以下用居中单列竖排字块垒成一截木干
    // 放在树的中轴 z=0 上：相机绕树旋转时永远只有一条竖线、且始终位于正中（前后两根会因视差分成两条）
    for (y = Y_BASE - 0.055; y >= 0.055; y -= 0.056) {
      pushGlyph((rnd() - 0.5) * 0.006, y, 0.0, IVORY, 0.78 + 0.22 * rnd(), 0.80, 0.5, 1);
      if (rnd() < 0.30) pushGlyph((rnd() - 0.5) * 0.006, y + 0.030, 0.0, GOLD, 0.42 + 0.20 * rnd(), 0.58, 0.62, 1);
    }

    // 打包：aCenter3 aBud3 aDir3 aColor3 aCorner2 aInfo4 → 18 floats / vertex，4 顶点 / 字
    var n = list.length;
    var verts = new Float32Array(n * 4 * 18);
    var idx = new Uint16Array(n * 6);
    var corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    var o = 0, io = 0;
    for (var i = 0; i < n; i++) {
      var d = list[i];
      for (var q = 0; q < 4; q++) {
        verts[o++] = d.x; verts[o++] = d.y; verts[o++] = d.z;
        verts[o++] = d.bx; verts[o++] = d.by; verts[o++] = d.bz;
        verts[o++] = d.dir[0]; verts[o++] = d.dir[1]; verts[o++] = d.dir[2];
        verts[o++] = d.c[0]; verts[o++] = d.c[1]; verts[o++] = d.c[2];
        verts[o++] = corners[q][0]; verts[o++] = corners[q][1];
        verts[o++] = d.seed; verts[o++] = d.phase; verts[o++] = d.bright; verts[o++] = d.sizeK;
      }
      var b = i * 4;
      idx[io++] = b; idx[io++] = b + 1; idx[io++] = b + 2;
      idx[io++] = b; idx[io++] = b + 2; idx[io++] = b + 3;
    }
    return { vertices: verts, indices: idx, count: idx.length, glyphs: n };
  }

  // ---------------------------------------------------------------- 着色器
  var GLYPH_VS = [
    'attribute vec3 aCenter; attribute vec3 aBud; attribute vec3 aDir; attribute vec3 aColor; attribute vec2 aCorner; attribute vec4 aInfo;',
    'uniform mat4 uProj; uniform mat4 uView;',
    'uniform float uTime; uniform float uOpen; uniform float uWind; uniform float uDissolve; uniform float uAlpha; uniform float uScale;',
    'varying vec2 vUV; varying vec3 vColor; varying float vSeed; varying float vPhase; varying float vBright; varying float vA;',
    'void main(){',
    '  float seed = aInfo.x, phase = aInfo.y, bright = aInfo.z, sizeK = aInfo.w;',
    '  vec3 p = mix(aBud, aCenter, uOpen);',
    '  float h = clamp(p.y / 3.2, 0.0, 1.0);',
    '  float sway = (0.20 * uWind + 0.024 * sin(uTime * 1.4 + phase * 6.28 + h * 2.2)) * h * h;',
    '  float rowShift = uWind * 0.070 * sin(phase * 21.0 + uTime * 0.8) * (0.25 + 0.75 * h) * uOpen;',
    '  float wob = 0.011 * sin(uTime * 1.9 + phase * 15.0 + seed * 3.0) * (0.35 + 0.9 * abs(uWind));',
    '  p.x += sway + rowShift + wob;',
    '  p.y += 0.010 * sin(uTime * 1.3 + seed * 17.0 + phase * 9.0) * (0.3 + 0.7 * uOpen);',
    '  p.z += 0.06 * uWind * h;',
    '  p += aDir * (uDissolve * (0.35 + 1.35 * seed)) + vec3(0.0, -0.62 * uDissolve * uDissolve * (0.40 + seed), 0.0);',
    '  p *= uScale;',
    '  vec4 vp = uView * vec4(p, 1.0);',
    '  float dim = sizeK * mix(0.58, 1.0, uOpen) * (1.0 + 0.30 * uDissolve);',
    '  vp.xy += aCorner * vec2(0.0244, 0.0420) * dim;',
    '  gl_Position = uProj * vp;',
    '  vUV = aCorner * 0.5 + 0.5; vColor = aColor; vSeed = seed; vPhase = phase; vBright = bright;',
    '  vA = uAlpha * (1.0 - smoothstep(0.58, 1.0, uDissolve)) * mix(0.72, 1.0, uOpen);',
    '}'
  ].join('\n');

  var GLYPH_FS = [
    'precision highp float;',
    'varying vec2 vUV; varying vec3 vColor; varying float vSeed; varying float vPhase; varying float vBright; varying float vA;',
    'uniform float uTime; uniform float uWind; uniform float uLit; uniform float uOpen;',
    'float hash21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'void main(){',
    '  vec2 uv = vUV;',
    '  vec2 g = vec2(3.0, 4.0);',
    '  vec2 c = floor(uv * g);',
    '  vec2 f = fract(uv * g);',
    '  float hb = hash21(c + vec2(vSeed * 31.7, vSeed * 17.3));',
    '  float mode = fract(vSeed * 7.31);',
    '  float on;',
    '  if (mode < 0.06) { on = 1.0; }',
    '  else if (mode < 0.15) { on = step(1.0, c.y) * step(c.y, 2.0); }',
    '  else { on = step(0.34, hb); }',
    '  vec2 pad = smoothstep(vec2(0.0), vec2(0.075), f) * smoothstep(vec2(1.0), vec2(0.925), f);',
    '  float mask = pad.x * pad.y * on;',
    '  float edge = smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x) * smoothstep(0.0, 0.08, uv.y) * smoothstep(1.0, 0.92, uv.y);',
    '  float tw = 0.82 + 0.18 * sin(uTime * (1.5 + 2.2 * vSeed) + vSeed * 41.0);',
    '  float sgn = uWind >= 0.0 ? 1.0 : -1.0;',
    '  float wp = fract(vPhase - uTime * 0.58 * sgn + vSeed * 0.12);',
    '  float dd = (wp - 0.5) * 5.0;',
    '  float wave = exp(-dd * dd) * clamp(abs(uWind) * 1.6, 0.0, 1.0);',
    '  float bright = vBright * tw * mix(0.50, 0.92, uLit) * (1.0 + 1.05 * wave);',
    '  vec3 col = vColor * bright + vec3(1.0, 0.90, 0.72) * wave * 0.36 * vBright;',
    '  col = mix(col * 0.88, col, uLit);',
    '  float a = mask * edge * vA * (0.52 + 0.42 * vBright) * (1.0 + 0.38 * wave);',
    '  gl_FragColor = vec4(col * a, a * 0.86);',
    '}'
  ].join('\n');

  function create(gl) {
    var prog = GLU.createProgram(gl, GLYPH_VS, GLYPH_FS);
    var flare = GLU.createFlare(gl);
    var geo = buildGlyphs();
    var vBuf = GLU.buffer(gl, geo.vertices);
    var iBuf = GLU.buffer(gl, geo.indices, gl.ELEMENT_ARRAY_BUFFER);
    var layout = [['aCenter', 3], ['aBud', 3], ['aDir', 3], ['aColor', 3], ['aCorner', 2], ['aInfo', 4]];

    return {
      glyphs: geo.glyphs,
      draw: function (env, L) {
        var t = env.time, open = L.open, lit = L.lit, dis = L.dissolve;
        var alpha = L.alpha, sc = L.scale, wind = env.wind;
        var openE = open;

        // 1. 树后暖光（点亮后像一盏灯照透版面）
        flare.draw(env, {
          x: 0, y: 1.62, z: -0.25, sx: 1.12 * sc, sy: 1.42 * sc,
          spikes: 0, rays: 0, halo: 1.15, coreW: 0.22, hard: 0.85,
          core: [1.0, 0.84, 0.58], edge: [1.0, 0.62, 0.30],
          intensity: (0.035 + 0.10 * lit) * (0.45 + 0.55 * openE) * (1 - 0.7 * dis), alpha: alpha
        });

        // 1.5 树干暖光（字块木干后方的一缕暖光）
        flare.draw(env, {
          x: 0, y: GLU.lerp(1.10, 0.34, openE), z: 0.06, sx: 0.060 * sc, sy: GLU.lerp(0.16, 0.34, openE) * sc,
          spikes: 0, rays: 0, halo: 1.2, coreW: 0.6, hard: 0.55,
          core: [1.0, 0.86, 0.60], edge: [1.0, 0.64, 0.32],
          intensity: (0.06 + 0.15 * lit) * (0.4 + 0.6 * openE) * (1 - 0.7 * dis), alpha: alpha
        });

        // 2. 字块
        GLU.begin(gl, prog);
        GLU.blendAdd(gl);
        GLU.attribs(gl, prog, vBuf, layout);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iBuf);
        gl.uniformMatrix4fv(prog.u('uProj'), false, env.proj);
        gl.uniformMatrix4fv(prog.u('uView'), false, env.view);
        gl.uniform1f(prog.u('uTime'), t);
        gl.uniform1f(prog.u('uOpen'), openE);
        gl.uniform1f(prog.u('uWind'), wind);
        gl.uniform1f(prog.u('uDissolve'), dis);
        gl.uniform1f(prog.u('uAlpha'), alpha);
        gl.uniform1f(prog.u('uScale'), sc);
        gl.uniform1f(prog.u('uLit'), lit);
        gl.drawElements(gl.TRIANGLES, geo.count, gl.UNSIGNED_SHORT, 0);

        // 3. 树顶金色圆章（参考图里的圆点 / 星章）
        var topY = GLU.lerp(1.86, Y_TOP + 0.50, openE);
        var topX = (wind * 0.13 + 0.018 * Math.sin(t * 0.8)) * openE;
        flare.draw(env, {
          x: topX, y: topY, z: 0.04, sx: 0.105 * sc, sy: 0.105 * sc,
          spikes: 0, rays: 0, halo: 1.35, coreW: 1.10, hard: 0.55,
          core: [1.0, 0.92, 0.68], edge: [1.0, 0.68, 0.32],
          intensity: GLU.lerp(0.42, 0.92, lit) * (1 - 0.25 * dis), alpha: alpha
        });
        // 圆章外的一圈柔光
        flare.draw(env, {
          x: topX, y: topY, z: 0.0, sx: 0.30 * sc, sy: 0.30 * sc,
          spikes: 0, rays: 0, halo: 1.2, coreW: 0.12, hard: 0.7,
          core: [1.0, 0.82, 0.52], edge: [1.0, 0.62, 0.30],
          intensity: (0.08 + 0.16 * lit) * (1 - 0.3 * dis), alpha: alpha
        });

        // 4. 收拢态：星笼内光（一叠竖排字条微微发亮）
        if (openE < 0.985) {
          var k = 1 - openE;
          flare.draw(env, {
            x: 0, y: 1.58, z: 0, sx: 0.40 * sc, sy: 0.62 * sc,
            spikes: 0, rays: 0, halo: 1.25, coreW: 0.35, hard: 0.5,
            core: [1.0, 0.86, 0.62], edge: [1.0, 0.64, 0.32],
            intensity: k * (0.10 + 0.24 * lit), alpha: alpha
          });
        }
      }
    };
  }

  return { create: create, title: '铅字诗行树', glyphCount: function () { return buildGlyphs().glyphs; } };
});
