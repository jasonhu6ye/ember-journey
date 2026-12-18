// ===== 余烬之旅 数据表（来自策划案） =====
const MAXLV = 40;
const XP = [0, 0];
for (let L = 2; L <= MAXLV; L++) XP[L] = Math.round(166 * (L - 1) ** 2.8);
const TIERLV = [1, 15, 25, 35];
const tierOf = lv => lv >= 35 ? 3 : lv >= 25 ? 2 : lv >= 15 ? 1 : 0;

const SKILLS = {
  hp: { n: '生命', g: 'c' }, mp: { n: '魔力', g: 'c' }, def: { n: '防御', g: 'c' }, spd: { n: '攻速', g: 'c' },
  acc: { n: '命中', g: 'c' }, mel: { n: '近战', g: 'c' }, rng: { n: '远程', g: 'c' }, mag: { n: '魔法', g: 'c' },
  mine: { n: '采矿', g: 'l', tool: '镐', t: 3 }, gath: { n: '采集', g: 'l', tool: '采集刀', t: 3 },
  wood: { n: '伐木', g: 'l', tool: '斧头', t: 3 }, fish: { n: '钓鱼', g: 'l', tool: '鱼竿', t: 3 },
  farm: { n: '农耕', g: 'l', tool: '锄头' }, ref: { n: '精炼', g: 'l', tool: '熔炉', t: 2 },
  smith: { n: '锻造', g: 'l', tool: '锻锤', t: 3 }, sew: { n: '缝纫', g: 'l', tool: '针', t: 3 },
  craft: { n: '制作', g: 'l', tool: '刻刀', t: 3 }, cook: { n: '烹饪', g: 'l', tool: '厨锅', t: 2.5 },
  enh: { n: '强化', g: 'l', locked: true },
};
const CRAFTSK = ['smith', 'sew', 'craft', 'cook'];

const CLASSES = {
  war: { n: '战士', dmg: 'mel', type: 'mel', armor: '板甲', off: '盾牌', trait: '生命上限 +10%，受到伤害 −10%',
    g: { hp: [10, 4], mp: [0, 1], pow: [0, 0.4], acc: [0, 0.8], def: [0, 1.5] },
    tal: ['坚韧：生命 +5%', '武器专精：近战强度 +5%', '钢铁意志：减伤 +3%', '战神：攻击间隔 −5%'] },
  hun: { n: '猎人', dmg: 'rng', type: 'rng', armor: '皮甲', off: '箭袋', trait: '精准 +10%，远程强度 +5%',
    g: { hp: [5, 3], mp: [5, 2], pow: [0, 0.45], acc: [2, 1.2], def: [0, 0.8] },
    tal: ['锐眼：精准 +5%', '箭术专精：远程强度 +5%', '致命射击：10% 几率双倍伤害', '疾风：攻击间隔 −5%'] },
  mag: { n: '法师', dmg: 'mag', type: 'mag', armor: '布袍', off: '魔典', trait: '魔法强度 +10%，魔力回复 +20%',
    g: { hp: [0, 2.5], mp: [10, 4], pow: [0, 0.5], acc: [1, 1.0], def: [0, 0.5] },
    tal: ['冥想：魔力回复 +20%', '元素专精：魔法强度 +5%', '法力涌动：职业技能魔力 −15%', '大法师：职业技能冷却 −10%'] },
};
const TYPEN = { mel: '近战', rng: '远程', mag: '魔法' };
const BEATS = { mel: 'rng', rng: 'mag', mag: 'mel' };

// 职业技能：k 效果类型
const CSKILLS = [
  ['war', '重击', 1, 10, 8, { k: 'hit', m: 1.5 }, '150% 伤害'],
  ['war', '盾墙', 5, 20, 20, { k: 'buff', b: 'wall', d: 6 }, '6 秒内受到伤害 −40%'],
  ['war', '旋风斩', 12, 25, 15, { k: 'hit', m: 0.7, n: 3 }, '连续 3 次 70% 伤害'],
  ['war', '战吼', 20, 30, 30, { k: 'buff', b: 'cry', d: 15 }, '15 秒内伤害 +20%'],
  ['war', '破甲', 28, 30, 18, { k: 'debuff', b: 'brk', d: 10 }, '目标减伤 −30%，10 秒'],
  ['war', '斩杀', 36, 40, 20, { k: 'hit', m: 3, low: 0.3 }, '目标生命低于 30% 时 300% 伤害'],
  ['hun', '瞄准射击', 1, 10, 8, { k: 'hit', m: 1.5, sure: 1 }, '150% 伤害，必定命中'],
  ['hun', '多重射击', 5, 20, 12, { k: 'hit', m: 0.6, n: 3 }, '连续 3 次 60% 伤害'],
  ['hun', '毒箭', 12, 25, 15, { k: 'dot', m: 0.2, d: 8 }, '8 秒内每秒 20% 伤害'],
  ['hun', '鹰眼', 20, 30, 30, { k: 'buff', b: 'eye', d: 15 }, '15 秒内命中率 +30%'],
  ['hun', '翻滚', 28, 20, 20, { k: 'buff', b: 'roll', d: 60 }, '闪避下一次攻击，下一箭 200% 伤害'],
  ['hun', '穿心箭', 36, 40, 20, { k: 'hit', m: 3.5, pierce: 0.5 }, '350% 伤害，无视 50% 减伤'],
  ['mag', '火球术', 1, 12, 6, { k: 'hit', m: 1.6 }, '160% 伤害'],
  ['mag', '冰霜新星', 5, 20, 15, { k: 'freeze', d: 3 }, '冻结目标 3 秒'],
  ['mag', '奥术飞弹', 12, 25, 12, { k: 'hit', m: 0.55, n: 4 }, '连续 4 次 55% 伤害'],
  ['mag', '法力护盾', 20, 30, 30, { k: 'shield' }, '吸收伤害，额度 = 最大魔力 × 50%'],
  ['mag', '烈焰风暴', 28, 35, 18, { k: 'hit', m: 2.5, dot: 0.15, dd: 5 }, '250% 伤害并灼烧 5 秒'],
  ['mag', '流星术', 36, 50, 25, { k: 'hit', m: 4.5 }, '450% 伤害'],
].map(([c, n, lv, mp, cd, e, d]) => ({ c, n, lv, mp, cd, e, d }));

// ===== 物品 =====
const ITEMS = {};
const RECIPES = [];
const add = (id, o) => (ITEMS[id] = Object.assign({ id, n: id }, o));
const RAWP = [1, 3, 6, 10], SEMIP = [3, 8, 16, 28], GEMP = [20, 60, 150, 300];

// 采矿
const ORES = [['铜矿石', 1], ['符文石', 5], ['岩盐', 6], ['煤', 10], ['铁矿石', 15], ['银矿石', 20], ['秘银矿石', 25], ['金矿石', 30], ['精金矿石', 35]];
ORES.forEach(([n, lv]) => add(n, { k: 'mat', lv, t: tierOf(lv), sell: RAWP[tierOf(lv)] }));
const GEMS = ['石英', '紫水晶', '蓝宝石', '红宝石'];
GEMS.forEach((g, t) => { add(g + '原石', { k: 'mat', lv: TIERLV[t], t, sell: GEMP[t] / 2 }); add(g, { k: 'mat', lv: TIERLV[t], t, sell: GEMP[t] }); });
// 采集
const WOODS = ['橡木', '枫木', '紫杉木', '白蜡木'], FIBERS = [['亚麻', 3], ['棉花', 17], ['月光棉', 27], ['火绒草', 37]];
const HERBS = [['宁神草', 5], ['银叶草', 10], ['血棘草', 19], ['霜叶草', 22], ['火焰花', 29], ['墓地苔', 32], ['风暴草', 39]];
const FORAGE = [['蘑菇', 12], ['野蜂蜜', 18]];
FORAGE.forEach(([f, lv]) => add(f, { k: 'mat', lv, t: tierOf(lv), sell: RAWP[tierOf(lv)] + 1 }));
// 钓鱼
const FISH = [['小河鲫', 1], ['鳟鱼', 8], ['鲈鱼', 15], ['银鳞鲑', 20], ['冰鳕', 25], ['灯笼鱼', 30], ['熔岩鳗', 35], ['龙鳞鱼', 39]];
FISH.forEach(([f, lv], i) => add(f, { k: 'mat', fish: 1, lv, t: tierOf(lv), sell: [1, 2, 3, 4, 6, 8, 10, 12][i] }));
add('珍珠', { k: 'mat', lv: 10, t: 1, sell: 40 }); add('黑珍珠', { k: 'mat', lv: 30, t: 3, sell: 160 });
// 伐木副产物
add('树脂', { k: 'mat', lv: 1, t: 0, sell: 4 }); add('鸟巢', { k: 'mat', lv: 1, t: 0, sell: 2, note: '在背包里点「使用」打开' });
WOODS.forEach((w, t) => add(w, { k: 'mat', lv: TIERLV[t], t, sell: RAWP[t] }));
FIBERS.forEach(([f, lv]) => add(f, { k: 'mat', lv, t: tierOf(lv), sell: RAWP[tierOf(lv)] }));
HERBS.forEach(([h, lv]) => { add(h, { k: 'mat', lv, t: tierOf(lv), sell: RAWP[tierOf(lv)] }); add(h + '种子', { k: 'seed', lv, t: tierOf(lv), sell: 1, crop: h, grow: Math.round(15 + 75 * (lv - 5) / 34), yld: [2, 4], fx: 10 + 6 * lv }); });
const GATHER = {
  mine: ORES.map(([id, lv]) => ({ id, lv })),
  gath: [...FIBERS.map(([id, lv]) => ({ id, lv })), ...HERBS.map(([id, lv]) => ({ id, lv })), ...FORAGE.map(([id, lv]) => ({ id, lv }))].sort((a, b) => a.lv - b.lv),
  wood: WOODS.map((w, t) => ({ id: w, lv: TIERLV[t] })),
  fish: FISH.map(([id, lv]) => ({ id, lv })),
};
// 战斗掉落
const HIDES = ['粗兽皮', '厚兽皮', '雪狼皮', '火蜥皮'], LEATHER = ['粗皮革', '厚皮革', '雪狼皮革', '火蜥皮革'];
HIDES.forEach((h, t) => add(h, { k: 'mat', lv: TIERLV[t], t, sell: RAWP[t] }));
const MONMAT = ['狼牙', '蛛丝', '冰晶', '熔岩核心'];
MONMAT.forEach((m, t) => add(m, { k: 'mat', lv: TIERLV[t], t, sell: [3, 8, 15, 25][t] }));
add('生肉', { k: 'mat', lv: 1, t: 0, sell: 1 }); add('上等生肉', { k: 'mat', lv: 25, t: 2, sell: 6 }); add('羽毛', { k: 'mat', lv: 1, t: 0, sell: 1 });
// 农耕
const CROPS = [['土豆', 1, 5, [3, 6], 15], ['小麦', 5, 10, [3, 6], 40], ['卷心菜', 10, 15, [3, 5], 70], ['番茄', 15, 25, [3, 5], 110], ['南瓜', 20, 40, [2, 4], 160], ['辣椒', 25, 60, [2, 4], 230], ['金苹果', 30, 90, [2, 3], 320], ['龙果', 35, 120, [1, 3], 420]];
CROPS.forEach(([c, lv, grow, yld, fx]) => { add(c, { k: 'mat', lv, t: tierOf(lv), sell: RAWP[tierOf(lv)] }); add(c + '种子', { k: 'seed', lv, t: tierOf(lv), sell: 1, crop: c, grow, yld, fx }); });

const R = (out, sk, lv, mats, extra) => RECIPES.push(Object.assign({ out, sk, lv, mats, n: 1 }, extra));
// 精炼
const METALS = ['铜', '铁', '秘银', '精金'], CLOTH = ['亚麻布', '棉布', '月光布', '火绒布'];
[['铜锭', 1, { 铜矿石: 1 }], ['铁锭', 15, { 铁矿石: 1, 煤: 1 }], ['银锭', 20, { 银矿石: 1 }], ['秘银锭', 25, { 秘银矿石: 1, 煤: 2 }], ['金锭', 30, { 金矿石: 1 }], ['精金锭', 35, { 精金矿石: 1, 煤: 3 }]]
  .forEach(([o, lv, m]) => { add(o, { k: 'mat', lv, t: tierOf(lv), sell: SEMIP[tierOf(lv)] }); R(o, 'ref', lv, m); });
WOODS.forEach((w, t) => { add(w + '板', { k: 'mat', lv: TIERLV[t], t, sell: SEMIP[t] }); R(w + '板', 'ref', TIERLV[t], { [w]: 2 }); });
CLOTH.forEach((c, t) => { const [f, lv] = FIBERS[t]; add(c, { k: 'mat', lv, t, sell: SEMIP[t] }); R(c, 'ref', lv, { [f]: 3 }); });
LEATHER.forEach((l, t) => { add(l, { k: 'mat', lv: TIERLV[t], t, sell: SEMIP[t] }); R(l, 'ref', TIERLV[t], { [HIDES[t]]: 2 }); });
GEMS.forEach((g, t) => R(g, 'ref', TIERLV[t], { [g + '原石']: 1 }));
add('木炭', { k: 'mat', lv: 10, t: 0, sell: 2 }); R('木炭', 'ref', 10, { 橡木: 2 });
R('铁锭', 'ref', 15, { 铁矿石: 1, 木炭: 1 }, { alt: 1 }); R('秘银锭', 'ref', 25, { 秘银矿石: 1, 木炭: 2 }, { alt: 1 }); R('精金锭', 'ref', 35, { 精金矿石: 1, 木炭: 3 }, { alt: 1 });
add('鱼油', { k: 'mat', lv: 15, t: 1, sell: 8 }); R('鱼油', 'ref', 15, { 鲈鱼: 2 });
add('弓弦', { k: 'mat', lv: 1, t: 0, sell: 3 });
R('弓弦', 'sew', 1, { 亚麻: 2 }); R('弓弦', 'sew', 17, { 棉花: 2 }, { alt: 1 });
add('药瓶', { k: 'mat', lv: 1, t: 0, sell: 1 });

// 装备
const SLOTS = { weapon: '武器', off: '副手', head: '头部', body: '身体', legs: '腿部', hands: '手部', feet: '脚部', neck: '项链', ring: '戒指' };
const eq = (id, o) => add(id, Object.assign({ k: 'eq' }, o));
const semiSell = mats => Object.entries(mats).reduce((s, [m, c]) => s + (ITEMS[m] ? ITEMS[m].sell : 1) * c, 0);
const WEPTAB = [
  // cls, name suffix, lvOffset, interval, recipe builder
  ['war', '匕首', 0, 2.0, t => ({ [METALS[t] + '锭']: 2 }), 'smith'],
  ['war', '长剑', 2, 2.4, t => ({ [METALS[t] + '锭']: 3 }), 'smith'],
  ['war', '战斧', 4, 3.0, t => ({ [METALS[t] + '锭']: 4, [WOODS[t] + '板']: 1 }), 'smith'],
  ['hun', '短弓', 0, 2.0, t => ({ [WOODS[t] + '板']: 2, 弓弦: 1 }), 'craft'],
  ['hun', '长弓', 2, 2.4, t => ({ [WOODS[t] + '板']: 3, 弓弦: 1 }), 'craft'],
  ['hun', '弩', 4, 3.0, t => ({ [WOODS[t] + '板']: 3, [METALS[t] + '锭']: 2, 弓弦: 1 }), 'craft'],
  ['mag', '魔杖', 0, 2.0, t => ({ [WOODS[t] + '板']: 1, [GEMS[t]]: 1 }), 'craft'],
  ['mag', '法杖', 2, 2.4, t => ({ [WOODS[t] + '板']: 2, [GEMS[t]]: 1 }), 'craft'],
  ['mag', '大法杖', 4, 3.0, t => ({ [WOODS[t] + '板']: 3, [GEMS[t]]: 2 }), 'craft'],
];
// 武器强度/精准（文档表）
const WEPSTAT = {
  war: [[[5, 8], [6, 6], [9, 5]], [[13, 21], [16, 16], [23, 13]], [[24, 39], [30, 30], [44, 24]], [[37, 60], [46, 46], [67, 37]]],
  hun: [[[5, 8], [6, 7], [8, 5]], [[14, 21], [16, 19], [21, 14]], [[26, 39], [30, 36], [39, 27]], [[39, 60], [46, 55], [60, 41]]],
};
WEPSTAT.mag = WEPSTAT.hun;
const PREFIX = { war: METALS, hun: WOODS, mag: GEMS };
for (let t = 0; t < 4; t++) {
  const byCls = { war: 0, hun: 0, mag: 0 };
  WEPTAB.forEach(([c, nm, off, iv, rec, sk]) => {
    const i = byCls[c]++, [pow, acc] = WEPSTAT[c][t][i], id = PREFIX[c][t] + nm, mats = rec(t), lv = TIERLV[t] + off;
    eq(id, { slot: 'weapon', cls: c, t, lv, st: { pow, acc }, iv, sell: semiSell(mats) * 2 });
    R(id, sk, lv, mats);
  });
  // 副手
  const S = [6, 16, 30, 46][t], olv = TIERLV[t] + 4;
  const lth = LEATHER[t].replace('皮革', ''), clo = CLOTH[t].replace('布', '');
  const offs = [
    [METALS[t] + '盾', 'war', 'smith', { def: Math.round(S * 0.8), dr: t + 2 }, { [METALS[t] + '锭']: 4 }],
    [lth + '箭袋', 'hun', 'sew', { acc: Math.round(S * 0.5), pow: Math.round(S * 0.15) }, Object.assign({ [LEATHER[t]]: 3 }, { 羽毛: [10, 15, 20, 25][t] })],
    [clo + '魔典', 'mag', 'craft', { mp: (t + 1) * 20, pow: Math.round(S * 0.15) }, Object.assign({ [CLOTH[t]]: 3, [GEMS[t]]: 1 }, t >= 2 ? { 符文石: [0, 0, 5, 8][t] } : {})],
  ];
  offs.forEach(([id, c, sk, st, mats]) => { eq(id, { slot: 'off', cls: c, t, lv: olv, st, sell: semiSell(mats) * 2 }); R(id, sk, olv, mats); });
  // 护甲（整套数值按部位拆分）
  const D = [8, 20, 36, 56][t];
  const sets = [
    ['war', 'smith', METALS[t] + '锭', { def: D * 2, dr: (t + 1) * 3 }, [['头盔', 'head'], ['胸甲', 'body'], ['腿甲', 'legs'], ['护手', 'hands'], ['战靴', 'feet']], METALS[t]],
    ['hun', 'sew', LEATHER[t], { def: Math.round(D * 1.3), dr: Math.round((t + 1) * 1.5), acc: Math.round(S * 0.6), pow: Math.round(S * 0.25) }, [['皮帽', 'head'], ['皮衣', 'body'], ['皮裤', 'legs'], ['护腕', 'hands'], ['皮靴', 'feet']], lth],
    ['mag', 'sew', CLOTH[t], { def: D, mp: (t + 1) * 35, pow: Math.round(S * 0.25) }, [['兜帽', 'head'], ['法袍', 'body'], ['长裙', 'legs'], ['手套', 'hands'], ['布鞋', 'feet']], clo],
  ];
  const SHARE = { head: 0.15, body: 0.35, legs: 0.25, hands: 0.10, feet: 0.15 }, LOFF = { hands: 0, head: 1, feet: 2, legs: 3, body: 5 }, MATN = { head: 2, body: 5, legs: 4, hands: 1, feet: 2 };
  sets.forEach(([c, sk, mat, tot, parts, pre]) => parts.forEach(([pn, slot]) => {
    const st = {};
    for (const k in tot) st[k] = k === 'dr' ? Math.round(tot[k] * SHARE[slot] * 10) / 10 : Math.round(tot[k] * SHARE[slot]);
    const id = pre + pn, lv = TIERLV[t] + LOFF[slot], mats = { [mat]: MATN[slot] };
    eq(id, { slot, cls: c, t, lv, st, set: pre + { war: '甲', hun: '皮', mag: '布' }[c] + '套装', sell: semiSell(mats) * 2 }); R(id, sk, lv, mats);
  }));
  // 饰品
  const J = [1, 3, 6, 10][t], jlv = TIERLV[t] + 5, jm = { [(t < 2 ? '银锭' : '金锭')]: 2, [GEMS[t]]: 1 };
  eq(GEMS[t] + '项链', { slot: 'neck', t, lv: jlv, st: { pow: J }, sell: semiSell(jm) * 2 }); R(GEMS[t] + '项链', 'craft', jlv, jm);
  eq(GEMS[t] + '戒指', { slot: 'ring', t, lv: jlv, st: { acc: J * 2, hp: J * 5 }, sell: semiSell(jm) * 2 }); R(GEMS[t] + '戒指', 'craft', jlv, jm);
  // 工具
  ['镐', '采集刀', '斧头', '鱼竿', '锄头', '熔炉', '锻锤', '针', '刻刀', '厨锅'].forEach(tn => {
    const id = METALS[t] + tn, m = { [METALS[t] + '锭']: 3, [WOODS[t] + '板']: 1 };
    add(id, { k: 'tool', tool: tn, t, lv: TIERLV[t], sell: semiSell(m) * 2 }); R(id, 'smith', TIERLV[t], m);
  });
}
// 首领独特掉落
eq('狼王獠牙', { slot: 'neck', t: 0, lv: 12, st: { pow: 3, acc: 6 }, sell: 200, uniq: 1 });
eq('腐根之戒', { slot: 'ring', t: 1, lv: 22, st: { leech: 1 }, sell: 500, uniq: 1, note: '每次攻击回复 1 生命' });
eq('霜心项链', { slot: 'neck', t: 2, lv: 32, st: { mp: 60, dmgRed: 5 }, sell: 1000, uniq: 1, note: '受到伤害 −5%' });
// 怪物材料和珍珠做的饰品
[['狼牙护符', 'neck', 0, 8, { pow: 2, acc: 4 }, { 狼牙: 5, 粗皮革: 1 }], ['蛛丝戒指', 'ring', 1, 18, { acc: 8, hp: 20 }, { 蛛丝: 5, 银锭: 1 }],
 ['珍珠项链', 'neck', 1, 20, { mp: 40, pow: 4 }, { 珍珠: 2, 银锭: 2 }], ['冰晶项链', 'neck', 2, 28, { pow: 7, dr: 2 }, { 冰晶: 5, 金锭: 1 }],
 ['黑珍珠戒指', 'ring', 3, 35, { acc: 20, hp: 60 }, { 黑珍珠: 1, 金锭: 2 }], ['熔核戒指', 'ring', 3, 38, { pow: 9, acc: 16 }, { 熔岩核心: 5, 精金锭: 1 }]]
  .forEach(([id, slot, t, lv, st, m]) => { eq(id, { slot, t, lv, st, sell: semiSell(m) * 2 }); R(id, 'craft', lv, m); });
eq('炎魔之心', { slot: 'neck', t: 3, lv: 40, st: { dmgUp: 8 }, sell: 2000, uniq: 1, note: '伤害 +8%' });

// 食物
[['烤肉', 1, { 生肉: 1 }, 30], ['烤土豆', 3, { 土豆: 2 }, 40], ['面包', 5, { 小麦: 3 }, 50], ['肉汤', 8, { 生肉: 1, 土豆: 2 }, 70],
 ['炖菜', 10, { 生肉: 1, 卷心菜: 2 }, 85], ['香煎肉排', 15, { 生肉: 2 }, 120], ['番茄肉酱面', 15, { 生肉: 1, 小麦: 2, 番茄: 2 }, 120, { acc: 3 }, '精准 +3%'],
 ['南瓜派', 20, { 南瓜: 2, 小麦: 2 }, 165, { dr: 2 }, '减伤 +2%'], ['烤上等肉', 25, { 上等生肉: 1 }, 190], ['辣烤肉串', 25, { 上等生肉: 2, 辣椒: 1 }, 225, { dmg: 3 }, '伤害 +3%'],
 ['烤鱼', 1, { 小河鲫: 1 }, 32], ['鳟鱼汤', 8, { 鳟鱼: 1, 土豆: 1 }, 75], ['蘑菇炖菜', 12, { 蘑菇: 2, 生肉: 1 }, 100], ['香煎鲈鱼', 15, { 鲈鱼: 1 }, 125],
 ['蜂蜜面包', 18, { 野蜂蜜: 1, 小麦: 2 }, 150, { spd: 2 }, '攻击间隔 −2%'], ['盐烤鲑鱼', 20, { 银鳞鲑: 1, 岩盐: 1 }, 165, { acc: 3 }, '精准 +3%'],
 ['冰鳕浓汤', 25, { 冰鳕: 1, 卷心菜: 1 }, 205, { dr: 2 }, '减伤 +2%'], ['灯笼鱼刺身', 30, { 灯笼鱼: 2 }, 290, { spd: 3 }, '攻击间隔 −3%'],
 ['熔岩烤鳗', 35, { 熔岩鳗: 1, 岩盐: 1, 辣椒: 1 }, 345, { dmg: 4 }, '伤害 +4%'], ['龙鳞鱼宴', 39, { 龙鳞鱼: 2, 金苹果: 1 }, 430, { dmg: 4, dr: 4 }, '伤害 +4%，减伤 +4%'],
 ['金苹果派', 30, { 金苹果: 1, 小麦: 3 }, 300, { spd: 3 }, '攻击间隔 −3%'], ['炭烤肉排', 35, { 上等生肉: 2 }, 330], ['龙果盛宴', 35, { 上等生肉: 2, 龙果: 1 }, 390, { dmg: 5, dr: 3 }, '伤害 +5%，减伤 +3%']]
  .forEach(([id, lv, m, heal, buff, bd]) => { add(id, { k: 'food', lv, t: tierOf(lv), heal, buff, bd, sell: Math.max(1, Math.round(semiSell(m) * 1.2)) }); R(id, 'cook', lv, m); });
// 药水
[['小型生命药水', 5, { 宁神草: 2 }, { hpPct: 20 }, '回复 20% 生命'], ['小型魔力药水', 10, { 银叶草: 2 }, { mp: 30 }, '回复 30 魔力'],
 ['力量药剂', 19, { 血棘草: 2, 卷心菜: 1 }, { b: 'pow', v: 10, c: 300, per: 'atk' }, '本职业强度 +10%，300 次攻击'],
 ['中型生命药水', 20, { 血棘草: 2 }, { hpPct: 35 }, '回复 35% 生命'], ['精准药剂', 22, { 霜叶草: 2, 番茄: 1 }, { b: 'acc', v: 10, c: 300, per: 'atk' }, '攻击评分 +10%，300 次攻击'],
 ['中型魔力药水', 23, { 霜叶草: 2 }, { mp: 80 }, '回复 80 魔力'], ['工匠药剂', 29, { 火焰花: 1, 小麦: 2 }, { b: 'craft', v: 5, c: 500, per: 'act' }, '生活技能 5% 几率双倍产出，500 次动作'],
 ['大型生命药水', 30, { 火焰花: 2 }, { hpPct: 50 }, '回复 50% 生命'], ['坚韧药剂', 32, { 墓地苔: 2, 南瓜: 1 }, { b: 'dr', v: 5, c: 300, per: 'hit' }, '减伤 +5%，300 次受击'],
 ['大型魔力药水', 33, { 墓地苔: 2 }, { mp: 150 }, '回复 150 魔力'], ['迅捷药剂', 36, { 墓地苔: 2, 辣椒: 1 }, { b: 'spd', v: 5, c: 300, per: 'atk' }, '攻击间隔 −5%，300 次攻击'],
 ['树脂药膏', 14, { 树脂: 2, 宁神草: 1 }, { hpPct: 28 }, '回复 28% 生命'], ['学徒灵药', 24, { 鱼油: 1, 银叶草: 1 }, { b: 'xp', v: 5, sec: 1800 }, '全部经验 +5%，30 分钟'],
 ['特级生命药水', 39, { 风暴草: 2 }, { hpPct: 70 }, '回复 70% 生命'], ['学者药剂', 40, { 风暴草: 2, 金苹果: 1 }, { b: 'xp', v: 10, sec: 1800 }, '全部经验 +10%，30 分钟']]
  .forEach(([id, lv, m, fx, d]) => { add(id, { k: 'pot', lv, t: tierOf(lv), fx, d, sell: Math.max(1, Math.round(semiSell(m) * 1.2)) }); R(id, 'craft', lv, Object.assign({}, m), { bottle: 1 }); });

// ===== 地图与怪物 =====
const MAPS = [
  { n: '晨风草原', rec: '1–14', hide: 0, meat: '生肉', feather: 1, seeds: ['土豆种子'], sky: ['#f6b26b', '#ffe3b3'], hills: ['#7fa35a', '#5d8442', '#3f6430'], uniq: '狼王獠牙' },
  { n: '低语森林', rec: '15–24', hide: 1, meat: '生肉', feather: 1, seeds: ['小麦种子', '卷心菜种子'], sky: ['#8aa58a', '#d9e4c8'], hills: ['#3f6b45', '#2c5236', '#1d3a26'], uniq: '腐根之戒' },
  { n: '霜牙雪原', rec: '25–34', hide: 2, meat: '上等生肉', feather: 1, seeds: ['番茄种子', '南瓜种子'], sky: ['#9fb8d6', '#e7eef7'], hills: ['#dfe8f2', '#bccbdd', '#8fa3bd'], uniq: '霜心项链' },
  { n: '熔火峡谷', rec: '35–44', hide: 3, meat: '上等生肉', feather: 0, seeds: ['辣椒种子', '金苹果种子', '龙果种子'], sky: ['#3a1410', '#c2401c'], hills: ['#5a2418', '#3b1710', '#22100b'], uniq: '炎魔之心' },
];
const MONS = [
  [0, '巨鼠', 2, 'mel', 27, 6, 2.4, [4, 8]], [0, '野狼', 6, 'mel', 38, 14, 2.4, [12, 24]], [0, '哥布林投石手', 10, 'rng', 49, 22, 2.8, [20, 40]],
  [0, '哥布林战士', 12, 'mel', 55, 26, 2.4, [24, 48]], [0, '獠牙野猪', 13, 'mel', 172, 36, 2.6, [56, 112], 'e'], [0, '灰鬃狼王', 16, 'mel', 750, 54, 3.0, [160, 321], 'b'],
  [1, '森林蜘蛛', 15, 'mel', 72, 32, 2.4, [30, 60]], [1, '哥布林弓手', 18, 'rng', 81, 38, 2.4, [36, 72]], [1, '树精', 21, 'mag', 91, 44, 2.8, [42, 84]],
  [1, '哥布林萨满', 24, 'mag', 300, 65, 2.6, [104, 207], 'e'], [1, '腐根树妖', 27, 'mag', 1285, 90, 3.0, [271, 541], 'b'],
  [2, '雪狼', 25, 'mel', 121, 52, 2.4, [50, 100]], [2, '冰霜精灵', 28, 'mag', 132, 58, 2.4, [56, 112]], [2, '雪原猎手', 31, 'rng', 143, 64, 2.8, [62, 124]],
  [2, '霜狼骑士', 34, 'mel', 463, 91, 2.6, [147, 293], 'e'], [2, '冰霜女巫', 37, 'mag', 1934, 122, 3.0, [371, 742], 'b'],
  [3, '火蜥蜴', 35, 'mel', 185, 72, 2.4, [70, 140]], [3, '火焰小鬼', 38, 'mag', 198, 78, 2.4, [76, 152]], [3, '熔岩投手', 41, 'rng', 211, 84, 2.8, [82, 164]],
  [3, '熔铁督军', 44, 'mel', 670, 117, 2.6, [190, 380], 'e'], [3, '炎魔', 47, 'mag', 2363, 154, 3.0, [471, 942], 'b'],
].map(([m, n, lv, type, hp, max, iv, gold, r]) => ({ m, n, lv, type, hp, max, iv, gold, r: r || 'n', xp: Math.round(5.5 * (5 + 3 * lv) * (r === 'e' ? 3 : r === 'b' ? 10 : 1)) }));

const QUAL = [
  // m = 属性倍率，s = 卖价倍率，cap = 强化上限（v0.7 强化开放后生效）
  { n: '普通', c: 'q0', col: '灰', m: 1, s: 1, cap: 5 },
  { n: '优良', c: 'q1', col: '白', m: 1.08, s: 1.3, cap: 6 },
  { n: '精致', c: 'q2', col: '绿', m: 1.16, s: 1.8, cap: 7 },
  { n: '优秀', c: 'q3', col: '蓝', m: 1.26, s: 2.6, cap: 8 },
  { n: '史诗', c: 'q4', col: '紫', m: 1.38, s: 4, cap: 9 },
  { n: '传说', c: 'q5', col: '金', m: 1.52, s: 7, cap: 10 },
  { n: '神话', c: 'q6', col: '红', m: 1.70, s: 15, cap: 12 },
];
// ===== 装备词条（v0.6.5）=====
// 词条栏数按品质：灰白绿 0，蓝 1，紫 2，金 3，红 4。数值只看装备阶数，不随品质放大。
// s：能出现的部位 w 武器 o 副手 a 护甲 n 项链 r 戒指
const AFFN = [0, 0, 0, 1, 2, 3, 4];
const AFFIX = {
  pow: { n: '强度', r: [[1, 2], [2, 4], [3, 6], [5, 9]], s: 'wonr' },
  acc: { n: '精准', r: [[3, 6], [6, 12], [10, 18], [15, 26]], s: 'wonr' },
  def: { n: '防御', r: [[2, 4], [4, 8], [7, 12], [10, 17]], s: 'ao' },
  hp: { n: '生命', r: [[8, 15], [15, 30], [25, 45], [40, 70]], s: 'aonr' },
  mp: { n: '魔力', r: [[5, 10], [10, 20], [18, 32], [28, 50]], s: 'aonr' },
  dr: { n: '减伤', u: '%', f: 1, r: [[0.5, 1], [1, 1.5], [1.5, 2.5], [2, 3]], s: 'a' },
  ivp: { n: '攻击间隔', u: '%', neg: 1, r: [[1, 2], [2, 3], [2, 4], [3, 5]], s: 'w' },
  dmgUp: { n: '伤害', u: '%', r: [[1, 2], [2, 3], [2, 4], [3, 5]], s: 'wnr' },
  dmgRed: { n: '受到伤害', u: '%', neg: 1, r: [[1, 2], [1, 2], [2, 3], [2, 4]], s: 'an' },
  leech: { n: '吸血', r: [[1, 1], [1, 1], [1, 2], [2, 3]], s: 'wr' },
  xpP: { n: '战斗经验', u: '%', r: [[1, 2], [1, 3], [2, 4], [3, 5]], s: 'nr' },
  goldP: { n: '金币', u: '%', r: [[2, 4], [3, 6], [4, 8], [5, 10]], s: 'nr' },
};
const SLOTCODE = { weapon: 'w', off: 'o', head: 'a', body: 'a', legs: 'a', hands: 'a', feet: 'a', neck: 'n', ring: 'r' };
const afTxt = a => { const d = AFFIX[a.k]; return `${d.n} ${d.neg ? '−' : '+'}${a.v}${d.u || ''}`; };
// 套装：同阶同职业护甲 3 件 / 5 件
const SETFX = {
  war: { n3: '防御 +5%', n5: t => `受到伤害 −${3 + t}%` },
  hun: { n3: '精准 +5%', n5: t => `攻击间隔 −${2 + t}%` },
  mag: { n3: '魔力上限 +10%', n5: t => `技能伤害 +${6 + 2 * t}%` },
};
const SALVP = [25, 30, 35, 40, 45, 50, 50];  // 拆解返还配方材料的百分比（按品质）

// 掉落品质概率（%）：精英怪、首领；制作见 engine.js craftQ()
const ELITEQ = [40.05, 30, 17, 9, 3.4, 0.55, 0];  // 神话暂不开放获取
const BOSSQ = [20.4, 28, 24, 16, 9.0, 2.6, 0];

const SHOP = [
  { id: '土豆种子', p: 5 }, { id: '小麦种子', p: 10 }, { id: '卷心菜种子', p: 30, boss: 1 }, { id: '番茄种子', p: 60, boss: 2 }, { id: '南瓜种子', p: 100, boss: 2 },
  { id: '辣椒种子', p: 200, boss: 3 }, { id: '金苹果种子', p: 400, boss: 3 }, { id: '龙果种子', p: 800, boss: 3 }, { id: '药瓶', p: 2 },
  ...['镐', '采集刀', '斧头', '鱼竿', '锄头', '熔炉', '锻锤', '针', '刻刀', '厨锅'].map(t => ({ id: '铜' + t, p: 50 })),
];
const PLOTP = [500, 2000, 8000, 20000, 50000];

const ACH = [
  ['战斗', '初出茅庐', '击杀 100 只怪', s => s.st.kills >= 100, 200],
  ['战斗', '百战老兵', '击杀 10,000 只怪', s => s.st.kills >= 10000, 5000, '老兵'],
  ['战斗', '精英猎手', '击杀 100 只精英', s => s.st.elite >= 100, 3000],
  ['战斗', '屠龙者', '四张地图的首领各击杀 1 次', s => [0, 1, 2, 3].every(i => (s.st.boss[i] || 0) > 0), 10000, '屠龙者'],
  ['战斗', '毫发无伤', '一场战斗中满血击败首领', s => s.st.flawless, 0, '无伤'],
  ['成长', '小有所成', '角色 20 级', s => lvOf(s.sk.char) >= 20, 2000],
  ['成长', '登峰造极', '角色 40 级', s => lvOf(s.sk.char) >= 40, 20000, '传奇'],
  ['成长', '专精', '任意一项战斗技能 40 级', s => ['hp', 'mp', 'def', 'spd', 'acc', 'mel', 'rng', 'mag'].some(k => lvOf(s.sk[k]) >= 40), 10000],
  ['成长', '全能', '八项战斗技能全部 40 级', s => ['hp', 'mp', 'def', 'spd', 'acc', s.cls ? CLASSES[s.cls].dmg : 'mel'].every(k => lvOf(s.sk[k]) >= 40), 0, '全能战士'],
  ['生活', '第一桶金', '累计卖出 10,000 金币的物品', s => s.st.sold >= 10000, 1000],
  ['生活', '大师工匠', '任意一项生活技能 40 级', s => ['mine', 'gath', 'farm', 'ref', 'smith', 'sew', 'craft', 'cook'].some(k => lvOf(s.sk[k]) >= 40), 10000, '大师'],
  ['生活', '万事通', '八项开放的生活技能全部 40 级', s => ['mine', 'gath', 'farm', 'ref', 'smith', 'sew', 'craft', 'cook'].every(k => lvOf(s.sk[k]) >= 40), 0, '万事通'],
  ['生活', '渔夫', '钓到 1,000 条鱼', s => FISH.reduce((a, [f]) => a + (s.st.made[f] || 0), 0) >= 1000, 2000],
  ['生活', '伐木工', '砍下 1,000 根木头', s => WOODS.reduce((a, w) => a + (s.st.made[w] || 0), 0) >= 1000, 2000],
  ['生活', '勤勉', '完成 30 个每日委托', s => (s.st.quests || 0) >= 30, 3000, '勤勉'],
  ['生活', '丰收', '累计收获 1,000 份作物', s => s.st.harvest >= 1000, 3000],
  ['装备', '精益求精', '做出第一件精致品质装备', s => s.st.bestCraftQ >= 2, 1000],
  ['装备', '史诗之作', '做出第一件史诗品质装备', s => s.st.bestCraftQ >= 4, 5000],
  ['装备', '物尽其用', '累计拆解 100 件装备', s => (s.st.salv || 0) >= 100, 3000],
  ['装备', '全副武装', '凑齐一套 5 件套装', s => s.st.fullSet, 2000],
  ['装备', '巧夺天工', '做出第一件传说品质装备', s => s.st.bestCraftQ >= 5, 20000],
  ['装备', '传说降临', '获得第一件传说品质装备', s => s.st.legend, 0, '天选'],
  ['装备', '全副武装', '穿戴一整套 T4 装备', s => ['weapon', 'off', 'head', 'body', 'legs', 'hands', 'feet', 'neck', 'ring'].every(k => s.eq[k] && ITEMS[s.eq[k].id].t === 3), 10000],
].map(([g, n, d, f, gold, title]) => ({ g, n, d, f, gold, title }));

function lvOf(xp) { let L = 1; while (L < MAXLV && xp >= XP[L + 1]) L++; return L; }

// ===== 更新公告：每次发新版本都在最前面加一条 =====
const NOTES = [
  { v: '0.6.5', d: '2026-12-18', t: '装备词条、拆解与套装', items: [
    '装备新增随机词条栏：蓝色（优秀）1 条、紫色（史诗）2 条、金色（传说）3 条；灰、白、绿没有词条。神话 4 条，等神话开放后生效。',
    '词条共 12 种：强度、精准、防御、生命、魔力、减伤、攻击间隔、伤害、受到伤害、吸血、战斗经验、金币。数值按装备阶数随机，不随品质放大。',
    '旧存档里蓝色及以上的装备已自动送了一次随机词条，去装备页看看吧。',
    '新增拆解：装备详情里可以拆解，背包里可以按品质批量拆解，返还 25%–50% 的配方材料，并获得精炼经验。',
    '新增套装：同一阶、本职业的护甲凑齐 3 件和 5 件各有一档效果。战士减伤、猎人攻速、法师技能伤害，装备页可以看到当前套装进度。',
    '装备对比表现在会把词条算进去，还多了战斗经验和金币两行。',
    '新增成就：物尽其用（累计拆解 100 件）、全副武装（凑齐一套 5 件套装）。',
  ] },
  { v: '0.6.4', d: '2026-12-18', t: '神话品质暂不开放', items: [
    '神话（红）品质暂时没有获取方式，精英和首领都不会再掉落，以后版本再开放。',
    '原本神话的掉率并入普通品质，其他品质掉率不变。',
  ] },
  { v: '0.6.3', d: '2026-12-18', t: '装备七品质', items: [
    '装备品质从 5 档扩充为 7 档：普通（灰）、优良（白）、精致（绿）、优秀（蓝）、史诗（紫）、传说（金）、神话（红）。',
    '属性倍率：普通 ×1.00、优良 ×1.08、精致 ×1.16、优秀 ×1.26、史诗 ×1.38、传说 ×1.52、神话 ×1.70。',
    '卖价倍率按品质提高：优良 ×1.3 到神话 ×15。',
    '制作最高能做出传说品质，配方等级超出越多越容易出好品质。',
    '首领掉落品质整体提高；掉到传说或神话会全屏提示。',
    '旧存档自动转换：原「精良」变成「精致」，原史诗、传说保持不变。',
    '新增成就：巧夺天工（做出传说装备）。',
  ] },
  { v: '0.6.2', d: '2026-12-18', t: '快速换装与装备对比', items: [
    '装备页每个部位都可以直接点开，列出背包里能换的装备，一键「穿上」。',
    '部位角标提示「↑ N 件更好」，顶部新增「一键换上最好装备」。',
    '新增装备对比表：并排显示两件装备的强度、精准、防御、减伤、生命、魔力、攻击间隔和综合评分，绿色变好、红色变差。',
    '点背包里的装备会自动和身上那件对比；按「和其他装备对比」可以任选同部位的两件来比。',
  ] },
  { v: '0.6.1', d: '2026-12-18', t: '内测服 · 40 级版本', items: [
    '游戏现在是内测服，当前为 40 级版本：角色和所有技能上限 40 级，开放四张地图和 T1–T4 装备。',
    '界面顶部、创建角色页和更新公告里都会显示「内测服 · 40 级版本」。',
    '后续版本计划：强化、地下城、附魔和随从，之后再开放 50 级。'] },
  { v: '0.6', d: '2026-12-16', t: '钓鱼、伐木和大量新物品', items: [
    '新增生活技能「伐木」：橡木、枫木、紫杉木、白蜡木改由伐木获得，会掉树脂和鸟巢。老存档的伐木等级按原来的采集等级同步，并送一把铜斧头。',
    '新增生活技能「钓鱼」：8 种鱼（小河鲫到龙鳞鱼），偶尔钓到珍珠、黑珍珠和药瓶。角色 5 级解锁，老存档已解锁农耕的直接开放，并送一根铜鱼竿。',
    '新材料：岩盐（采矿 6 级）、蘑菇（采集 12 级）、野蜂蜜（采集 18 级）、木炭、鱼油；四张地图的怪物各掉一种材料：狼牙、蛛丝、冰晶、熔岩核心。',
    '新配方：10 道新菜（烤鱼、盐烤鲑鱼、龙鳞鱼宴等）、树脂药膏、学徒灵药、6 件新饰品（狼牙护符、珍珠项链、熔核戒指等）；木炭可以代替煤炼铁锭、秘银锭、精金锭。',
    '新增每日委托：每天 3 个任务，完成领金币，全部领完再给额外奖励。主页会显示进度。',
    '新增统计页：击杀、金币、钓鱼、伐木等数据和各怪物击杀数。',
    '背包扩容改到背包页，每次 +20 格（花费金币）。',
    '点开任何物品都能看到它从哪来、能做什么；地图页显示每张图的掉落。',
    '新增 3 个成就：渔夫、伐木工、勤勉。'] },
  { v: '0.5', d: '2026-12-15', t: '界面大改', items: [
    '背包改成图标格子，点格子查看详情、使用、出售、穿戴。',
    '全部物品和技能都有了图标。',
    '主页显示当前在做的事；战斗有伤害飘字、受击抖动；地图移到单独的选择地图页。'] },
];
const GAME_VER = NOTES[0].v;
const SERVER_TAG = `内测服 · ${MAXLV} 级版本`;

if (typeof module !== 'undefined') module.exports = { FISH, MONMAT, XP, MAXLV, SKILLS, CLASSES, CSKILLS, ITEMS, RECIPES, GATHER, MAPS, MONS, QUAL, BOSSQ, ELITEQ, AFFIX, AFFN, SHOP, PLOTP, ACH, SLOTS, TIERLV, tierOf, lvOf, TYPEN, BEATS, CRAFTSK, METALS, WOODS, GEMS, HIDES, CROPS };
