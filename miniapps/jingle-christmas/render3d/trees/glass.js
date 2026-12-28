/**
 * S6 彩窗琉璃树（Stained Glass Tree）
 *   ｜母题：教堂彩窗 → 约 120 片彩色玻璃沿圆锥分层环排成树，片与片之间留出细黑铅条
 *   ｜3D：每片玻璃是面向相机的矩形公告板，片内带弧面透光与色带，四周压暗成铅缝
 *   ｜掌风：一波亮光沿高度扫过整面彩窗（vGlow），玻璃片随风扇动错位
 *   ｜OK：玻璃片旋飞成彩色碎屑，再聚回成树
 *   ｜收拢：向树心聚成一枚暖光彩窗花苞
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../glutil.js'), require('./adorn.js'), require('./spark.js'));
  else root.TreeGlass = factory(root.GLU, root.TreeAdorn, root.TreeSpark);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (GLU, Adorn, Spark) {
  'use strict';

  var H = 3.0, R = 0.92;
  var RINGS = 11, RING_H = 2.58 / RINGS, N_MOTE = 120, N_DUST = 40;

  var PAL = [
    { c: [0.24, 0.88, 0.54], w: 0.20 },  // 祖母绿
    { c: [1.00, 0.30, 0.34], w: 0.16 },  // 宝石红
    { c: [1.00, 0.71, 0.28], w: 0.18 },  // 琥珀金
    { c: [0.31, 0.55, 1.00], w: 0.18 },  // 宝蓝
    { c: [0.20, 0.80, 0.78], w: 0.10 },  // 青绿
    { c: [1.00, 0.90, 0.70], w: 0.10 },  // 暖白
    { c: [0.20, 0.74, 0.44], w: 0.08 }   // 深松绿
  ];
  function pickColor(rnd) {
    var r = rnd(), acc = 0;
    for (var i = 0; i < PAL.length; i++) {
      acc += PAL[i].w;
      if (r <= acc) return PAL[i].c;
    }
    return PAL[0].c;
  }
  function shrink(x, y, z) {
    return [x * 0.20, 1.45 + (y - 1.45) * 0.30, z * 0.20];
  }

  function build() {
    var rnd = GLU.rng(6262);
    var panes = [], motes = [];
    for (var j = 0; j < RINGS; j++) {
      var t = (j + 0.5) / RINGS;
      var y = 0.36 + t * 2.54;
      var maxR = R * Math.pow(1 - t * 0.965, 0.95) + 0.025;
      var n = Math.max(4, Math.round(2 * Math.PI * maxR / 0.30));
      var span = Math.PI * 2 / n;
      var hw = maxR * span * 0.82 * 0.5;
      var hh = RING_H * 0.44;
      for (var i = 0; i < n; i++) {
        // 交错半格排布，形成砖砌的彩窗网格
        var th = i * span + (j % 2 ? span * 0.5 : 0) + (rnd() - 0.5) * span * 0.08;
        var r = maxR * (0.94 + 0.06 * rnd());
        var x = r * Math.cos(th), z = r * Math.sin(th);
        var b = shrink(x, y, z);
        panes.push({
          x: x, y: y, z: z, bx: b[0], by: b[1], bz: b[2],
          color: pickColor(rnd), w: hw * (0.92 + 0.10 * rnd()), h: hh * (0.92 + 0.10 * rnd()),
          kind: 4, seed: rnd(), rot: (rnd() - 0.5) * 0.16, alpha: 0.80 + 0.20 * rnd()
        });
      }
    }
    // 彩窗光尘：贴着外表面的彩色星芒
    for (var k = 0; k < N_MOTE; k++) {
      var tk = Math.pow(rnd(), 0.8);
      var yk = 0.40 + tk * 2.50;
      var mk = R * Math.pow(1 - tk * 0.96, 0.95) + 0.02;
      var thk = rnd() * Math.PI * 2;
      var rk = mk * (0.86 + 0.22 * rnd());
      var xk = rk * Math.cos(thk), zk = rk * Math.sin(thk);
      var bk = shrink(xk, yk, zk);
      var col = rnd() < 0.45 ? [1.0, 0.86, 0.56] : pickColor(rnd);
      motes.push({
        x: xk, y: yk, z: zk, bx: bk[0], by: bk[1], bz: bk[2],
        color: col, size: 0.028 + 0.048 * Math.pow(rnd(), 1.3), seed: rnd(), kind: 0, tw: 1.2 + 1.4 * rnd()
      });
    }
    // 地面暖金微尘
    for (var d = 0; d < N_DUST; d++) {
      var a = rnd() * Math.PI * 2, rr = 0.2 + Math.pow(rnd(), 0.8) * 1.1;
      var xd = rr * Math.cos(a), zd = rr * Math.sin(a) * 0.7, yd = 0.03 + rnd() * 0.26;
      var bd = shrink(xd, yd, zd);
      motes.push({
        x: xd, y: yd, z: zd, bx: bd[0], by: bd[1], bz: bd[2],
        color: rnd() < 0.5 ? [1.0, 0.82, 0.48] : [1.0, 0.92, 0.74], size: 0.022 + 0.032 * rnd(),
        seed: rnd(), kind: 1, tw: 0.8 + 0.5 * rnd()
      });
    }
    return { panes: panes, motes: motes };
  }

  function create(gl) {
    var adorn = Adorn.create(gl);
    var spark = Spark.create(gl);
    var flare = GLU.createFlare(gl);
    var geo = build();
    var paneBatch = adorn.makeBatch(geo.panes);
    var moteBatch = spark.makeBatch(geo.motes);

    return {
      draw: function (env, L) {
        var t = env.time, open = L.open, lit = L.lit, dis = L.dissolve;
        var alpha = L.alpha, sc = L.scale, wind = env.wind;

        // 1. 地面暖光（彩窗透出的光落在雪地上）
        flare.draw(env, {
          x: 0, y: 0.03, z: 0.1, sx: 1.46 * sc, sy: 0.44 * sc,
          spikes: 0, rays: 0, halo: 1.45, coreW: 0.34, hard: 0.55,
          core: [1.0, 0.90, 0.66], edge: [1.0, 0.58, 0.28],
          intensity: (0.14 + 0.46 * lit) * (1 - dis) * (0.5 + 0.5 * open), alpha: alpha
        });

        // 2. 彩窗玻璃片
        paneBatch.draw(env, L, 1.0);

        // 3. 彩色光尘
        var total = N_MOTE + N_DUST;
        moteBatch.draw(env, { open: open, lit: lit, dissolve: dis, alpha: alpha, scale: sc, count: env.quality === 'low' ? Math.round(total * 0.6) : total }, 1.0);

        // 4. 树干
        var trunkK = (0.25 + 0.75 * open) * (1 - 0.7 * dis);
        flare.draw(env, {
          x: 0, y: GLU.lerp(1.10, 0.30, open), z: 0, sx: 0.10 * sc, sy: GLU.lerp(0.20, 0.44, open) * sc,
          spikes: 0, rays: 0, halo: 1.25, coreW: 0.42, hard: 0.55,
          core: [1.0, 0.88, 0.62], edge: [1.0, 0.62, 0.30],
          intensity: (0.10 + 0.24 * lit) * trunkK, alpha: alpha
        });

        // 5. 顶星：金色八角星
        var starY = GLU.lerp(2.44, 3.06, open);
        var starX = (wind * 0.14 + 0.025 * Math.sin(t * 0.9)) * open;
        var ss = GLU.lerp(0.25, 0.46, open) * sc;
        flare.draw(env, {
          x: starX, y: starY, z: 0, sx: ss, sy: ss,
          spikes: 8, rot: t * 0.07 + 0.2, sharp: 8.6, woven: 0.85, halo: 0.9, rays: 1.0, coreW: 0.9, hard: 0.28,
          core: [1.0, 0.95, 0.80], edge: [1.0, 0.64, 0.28],
          intensity: GLU.lerp(0.30, 0.74, lit) * (1 - 0.25 * dis), alpha: alpha
        });

        // 6. 收拢态：彩窗花苞
        if (open < 0.985) {
          var k = 1 - open;
          flare.draw(env, {
            x: 0, y: 1.44, z: 0.25, sx: 0.56 * sc, sy: 0.60 * sc,
            spikes: 0, rays: 0, halo: 1.35, coreW: 0.5, hard: 0.35,
            core: [1.0, 0.92, 0.72], edge: [1.0, 0.62, 0.30],
            intensity: k * (0.18 + 0.44 * lit), alpha: alpha
          });
        }
      }
    };
  }

  return { create: create, title: '彩窗琉璃树' };
});
