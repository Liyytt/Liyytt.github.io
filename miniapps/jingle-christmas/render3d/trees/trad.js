/**
 * S8 经典松灯树（Classic Pine Light Tree）
 *   ｜母题：传统圣诞树 → 五层松针裙摆层层收分，暖黄灯串自下而上螺旋缠绕，挂满红金球饰，树下堆礼盒
 *   ｜3D：松针是细密柔光点（按层排成锥形裙摆）；灯串是强呼吸的暖灯珠沿螺旋排列；
 *   ｜    球饰与礼盒是公告板饰件；顶星为暖金五角星
 *   ｜掌风：松针与灯串随风摆动、灯串亮波自下而上扫过、球饰摇摆并闪亮
 *   ｜OK：松针与灯火被吹散成金色雪光，再聚回成树
 *   ｜收拢：向树心收成一颗透暖光的松针花苞
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../glutil.js'), require('./adorn.js'), require('./spark.js'));
  else root.TreeTrad = factory(root.GLU, root.TreeAdorn, root.TreeSpark);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (GLU, Adorn, Spark) {
  'use strict';

  var TIERS = 5, PER_TIER = 128, N_BULB = 112, N_BAUBLE = 27;
  var TIER_R = [0.96, 0.78, 0.61, 0.44, 0.27];

  var PINE = [
    { c: [0.10, 0.36, 0.24], w: 0.30 },
    { c: [0.15, 0.48, 0.30], w: 0.34 },
    { c: [0.24, 0.62, 0.38], w: 0.22 },
    { c: [0.58, 0.84, 0.70], w: 0.08 },
    { c: [0.34, 0.70, 0.46], w: 0.06 }
  ];
  var BAUBLE = [
    { c: [1.00, 0.26, 0.30], w: 0.38 },  // 圣诞红
    { c: [1.00, 0.76, 0.30], w: 0.28 },  // 香槟金
    { c: [1.00, 0.92, 0.78], w: 0.14 },  // 暖象牙
    { c: [0.20, 0.72, 0.50], w: 0.10 },  // 松绿
    { c: [1.00, 0.56, 0.20], w: 0.10 }   // 琥珀
  ];
  var GIFT_COLORS = [[0.95, 0.22, 0.26], [0.95, 0.74, 0.34], [0.14, 0.46, 0.32], [0.92, 0.86, 0.76], [0.78, 0.14, 0.22], [0.96, 0.36, 0.30]];

  function pick(rnd, pal) {
    var r = rnd(), acc = 0;
    for (var i = 0; i < pal.length; i++) {
      acc += pal[i].w;
      if (r <= acc) return pal[i].c;
    }
    return pal[0].c;
  }
  function shrink(x, y, z) {
    return [x * 0.24, 1.45 + (y - 1.45) * 0.35, z * 0.24];
  }

  function build() {
    var rnd = GLU.rng(8383);
    var sparks = [], adorn = [];
    // 松针：五层锥形裙摆，越往外越密，边缘更亮
    for (var k = 0; k < TIERS; k++) {
      var baseY = 0.42 + k * 0.50;
      var tierR = TIER_R[k];
      var tierH = 0.68;
      for (var i = 0; i < PER_TIER; i++) {
        var u = Math.pow(rnd(), 0.62);
        var th = rnd() * Math.PI * 2;
        var r = u * tierR * (0.94 + 0.08 * rnd());
        var y = baseY + tierH * (1 - u) * 0.86 + (rnd() - 0.5) * 0.05;
        var x = r * Math.cos(th), z = r * Math.sin(th);
        var b = shrink(x, y, z);
        sparks.push({
          x: x, y: y, z: z, bx: b[0], by: b[1], bz: b[2],
          color: pick(rnd, PINE), size: 0.030 + 0.040 * rnd(), seed: rnd(), kind: 1, tw: 0.7 + 0.5 * rnd()
        });
      }
    }
    // 暖黄灯串：沿树体螺旋缠绕
    for (var q = 0; q < N_BULB; q++) {
      var t = q / (N_BULB - 1);
      var mq = 0.96 * Math.pow(1 - t * 0.97, 0.95) + 0.02;
      var thq = t * Math.PI * 2 * 4.4 + 0.35;
      var xq = mq * Math.cos(thq), zq = mq * Math.sin(thq);
      var yq = 0.46 + t * 2.46 + (rnd() - 0.5) * 0.03;
      var bq = shrink(xq, yq, zq);
      var cc = q % 4 === 0 ? [1.0, 0.94, 0.74] : (q % 4 === 2 ? [1.0, 0.72, 0.34] : [1.0, 0.84, 0.46]);
      sparks.push({
        x: xq, y: yq, z: zq, bx: bq[0], by: bq[1], bz: bq[2],
        color: cc, size: 0.048 + 0.030 * rnd(), seed: rnd(), kind: 2, tw: 1.5 + 1.3 * rnd()
      });
    }
    // 红金球饰
    for (var j = 0; j < N_BAUBLE; j++) {
      var tj = 0.08 + rnd() * 0.82;
      var yj = 0.48 + tj * 2.24;
      var mj = 0.96 * Math.pow(1 - tj * 0.97, 0.95) + 0.02;
      var thj = rnd() * Math.PI * 2;
      var rj = mj * (0.92 + 0.10 * rnd());
      var xj = rj * Math.cos(thj), zj = rj * Math.sin(thj);
      var bj = shrink(xj, yj, zj);
      var rad = 0.055 + 0.034 * rnd();
      adorn.push({
        x: xj, y: yj, z: zj, bx: bj[0], by: bj[1], bz: bj[2],
        color: pick(rnd, BAUBLE), w: rad, h: rad, kind: 0, seed: rnd(), rot: (rnd() - 0.5) * 0.3, alpha: 0.92
      });
    }
    // 树下礼盒
    var boxes = [
      { x: -0.42, y: 0.15, z: 0.36, s: 0.155, c: 0 }, { x: 0.44, y: 0.13, z: 0.30, s: 0.135, c: 1 },
      { x: -0.06, y: 0.20, z: 0.54, s: 0.17, c: 2 }, { x: 0.22, y: 0.10, z: 0.64, s: 0.11, c: 3 },
      { x: -0.68, y: 0.10, z: 0.22, s: 0.10, c: 4 }, { x: 0.66, y: 0.09, z: 0.20, s: 0.095, c: 5 }
    ];
    for (var g = 0; g < boxes.length; g++) {
      var bx = boxes[g];
      var bb = shrink(bx.x, bx.y, bx.z);
      adorn.push({
        x: bx.x, y: bx.y, z: bx.z, bx: bb[0], by: bb[1], bz: bb[2],
        color: GIFT_COLORS[bx.c], w: bx.s, h: bx.s * 0.92, kind: 1, seed: rnd(), rot: (rnd() - 0.5) * 0.22, alpha: 0.96
      });
    }
    return { sparks: sparks, adorn: adorn };
  }

  function create(gl) {
    var adorn = Adorn.create(gl), spark = Spark.create(gl), flare = GLU.createFlare(gl);
    var geo = build();
    var sparkBatch = spark.makeBatch(geo.sparks);
    var adornBatch = adorn.makeBatch(geo.adorn);
    var totalSparks = TIERS * PER_TIER + N_BULB;

    return {
      draw: function (env, L) {
        var t = env.time, open = L.open, lit = L.lit, dis = L.dissolve;
        var alpha = L.alpha, sc = L.scale, wind = env.wind, quality = env.quality;

        // 1. 地面暖光
        flare.draw(env, {
          x: 0, y: 0.03, z: 0.1, sx: 1.52 * sc, sy: 0.46 * sc,
          spikes: 0, rays: 0, halo: 1.5, coreW: 0.35, hard: 0.55,
          core: [1.0, 0.88, 0.62], edge: [1.0, 0.58, 0.26],
          intensity: (0.15 + 0.50 * lit) * (1 - dis) * (0.5 + 0.5 * open), alpha: alpha
        });

        // 2. 松针 + 灯串
        sparkBatch.draw(env, { open: open, lit: lit, dissolve: dis, alpha: alpha, scale: sc, count: quality === 'low' ? Math.round(totalSparks * 0.6) : totalSparks }, 1.0);

        // 3. 球饰 + 礼盒
        adornBatch.draw(env, L, 1.0);

        // 4. 树干
        var trunkK = (0.25 + 0.75 * open) * (1 - 0.7 * dis);
        flare.draw(env, {
          x: 0, y: GLU.lerp(1.10, 0.30, open), z: 0, sx: 0.105 * sc, sy: GLU.lerp(0.20, 0.46, open) * sc,
          spikes: 0, rays: 0, halo: 1.25, coreW: 0.42, hard: 0.55,
          core: [1.0, 0.86, 0.60], edge: [1.0, 0.64, 0.32],
          intensity: (0.10 + 0.22 * lit) * trunkK, alpha: alpha
        });

        // 5. 顶星：暖金五角星（经典圣诞星）
        var starY = GLU.lerp(2.48, 3.10, open);
        var starX = (wind * 0.15 + 0.03 * Math.sin(t * 0.9)) * open;
        var ss = GLU.lerp(0.27, 0.52, open) * sc;
        flare.draw(env, {
          x: starX, y: starY, z: 0, sx: ss, sy: ss,
          spikes: 5, rot: 0.12 + 0.05 * Math.sin(t * 0.4), sharp: 6.4, woven: 0.82, halo: 1.05, rays: 1.0, coreW: 1.0, hard: 0.3,
          core: [1.0, 0.95, 0.76], edge: [1.0, 0.62, 0.22],
          intensity: GLU.lerp(0.34, 0.82, lit) * (1 - 0.25 * dis), alpha: alpha
        });

        // 6. 收拢态：松针花苞
        if (open < 0.985) {
          var k = 1 - open;
          flare.draw(env, {
            x: 0, y: 1.42, z: 0.22, sx: 0.60 * sc, sy: 0.60 * sc,
            spikes: 0, rays: 0, halo: 1.35, coreW: 0.5, hard: 0.35,
            core: [1.0, 0.88, 0.62], edge: [1.0, 0.58, 0.24],
            intensity: k * (0.20 + 0.48 * lit), alpha: alpha
          });
        }
      }
    };
  }

  return { create: create, title: '经典松灯树' };
});
