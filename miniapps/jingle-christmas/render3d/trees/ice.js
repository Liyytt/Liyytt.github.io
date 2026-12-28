/**
 * S5 冰晶棱镜树（Ice Prism Tree）
 *   ｜母题：冰晶棱镜 → 约 170 枚菱形冰棱沿圆锥层层收分堆出树形，冷青白到冰蓝的折射碎光
 *   ｜3D：冰棱是面向相机的菱形公告板，左右两个棱面明暗不同 + 中脊高光 + 边缘亮线
 *   ｜掌风：整树碎光乱闪（冰棱闪烁相位加速）、冰棱随风扇动并错位
 *   ｜OK：冰棱向外旋飞化作碎光，再聚回成树
 *   ｜收拢：向树心缩成一枚"冰晶花苞"
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../glutil.js'), require('./adorn.js'), require('./spark.js'));
  else root.TreeIce = factory(root.GLU, root.TreeAdorn, root.TreeSpark);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (GLU, Adorn, Spark) {
  'use strict';

  var H = 3.0, R = 0.90;
  var N_SHARD = 170, N_GLINT = 170, N_FROST = 50;

  var ICE_PAL = [
    [0.82, 0.94, 1.00], [0.62, 0.86, 1.00], [0.52, 0.78, 0.98],
    [0.74, 0.97, 0.96], [0.94, 0.98, 1.00], [0.66, 0.90, 0.98]
  ];
  var GLINT_PAL = [[0.95, 0.99, 1.00], [0.72, 0.92, 1.00], [0.86, 1.00, 0.98]];

  function pick(rnd, pal) { return pal[Math.floor(rnd() * pal.length) % pal.length]; }
  function shrink(x, y, z) {
    return [x * 0.22, 1.45 + (y - 1.45) * 0.32, z * 0.22];
  }

  function build() {
    var rnd = GLU.rng(5051);
    var shards = [], dust = [];
    for (var i = 0; i < N_SHARD; i++) {
      var t = Math.pow(rnd(), 0.84);
      var y = 0.30 + t * 2.62;
      var maxR = R * Math.pow(1 - t, 0.96) + 0.015;
      var th = rnd() * Math.PI * 2;
      var r = maxR * (0.52 + 0.48 * rnd());
      var x = r * Math.cos(th), z = r * Math.sin(th);
      var h = (0.15 + 0.17 * rnd()) * (0.55 + 0.55 * (1 - t));
      var w = h * (0.32 + 0.20 * rnd());
      var rot = -0.58 * Math.cos(th) * (0.55 + 0.45 * rnd()) + (rnd() - 0.5) * 0.36;
      var b = shrink(x, y, z);
      shards.push({
        x: x, y: y, z: z, bx: b[0], by: b[1], bz: b[2],
        color: pick(rnd, ICE_PAL), w: w, h: h, kind: 3, seed: rnd(), rot: rot,
        alpha: 0.72 + 0.28 * rnd()
      });
    }
    // 碎光星芒：贴着冰棱外表面分布，让轮廓更清晰
    for (var k = 0; k < N_GLINT; k++) {
      var tk = Math.pow(rnd(), 0.80);
      var yk = 0.34 + tk * 2.58;
      var mk = R * Math.pow(1 - tk, 0.95) + 0.015;
      var thk = rnd() * Math.PI * 2;
      var rk = mk * (0.78 + 0.26 * rnd());
      var xk = rk * Math.cos(thk), zk = rk * Math.sin(thk);
      var bk = shrink(xk, yk, zk);
      dust.push({
        x: xk, y: yk, z: zk, bx: bk[0], by: bk[1], bz: bk[2],
        color: pick(rnd, GLINT_PAL), size: 0.030 + 0.055 * Math.pow(rnd(), 1.4),
        seed: rnd(), kind: 0, tw: 1.5 + 1.5 * rnd()
      });
    }
    // 地面霜雾：贴地的细碎冷光
    for (var f = 0; f < N_FROST; f++) {
      var a = rnd() * Math.PI * 2;
      var rr = 0.22 + Math.pow(rnd(), 0.8) * 1.15;
      var xf = rr * Math.cos(a), zf = rr * Math.sin(a) * 0.7;
      var yf = 0.03 + rnd() * 0.30;
      var bf = shrink(xf, yf, zf);
      dust.push({
        x: xf, y: yf, z: zf, bx: bf[0], by: bf[1], bz: bf[2],
        color: pick(rnd, ICE_PAL), size: 0.022 + 0.034 * rnd(),
        seed: rnd(), kind: 1, tw: 0.8 + 0.6 * rnd()
      });
    }
    return { shards: shards, dust: dust };
  }

  function create(gl) {
    var adorn = Adorn.create(gl);
    var spark = Spark.create(gl);
    var flare = GLU.createFlare(gl);
    var geo = build();
    var shardBatch = adorn.makeBatch(geo.shards);
    var dustBatch = spark.makeBatch(geo.dust);

    return {
      draw: function (env, L) {
        var t = env.time, open = L.open, lit = L.lit, dis = L.dissolve;
        var alpha = L.alpha, sc = L.scale, wind = env.wind;

        // 1. 地面冷光
        flare.draw(env, {
          x: 0, y: 0.03, z: 0.1, sx: 1.42 * sc, sy: 0.42 * sc,
          spikes: 0, rays: 0, halo: 1.45, coreW: 0.32, hard: 0.55,
          core: [0.86, 0.96, 1.0], edge: [0.36, 0.62, 0.95],
          intensity: (0.13 + 0.44 * lit) * (1 - dis) * (0.5 + 0.5 * open), alpha: alpha
        });

        // 2. 冰棱（菱形棱面）
        shardBatch.draw(env, L, 1.0);

        // 3. 碎光星芒 + 霜雾
        var count = env.quality === 'low' ? Math.round((N_GLINT + N_FROST) * 0.62) : (N_GLINT + N_FROST);
        dustBatch.draw(env, { open: open, lit: lit, dissolve: dis, alpha: alpha, scale: sc, count: count }, 1.0);

        // 4. 树干：冰蓝光柱
        var trunkK = (0.25 + 0.75 * open) * (1 - 0.7 * dis);
        flare.draw(env, {
          x: 0, y: GLU.lerp(1.10, 0.30, open), z: 0, sx: 0.085 * sc, sy: GLU.lerp(0.18, 0.42, open) * sc,
          spikes: 0, rays: 0, halo: 1.2, coreW: 0.4, hard: 0.55,
          core: [0.88, 0.97, 1.0], edge: [0.40, 0.68, 1.0],
          intensity: (0.10 + 0.24 * lit) * trunkK, alpha: alpha
        });

        // 5. 顶星：六角雪花星芒（冷白核 + 冰蓝边）
        var starY = GLU.lerp(2.44, 3.06, open);
        var starX = (wind * 0.14 + 0.025 * Math.sin(t * 0.85)) * open;
        var ss = GLU.lerp(0.24, 0.44, open) * sc;
        flare.draw(env, {
          x: starX, y: starY, z: 0, sx: ss, sy: ss,
          spikes: 6, rot: t * 0.08 + 0.25, sharp: 8.2, woven: 0.9, halo: 0.85, rays: 1.0, coreW: 0.9, hard: 0.26,
          core: [0.97, 0.99, 1.0], edge: [0.46, 0.78, 1.0],
          intensity: GLU.lerp(0.30, 0.76, lit) * (1 - 0.25 * dis), alpha: alpha
        });

        // 6. 收拢态冰晶花苞
        if (open < 0.985) {
          var k = 1 - open;
          flare.draw(env, {
            x: 0, y: 1.42, z: 0.2, sx: 0.56 * sc, sy: 0.62 * sc,
            spikes: 6, rot: t * 0.2, sharp: 5.0, woven: 0.7, halo: 1.1, rays: 0.55, coreW: 0.55, hard: 0.35,
            core: [0.95, 0.99, 1.0], edge: [0.42, 0.72, 1.0],
            intensity: k * (0.16 + 0.44 * lit), alpha: alpha
          });
        }
      }
    };
  }

  return { create: create, title: '冰晶棱镜树' };
});
