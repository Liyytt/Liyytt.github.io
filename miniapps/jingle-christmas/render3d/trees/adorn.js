/**
 * 通用"光雕饰件"公告板批次（供冰晶 / 彩窗 / 苹果礼盒 / 经典松灯四棵新树复用）
 *
 * 每个饰件是一枚面向相机的四边形公告板，按 kind 在片元着色器里绘制成不同造型：
 *   0 圆润发光体（苹果 / 玻璃球饰）—— 球面明暗 + 左上高光 + 内部透光
 *   1 礼盒 —— 方盒 + 十字金丝带 + 盒盖高光
 *   2 金铃 —— 圆形金铃 + 底部铃缝
 *   3 冰晶 —— 菱形棱面（左右两面明暗不同 + 棱线高光 + 闪烁）
 *   4 彩窗玻璃 —— 矩形玻璃片 + 四周铅条暗缝 + 内部光晕
 *
 * 顶点属性：aCenter(3) aBud(3) aColor(3) aCorner(2) aParam(4: w,h,kind,seed) aExtra(2: rot,alpha)
 * 动画约定与其它树一致：uOpen 在"展开位/收拢位"间插值；uWind 带动摆动与亮波；uDissolve 向外上方飞散。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../glutil.js'));
  else root.TreeAdorn = factory(root.GLU);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (GLU) {
  'use strict';

  var VS = [
    'attribute vec3 aCenter; attribute vec3 aBud; attribute vec3 aColor; attribute vec2 aCorner; attribute vec4 aParam; attribute vec2 aExtra;',
    'uniform mat4 uProj; uniform mat4 uView;',
    'uniform float uTime; uniform float uOpen; uniform float uWind; uniform float uDissolve; uniform float uAlpha; uniform float uScale; uniform float uLit;',
    'uniform float uSway;',
    'varying vec2 vP; varying vec3 vColor; varying float vKind; varying float vSeed; varying float vAlpha; varying float vGlow;',
    'void main(){',
    '  float seed = aParam.w;',
    '  float kind = aParam.z;',
    '  float h = clamp(aCenter.y / 3.0, 0.0, 1.0);',
    '  float ph = fract(seed * 7.31);',
    '  vec3 p = mix(aBud, aCenter, uOpen);',
    '  float sw = (0.10 + 0.32 * h * h) * uSway;',
    '  p.x += uWind * sw * (0.45 + 0.55 * ph);',
    '  p.x += 0.016 * sin(uTime * (1.1 + 0.8 * ph) + seed * 31.0) * (0.30 + 0.70 * h);',
    '  p.y += 0.012 * sin(uTime * (0.8 + 0.7 * ph) + seed * 17.0);',
    '  p.z += uWind * 0.10 * h * (0.4 + 0.6 * ph);',
    '  vec3 dir = normalize(vec3(p.x, (p.y - 1.45) * 0.55, p.z) + vec3(0.0001, 0.0001, 0.0001));',
    '  p += dir * (uDissolve * (0.55 + 1.45 * seed)) + vec3(0.0, uDissolve * 0.42, 0.0);',
    '  p *= uScale;',
    '  vec4 vc = uView * vec4(p, 1.0);',
    '  float rot = aExtra.x + uWind * 0.55 * uSway * (0.5 + 0.5 * ph) + uDissolve * 2.4 * (seed - 0.5);',
    '  float cr = cos(rot); float sr = sin(rot);',
    '  vec2 q = vec2(aCorner.x * cr - aCorner.y * sr, aCorner.x * sr + aCorner.y * cr);',
    '  float breathe = 1.0 + 0.035 * sin(uTime * (1.3 + 0.9 * seed) + seed * 23.0);',
    '  vc.xy += q * vec2(aParam.x, aParam.y) * uScale * breathe;',
    '  gl_Position = uProj * vc;',
    '  vP = aCorner;',
    '  vColor = aColor;',
    '  vKind = kind;',
    '  vSeed = seed;',
    '  vAlpha = aExtra.y * uAlpha * mix(0.44, 1.0, uLit);',
    '  float sgn = uWind >= 0.0 ? 1.0 : -1.0;',
    '  float wp = fract(ph - uTime * 0.55 * sgn);',
    '  float dd = (wp - 0.5) * 3.6;',
    '  vGlow = exp(-dd * dd) * clamp(abs(uWind) * 1.8, 0.0, 1.0);',
    '}'
  ].join('\n');

  var FS = [
    'precision highp float;',
    'varying vec2 vP; varying vec3 vColor; varying float vKind; varying float vSeed; varying float vAlpha; varying float vGlow;',
    'uniform float uTime; uniform float uLit; uniform float uDissolve;',
    'void main(){',
    '  vec2 p = vP;',
    '  float kind = vKind;',
    '  float r = length(p);',
    '  float tw = 0.72 + 0.28 * sin(uTime * (2.0 + 2.2 * vSeed) + vSeed * 43.0);',
    '  vec3 col = vColor;',
    '  float a = 0.0;',
    '  if (kind < 0.5) {',
    // 0 苹果 / 玻璃球饰
    '    a = smoothstep(1.0, 0.86, r);',
    '    float body = 0.60 + 0.40 * sqrt(max(0.0, 1.0 - r * r));',
    '    vec2 hl = p - vec2(-0.32, 0.34);',
    '    float spec = exp(-dot(hl, hl) * 9.0);',
    '    float rim = smoothstep(0.60, 0.98, r) * 0.32;',
    '    float core = exp(-r * r * 2.6) * 0.32;',
    '    col = col * (body + core) + vec3(1.0, 0.88, 0.68) * (spec * 0.85 + rim * 0.22);',
    '    col *= (0.84 + 0.16 * tw + 0.42 * vGlow);',
    '  } else if (kind < 1.5) {',
    // 1 礼盒
    '    vec2 c = abs(p);',
    '    float box = max(c.x, c.y);',
    '    a = smoothstep(1.0, 0.90, box);',
    '    float lid = smoothstep(0.26, 0.34, p.y);',
    '    float ribbon = 1.0 - smoothstep(0.09, 0.15, min(c.x, abs(p.y - 0.02)));',
    '    float bow = 1.0 - smoothstep(0.16, 0.30, length(vec2(abs(p.x) - 0.17, p.y - 0.20)));',
    '    vec3 gold = vec3(1.0, 0.82, 0.46);',
    '    float rb = clamp(ribbon + bow, 0.0, 1.0);',
    '    col = mix(col * (0.70 + 0.30 * lid), gold * 1.18, rb);',
    '    col += vec3(1.0, 0.93, 0.74) * 0.20 * (1.0 - box) * (0.35 + 0.65 * lid);',
    '    col *= (0.90 + 0.14 * tw + 0.30 * vGlow);',
    '  } else if (kind < 2.5) {',
    // 2 金铃
    '    a = smoothstep(1.0, 0.84, r);',
    '    float body = 0.58 + 0.42 * sqrt(max(0.0, 1.0 - r * r));',
    '    col = col * body + vec3(1.0, 0.96, 0.80) * exp(-pow(r * 2.6, 2.0)) * 0.62;',
    '    float slit = smoothstep(0.10, 0.0, abs(p.y + 0.60)) * smoothstep(0.52, 0.18, abs(p.x));',
    '    col *= (1.0 - 0.72 * slit);',
    '    col *= (0.80 + 0.34 * tw + 0.48 * vGlow);',
    '  } else if (kind < 3.5) {',
    // 3 冰晶菱形棱面
    '    float d = abs(p.x) * 1.05 + abs(p.y);',
    '    a = smoothstep(1.0, 0.80, d);',
    '    float facet = p.x < 0.0 ? 0.78 : 1.0;',
    '    float ridge = 1.0 - smoothstep(0.0, 0.13, abs(p.x));',
    '    float edge = smoothstep(0.72, 0.98, d);',
    '    float glint = pow(max(0.0, 1.0 - d), 3.0);',
    '    vec3 ice = vColor * (0.55 + 0.45 * facet);',
    '    col = ice * (0.74 + 0.58 * glint) + vec3(0.92, 0.98, 1.0) * (ridge * 0.52 + edge * 0.34);',
    '    float shimmer = 0.72 + 0.28 * sin(uTime * (3.0 + 5.0 * vSeed) + vSeed * 57.0);',
    '    col *= (0.78 + 0.34 * shimmer + 0.55 * vGlow);',
    '  } else {',
    // 4 彩窗玻璃片
    '    vec2 c = abs(p);',
    '    float m = max(c.x, c.y);',
    '    a = smoothstep(1.0, 0.86, m);',
    '    float lead = smoothstep(0.70, 0.88, m);',
    '    float core = clamp(1.0 - m, 0.0, 1.0);',
    '    float glass = 0.62 + 0.38 * sin(core * 3.14159);',
    '    float streak = 0.86 + 0.14 * sin((p.x * 2.0 + p.y * 0.6) * 5.0 + vSeed * 12.0);',
    '    vec3 gcol = vColor * glass * streak + vec3(1.0, 0.95, 0.85) * 0.16 * core;',
    '    col = mix(gcol, gcol * 0.20, lead * 0.90);',
    '    a *= (1.0 - 0.42 * lead);',
    '    col *= (0.84 + 0.18 * tw + 0.55 * vGlow);',
    '  }',
    '  float dim = mix(0.60, 1.0, uLit);',
    '  col *= dim;',
    '  float al = a * vAlpha * (1.0 - 0.74 * smoothstep(0.45, 1.0, uDissolve));',
    '  gl_FragColor = vec4(col * al, al * 0.55);',
    '}'
  ].join('\n');

  function create(gl) {
    var prog = GLU.createProgram(gl, VS, FS);
    var corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

    /**
     * items: [{ x,y,z, bx,by,bz, color:[r,g,b], w,h, kind, seed, rot, alpha }]
     * 返回 { count, draw(env, L, sway) }
     */
    function makeBatch(items) {
      var total = items.length;
      var v = new Float32Array(total * 4 * 17);
      var idx = new Uint16Array(total * 6);
      var o = 0, io = 0;
      for (var k = 0; k < total; k++) {
        var d = items[k];
        var c = d.color || [1, 1, 1];
        var rot = d.rot || 0;
        var alpha = d.alpha === undefined ? 1 : d.alpha;
        var seed = d.seed === undefined ? (k * 0.6180339887) % 1 : d.seed;
        for (var q = 0; q < 4; q++) {
          v[o++] = d.x; v[o++] = d.y; v[o++] = d.z;
          v[o++] = d.bx; v[o++] = d.by; v[o++] = d.bz;
          v[o++] = c[0]; v[o++] = c[1]; v[o++] = c[2];
          v[o++] = corners[q][0]; v[o++] = corners[q][1];
          v[o++] = d.w; v[o++] = d.h; v[o++] = d.kind || 0; v[o++] = seed;
          v[o++] = rot; v[o++] = alpha;
        }
        var b = k * 4;
        idx[io++] = b; idx[io++] = b + 1; idx[io++] = b + 2;
        idx[io++] = b; idx[io++] = b + 2; idx[io++] = b + 3;
      }
      var vbuf = GLU.buffer(gl, v);
      var ibuf = GLU.buffer(gl, idx, gl.ELEMENT_ARRAY_BUFFER);
      var layout = [['aCenter', 3], ['aBud', 3], ['aColor', 3], ['aCorner', 2], ['aParam', 4], ['aExtra', 2]];
      return {
        count: total,
        draw: function (env, L, sway) {
          if (!total) return;
          GLU.begin(gl, prog);
          GLU.blendAdd(gl);
          GLU.attribs(gl, prog, vbuf, layout);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf);
          gl.uniformMatrix4fv(prog.u('uProj'), false, env.proj);
          gl.uniformMatrix4fv(prog.u('uView'), false, env.view);
          gl.uniform1f(prog.u('uTime'), env.time);
          gl.uniform1f(prog.u('uOpen'), L.open);
          gl.uniform1f(prog.u('uWind'), env.wind);
          gl.uniform1f(prog.u('uDissolve'), L.dissolve);
          gl.uniform1f(prog.u('uAlpha'), L.alpha);
          gl.uniform1f(prog.u('uScale'), L.scale);
          gl.uniform1f(prog.u('uLit'), L.lit);
          gl.uniform1f(prog.u('uSway'), sway === undefined ? 1 : sway);
          gl.drawElements(gl.TRIANGLES, io, gl.UNSIGNED_SHORT, 0);
        }
      };
    }

    return { makeBatch: makeBatch };
  }

  return { create: create };
});
