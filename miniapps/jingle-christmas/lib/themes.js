/**
 * 八棵可手势交互的 3D 星愿树种（顺序即树柜顺序）
 *   harp    金弦光轨树  —— 掌风拨弦
 *   trad    经典松灯树  —— 掌风吹雪（松针灯串摇曳）
 *   bokeh   流萤散景树  —— 掌风吹散光圈、再弹回
 *   lattice 星图线网树  —— 掌风点亮沿边传导的光波
 *   type    铅字诗行树  —— 掌风翻诗
 *   ice     冰晶棱镜树  —— 掌风碎冰（冰棱闪烁乱舞）
 *   glass   彩窗琉璃树  —— 掌风点亮彩窗（亮波扫过整面玻璃）
 *   apple   苹果礼盒树  —— 掌风摇苹果（灯丝亮波、苹果金铃摇摆）
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.XmasThemes = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  return [
    {
      id: 'harp',
      name: '金弦光轨树',
      en: 'Golden Harp Tree',
      tagline: '二十二根光弦绕成的竖琴，风一过就响',
      gesture: '掌风拨弦',
      dissolveText: '弦光散作星屑，聚成下一棵',
      accent: '#ffd28a',
      accentRgb: '255,210,138',
      tint: 'rgba(255, 210, 138, 0.16)',
      ink: false
    },
    {
      id: 'trad',
      name: '经典松灯树',
      en: 'Classic Pine Light Tree',
      tagline: '松针层叠、灯串缠绕的经典圣诞树，树下堆满礼盒',
      gesture: '掌风吹雪',
      dissolveText: '雪光散去，聚成下一棵',
      accent: '#ffcf7e',
      accentRgb: '255,207,126',
      tint: 'rgba(255, 207, 126, 0.16)',
      ink: false
    },
    {
      id: 'bokeh',
      name: '流萤散景树',
      en: 'Firefly Aperture Tree',
      tagline: '三百片光圈叠成的树，风一吹就散成萤火',
      gesture: '掌风吹散光圈',
      dissolveText: '光萤散去，聚成下一棵',
      accent: '#f2cf8e',
      accentRgb: '242,207,142',
      tint: 'rgba(242, 207, 142, 0.16)',
      ink: false
    },
    {
      id: 'lattice',
      name: '星图线网树',
      en: 'Star-Chart Lattice',
      tagline: '一百二十颗星点连成的晶锥，风过处光沿边流淌',
      gesture: '掌风点亮星图',
      dissolveText: '星图散作星尘，聚成下一棵',
      accent: '#bcd8ff',
      accentRgb: '188,216,255',
      tint: 'rgba(188, 216, 255, 0.16)',
      ink: false
    },
    {
      id: 'type',
      name: '铅字诗行树',
      en: 'Letterpress Poem Tree',
      tagline: '一版活字排成的诗行树，风一过就翻动页面',
      gesture: '掌风翻诗',
      dissolveText: '铅字散去，聚成下一棵',
      accent: '#ffd9a0',
      accentRgb: '255,217,160',
      tint: 'rgba(255, 217, 160, 0.16)',
      ink: false
    },
    {
      id: 'ice',
      name: '冰晶棱镜树',
      en: 'Ice Prism Tree',
      tagline: '一百七十枚冰棱层层收分的晶树，风过处碎光乱闪',
      gesture: '掌风碎冰',
      dissolveText: '冰棱散作碎光，聚成下一棵',
      accent: '#bfe9ff',
      accentRgb: '191,233,255',
      tint: 'rgba(191, 233, 255, 0.16)',
      ink: false
    },
    {
      id: 'glass',
      name: '彩窗琉璃树',
      en: 'Stained Glass Tree',
      tagline: '彩窗碎片与铅条拼成的光树，风一过整面窗亮起',
      gesture: '掌风点亮彩窗',
      dissolveText: '彩璃碎作光屑，聚成下一棵',
      accent: '#ffe0a8',
      accentRgb: '255,224,168',
      tint: 'rgba(255, 224, 168, 0.16)',
      ink: false
    },
    {
      id: 'apple',
      name: '苹果礼盒树',
      en: 'Apple & Gift Tree',
      tagline: '暖金灯丝缠成的苹果树，挂满红苹果与礼盒',
      gesture: '掌风摇苹果',
      dissolveText: '灯丝散作金粉，聚成下一棵',
      accent: '#ffb47c',
      accentRgb: '255,180,124',
      tint: 'rgba(255, 180, 124, 0.16)',
      ink: false
    }
  ];
});
