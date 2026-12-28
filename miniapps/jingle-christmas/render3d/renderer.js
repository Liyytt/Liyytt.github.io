/**
 * 3D 舞台渲染器：统一相机、清屏、八棵树的绘制调度与常态环绕特效
 *   createRenderer({ gl, cssW, cssH })  →  { render({ time, wind, rot, layers, quality, accent, hand, background, snow }), treeCount }
 *   layers: [{ index, open, lit, dissolve, alpha, scale }, ...]  按先后顺序绘制（换装时旧树在前、新树在后）
 *   open / lit / dissolve ∈ [0,1]；alpha 为整棵树的透明度（换装淡入淡出）；scale 为整体缩放
 *   rot：舞台自转角（相机绕树 orbit，等效于树在转）
 *   accent：当前树种强调色 [r,g,b]（0–1），用于环绕光点 / 飘雪 / 随手光尘的配色
 *   hand：{ x, y, amt, energy, burst, vx, vy }  随手光尘：大团松散光雾跟随手（聚而不拢、有体积），动作时炸开星环
 *   background：true 时先画一层不透明暗夜渐变（存图 / 录屏用；平时留透明让页面 CSS 背景透出）
 *   snow：false 时不画飘雪星尘（默认画）
 *
 * 说明：所有树全部使用加色 / 预乘混合且关闭深度测试，靠几何生成时的由远到近顺序保证遮挡关系，
 *       这样在小程序 WebGL 上无需额外排序每帧，也能保持 30fps 以上。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(
      require('./glutil.js'),
      require('./trees/harp.js'),
      require('./trees/bokeh.js'),
      require('./trees/lattice.js'),
      require('./trees/type.js'),
      require('./trees/ice.js'),
      require('./trees/glass.js'),
      require('./trees/apple.js'),
      require('./trees/trad.js')
    );
  } else {
    root.TreeRenderer = factory(root.GLU, root.TreeHarp, root.TreeBokeh, root.TreeLattice, root.TreeType,
      root.TreeIce, root.TreeGlass, root.TreeApple, root.TreeTrad);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (GLU, Harp, Bokeh, Lattice, Type, Ice, Glass, Apple, Trad) {
  'use strict';

  var FOV = 34 * Math.PI / 180;
  var CAM_DIST = 8.8;
  // 窄屏横向入画保障：树底半径 + 风摆余量至少占画面半宽的该值（世界单位）
  // 竖屏手机画面很窄，若按固定机距渲染，树底会被左右裁掉、树顶顶出画面
  var FIT_HALF_W = 1.50;

  var AMB_VS = [
    'attribute vec4 aInfo;',   // radius, ang0, spin, y
    'attribute vec3 aColor;',
    'uniform mat4 uProj; uniform mat4 uView;',
    'uniform float uTime; uniform float uWind; uniform float uSizeScale; uniform float uScale;',
    'varying vec3 vColor; varying float vAng0;',
    'void main() {',
    '  float seed = fract(aInfo.y * 7.31);',
    '  float ang = aInfo.y + uTime * aInfo.z + uWind * (0.45 + 0.75 * seed);',
    '  float wob = 0.20 * sin(uTime * (0.4 + 0.6 * seed) + aInfo.y * 9.0);',
    '  vec3 p = vec3(aInfo.x * cos(ang), (aInfo.w + wob - 1.55) * uScale + 1.55, aInfo.x * sin(ang));',
    '  vec4 vp = uView * vec4(p, 1.0);',
    '  gl_Position = uProj * vp;',
    '  float size = (0.026 + 0.052 * fract(seed * 4.7)) * uScale;',
    '  gl_PointSize = clamp(size * uSizeScale / max(1.0, -vp.z), 1.0, 44.0);',
    '  vColor = aColor; vAng0 = aInfo.y;',
    '}'
  ].join('\n');

  var AMB_FS = [
    'precision highp float;',
    'uniform float uTime; uniform float uAlpha; uniform vec3 uTint;',
    'varying vec3 vColor; varying float vAng0;',
    'void main() {',
    '  vec2 q = gl_PointCoord * 2.0 - 1.0;',
    '  float d = length(q);',
    '  float a = smoothstep(1.0, 0.18, d);',
    '  float tw = 0.55 + 0.45 * sin(uTime * (1.1 + 2.2 * fract(vAng0 * 3.17)) + vAng0 * 41.0);',
    '  vec3 col = mix(vec3(1.0, 0.92, 0.76), mix(vColor, uTint, 0.45), 0.62);',
    '  gl_FragColor = vec4(col * a * tw * uAlpha, a * tw * uAlpha * 0.55);',
    '}'
  ].join('\n');

  // ---------- 背景：暗夜渐变 + 强调色光晕 + 轻暗角 + 微噪点（存图 / 录屏时以不透明方式铺满整屏）
  var BG_VS = [
    'attribute vec2 aCorner;',
    'varying vec2 vUV;',
    'void main(){ vUV = aCorner * 0.5 + 0.5; gl_Position = vec4(aCorner, 0.0, 1.0); }'
  ].join('\n');
  var BG_FS = [
    'precision highp float;',
    'varying vec2 vUV;',
    'uniform vec3 uAccent; uniform float uTime;',
    'void main(){',
    '  vec3 top = vec3(0.043, 0.062, 0.125);',
    '  vec3 bot = vec3(0.024, 0.038, 0.078);',
    '  vec3 col = mix(bot, top, vUV.y);',
    '  vec2 c = (vUV - vec2(0.5, 0.58)); c.x *= 1.15;',
    '  float glow = exp(-dot(c, c) * 5.2);',
    '  col += uAccent * 0.17 * glow;',
    '  float v = smoothstep(0.88, 0.24, length((vUV - 0.5) * vec2(1.04, 0.92)));',
    '  col *= 0.70 + 0.30 * v;',
    '  float n = fract(sin(dot(vUV * vec2(1234.5, 987.6), vec2(12.9898, 78.233))) * 43758.5453);',
    '  col += (n - 0.5) * 0.012;',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  // ---------- 飘雪星尘：整屏缓缓落下的细雪，被风带着斜飘（氛围特效，不跟手）
  var SNOW_VS = [
    'attribute vec4 aInfo; attribute vec3 aColor;',
    'uniform vec2 uRes;',
    'uniform float uTime; uniform float uWind; uniform float uAlpha; uniform float uScale;',
    'varying vec3 vColor; varying float vA; varying float vSeed;',
    'void main(){',
    '  float seed = aInfo.w;',
    '  float sp = 0.020 + 0.032 * fract(seed * 3.7);',
    '  float y = fract(aInfo.y + uTime * sp);',
    '  float x = fract(aInfo.x + 0.022 * sin(uTime * (0.32 + 0.55 * seed) + seed * 31.0) + uWind * 0.085 * sin(uTime * 0.7 + seed * 17.0) + uWind * 0.05);',
    '  vec2 uv = vec2(x, y);',
    '  vec2 px = vec2(uv.x, 1.0 - uv.y) * uRes;',
    '  gl_Position = vec4((px / uRes) * 2.0 - 1.0, 0.0, 1.0);',
    '  float tw = 0.55 + 0.45 * sin(uTime * (1.0 + 2.2 * seed) + seed * 44.0);',
    '  gl_PointSize = clamp((1.5 + 2.9 * fract(seed * 5.7)) * uScale * (0.70 + 0.50 * tw), 1.0, 12.0);',
    '  vColor = aColor; vSeed = seed;',
    '  vA = uAlpha * (0.34 + 0.46 * tw) * smoothstep(0.0, 0.08, uv.y) * smoothstep(1.0, 0.90, uv.y);',
    '}'
  ].join('\n');

  var SNOW_FS = [
    'precision highp float;',
    'varying vec3 vColor; varying float vA; varying float vSeed;',
    'uniform vec3 uTint;',
    'void main(){',
    '  vec2 q = gl_PointCoord * 2.0 - 1.0;',
    '  float r = length(q);',
    '  float a = smoothstep(1.0, 0.10, r);',
    '  vec3 col = mix(vec3(0.96, 0.98, 1.0), mix(vColor, uTint, 0.5), 0.45);',
    '  float al = a * vA;',
    '  gl_FragColor = vec4(col * al, al * 0.5);',
    '}'
  ].join('\n');

  function buildSnow() {
    var N = 110;
    var v = new Float32Array(N * 7);
    var rnd = GLU.rng(2468);
    var pal = [[0.90, 0.95, 1.0], [1.0, 0.96, 0.88], [0.80, 0.92, 1.0], [1.0, 0.88, 0.72]];
    var o = 0;
    for (var i = 0; i < N; i++) {
      var c = pal[Math.floor(rnd() * pal.length)];
      v[o++] = rnd(); v[o++] = rnd(); v[o++] = 0; v[o++] = rnd();
      v[o++] = c[0]; v[o++] = c[1]; v[o++] = c[2];
    }
    return { vertices: v, count: N };
  }

  // ---------- 随手光尘：跟随手的大团光雾（保留跟随，但聚得松、有体积感）
  //   按 seed 分为三类：<0.55 环绕尘（围手大范围慢绕）/ 0.55~0.85 拖尾火花（沿运动反方向铺开）/ >=0.85 聚拢光环
  var HAND_VS = [
    'attribute vec4 aInfo;',   // ang0, radK, spinK, seed
    'attribute vec3 aColor;',
    'uniform vec2 uCenter; uniform vec2 uRes; uniform vec2 uVel;',
    'uniform float uTime; uniform float uAmt; uniform float uEnergy; uniform float uBurst; uniform float uScale;',
    'varying vec3 vColor; varying float vSeed; varying float vFade;',
    'void main() {',
    '  float seed = aInfo.w;',
    '  float kind = step(0.55, seed) + step(0.85, seed);',
    '  float gather = smoothstep(0.0, 1.0, uAmt) * 0.78;',   // 只聚到 78%，永远留一圈松散外层
    '  float minD = min(uRes.x, uRes.y);',
    '  float ang = aInfo.x + uTime * (0.30 + 0.85 * aInfo.z) * (1.0 + 2.4 * uEnergy + 1.4 * uBurst);',
    '  float wob = 0.60 + 0.40 * sin(uTime * (0.8 + 1.6 * seed) + aInfo.x * 5.0);',
    '  float nearR = (0.055 + 0.240 * aInfo.y) * minD * wob * (1.0 + 0.70 * uEnergy + 1.30 * uBurst);',
    '  float farR = (0.62 + 0.50 * aInfo.y) * minD;',
    '  float R = mix(farR, nearR, gather);',
    '  vec2 off = vec2(cos(ang), sin(ang) * 0.92) * R;',
    '  float sz = (2.6 + 4.4 * fract(seed * 6.13)) * uScale * (0.55 + 0.85 * uEnergy + 0.55 * uBurst) * (0.42 + 0.58 * gather);',
    '  float fade = smoothstep(0.0, 0.45, uAmt);',
    '  if (kind > 0.5 && kind < 1.5) {',
    // 拖尾火花：沿运动方向反向铺开，横向带一点抖动
    '    float back = (0.10 + 0.62 * aInfo.y) * minD * (0.40 + uEnergy * 1.25);',
    '    float perp = (aInfo.x - 3.14159) * (0.018 + 0.040 * uEnergy) * minD;',
    '    off = -uVel * back + vec2(-uVel.y, uVel.x) * perp;',
    '    sz = (1.9 + 3.4 * fract(seed * 9.1)) * uScale * (0.45 + 1.15 * uEnergy + 0.5 * uBurst) * (0.40 + 0.60 * gather);',
    '    fade = smoothstep(0.0, 0.45, uAmt) * smoothstep(0.04, 0.50, uEnergy + 0.30 * uBurst);',
    '  } else if (kind >= 1.5) {',
    // 聚拢光环：蓄势时收紧，爆发时向外扩散
    '    float bang = aInfo.x + uTime * (0.9 + 0.55 * aInfo.z) * (1.0 + 2.0 * uEnergy);',
    '    float ringR = (0.150 + 0.040 * sin(uTime * 1.7 + seed * 19.0) + 0.30 * uBurst + 0.090 * uEnergy) * minD;',
    '    off = vec2(cos(bang), sin(bang) * 0.95) * ringR;',
    '    sz = (2.8 + 3.4 * fract(seed * 4.7)) * uScale * (0.70 + 0.65 * uBurst + 0.40 * uEnergy);',
    '    fade = smoothstep(0.0, 0.45, uAmt) * (0.52 + 0.48 * uBurst);',
    '  }',
    '  vec2 px = uCenter + off;',
    '  gl_Position = vec4((px / uRes) * 2.0 - 1.0, 0.0, 1.0);',
    '  float szc = clamp(sz, 1.0, 46.0);',
    '  gl_PointSize = szc;',
    '  vColor = aColor; vSeed = seed; vFade = fade;',
    '}'
  ].join('\n');

  var HAND_FS = [
    'precision highp float;',
    'uniform float uTime; uniform float uAlpha; uniform vec3 uTint;',
    'varying vec3 vColor; varying float vSeed; varying float vFade;',
    'void main() {',
    '  vec2 q = gl_PointCoord * 2.0 - 1.0;',
    '  float d = length(q);',
    '  float a = smoothstep(1.0, 0.12, d);',
    '  float tw = 0.55 + 0.45 * sin(uTime * (2.0 + 2.6 * fract(vSeed * 5.7)) + vSeed * 37.0);',
    '  vec3 col = mix(vec3(1.0, 0.93, 0.78), mix(vColor, uTint, 0.5), 0.6);',
    '  float al = a * tw * uAlpha * vFade;',
    '  gl_FragColor = vec4(col * al, al * 0.55);',
    '}'
  ].join('\n');

  function buildHandDust() {
    var N = 150;
    var v = new Float32Array(N * 7);
    var o = 0;
    var pal = [
      [1.0, 0.88, 0.60], [1.0, 0.74, 0.42], [1.0, 0.96, 0.84],
      [0.72, 0.86, 1.0], [0.60, 0.94, 0.86], [1.0, 0.66, 0.40], [1.0, 0.80, 0.92]
    ];
    for (var i = 0; i < N; i++) {
      var ang0 = Math.random() * Math.PI * 2;
      var radK = Math.pow(Math.random(), 0.8);
      var spinK = (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.65);
      var seed = (i + Math.random()) / N;
      var c = pal[Math.floor(Math.random() * pal.length)];
      v[o++] = ang0; v[o++] = radK; v[o++] = spinK; v[o++] = seed;
      v[o++] = c[0]; v[o++] = c[1]; v[o++] = c[2];
    }
    return { vertices: v, count: N };
  }

  function buildAmbient() {
    // 三层外围：① 环绕光点双壳（内快外慢）② 树底光尘环 ③ 高处缓慢浮游的大光斑
    var N = 176;
    var v = new Float32Array(N * 7);
    var o = 0;
    var pal = [
      [1.0, 0.86, 0.58], [1.0, 0.74, 0.40], [0.65, 0.82, 1.0],
      [0.55, 0.92, 0.85], [0.95, 0.95, 0.90], [1.0, 0.62, 0.38]
    ];
    var groundPal = [[1.0, 0.80, 0.46], [1.0, 0.90, 0.62], [0.98, 0.72, 0.40]];
    function put(radius, ang0, spin, y, c) {
      v[o++] = radius; v[o++] = ang0; v[o++] = spin; v[o++] = y;
      v[o++] = c[0]; v[o++] = c[1]; v[o++] = c[2];
    }
    for (var i = 0; i < N; i++) {
      var u = i / N;
      var c = pal[Math.floor(Math.random() * pal.length)];
      if (u < 0.52) {
        // 内壳：贴近树冠，转得稍快、点稍小
        put(1.28 + Math.random() * 0.85, Math.random() * Math.PI * 2,
          (0.14 + Math.random() * 0.30) * (Math.random() < 0.5 ? 1 : -1),
          0.25 + Math.random() * 3.05, c);
      } else if (u < 0.80) {
        // 外壳：远离树的大半径慢速漂移
        put(2.15 + Math.random() * 1.05, Math.random() * Math.PI * 2,
          (0.05 + Math.random() * 0.16) * (Math.random() < 0.5 ? 1 : -1),
          0.30 + Math.random() * 3.00, c);
      } else if (u < 0.94) {
        // 树底光尘环：贴地一圈缓缓流转的暖尘
        put(1.42 + Math.random() * 0.85, Math.random() * Math.PI * 2,
          (0.06 + Math.random() * 0.14) * (Math.random() < 0.5 ? 1 : -1),
          0.05 + Math.random() * 0.16, groundPal[Math.floor(Math.random() * groundPal.length)]);
      } else {
        // 高处浮游：少而大的柔光斑，慢速上下浮动
        put(0.70 + Math.random() * 1.10, Math.random() * Math.PI * 2,
          (0.03 + Math.random() * 0.09) * (Math.random() < 0.5 ? 1 : -1),
          2.9 + Math.random() * 1.15, c);
      }
    }
    return { vertices: v, count: N };
  }

  function createRenderer(opts) {
    var gl = opts.gl;
    // 树序必须与 lib/themes.js 完全一致：0 金弦 / 1 松灯 / 2 流萤 / 3 星图 / 4 铅字 / 5 冰晶 / 6 彩窗 / 7 苹果
    var trees = [Harp.create(gl), Trad.create(gl), Bokeh.create(gl), Lattice.create(gl),
      Type.create(gl), Ice.create(gl), Glass.create(gl), Apple.create(gl)];
    var ambProg = GLU.createProgram(gl, AMB_VS, AMB_FS);
    var amb = buildAmbient();
    var ambBuf = GLU.buffer(gl, amb.vertices);
    var bgProg = GLU.createProgram(gl, BG_VS, BG_FS);
    var bgBuf = GLU.buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    var snowProg = GLU.createProgram(gl, SNOW_VS, SNOW_FS);
    var snow = buildSnow();
    var snowBuf = GLU.buffer(gl, snow.vertices);
    var dustProg = GLU.createProgram(gl, HAND_VS, HAND_FS);
    var dust = buildHandDust();
    var dustBuf = GLU.buffer(gl, dust.vertices);
    var env = {
      proj: null, view: null,
      time: 0, wind: 0,
      resW: 1, resH: 1, sizeScale: 1,
      quality: 'high'
    };
    var camTarget = [0, 1.66, 0];

    function render(frame) {
      var resW = gl.drawingBufferWidth || opts.pixelW || 1;
      var resH = gl.drawingBufferHeight || opts.pixelH || 1;
      var t = frame.time || 0;
      var layers = frame.layers || [];

      // 层信息汇总：整体透明度 / 消散
      var maxAlpha = 0, maxDis = 0;
      for (var i = 0; i < layers.length; i++) {
        var L0 = layers[i];
        maxAlpha = Math.max(maxAlpha, L0.alpha === undefined ? 1 : L0.alpha);
        maxDis = Math.max(maxDis, L0.dissolve || 0);
      }

      gl.viewport(0, 0, resW, resH);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.depthMask(false);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      var acc = frame.accent || [1.0, 0.84, 0.55];

      // 不透明背景（存图 / 录屏）：暗夜渐变 + 强调色光晕
      if (frame.background) {
        GLU.begin(gl, bgProg);
        gl.disable(gl.BLEND);
        GLU.attrib(gl, bgProg, 'aCorner', bgBuf, 2);
        gl.uniform1f(bgProg.u('uTime'), t);
        gl.uniform3f(bgProg.u('uAccent'), acc[0], acc[1], acc[2]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      // 相机绕树 orbit（树在转的观感）
      // 窄屏自适应机距：画面越窄，相机越往后退，保证树整体限制在画面框内
      // 取负：正 rot（右旋 / 布朝右）在画面上表现为树向右转——与「左旋 / 右旋」文案一致
      var rot = -(frame.rot || 0);
      var dist = CAM_DIST;
      var halfW = Math.tan(FOV / 2) * dist * (resW / Math.max(1, resH));
      if (halfW < FIT_HALF_W) dist *= FIT_HALF_W / halfW;
      var eye = [
        Math.sin(rot) * dist + 0.22 * Math.sin(t * 0.23) * Math.cos(rot),
        1.66 + 0.05 * Math.sin(t * 0.31),
        Math.cos(rot) * dist - 0.22 * Math.sin(t * 0.23) * Math.sin(rot)
      ];
      env.proj = GLU.perspective(FOV, resW / resH, 0.1, 40);
      env.view = GLU.lookAt(eye, camTarget, [0, 1, 0]);
      env.time = t;
      env.wind = frame.wind || 0;
      env.resW = resW;
      env.resH = resH;
      env.sizeScale = resH / (2 * Math.tan(FOV / 2));
      env.quality = frame.quality || 'high';

      for (var j = 0; j < layers.length; j++) {
        var L = layers[j];
        if (L.alpha !== undefined && L.alpha <= 0.002) continue;
        var tree = trees[L.index];
        if (!tree) continue;
        tree.draw(env, {
          open: L.open === undefined ? 1 : L.open,
          lit: L.lit === undefined ? 1 : L.lit,
          dissolve: L.dissolve || 0,
          alpha: L.alpha === undefined ? 1 : L.alpha,
          scale: L.scale === undefined ? 1 : L.scale
        });
      }

      // 常态环绕特效：随机光点绕树漂浮，随风漂移
      if (maxAlpha > 0.02) {
        var n = env.quality === 'low' ? Math.round(amb.count * 0.28) : amb.count;
        GLU.begin(gl, ambProg);
        GLU.blendAdd(gl);
        GLU.attribs(gl, ambProg, ambBuf, [['aInfo', 4], ['aColor', 3]]);
        gl.uniformMatrix4fv(ambProg.u('uProj'), false, env.proj);
        gl.uniformMatrix4fv(ambProg.u('uView'), false, env.view);
        gl.uniform1f(ambProg.u('uTime'), t);
        gl.uniform1f(ambProg.u('uWind'), env.wind);
        gl.uniform1f(ambProg.u('uSizeScale'), env.sizeScale);
        gl.uniform1f(ambProg.u('uScale'), frame.scale === undefined ? 1 : frame.scale);
        gl.uniform1f(ambProg.u('uAlpha'), maxAlpha * (1 - 0.72 * maxDis));
        gl.uniform3f(ambProg.u('uTint'), acc[0], acc[1], acc[2]);
        gl.drawArrays(gl.POINTS, 0, n);
      }

      var uScale = Math.max(1, Math.min(resW, resH) / 360);

      // 飘雪星尘：整屏缓缓落下，被风带着斜飘（氛围特效，不跟手）
      if (frame.snow !== false && maxAlpha > 0.02) {
        var sn = env.quality === 'low' ? Math.round(snow.count * 0.36) : snow.count;
        GLU.begin(gl, snowProg);
        GLU.blendAdd(gl);
        GLU.attribs(gl, snowProg, snowBuf, [['aInfo', 4], ['aColor', 3]]);
        gl.uniform2f(snowProg.u('uRes'), resW, resH);
        gl.uniform1f(snowProg.u('uTime'), t);
        gl.uniform1f(snowProg.u('uWind'), env.wind);
        gl.uniform1f(snowProg.u('uScale'), uScale);
        gl.uniform1f(snowProg.u('uAlpha'), maxAlpha * (1 - 0.55 * maxDis) * 0.88);
        gl.uniform3f(snowProg.u('uTint'), acc[0], acc[1], acc[2]);
        gl.drawArrays(gl.POINTS, 0, sn);
      }

      // 随手光尘：跟随手的大团光雾（聚得松、有体积感；amt=0 时淡出散开；energy 手速驱动；burst 动作爆发）
      var hand = frame.hand;
      if (hand && hand.amt > 0.01 && maxAlpha > 0.02) {
        var hx = Math.max(0, Math.min(1, hand.x)) * resW;
        var hy = (1 - Math.max(0, Math.min(1, hand.y))) * resH;
        var hn = env.quality === 'low' ? Math.round(dust.count * 0.45) : dust.count;
        GLU.begin(gl, dustProg);
        GLU.blendAdd(gl);
        GLU.attribs(gl, dustProg, dustBuf, [['aInfo', 4], ['aColor', 3]]);
        gl.uniform2f(dustProg.u('uRes'), resW, resH);
        gl.uniform2f(dustProg.u('uCenter'), hx, hy);
        gl.uniform2f(dustProg.u('uVel'), hand.vx || 0, -(hand.vy || 0));
        gl.uniform1f(dustProg.u('uTime'), t);
        gl.uniform1f(dustProg.u('uAmt'), hand.amt);
        gl.uniform1f(dustProg.u('uEnergy'), hand.energy || 0);
        gl.uniform1f(dustProg.u('uBurst'), hand.burst || 0);
        gl.uniform1f(dustProg.u('uScale'), uScale);
        gl.uniform1f(dustProg.u('uAlpha'), maxAlpha * (1 - 0.5 * maxDis) * 0.92);
        gl.uniform3f(dustProg.u('uTint'), acc[0], acc[1], acc[2]);
        gl.drawArrays(gl.POINTS, 0, hn);
      }
    }

    return {
      render: render,
      treeCount: trees.length
    };
  }

  return { createRenderer: createRenderer, FOV: FOV, CAM_DIST: CAM_DIST };
});
