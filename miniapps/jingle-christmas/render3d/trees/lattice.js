/**
 * S3 星图线网树（Star-Chart Lattice）· 参考「白色星座线网锥 + 树顶五角星」
 *   ｜母题：深炭底上的一座银白线框锥——不规则三角网（约 50 颗星点 / 约 170 条等宽细线），
 *   ｜     没有实心棱面，只有疏密有致的连线与发亮的节点；树尖悬一枚五角星线框
 *   ｜3D：节点按 8 层环分布并带随机抖动（角度 / 半径 / 高差），相机轻摆时有真实视差
 *   ｜掌风：光波沿节点与连线从迎风侧传到背风侧，整树轻摆
 *   ｜点亮：连线由银灰变亮白，节点辉光增强，部分「热节点」闪烁
 *   ｜OK：线网淡出，星点化作星屑向外飞散，再聚成线框锥
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../glutil.js'));
  else root.TreeLattice = factory(root.GLU);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (GLU) {
  'use strict';

  // 每层节点数（底 → 顶），越往上越稀；共 48 个环上节点 + 1 个树尖
  var TIER_N = [9, 8, 7, 6, 6, 5, 4, 3];
  var Y0 = 0.10, TIER_H = 0.365, APEX_Y = 3.05;
  var R_BASE = 0.92;

  // ---------------------------------------------------------------- 节点
  function buildNodes() {
    var rnd = GLU.rng(4242);
    var nodes = [];
    var rings = [];   // rings[j] = [nodeIndex...]
    for (var j = 0; j < TIER_N.length; j++) {
      var n = TIER_N[j];
      var y = Y0 + j * TIER_H;
      var R = R_BASE * Math.pow(1 - j / 8.6, 0.96);
      var off = rnd() * Math.PI * 2;
      var ring = [];
      for (var i = 0; i < n; i++) {
        var a = off + (i / n) * Math.PI * 2 + (rnd() - 0.5) * 0.22;
        var r = R * (0.86 + 0.22 * rnd());
        // 树冠下缘略放宽、上缘收拢，避免成为一个死板的圆台
        var yy = y + (rnd() - 0.5) * 0.085;
        var hot = rnd() < 0.20 || (j === 0 && i % 3 === 0);
        ring.push(nodes.length);
        nodes.push({ x: r * Math.cos(a), y: yy, z: r * Math.sin(a), ring: j, hot: hot, seed: rnd() });
      }
      rings.push(ring);
    }
    nodes.push({ x: 0, y: APEX_Y, z: 0, ring: TIER_N.length, hot: true, apex: true, seed: 0.5 });
    return { nodes: nodes, rings: rings };
  }

  // 收拢态：缩成一枚小星笼（节点压到轴心附近）
  function budOf(p) {
    return [p.x * 0.26, 1.42 + (p.y - 1.46) * 0.40, p.z * 0.26];
  }

  // ---------------------------------------------------------------- 连线（不规则三角网）
  function buildEdges(rings, nodes) {
    var edges = [];
    var seen = {};
    function add(a, b) {
      if (a === b) return;
      var k = a < b ? (a + '_' + b) : (b + '_' + a);
      if (seen[k]) return;
      seen[k] = 1;
      edges.push([a, b]);
    }
    var rnd = GLU.rng(7331);
    var j, i;
    // 1) 每层环向连线（隔一个位置随机跳过一条，让水平线不那么规整）
    for (j = 0; j < rings.length; j++) {
      var r = rings[j], n = r.length;
      for (i = 0; i < n; i++) {
        if (rnd() < 0.12 && n > 6) continue;
        add(r[i], r[(i + 1) % n]);
      }
    }
    // 2) 层间：上层每个节点连到下层角度最近的两个节点（左右各一），再加一条随机斜撑
    function lowerNearest(upperIdx, lowerRing) {
      var u = nodes[upperIdx];
      var ua = Math.atan2(u.z, u.x);
      var best = 0, bd = 9;
      for (var t = 0; t < lowerRing.length; t++) {
        var q = nodes[lowerRing[t]];
        var d = Math.abs(Math.atan2(Math.sin(Math.atan2(q.z, q.x) - ua), Math.cos(Math.atan2(q.z, q.x) - ua)));
        if (d < bd) { bd = d; best = t; }
      }
      return best;
    }
    for (j = 0; j < rings.length - 1; j++) {
      var up = rings[j + 1], lo = rings[j];
      for (i = 0; i < up.length; i++) {
        var k = lowerNearest(up[i], lo);
        add(up[i], lo[k]);
        add(up[i], lo[(k + 1) % lo.length]);
        if (rnd() < 0.55) add(up[i], lo[(k - 1 + lo.length) % lo.length]);
      }
      // 保证下层每个节点至少向上连一条（避免出现孤点）
      for (i = 0; i < lo.length; i++) {
        var q2 = nodes[lo[i]];
        var qa = Math.atan2(q2.z, q2.x);
        var bu = 0, bdu = 9;
        for (var t2 = 0; t2 < up.length; t2++) {
          var u2 = nodes[up[t2]];
          var du = Math.abs(Math.atan2(Math.sin(Math.atan2(u2.z, u2.x) - qa), Math.cos(Math.atan2(u2.z, u2.x) - qa)));
          if (du < bdu) { bdu = du; bu = t2; }
        }
        add(lo[i], up[bu]);
      }
    }
    // 3) 树尖：连到最顶层的每个节点
    var apex = nodes.length - 1;
    var top = rings[rings.length - 1];
    for (i = 0; i < top.length; i++) add(top[i], apex);
    // 4) 底部地面线：两条略微上扬的细线，像参考图里树脚的地平线
    return edges;
  }

  // ---------------------------------------------------------------- 顶点数据
  var STRIDE_EDGE = 16;   // aStart3 aEnd3 aStartB3 aEndB3 aT1 aSide1 aInfo2

  function buildEdgeVerts(nodes, edges) {
    var v = new Float32Array(edges.length * 6 * STRIDE_EDGE);
    var o = 0;
    var rnd = GLU.rng(555);
    var corners = [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]];
    for (var k = 0; k < edges.length; k++) {
      var A = nodes[edges[k][0]], B = nodes[edges[k][1]];
      var AB = budOf(A), BB = budOf(B);
      var mx = (A.x + B.x) * 0.5, mz = (A.z + B.z) * 0.5;
      var am = Math.atan2(mz, mx);
      var windPhase = ((am / (Math.PI * 2)) + 1) % 1;
      windPhase = (windPhase + (A.y + B.y) * 0.5 * 0.07) % 1;
      var seed = rnd();
      for (var q = 0; q < 6; q++) {
        v[o++] = A.x; v[o++] = A.y; v[o++] = A.z;
        v[o++] = B.x; v[o++] = B.y; v[o++] = B.z;
        v[o++] = AB[0]; v[o++] = AB[1]; v[o++] = AB[2];
        v[o++] = BB[0]; v[o++] = BB[1]; v[o++] = BB[2];
        v[o++] = corners[q][1];
        v[o++] = corners[q][0];
        v[o++] = seed; v[o++] = windPhase;
      }
    }
    return { vertices: v, count: edges.length * 6 };
  }

  // 底部基准线：树脚正中一条竖直短线（替代原横向地平线）
  function buildGroundVerts() {
    var segs = [
      [0, 0.02, 0, 0, 0.66, 0, 0.30, 0.0]
    ];
    var v = new Float32Array(segs.length * 6 * STRIDE_EDGE);
    var o = 0;
    var corners = [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]];
    for (var k = 0; k < segs.length; k++) {
      var s = segs[k];
      for (var q = 0; q < 6; q++) {
        v[o++] = s[0]; v[o++] = s[1]; v[o++] = s[2];
        v[o++] = s[3]; v[o++] = s[4]; v[o++] = s[5];
        v[o++] = s[0]; v[o++] = s[1]; v[o++] = s[2];
        v[o++] = s[3]; v[o++] = s[4]; v[o++] = s[5];
        v[o++] = corners[q][1];
        v[o++] = corners[q][0];
        v[o++] = s[6]; v[o++] = s[7];
      }
    }
    return { vertices: v, count: segs.length * 6 };
  }

  // 节点（+ 少量星屑）：aPos3 aBud3 aDir3 aColor3 aInfo2(size, seed)
  function buildPoints(nodes) {
    var rnd = GLU.rng(313);
    var extra = 26;
    var total = nodes.length + extra;
    var v = new Float32Array(total * 14);
    var o = 0;
    for (var i = 0; i < nodes.length; i++) {
      var p = nodes[i];
      var bp = budOf(p);
      var dir = GLU.vnorm([p.x + (rnd() - 0.5) * 0.2, (p.y - 1.4) * 0.6 + 0.25 + rnd() * 0.3, p.z + (rnd() - 0.5) * 0.2]);
      var size = p.apex ? 0.085 : (p.hot ? 0.078 : 0.052);
      var w = p.hot ? 1.0 : 0.84;
      v[o++] = p.x; v[o++] = p.y; v[o++] = p.z;
      v[o++] = bp[0]; v[o++] = bp[1]; v[o++] = bp[2];
      v[o++] = dir[0]; v[o++] = dir[1]; v[o++] = dir[2];
      v[o++] = w; v[o++] = w; v[o++] = 1.0;
      v[o++] = size; v[o++] = p.seed;
    }
    // 树脚稀疏星尘（少量，保持参考图的干净）
    for (var k = 0; k < extra; k++) {
      var a = rnd() * Math.PI * 2, r = 0.25 + rnd() * 0.95;
      var x = r * Math.cos(a), z = r * Math.sin(a) * 0.7, y = 0.02 + rnd() * 0.06;
      var db = GLU.vnorm([x, 0.3 + rnd() * 0.4, z]);
      v[o++] = x; v[o++] = y; v[o++] = z;
      v[o++] = x * 0.16; v[o++] = 0.80 + rnd() * 0.18; v[o++] = z * 0.16;
      v[o++] = db[0]; v[o++] = db[1]; v[o++] = db[2];
      v[o++] = 0.86; v[o++] = 0.90; v[o++] = 1.0;
      v[o++] = 0.020 + rnd() * 0.026; v[o++] = rnd();
    }
    return { vertices: v, count: total };
  }

  // ---------------------------------------------------------------- 着色器
  var EDGE_VS = [
    'attribute vec3 aStart; attribute vec3 aEnd; attribute vec3 aStartB; attribute vec3 aEndB;',
    'attribute float aT; attribute float aSide; attribute vec2 aInfo;',
    'uniform mat4 uProj; uniform mat4 uView; uniform vec2 uRes; uniform float uLineW;',
    'uniform float uOpen; uniform float uTime; uniform float uWind; uniform float uDissolve; uniform float uScale; uniform float uAlpha;',
    'varying float vT; varying float vSeed; varying float vWindPhase; varying float vAlpha;',
    'void main(){',
    '  vec3 s = mix(aStartB, aStart, uOpen);',
    '  vec3 e = mix(aEndB, aEnd, uOpen);',
    '  float hs = clamp(s.y / 3.0, 0.0, 1.0);',
    '  float he = clamp(e.y / 3.0, 0.0, 1.0);',
    '  s.x += (0.20 * uWind + 0.020 * sin(uTime * 1.5 + hs * 3.6)) * hs * hs;',
    '  e.x += (0.20 * uWind + 0.020 * sin(uTime * 1.5 + he * 3.6)) * he * he;',
    '  s *= 1.0 + 0.34 * uDissolve; e *= 1.0 + 0.34 * uDissolve;',
    '  s.y += 0.20 * uDissolve; e.y += 0.20 * uDissolve;',
    '  s *= uScale; e *= uScale;',
    '  vec4 cs = uProj * (uView * vec4(s, 1.0));',
    '  vec4 ce = uProj * (uView * vec4(e, 1.0));',
    '  vec2 ndcS = cs.xy / cs.w; vec2 ndcE = ce.xy / ce.w;',
    '  vec2 dv = (ndcE - ndcS) * uRes;',
    '  float len = length(dv);',
    '  vec2 dir = len > 0.0001 ? dv / len : vec2(1.0, 0.0);',
    '  vec2 perp = vec2(-dir.y, dir.x);',
    '  vec4 c = mix(cs, ce, aT);',
    '  c.xy += perp * aSide * (uLineW * 0.5 / uRes) * 2.0 * c.w;',
    '  gl_Position = c;',
    '  vT = aT; vSeed = aInfo.x; vWindPhase = aInfo.y;',
    '  vAlpha = uAlpha * (1.0 - smoothstep(0.35, 0.92, uDissolve));',
    '}'
  ].join('\n');

  var EDGE_FS = [
    'precision highp float;',
    'varying float vT; varying float vSeed; varying float vWindPhase; varying float vAlpha;',
    'uniform vec3 uCol; uniform vec3 uColLit;',
    'uniform float uLit; uniform float uTime; uniform float uWind;',
    'void main(){',
    '  float endGlow = smoothstep(0.5, 0.0, abs(vT - 0.5));',
    '  float tw = 0.84 + 0.16 * sin(uTime * 1.7 + vSeed * 37.0);',
    '  float sgn = uWind >= 0.0 ? 1.0 : -1.0;',
    '  float wp = fract(vWindPhase - uTime * 0.42 * sgn);',
    '  float dd = (wp - 0.5) * 4.0;',
    '  float wave = exp(-dd * dd) * clamp(abs(uWind) * 1.7, 0.0, 1.0);',
    '  float base = mix(0.26, 0.62, uLit);',
    '  float b = base * (0.62 + 0.38 * endGlow) * tw * (0.62 + 0.38 * vSeed);',
    '  b += wave * (0.38 + 0.42 * uLit) * (0.55 + 0.75 * endGlow);',
    '  vec3 col = mix(uCol, uColLit, uLit * (0.55 + 0.45 * endGlow)) * b;',
    '  gl_FragColor = vec4(col * vAlpha, vAlpha * (0.30 + 0.22 * wave));',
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
    '  p.x += (0.20 * uWind + 0.020 * sin(uTime * 1.5 + h * 3.6)) * h * h;',
    '  p.y += 0.010 * sin(uTime * (0.9 + seed) + seed * 33.0) * (0.4 + 0.6 * h);',
    '  p += aDir * (uDissolve * (0.55 + 1.7 * seed));',
    '  p.y += uDissolve * uDissolve * 0.4 + 0.18 * uDissolve;',
    '  p *= uScale;',
    '  vec4 vp = uView * vec4(p, 1.0);',
    '  gl_Position = uProj * vp;',
    '  float tw = 0.62 + 0.38 * sin(uTime * (1.2 + 1.8 * seed) + seed * 57.0);',
    '  float pulse = 0.85 + 0.15 * sin(uTime * 0.7 + seed * 21.0);',
    '  gl_PointSize = aInfo.x * uSizeScale * (0.80 + 0.34 * tw) * pulse * (1.0 + 0.9 * uDissolve) / max(1.0, -vp.z);',
    '  vColor = aColor;',
    '  vA = (1.0 - smoothstep(0.5, 1.0, uDissolve)) * uAlpha * mix(0.50, 1.0, uLit) * (0.62 + 0.38 * tw);',
    '}'
  ].join('\n');

  var PT_FS = [
    'precision highp float;',
    'varying vec3 vColor; varying float vA;',
    'uniform float uLit;',
    'void main(){',
    '  vec2 q = gl_PointCoord - 0.5; q.y = -q.y;',
    '  float d = length(q) * 2.0;',
    '  float halo = 1.0 - smoothstep(0.0, 1.0, d);',
    '  float core = pow(halo, 3.5);',
    '  float spike = (1.0 - smoothstep(0.0, 0.10, abs(q.x) * 3.0)) * (1.0 - smoothstep(0.0, 0.5, abs(q.y))) * 0.20 * uLit',
    '              + (1.0 - smoothstep(0.0, 0.10, abs(q.y) * 3.0)) * (1.0 - smoothstep(0.0, 0.5, abs(q.x))) * 0.20 * uLit;',
    '  float a = (core * 1.35 + halo * 0.22 + spike) * vA;',
    '  vec3 col = mix(vColor, vec3(1.0, 1.0, 1.0), core * 0.75);',
    '  gl_FragColor = vec4(col * a * 1.45, a * 0.45);',
    '}'
  ].join('\n');

  // 五角星线框（有符号距离场）+ 外发光
  var STAR_VS = [
    'attribute vec2 aCorner;',
    'uniform mat4 uProj; uniform mat4 uView; uniform vec3 uCenter; uniform float uSize;',
    'varying vec2 vP;',
    'void main(){',
    '  vec4 vc = uView * vec4(uCenter, 1.0);',
    '  vc.xy += aCorner * uSize;',
    '  gl_Position = uProj * vc;',
    '  vP = aCorner;',
    '}'
  ].join('\n');

  var STAR_FS = [
    'precision highp float;',
    'varying vec2 vP;',
    'uniform vec3 uCore; uniform vec3 uEdge;',
    'uniform float uIntensity; uniform float uAlpha; uniform float uTime;',
    'float sdStar5(vec2 p, float r, float rf) {',
    '  const vec2 k1 = vec2(0.809016994375, -0.587785252292);',
    '  const vec2 k2 = vec2(-0.809016994375, -0.587785252292);',
    '  p.x = abs(p.x);',
    '  p -= 2.0 * max(dot(k1, p), 0.0) * k1;',
    '  p -= 2.0 * max(dot(k2, p), 0.0) * k2;',
    '  p.x = abs(p.x);',
    '  p.y -= r;',
    '  vec2 ba = rf * vec2(-k1.y, k1.x) - vec2(0.0, 1.0);',
    '  float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r);',
    '  return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y);',
    '}',
    'void main(){',
    '  vec2 p = vec2(vP.x, vP.y);',
    '  float d = sdStar5(p, 0.60, 0.40);',
    '  float rr = length(p);',
    '  float line = 1.0 - smoothstep(0.030, 0.075, abs(d + 0.010));',
    '  float inner = 1.0 - smoothstep(0.010, 0.045, abs(d + 0.075));',
    '  float fill = smoothstep(0.02, -0.04, d) * 0.10;',
    '  float halo = exp(-rr * rr * 5.2) * 0.42;',
    '  float bloom = exp(-max(d, 0.0) * 9.0) * 0.34;',
    '  float flick = 0.94 + 0.06 * sin(uTime * 2.3);',
    '  float a = (line * 0.95 + inner * 0.35 + fill + halo + bloom) * uIntensity * uAlpha * flick;',
    '  vec3 col = mix(uEdge, uCore, clamp(line * 1.1 + halo * 0.8 + fill, 0.0, 1.0));',
    '  gl_FragColor = vec4(col * a, a * 0.55);',
    '}'
  ].join('\n');

  function create(gl) {
    var edgeProg = GLU.createProgram(gl, EDGE_VS, EDGE_FS);
    var ptProg = GLU.createProgram(gl, PT_VS, PT_FS);
    var starProg = GLU.createProgram(gl, STAR_VS, STAR_FS);
    var flare = GLU.createFlare(gl);

    var built = buildNodes();
    var nodes = built.nodes, rings = built.rings;
    var edges = buildEdges(rings, nodes);
    // 树干：锥底空心处的一小段线框树干（两根竖线 + 横撑 + 斜撑）
    var TN = [
      { x: -0.058, y: 0.02, z: 0 }, { x: 0.058, y: 0.02, z: 0 },
      { x: -0.052, y: 0.20, z: 0 }, { x: 0.052, y: 0.20, z: 0 },
      { x: -0.046, y: 0.38, z: 0 }, { x: 0.046, y: 0.38, z: 0 },
      { x: -0.040, y: 0.55, z: 0 }, { x: 0.040, y: 0.55, z: 0 }
    ];
    var TE = [[0, 2], [2, 4], [4, 6], [1, 3], [3, 5], [5, 7], [0, 1], [2, 3], [4, 5], [6, 7], [1, 2], [3, 4]];
    var ev = buildEdgeVerts(nodes.concat(TN), edges.concat(TE));
    var gv = buildGroundVerts();
    var pv = buildPoints(nodes);

    var eBuf = GLU.buffer(gl, ev.vertices);
    var gBuf = GLU.buffer(gl, gv.vertices);
    var pBuf = GLU.buffer(gl, pv.vertices);
    var starBuf = GLU.buffer(gl, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));

    var edgeLayout = [['aStart', 3], ['aEnd', 3], ['aStartB', 3], ['aEndB', 3], ['aT', 1], ['aSide', 1], ['aInfo', 2]];

    function drawEdges(env, buf, count, lineW, o) {
      GLU.attribs(gl, edgeProg, buf, edgeLayout);
      gl.uniformMatrix4fv(edgeProg.u('uProj'), false, env.proj);
      gl.uniformMatrix4fv(edgeProg.u('uView'), false, env.view);
      gl.uniform2f(edgeProg.u('uRes'), env.resW, env.resH);
      gl.uniform1f(edgeProg.u('uLineW'), lineW);
      gl.uniform1f(edgeProg.u('uOpen'), o.open);
      gl.uniform1f(edgeProg.u('uTime'), env.time);
      gl.uniform1f(edgeProg.u('uWind'), env.wind);
      gl.uniform1f(edgeProg.u('uDissolve'), o.dis);
      gl.uniform1f(edgeProg.u('uScale'), o.sc);
      gl.uniform1f(edgeProg.u('uAlpha'), o.alpha);
      gl.uniform1f(edgeProg.u('uLit'), o.lit);
      gl.uniform3f(edgeProg.u('uCol'), 0.56, 0.60, 0.66);
      gl.uniform3f(edgeProg.u('uColLit'), 0.93, 0.95, 1.0);
      gl.drawArrays(gl.TRIANGLES, 0, count);
    }

    return {
      draw: function (env, L) {
        var t = env.time, open = L.open, lit = L.lit, dis = L.dissolve;
        var alpha = L.alpha, sc = L.scale, wind = env.wind;
        var o = { open: open, lit: lit, dis: dis, sc: sc, alpha: alpha };

        // 1. 线网（屏幕空间等宽细线，加色）
        GLU.begin(gl, edgeProg);
        GLU.blendAdd(gl);
        var lineW = Math.max(1.12, 1.40 * (env.resH / 844)) * (env.quality === 'low' ? 0.86 : 1.0);
        drawEdges(env, eBuf, ev.count, lineW * sc, o);
        // 地面基准线（更细更淡）
        drawEdges(env, gBuf, gv.count, lineW * 0.72 * sc, o);

        // 2. 节点
        GLU.begin(gl, ptProg);
        GLU.blendAdd(gl);
        GLU.attribs(gl, ptProg, pBuf, [['aPos', 3], ['aBud', 3], ['aDir', 3], ['aColor', 3], ['aInfo', 2]]);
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
        var pcount = env.quality === 'low' ? pv.count - 14 : pv.count;
        gl.drawArrays(gl.POINTS, 0, pcount);

        // 3. 五角星线框（树顶）
        var starY = GLU.lerp(2.12, APEX_Y + 0.21, open);
        var starX = (wind * 0.14 + 0.018 * Math.sin(t * 0.8)) * open;
        var ss = GLU.lerp(0.20, 0.335, open) * sc;
        GLU.begin(gl, starProg);
        GLU.blendAdd(gl);
        GLU.attrib(gl, starProg, 'aCorner', starBuf, 2);
        gl.uniformMatrix4fv(starProg.u('uProj'), false, env.proj);
        gl.uniformMatrix4fv(starProg.u('uView'), false, env.view);
        gl.uniform3f(starProg.u('uCenter'), starX, starY, 0.0);
        gl.uniform1f(starProg.u('uSize'), ss);
        gl.uniform3f(starProg.u('uCore'), 1.0, 0.96, 0.86);
        gl.uniform3f(starProg.u('uEdge'), 1.0, 0.78, 0.42);
        gl.uniform1f(starProg.u('uIntensity'), GLU.lerp(0.52, 1.05, lit) * (1.0 - 0.30 * dis));
        gl.uniform1f(starProg.u('uAlpha'), alpha);
        gl.uniform1f(starProg.u('uTime'), t);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        // 星后柔光（点亮时更暖）
        flare.draw(env, {
          x: starX, y: starY, z: -0.02, sx: ss * 1.5, sy: ss * 1.5,
          spikes: 0, rays: 0, halo: 1.15, coreW: 0.30, hard: 0.5,
          core: [1.0, 0.90, 0.68], edge: [1.0, 0.70, 0.36],
          intensity: GLU.lerp(0.16, 0.40, lit) * (1.0 - 0.3 * dis), alpha: alpha
        });

        // 4. 收拢态：星笼内光
        if (open < 0.985) {
          var k = 1 - open;
          flare.draw(env, {
            x: 0, y: 1.44, z: 0, sx: 0.42 * sc, sy: 0.52 * sc,
            spikes: 0, rays: 0, halo: 1.3, coreW: 0.45, hard: 0.4,
            core: [0.90, 0.94, 1.0], edge: [0.50, 0.58, 0.72],
            intensity: k * (0.16 + 0.40 * lit), alpha: alpha
          });
        }
      }
    };
  }

  return { create: create, title: '星图线网树' };
});
