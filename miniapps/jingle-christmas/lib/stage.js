/**
 * 3D 舞台状态机（与平台无关：小程序页面与浏览器预览共用）
 *
 * 常态：树永远点亮、低速自转，周围有环绕特效随风漂移
 * 动作：
 *   open()       张掌：展开（并点亮）
 *   close()      握拳：收拢成星苞（保持点亮）
 *   toggleLit()  调试用：点亮 / 熄灭
 *   nextTheme()  剪刀 / 树柜：立即换到下一棵树（0.62s 交叉淡入淡出，形态与点亮保持）
 *   dissolve()   OK：化作光屑消散，再聚回时是下一棵树（默认展开且点亮，约 1.72s）
 * 自转：rot 随时间低速累积；掌风（setWind）会叠加旋转速度，风停后缓缓回到常速
 * 掌风：setWind(v)，v ∈ [-1, 1]，由手势引擎或手指拖动传入
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./themes.js'));
  else root.XmasStage = factory(root.XmasThemes);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (THEMES) {
  'use strict';

  var DISSOLVE = { out: 0.58, hold: 0.22, in: 0.92 };
  var SWITCH_DUR = 0.62;
  // 常态自转：rad/s；掌风叠加 SPIN_WIND * wind；旋转按钮长按叠加 SPIN_BTN * spinDir
  var SPIN_BASE = 0.50;
  var SPIN_WIND = 4.0;
  var SPIN_BTN = 2.4;
  var SPIN_TILT = 6.0;   // 布的朝向（朝左/朝右）叠加旋转 rad/s（满倾角）；触发后由手势层保持，直到换手势

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 2.2); }

  function createStage(opts) {
    opts = opts || {};
    var startTheme = clamp(opts.theme || 0, 0, THEMES.length - 1);

    var S = {
      theme: startTheme,
      form: opts.form === 'open' ? 'open' : 'bud',
      lit: !!opts.lit,
      openT: 0,
      litT: 0,
      time: 0,
      wind: 0,
      windSm: 0,
      tilt: 0,
      tiltSm: 0,
      // 随身光尘：手在画面中的位置（0..1，x 从左到右、y 从上到下，已镜像）
      handTx: 0.5, handTy: 0.5, handOn: false,
      handX: 0.5, handY: 0.5, handAmt: 0, handEnergy: 0,
      handVX: 0, handVY: 0, handBurst: 0,
      dissolve: null,
      dissolveVal: 0,
      switchAnim: null,
      rot: 0,
      rotVel: SPIN_BASE,
      spinDir: 0,
      quality: 'high'
    };
    if (S.form === 'open') S.openT = 1;
    if (S.lit) S.litT = 1;

    function busy() { return !!S.dissolve; }

    function open() {
      if (busy() || S.form === 'open') return false;
      S.form = 'open';
      S.lit = true;
      return true;
    }
    function close() {
      if (busy() || S.form === 'bud') return false;
      S.form = 'bud';   // 收拢但保持点亮（常态树永远是点亮的）
      return true;
    }
    function toggleLit() {
      if (busy()) return false;
      S.lit = !S.lit;
      return true;
    }
    // 返回切换后的树种下标；正在消散/换装时返回 -1
    function nextTheme() {
      if (busy() || S.switchAnim) return -1;
      var to = (S.theme + 1) % THEMES.length;
      S.switchAnim = { from: S.theme, to: to, t: 0 };
      S.theme = to;
      return to;
    }
    // 直接切到指定树种；相同或当前不可切换时返回 -1
    function setTheme(i) {
      if (busy() || S.switchAnim) return -1;
      i = clamp(i | 0, 0, THEMES.length - 1);
      if (i === S.theme) return -1;
      S.switchAnim = { from: S.theme, to: i, t: 0 };
      S.theme = i;
      return i;
    }
    // OK：消散并在聚回时变成下一棵树（默认展开且点亮）
    function dissolve() {
      if (busy()) return false;
      S.dissolve = { t: 0, to: (S.theme + 1) % THEMES.length, switched: false };
      return true;
    }
    function setWind(v) { S.wind = clamp(v || 0, -1, 1); }
    // 布的朝向：-1 全速左旋 / 0 正朝上 / +1 全速右旋
    function setTilt(v) { S.tilt = clamp(v || 0, -1, 1); }
    // 手位置（0..1 屏幕归一化，y 向下）：active=false 时光尘散开淡出
    function setHand(x, y, active) {
      if (typeof x === 'number' && isFinite(x) && typeof y === 'number' && isFinite(y)) {
        S.handTx = clamp(x, 0, 1);
        S.handTy = clamp(y, 0, 1);
      }
      S.handOn = !!active;
    }
    // 爆发脉冲：手势触发 / 阵风 / 换树时调用，随手光尘炸开一圈星环后快速回落
    function pulse(v) {
      var k = clamp(v === undefined ? 1 : v, 0, 1);
      if (k > S.handBurst) S.handBurst = k;
    }
    // 旋转按钮：长按持续旋转（-1 左旋 / 0 松开 / 1 右旋）
    function setSpin(d) { S.spinDir = clamp(d || 0, -1, 1); }
    function setQuality(q) { S.quality = q === 'low' ? 'low' : 'high'; }

    function update(dt) {
      dt = clamp(dt || 0, 0, 0.05);
      S.time += dt;

      // 开合 / 点亮过渡
      var openTarget = S.form === 'open' ? 1 : 0;
      var kOpen = 1 - Math.exp(-dt / (S.form === 'open' ? 0.34 : 0.26));
      S.openT += (openTarget - S.openT) * kOpen;
      if (Math.abs(openTarget - S.openT) < 0.002) S.openT = openTarget;
      var litTarget = S.lit ? 1 : 0;
      var kLit = 1 - Math.exp(-dt / 0.40);
      S.litT += (litTarget - S.litT) * kLit;
      if (Math.abs(litTarget - S.litT) < 0.002) S.litT = litTarget;

      // 掌风 / 朝向倾角平滑（引擎已做过一次平滑，这里只做显示层轻滤波）
      S.windSm += (S.wind - S.windSm) * (1 - Math.exp(-dt / 0.06));
      S.tiltSm += (S.tilt - S.tiltSm) * (1 - Math.exp(-dt / 0.10));

      // 随手光尘：中心平滑跟手；手速（屏高/秒）驱动能量，手“乱动”时粒子更活跃、绕得更快更散
      var hdx = S.handTx - S.handX, hdy = S.handTy - S.handY;
      var hk = 1 - Math.exp(-dt / 0.09);
      S.handX += hdx * hk;
      S.handY += hdy * hk;
      var dts = dt > 0.0001 ? dt : 0.0001;
      var hdist = Math.sqrt(hdx * hdx + hdy * hdy);
      var hsp = hdist / dts;
      var eTarget = S.handOn ? clamp((hsp - 0.10) / 0.85, 0, 1) : 0;
      S.handEnergy += (eTarget - S.handEnergy) * (1 - Math.exp(-dt / (eTarget > S.handEnergy ? 0.10 : 0.45)));
      S.handAmt += ((S.handOn ? 1 : 0) - S.handAmt) * (1 - Math.exp(-dt / (S.handOn ? 0.22 : 0.35)));
      if (S.handAmt < 0.004) S.handAmt = 0;
      if (S.handEnergy < 0.004) S.handEnergy = 0;

      // 手速方向（归一化屏幕坐标，y 向下）：拖尾火花沿运动反方向铺开；手离开后快速归零
      var vt = S.handOn ? clamp(hsp / 1.6, 0, 1) : 0;
      var tvx = (S.handOn && hdist > 1e-6) ? (hdx / hdist) * vt : 0;
      var tvy = (S.handOn && hdist > 1e-6) ? (hdy / hdist) * vt : 0;
      var kv = 1 - Math.exp(-dt / (S.handOn ? 0.07 : 0.16));
      S.handVX += (tvx - S.handVX) * kv;
      S.handVY += (tvy - S.handVY) * kv;
      if (Math.abs(S.handVX) < 0.003) S.handVX = 0;
      if (Math.abs(S.handVY) < 0.003) S.handVY = 0;
      // 爆发脉冲指数回落
      S.handBurst *= Math.exp(-dt / 0.42);
      if (S.handBurst < 0.004) S.handBurst = 0;

      // 常态自转：低速旋转；掌风 / 布朝向 / 长按旋转按钮会叠加转速，松开后缓缓回到常速
      var spinTarget = SPIN_BASE + S.windSm * SPIN_WIND + S.tiltSm * SPIN_TILT + S.spinDir * SPIN_BTN;
      S.rotVel += (spinTarget - S.rotVel) * (1 - Math.exp(-dt / 0.30));
      S.rot += S.rotVel * dt;
      if (S.rot > Math.PI * 2) S.rot -= Math.PI * 2;
      else if (S.rot < -Math.PI * 2) S.rot += Math.PI * 2;

      // 消散时间线：聚回阶段切换到下一棵树（展开且点亮）
      if (S.dissolve) {
        S.dissolve.t += dt;
        var t = S.dissolve.t;
        var total = DISSOLVE.out + DISSOLVE.hold + DISSOLVE.in;
        if (t < DISSOLVE.out) {
          S.dissolveVal = ease(t / DISSOLVE.out);
        } else if (t < DISSOLVE.out + DISSOLVE.hold) {
          S.dissolveVal = 1;
          if (!S.dissolve.switched) {
            S.dissolve.switched = true;
            S.theme = S.dissolve.to;
            S.form = 'open';
            S.lit = true;
            S.openT = 1;
            S.litT = 1;
            S.switchAnim = null;
          }
        } else if (t < total) {
          S.dissolveVal = 1 - ease((t - DISSOLVE.out - DISSOLVE.hold) / DISSOLVE.in);
        } else {
          S.dissolve = null;
          S.dissolveVal = 0;
        }
      } else {
        S.dissolveVal = 0;
      }

      // 换装交叉淡入
      if (S.switchAnim) {
        S.switchAnim.t += dt;
        if (S.switchAnim.t >= SWITCH_DUR) S.switchAnim = null;
      }
    }

    // 生成渲染层：换装时旧树在前、新树在后
    function layers() {
      var base = {
        open: S.openT, lit: S.litT, dissolve: S.dissolveVal
      };
      if (S.switchAnim) {
        var p = ease(S.switchAnim.t / SWITCH_DUR);
        var outA = 1 - ease(clamp(p / 0.72, 0, 1));
        var inA = ease(clamp((p - 0.22) / 0.78, 0, 1));
        return [
          { index: S.switchAnim.from, open: base.open, lit: base.lit, dissolve: base.dissolve, alpha: outA, scale: 1 + 0.055 * p },
          { index: S.switchAnim.to, open: base.open, lit: base.lit, dissolve: base.dissolve, alpha: inA, scale: 1 - 0.10 * (1 - easeOut(p)) }
        ];
      }
      return [{ index: S.theme, open: base.open, lit: base.lit, dissolve: base.dissolve, alpha: 1, scale: 1 }];
    }

    function getState() {
      var th = THEMES[S.theme];
      return {
        theme: S.theme,
        themeId: th.id,
        themeName: th.name,
        themeIndex: S.theme,
        form: S.form,
        lit: S.lit,
        openT: S.openT,
        litT: S.litT,
        time: S.time,
        wind: S.windSm,
        winding: S.wind,
        tilt: S.tiltSm,
        handX: S.handX,
        handY: S.handY,
        handAmt: S.handAmt,
        handEnergy: S.handEnergy,
        handVX: S.handVX,
        handVY: S.handVY,
        handBurst: S.handBurst,
        rot: S.rot,
        rotVel: S.rotVel,
        dissolveVal: S.dissolveVal,
        anim: S.dissolve ? 'dissolve' : (S.switchAnim ? 'switch' : null),
        phase: S.dissolve ? 'dissolving' : (S.switchAnim ? 'switching' : 'idle'),
        switching: !!S.switchAnim,
        quality: S.quality
      };
    }

    return {
      open: open,
      close: close,
      toggleLit: toggleLit,
      nextTheme: nextTheme,
      setTheme: setTheme,
      dissolve: dissolve,
      setWind: setWind,
      setTilt: setTilt,
      setHand: setHand,
      pulse: pulse,
      setSpin: setSpin,
      setQuality: setQuality,
      update: update,
      layers: layers,
      getState: getState
    };
  }

  return { createStage: createStage, DISSOLVE: DISSOLVE, SWITCH_DUR: SWITCH_DUR, THEMES: THEMES, SPIN_BASE: SPIN_BASE, SPIN_WIND: SPIN_WIND, SPIN_BTN: SPIN_BTN, SPIN_TILT: SPIN_TILT };
});
