/**
 * 通用"光尘 / 星点"点云批次（供冰晶 / 彩窗 / 苹果礼盒 / 经典松灯四棵新树复用）
 *
 * 每个点按 kind 在片元着色器里绘制成不同造型：
 *   0 碎光星芒（十字星芒 + 亮核，冰晶碎光 / 彩窗光尘 / 金粉）
 *   1 柔光点（松针 / 雪雾 / 细碎光点）
 *   2 暖灯珠（大光晕 + 强呼吸闪烁，灯串 / 光丝）
 *
 * 顶点属性：aPos(3) aBud(3) aColor(3) aParam(4: size, seed, kind, twinkleK)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../glutil.js'));
  else root.TreeSpark = factory(root.GLU);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (GLU) {
  'use strict';

  var VS = [
    'attribute vec3 aPos; attribute vec3 aBud; attribute vec3 aColor; attribute vec4 aParam;',
    'uniform mat4 uProj; uniform mat4 uView;',
    'uniform float uTime; uniform float uOpen; uniform float uWind; uniform float uDissolve; uniform float uAlpha; uniform float uScale; uniform float uSizeScale; uniform float uLit; uniform float uSway;',
    'varying vec3 vColor; varying float vA; varying float vKind; varying float vSeed; varying float vWave;',
    'void main(){',
    '  float seed = aParam.y;',
    '  float kind = aParam.z;',
    '  float h = clamp(aPos.y / 3.0, 0.0, 1.0);',
    '  vec3 p = mix(aBud, aPos, uOpen);',
    '  p.x += uWind * (0.08 + 0.34 * h * h) * uSway * (0.40 + 0.60 * fract(seed * 5.3));',
    '  float ang = uTime * (0.25 + 0.45 * seed) + seed * 40.0;',
    '  p.x += 0.045 * sin(ang) * (0.25 + 0.75 * h);',
    '  p.z += 0.040 * cos(ang) * (0.25 + 0.75 * h);',
    '  p.y += 0.030 * sin(uTime * (0.8 + 0.7 * seed) + seed * 20.0);',
    '  vec3 dir = normalize(vec3(p.x, (p.y - 1.4) * 0.5 + 0.28, p.z) + vec3(0.0001, 0.0001, 0.0001));',
    '  p += dir * (uDissolve * (0.60 + 1.55 * seed));',
    '  p.y += uDissolve * uDissolve * 0.55;',
    '  p *= uScale;',
    '  vec4 vp = uView * vec4(p, 1.0);',
    '  gl_Position = uProj * vp;',
    '  float tw = 0.60 + 0.40 * sin(uTime * (1.5 + 2.4 * seed * aParam.w) + seed * 60.0);',
    '  float sgn = uWind >= 0.0 ? 1.0 : -1.0;',
    '  float wp = fract(seed * 3.17 - uTime * 0.60 * sgn);',
    '  float dd = (wp - 0.5) * 4.0;',
    '  float wave = exp(-dd * dd) * clamp(abs(uWind) * 1.8, 0.0, 1.0);',
    '  float sz = aParam.x * uSizeScale * (0.72 + 0.52 * tw) * (1.0 + 0.8 * uDissolve) / max(1.1, -vp.z);',
    '  gl_PointSize = clamp(sz, 1.0, 52.0);',
    '  vColor = aColor; vKind = kind; vSeed = seed; vWave = wave;',
    '  vA = (1.0 - smoothstep(0.50, 1.0, uDissolve)) * uAlpha * mix(0.42, 1.0, uLit) * (0.50 + 0.50 * tw) * (0.72 + 0.62 * wave);',
    '}'
  ].join('\n');

  var FS = [
    'precision highp float;',
    'varying vec3 vColor; varying float vA; varying float vKind; varying float vSeed; varying float vWave;',
    'void main(){',
    '  vec2 q = gl_PointCoord * 2.0 - 1.0;',
    '  float r = length(q);',
    '  float halo = 1.0 - smoothstep(0.0, 1.0, r);',
    '  float core = halo * halo * halo;',
    '  float a = 0.0;',
    '  vec3 col = vColor;',
    '  if (vKind < 0.5) {',
    // 0 碎光星芒
    '    float rayX = pow(max(0.0, 1.0 - abs(q.y)), 5.0) * pow(max(0.0, 1.0 - abs(q.x)), 1.6);',
    '    float rayY = pow(max(0.0, 1.0 - abs(q.x)), 5.0) * pow(max(0.0, 1.0 - abs(q.y)), 1.6);',
    '    float rays = (rayX + rayY) * 0.85;',
    '    a = (core * 1.15 + halo * 0.24 + rays) * vA;',
    '    col = mix(vColor, vec3(1.0, 0.98, 0.94), clamp(core * 0.8 + rays * 0.5, 0.0, 1.0));',
    '  } else if (vKind < 1.5) {',
    // 1 柔光点
    '    a = (core * 0.95 + halo * 0.30) * vA;',
    '    col = mix(vColor, vec3(1.0, 0.98, 0.92), core * 0.30);',
    '  } else {',
    // 2 暖灯珠
    '    float glowR = max(0.0, 1.0 - r);',
    '    float halo2 = pow(glowR, 1.4);',
    '    a = (core * 1.25 + halo2 * 0.42) * vA;',
    '    col = mix(vColor, vec3(1.0, 0.97, 0.86), core * 0.75);',
    '  }',
    '  a = clamp(a * (1.0 + 0.55 * vWave), 0.0, 4.0);',
    '  gl_FragColor = vec4(col * a * 1.55, a * 0.50);',
    '}'
  ].join('\n');

  function create(gl) {
    var prog = GLU.createProgram(gl, VS, FS);

    /**
     * items: [{ x,y,z, bx,by,bz, color:[r,g,b], size, seed, kind, tw }]
     * 返回 { count, draw(env, L, sway) }
     */
    function makeBatch(items) {
      var N = items.length;
      var v = new Float32Array(N * 13);
      var o = 0;
      for (var i = 0; i < N; i++) {
        var d = items[i];
        var c = d.color || [1, 1, 1];
        v[o++] = d.x; v[o++] = d.y; v[o++] = d.z;
        v[o++] = d.bx; v[o++] = d.by; v[o++] = d.bz;
        v[o++] = c[0]; v[o++] = c[1]; v[o++] = c[2];
        v[o++] = d.size;
        v[o++] = d.seed === undefined ? ((i * 0.6180339887) % 1) : d.seed;
        v[o++] = d.kind || 0;
        v[o++] = d.tw === undefined ? 1 : d.tw;
      }
      var buf = GLU.buffer(gl, v);
      return {
        count: N,
        draw: function (env, L, sway) {
          if (!N) return;
          GLU.begin(gl, prog);
          GLU.blendAdd(gl);
          GLU.attribs(gl, prog, buf, [['aPos', 3], ['aBud', 3], ['aColor', 3], ['aParam', 4]]);
          gl.uniformMatrix4fv(prog.u('uProj'), false, env.proj);
          gl.uniformMatrix4fv(prog.u('uView'), false, env.view);
          gl.uniform1f(prog.u('uTime'), env.time);
          gl.uniform1f(prog.u('uOpen'), L.open);
          gl.uniform1f(prog.u('uWind'), env.wind);
          gl.uniform1f(prog.u('uDissolve'), L.dissolve);
          gl.uniform1f(prog.u('uAlpha'), L.alpha);
          gl.uniform1f(prog.u('uScale'), L.scale);
          gl.uniform1f(prog.u('uSizeScale'), env.sizeScale);
          gl.uniform1f(prog.u('uLit'), L.lit);
          gl.uniform1f(prog.u('uSway'), sway === undefined ? 1 : sway);
          var cnt = L.count ? Math.min(N, L.count | 0) : N;
          gl.drawArrays(gl.POINTS, 0, cnt);
        }
      };
    }

    return { makeBatch: makeBatch };
  }

  return { create: create };
});
