// ===== 图标：一套 24×24 的 SVG 图形，按材质上色 =====
// 主色用 currentColor（由 --c 决定），木柄、描边用固定颜色
const H = '#6b4a2a', DK = '#00000066';
const GLYPHS = {
  sword: `<path d="M19 3l2 2-10 10-2-2z" fill="currentColor"/><path d="M19 3l2 2-10 10" fill="none" stroke="#fff6" stroke-width=".8"/><path d="M6 12l6 6-1.5 1.5-6-6z" fill="#c9a24a"/><path d="M7.5 16.5l-3.5 3.5 1 1 3.5-3.5z" fill="${H}"/>`,
  dagger: `<path d="M17 4l3 3-7.5 7.5-3-3z" fill="currentColor"/><path d="M8 12l4 4-1.5 1.5-4-4z" fill="#c9a24a"/><path d="M8.5 15.5l-4 4 1 1 4-4z" fill="${H}"/>`,
  axe: `<path d="M5 20L17 8l1 1L6 21z" fill="${H}"/><path d="M13 4c3 0 7 2 7 7-2-1-4-1-5 0l-4-4c1-1 1-2 2-3z" fill="currentColor"/>`,
  bow: `<path d="M6 3c9 3 12 9 9 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M6 3l9 18" stroke="#eee" stroke-width=".8"/>`,
  xbow: `<path d="M4 9c5-5 11-5 16 0" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M12 5v15" stroke="${H}" stroke-width="3"/><path d="M4 9h16" stroke="#eee" stroke-width=".7"/><circle cx="12" cy="18" r="1.6" fill="#888"/>`,
  wand: `<path d="M5 20L16 9" stroke="${H}" stroke-width="2.4" stroke-linecap="round"/><path d="M18 3l1.5 3.5L23 8l-3.5 1.5L18 13l-1.5-3.5L13 8l3.5-1.5z" fill="currentColor"/>`,
  staff: `<path d="M8 22L15 7" stroke="${H}" stroke-width="2.6" stroke-linecap="round"/><circle cx="16" cy="5" r="3.6" fill="currentColor"/><circle cx="15" cy="4" r="1" fill="#fff9"/>`,
  bigstaff: `<path d="M7 22L14 8" stroke="${H}" stroke-width="3" stroke-linecap="round"/><path d="M11 9c-1-4 1-7 4-7s5 3 4 7" fill="none" stroke="${H}" stroke-width="2"/><circle cx="15" cy="6.5" r="3.4" fill="currentColor"/><circle cx="14" cy="5.5" r="1" fill="#fff9"/>`,
  shield: `<path d="M12 2l8 3v6c0 6-4 9.5-8 11-4-1.5-8-5-8-11V5z" fill="currentColor"/><path d="M12 5v14M7 10h10" stroke="${DK}" stroke-width="1.4"/>`,
  quiver: `<path d="M7 8l9-5 2 3-9 5z" fill="#ddd"/><path d="M6 10l4-2 6 12-4 2z" fill="currentColor"/><path d="M14 2l3-1M16 4l3-1" stroke="#c33" stroke-width="1.6"/>`,
  tome: `<path d="M4 4h12a3 3 0 013 3v14H7a3 3 0 01-3-3z" fill="currentColor"/><path d="M7 18h12v3H7a1.5 1.5 0 010-3z" fill="#eee"/><path d="M10 8l3 3-3 3-3-3z" fill="#ffd36a"/>`,
  helm: `<path d="M4 15c0-6 4-11 8-11s8 5 8 11v3h-5v-4H9v4H4z" fill="currentColor"/><path d="M12 4v8" stroke="${DK}" stroke-width="1.4"/>`,
  chest: `<path d="M7 3l5 2 5-2 4 4-2 4-2-1v11H7V10l-2 1-2-4z" fill="currentColor"/><path d="M12 5v16" stroke="${DK}" stroke-width="1.2"/>`,
  legs: `<path d="M6 3h12l1 18h-5l-2-11-2 11H5z" fill="currentColor"/><path d="M6 6h12" stroke="${DK}" stroke-width="1.4"/>`,
  gloves: `<path d="M7 21v-6L5 10l2-1 2 3V4h2v7-8h2v8-7h2v8l1-4h2l-1 7-2 4v4z" fill="currentColor"/><path d="M7 18h8" stroke="${DK}" stroke-width="1.4"/>`,
  boots: `<path d="M7 3h6v11l7 3v4H5V18l2-1z" fill="currentColor"/><path d="M5 19h15" stroke="${DK}" stroke-width="1.4"/>`,
  neck: `<path d="M5 3c0 6 3 10 7 11 4-1 7-5 7-11" fill="none" stroke="#c9a24a" stroke-width="1.4" stroke-dasharray="1.6 1"/><path d="M12 13l3 4-3 5-3-5z" fill="currentColor"/>`,
  ring: `<circle cx="12" cy="15" r="6" fill="none" stroke="#c9a24a" stroke-width="2.4"/><path d="M12 3l3 3-3 4-3-4z" fill="currentColor"/>`,
  pick: `<path d="M11 9L20 21" stroke="${H}" stroke-width="2.4" stroke-linecap="round"/><path d="M3 9c4-5 11-6 16-3-5-1-10 0-13 4z" fill="currentColor"/>`,
  knife: `<path d="M5 21l5-5" stroke="${H}" stroke-width="2.6" stroke-linecap="round"/><path d="M9 15C9 8 13 3 20 3c-3 2-5 6-5 9 0 2-2 4-6 3z" fill="currentColor"/>`,
  hoe: `<path d="M6 21L17 6" stroke="${H}" stroke-width="2.4" stroke-linecap="round"/><path d="M14 4l6 1-2 6-3-1 1-3-3-1z" fill="currentColor"/>`,
  furnace: `<path d="M4 9h16v12H4z" fill="currentColor"/><path d="M8 3h8l2 6H6z" fill="currentColor"/><path d="M8 13h8v8H8z" fill="#2a1a12"/><path d="M12 14c2 2 3 4 0 6-3-2-2-4 0-6z" fill="#ff7a2e"/>`,
  hammer: `<path d="M7 21l7-9" stroke="${H}" stroke-width="2.6" stroke-linecap="round"/><path d="M10 7l5-4 6 6-4 5z" fill="currentColor"/>`,
  needle: `<path d="M5 20L19 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="17.5" cy="5.5" r="1" fill="#2a1a12"/><path d="M17 6c-6 0-9 4-6 8s-1 7-6 6" fill="none" stroke="#c33" stroke-width="1"/>`,
  chisel: `<path d="M4 20l6-6" stroke="${H}" stroke-width="3.4" stroke-linecap="round"/><path d="M10 12l2 2 8-8-1-3-3-1z" fill="currentColor"/>`,
  pot: `<path d="M3 10h18v2c0 5-4 8-9 8s-9-3-9-8z" fill="currentColor"/><path d="M2 10h20" stroke="${DK}" stroke-width="1.6"/><path d="M9 4c0 2 2 2 2 4M14 3c0 2 2 2 2 4" stroke="#bbb" stroke-width="1.2" fill="none"/>`,
  ore: `<path d="M3 17l4-9 7-3 6 5 1 8-7 3z" fill="#77706a"/><path d="M8 11l2-1 1 2-2 1zM14 9l2 1-1 2-2-1zM12 16l2-1 1 2-2 1zM7 16l1.5-.5.5 1.5-1.5.5z" fill="currentColor"/>`,
  coal: `<path d="M3 17l4-9 7-3 6 5 1 8-7 3z" fill="#2b2626"/><path d="M8 10l4-2" stroke="#555" stroke-width="1"/>`,
  rune: `<path d="M5 18l2-12 10-2 3 13-8 4z" fill="#5a6270"/><path d="M10 8l3 4-3 4M14 8v8" stroke="currentColor" stroke-width="1.6" fill="none"/>`,
  rawgem: `<path d="M3 18l5-8 8-2 5 7-6 6z" fill="#77706a"/><path d="M9 12l4-5 3 5-3 4z" fill="currentColor"/>`,
  gem: `<path d="M6 4h12l4 6-10 12L2 10z" fill="currentColor"/><path d="M2 10h20M8 4l4 6 4-6M12 10v12" stroke="#fff6" stroke-width=".9" fill="none"/>`,
  ingot: `<path d="M2 16l4-7h12l4 7z" fill="currentColor"/><path d="M6 9h12l-2 3H8z" fill="#fff5"/><path d="M2 16h20v3H2z" fill="currentColor"/><path d="M2 16h20" stroke="${DK}"/>`,
  log: `<path d="M4 8h14v9H4z" fill="currentColor"/><ellipse cx="18" cy="12.5" rx="3" ry="4.5" fill="#e6c48a"/><ellipse cx="18" cy="12.5" rx="1.4" ry="2.2" fill="none" stroke="#a87a3a"/><path d="M6 11h8M7 14h6" stroke="${DK}"/>`,
  plank: `<path d="M3 7h18v4H3zM3 13h18v4H3z" fill="currentColor"/><path d="M5 9h6M9 15h8" stroke="${DK}"/>`,
  fiber: `<path d="M8 21c0-7-3-12-5-16M12 21c0-8 0-12 1-17M16 21c0-7 3-11 5-15" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M6 15h12" stroke="#c9a24a" stroke-width="2"/>`,
  cloth: `<path d="M3 6h14l4 4v8H7l-4-4z" fill="currentColor"/><path d="M17 6v8H3M17 14l4 4" stroke="${DK}" fill="none"/>`,
  leather: `<path d="M5 4l4 2 3-2 3 2 4-2-1 6 2 4-3 6-5-1-5 1-3-6 2-4z" fill="currentColor"/><path d="M8 9h8M8 13h8" stroke="${DK}" stroke-dasharray="1.5 1"/>`,
  hide: `<path d="M5 4l4 2 3-2 3 2 4-2-1 6 2 4-3 6-5-1-5 1-3-6 2-4z" fill="currentColor"/><path d="M7 8l2 1M14 7l2 2M9 14l2 1M15 13l1 2" stroke="${DK}" stroke-width="1.2"/>`,
  herb: `<path d="M12 22V9" stroke="#3d6b2c" stroke-width="1.6"/><path d="M12 12C6 12 4 8 5 4c4 0 7 3 7 8zM12 14c6 0 8-4 7-8-4 0-7 3-7 8z" fill="currentColor"/>`,
  seed: `<path d="M6 9c0-3 3-5 6-5s6 2 6 5l1 10c0 2-3 3-7 3s-7-1-7-3z" fill="#b8925a"/><path d="M8 8h8" stroke="#6b4a2a" stroke-width="1.6"/><ellipse cx="12" cy="15" rx="3" ry="4" fill="currentColor"/>`,
  crop: `<circle cx="12" cy="14" r="7.5" fill="currentColor"/><path d="M12 7c0-3 2-4 4-4-1 2-2 3-4 4z" fill="#4f8f3a"/><circle cx="9.5" cy="11.5" r="1.6" fill="#fff5"/>`,
  wheat: `<path d="M12 22V6" stroke="currentColor" stroke-width="1.6"/><path d="M12 6l-3-3M12 6l3-3M12 10l-4-2M12 10l4-2M12 14l-4-2M12 14l4-2M12 18l-4-2M12 18l4-2" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
  meat: `<path d="M5 13c-2-5 3-10 9-9s8 7 5 11-12 4-14-2z" fill="currentColor"/><ellipse cx="11" cy="11" rx="3" ry="2" fill="#f3c9b8"/><path d="M17 17l4 4" stroke="#eee" stroke-width="2.6" stroke-linecap="round"/>`,
  feather: `<path d="M5 21C6 12 11 5 20 3c-1 9-7 14-14 16z" fill="currentColor"/><path d="M4 22L17 6" stroke="#0005" stroke-width="1"/>`,
  string: `<circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M19 12l3 4" stroke="currentColor" stroke-width="1.6"/>`,
  bottle: `<path d="M10 3h4v5l4 5v6a3 3 0 01-3 3H9a3 3 0 01-3-3v-6l4-5z" fill="#cfe3ea66" stroke="#cfe3ea" stroke-width="1"/><path d="M9.5 2h5v2h-5z" fill="#a87a3a"/>`,
  potion: `<path d="M10 3h4v5l4 5v6a3 3 0 01-3 3H9a3 3 0 01-3-3v-6l4-5z" fill="#cfe3ea55" stroke="#cfe3ea" stroke-width="1"/><path d="M6.5 14h11v5a3 3 0 01-3 3h-5a3 3 0 01-3-3z" fill="currentColor"/><path d="M9.5 2h5v2h-5z" fill="#a87a3a"/>`,
  food: `<ellipse cx="12" cy="16" rx="10" ry="4" fill="#e9e1d4"/><ellipse cx="12" cy="15" rx="6.5" ry="2.6" fill="#cfc4b2"/><path d="M6 14c0-4 3-7 6-7s6 3 6 7c-3 1-9 1-12 0z" fill="currentColor"/>`,
  // 技能
  heart: `<path d="M12 21C5 15 2 11 2 7.5A4.5 4.5 0 0112 5a4.5 4.5 0 0110 2.5C22 11 19 15 12 21z" fill="currentColor"/>`,
  drop: `<path d="M12 2C9 7 5 11 5 15a7 7 0 0014 0c0-4-4-8-7-13z" fill="currentColor"/><path d="M9 15a3 3 0 003 3" stroke="#fff8" stroke-width="1.4" fill="none"/>`,
  wing: `<path d="M3 19c3-9 9-14 18-15-2 3-4 4-6 5 2 0 3 0 5-1-2 3-4 5-7 5 1 0 2 1 4 0-3 4-8 6-14 6z" fill="currentColor"/>`,
  target: `<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>`,
  sprout: `<path d="M12 22v-9" stroke="currentColor" stroke-width="2"/><path d="M12 13C6 13 4 9 5 5c4 0 7 3 7 8zM12 11c0-5 3-8 7-8 1 4-2 8-7 8z" fill="currentColor"/><path d="M5 22h14" stroke="#8a6a44" stroke-width="2"/>`,
  star: `<path d="M12 2l3 7 7 .5-5.5 4.5 2 7.5L12 17l-6.5 4.5 2-7.5L2 9.5 9 9z" fill="currentColor"/>`,
};

const COL = {
  铜: '#d0843f', 铁: '#a7b0ba', 秘银: '#7fd6ee', 精金: '#c58cff', 银: '#dfe6ee', 金: '#f2c14e',
  橡木: '#a8743f', 枫木: '#c8553a', 紫杉木: '#8a4b3a', 白蜡木: '#e0cfa8',
  石英: '#ece6f7', 紫水晶: '#a46be0', 蓝宝石: '#3f7fe0', 红宝石: '#e03f52',
  粗: '#a06e42', 厚: '#7a4a2a', 雪狼: '#e4ebf2', 火蜥: '#e0562a',
  亚麻: '#d9cba0', 棉: '#f2efe6', 棉花: '#f2efe6', 月光: '#b9c9ff', 月光棉: '#b9c9ff', 火绒: '#ff8a3d', 火绒草: '#ff8a3d',
  宁神草: '#7fbf6a', 银叶草: '#c8d4cc', 血棘草: '#c0392b', 霜叶草: '#8fd0e6', 火焰花: '#ff7a2e', 墓地苔: '#6b8a5a', 风暴草: '#6aa8ff',
  土豆: '#c9a26b', 小麦: '#e8c35a', 卷心菜: '#9ccf6a', 番茄: '#e0503a', 南瓜: '#e88a2a', 辣椒: '#d6302a', 金苹果: '#f2c14e', 龙果: '#e04a9a',
};
const SKILLICON = { hp: ['heart', '#e0524a'], mp: ['drop', '#4f8fd9'], def: ['shield', '#a7b0ba'], spd: ['wing', '#e8d27a'], acc: ['target', '#e8873a'],
  mel: ['sword', '#c8ccd2'], rng: ['bow', '#b07a44'], mag: ['staff', '#b58cff'], mine: ['pick', '#a7b0ba'], gath: ['knife', '#9cc46a'], farm: ['sprout', '#7fbf6a'],
  ref: ['furnace', '#9a7a6a'], smith: ['hammer', '#a7b0ba'], sew: ['needle', '#dfe6ee'], craft: ['chisel', '#c9a24a'], cook: ['pot', '#8a8f96'], enh: ['star', '#f2c14e'] };
const TOOLG = { 镐: 'pick', 采集刀: 'knife', 锄头: 'hoe', 熔炉: 'furnace', 锻锤: 'hammer', 针: 'needle', 刻刀: 'chisel', 厨锅: 'pot' };
const SLOTG = { head: 'helm', body: 'chest', legs: 'legs', hands: 'gloves', feet: 'boots', neck: 'neck', ring: 'ring' };
const POTC = { 生命: '#e0403a', 魔力: '#3f7fe0', 力量: '#e8873a', 精准: '#7fbf6a', 工匠: '#a8743f', 坚韧: '#9aa3ad', 迅捷: '#f2d24e', 学者: '#b58cff' };

function prefixCol(n) {
  for (const k of ['紫杉木', '白蜡木', '紫水晶', '蓝宝石', '红宝石', '月光', '火绒', '雪狼', '火蜥', '秘银', '精金', '橡木', '枫木', '石英', '亚麻', '铜', '铁', '粗', '厚', '棉', '银', '金'])
    if (n.startsWith(k)) return COL[k];
  return '#c9a24a';
}
const ICONCACHE = {};
function iconOf(id) {
  if (ICONCACHE[id]) return ICONCACHE[id];
  const it = ITEMS[id] || {};
  let g = 'ore', c = '#c9a24a';
  if (it.k === 'eq') {
    c = prefixCol(id);
    if (it.uniq) { g = SLOTG[it.slot]; c = { 狼王獠牙: '#e8e2d0', 腐根之戒: '#6b8a3a', 霜心项链: '#8fd0e6', 炎魔之心: '#ff5a2a' }[id]; }
    else if (it.slot === 'weapon') {
      g = id.endsWith('大法杖') ? 'bigstaff' : id.endsWith('法杖') ? 'staff' : id.endsWith('魔杖') ? 'wand' : id.endsWith('匕首') ? 'dagger' : id.endsWith('长剑') ? 'sword' : id.endsWith('战斧') ? 'axe' : id.endsWith('弩') ? 'xbow' : 'bow';
    } else if (it.slot === 'off') { g = id.endsWith('盾') ? 'shield' : id.endsWith('箭袋') ? 'quiver' : 'tome'; }
    else g = SLOTG[it.slot];
    if (['neck', 'ring'].includes(it.slot) && !it.uniq) c = prefixCol(id);
  } else if (it.k === 'tool') { g = TOOLG[it.tool]; c = prefixCol(id); }
  else if (it.k === 'seed') { g = 'seed'; c = COL[it.crop] || '#7fbf6a'; }
  else if (it.k === 'food') { g = 'food'; c = /肉|排|串/.test(id) ? '#b5553a' : /土豆/.test(id) ? COL.土豆 : /面包|派/.test(id) ? '#d9a450' : /汤|炖/.test(id) ? '#a8643a' : /面/.test(id) ? COL.番茄 : /龙果/.test(id) ? COL.龙果 : '#c9884a'; if (/金苹果/.test(id)) c = COL.金苹果; if (/南瓜/.test(id)) c = COL.南瓜; }
  else if (it.k === 'pot') { g = 'potion'; for (const k in POTC) if (id.includes(k)) c = POTC[k]; }
  else {
    if (id.endsWith('矿石')) { g = 'ore'; c = COL[id.replace('矿石', '')] || '#ccc'; }
    else if (id === '煤') g = 'coal';
    else if (id === '符文石') { g = 'rune'; c = '#7fd6ee'; }
    else if (id.endsWith('原石')) { g = 'rawgem'; c = COL[id.replace('原石', '')]; }
    else if (COL[id] && ['石英', '紫水晶', '蓝宝石', '红宝石'].includes(id)) { g = 'gem'; c = COL[id]; }
    else if (id.endsWith('锭')) { g = 'ingot'; c = COL[id.replace('锭', '')]; }
    else if (id.endsWith('板')) { g = 'plank'; c = COL[id.replace('板', '')]; }
    else if (['橡木', '枫木', '紫杉木', '白蜡木'].includes(id)) { g = 'log'; c = COL[id]; }
    else if (['亚麻', '棉花', '月光棉', '火绒草'].includes(id)) { g = 'fiber'; c = COL[id]; }
    else if (id.endsWith('布')) { g = 'cloth'; c = COL[id.replace('布', '')]; }
    else if (id.endsWith('皮革')) { g = 'leather'; c = prefixCol(id); }
    else if (id.endsWith('皮')) { g = 'hide'; c = prefixCol(id); }
    else if (id.includes('肉')) { g = 'meat'; c = id.startsWith('上等') ? '#d0463a' : '#b5553a'; }
    else if (id === '羽毛') { g = 'feather'; c = '#e9e4da'; }
    else if (id === '弓弦') { g = 'string'; c = '#e4d6b0'; }
    else if (id === '药瓶') g = 'bottle';
    else if (id === '小麦') { g = 'wheat'; c = COL.小麦; }
    else if (COL[id] && HERBS.some(h => h[0] === id)) { g = 'herb'; c = COL[id]; }
    else if (COL[id]) { g = 'crop'; c = COL[id]; }
  }
  return (ICONCACHE[id] = `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="color:${c}"><use href="#g-${g}"/></svg>`);
}
function skIcon(k) { const [g, c] = SKILLICON[k]; return `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="color:${c}"><use href="#g-${g}"/></svg>`; }
function iconDefs() {
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(GLYPHS).map(([k, v]) => `<symbol id="g-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')}</defs></svg>`;
}
