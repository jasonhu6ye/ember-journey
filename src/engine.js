// ===== 余烬之旅 游戏核心 =====
const SAVE_VER = 1;
let S = null;            // 存档状态
let F = null;            // 战斗临时状态（不存档）
let QUIET = false;       // 离线模拟时不写日志
let AS = { n: 0, xp: 0, t0: Date.now() }; // 本次生活活动统计（不存档）
let OFF = null;          // 离线统计
const LOG = [];
const ON = { log: null, ui: null, toast: null };
let statCache = null;

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const fmt = n => Math.floor(n).toLocaleString('zh-CN');
const lv = k => lvOf(S.sk[k] || 0);
const charLv = () => lvOf(S.sk.char);
function log(msg, cls) {
  if (QUIET) return;
  LOG.push({ t: Date.now(), msg, cls });
  if (LOG.length > 120) LOG.shift();
  ON.log && ON.log();
}
function fx(side, kind, v, big) { if (!QUIET && ON.fx) ON.fx(side, kind, v, big); }
function bump() { S._v = (S._v || 0) + 1; ON.ui && ON.ui(); }
function toast(m) { if (!QUIET) ON.toast && ON.toast(m); }

function newState(name, cls) {
  const sk = {};
  for (const k in SKILLS) sk[k] = 0;
  sk.hp = XP[10]; sk.char = 0;
  const s = {
    ver: SAVE_VER, seenVer: GAME_VER, qv: 2, afv: 1, created: Date.now(), t: Date.now(), name, cls, gold: 0, sk,
    inv: {}, bag: [], eq: {}, uid: 1, bagExt: 0,
    act: { type: 'fight', map: 0, target: '巨鼠' }, maps: 1, mapKills: {},
    unl: { cook: false, mine: false, gath: false, wood: false, fish: false, ref: false, smith: false, sew: false, craft: false, farm: false },
    flow: 0, st: { kills: 0, elite: 0, boss: {}, sold: 0, harvest: 0, bestCraftQ: -1, legend: false, flawless: false, made: {} },
    ach: {}, title: '', farm: { plots: [null, null], bought: 0 },
    set: { eat: 50, hpPot: 30, mpPot: 25, skills: [], autoBoss: false },
    buff: { food: null, pots: {} }, lastBackup: Date.now(), cloudT: 0,
    daily: null,
  };
  return s;
}
function startChar(name, cls) {
  S = newState(name, cls);
  const w = { war: '铜匕首', hun: '橡木短弓', mag: '石英魔杖' }[cls];
  S.eq.weapon = { u: S.uid++, id: w, q: 0 };
  S.inv['烤肉'] = 10;
  const first = CSKILLS.find(c => c.c === cls && c.lv === 1);
  S.set.skills = [first.n];
  resetFight();
  dirty();
  log(`${name}踏上了余烬之旅。先在晨风草原打倒 5 只怪吧。`, 'sys');
}

// ===== 背包 =====
const bagCap = () => 60 + S.bagExt * 20;
function bagUsed() { return Object.keys(S.inv).filter(k => S.inv[k] > 0).length + S.bag.length; }
function canAdd(id) { return (S.inv[id] > 0) || bagUsed() < bagCap(); }
function give(id, n = 1) {
  if (!n) return true;
  const it = ITEMS[id];
  if (it.k === 'eq') { for (let i = 0; i < n; i++) giveEq(id, 0); return true; }
  if (!canAdd(id)) { log(`背包满了，${id} 没有拿到。`, 'bad'); return false; }
  const had = S.inv[id] > 0;
  S.inv[id] = (S.inv[id] || 0) + n;
  if (OFF) OFF.got[id] = (OFF.got[id] || 0) + n;
  if (!had) bump();
  return true;
}
function take(id, n = 1) {
  if ((S.inv[id] || 0) < n) return false;
  S.inv[id] -= n;
  if (OFF) OFF.used[id] = (OFF.used[id] || 0) + n;
  if (S.inv[id] <= 0) { delete S.inv[id]; bump(); }
  return true;
}
function has(id, n = 1) { return (S.inv[id] || 0) >= n; }
function giveEq(id, q) {
  if (bagUsed() >= bagCap()) { log(`背包满了，${QUAL[q].n}${id} 没有拿到。`, 'bad'); return null; }
  const e = { u: S.uid++, id, q };
  rollAffix(e);
  S.bag.push(e);
  if (q >= 5) S.st.legend = true;
  if (q >= 6) S.st.myth = true;
  if (OFF) { const k = QUAL[q].n + '·' + id; OFF.got[k] = (OFF.got[k] || 0) + 1; }
  bump();
  return e;
}
function eqStat(e, k) {
  const it = ITEMS[e.id], v = (it.st || {})[k] || 0;
  if (!v) return 0;
  if (['leech', 'dmgRed', 'dmgUp'].includes(k)) return v;
  return Math.round(v * QUAL[e.q].m * 10) / 10;
}
// ===== 词条 / 套装 / 拆解 =====
function rollAffix(e) {
  const it = ITEMS[e.id], n = AFFN[e.q] || 0;
  e.af = [];
  if (!n || !it || !SLOTCODE[it.slot]) return e;
  const t = Math.min(3, it.t || 0), pool = Object.keys(AFFIX).filter(k => AFFIX[k].s.includes(SLOTCODE[it.slot]));
  for (let i = 0; i < n && pool.length; i++) {
    const k = pool.splice(Math.floor(Math.random() * pool.length), 1)[0], [a, b] = AFFIX[k].r[t];
    e.af.push({ k, v: AFFIX[k].f ? Math.round((a + Math.random() * (b - a)) * 2) / 2 : rnd(a, b) });
  }
  return e;
}
function affStat(e, k) { let v = 0; if (e && e.af) for (const a of e.af) if (a.k === k) v += a.v; return v; }
function eqAll(e, k) { return e ? eqStat(e, k) + affStat(e, k) : 0; }
function ivEff(e) { const iv = e && ITEMS[e.id].iv; return iv ? Math.round(iv * (1 - affStat(e, 'ivp') / 100) * 100) / 100 : 0; }
function setInfo() {
  const cnt = {};
  for (const s in S.eq) { const e = S.eq[s], it = e && ITEMS[e.id]; if (it && it.set) { const c = cnt[it.set] || (cnt[it.set] = { n: 0, cls: it.cls, t: it.t }); c.n++; } }
  return cnt;
}
function recipeFor(id) { return RECIPES.find(r => r.out === id && ITEMS[id].k === 'eq'); }
function salvageGain(e) {
  const r = recipeFor(e.id); if (!r) return null;
  const p = SALVP[e.q] / 100, got = {};
  for (const m in r.mats) got[m] = Math.max(1, Math.floor(r.mats[m] * p));
  return got;
}
function salvage(u, quiet) {
  const i = S.bag.findIndex(e => e.u === u); if (i < 0) return false;
  const e = S.bag[i], got = salvageGain(e); if (!got) { if (!quiet) toast('这件装备没有配方，不能拆解'); return false; }
  S.bag.splice(i, 1);
  for (const m in got) give(m, got[m]);
  addXp('ref', ITEMS[e.id].lv * 3);
  S.st.salv = (S.st.salv || 0) + 1;
  if (!quiet) { log(`拆解了${QUAL[e.q].n}${e.id}，得到 ${Object.entries(got).map(([k, v]) => k + '×' + v).join('、')}。`, 'sys'); bump(); checkAch(); }
  return got;
}
function salvageAll(maxQ) {
  const list = S.bag.filter(e => e.q <= maxQ && recipeFor(e.id)), tot = {};
  list.forEach(e => { const g = salvage(e.u, true); for (const m in g) tot[m] = (tot[m] || 0) + g[m]; });
  if (list.length) log(`批量拆解了 ${list.length} 件装备，得到 ${Object.entries(tot).map(([k, v]) => k + '×' + v).join('、')}。`, 'sys');
  bump(); checkAch();
  return list.length;
}
function craftQ(over) {
  // 超出配方等级越多，高品质越容易；制作最高到传说，神话只能从首领身上掉
  const p = [0, 15 + over * 2, 6 + over, 2 + over * 0.4, 0.5 + over * 0.15, 0.05 + over * 0.03];
  let x = Math.random() * 100;
  for (let q = p.length - 1; q > 0; q--) { if ((x -= p[q]) < 0) return q; }
  return 0;
}
function canWear(e) {
  const it = ITEMS[e.id];
  return (!it.cls || it.cls === S.cls) && charLv() >= it.lv;
}
function equip(u) {
  const i = S.bag.findIndex(e => e.u === u); if (i < 0) return;
  const e = S.bag[i], it = ITEMS[e.id];
  if (!canWear(e)) { toast(it.cls && it.cls !== S.cls ? '这件装备不是你的职业能用的' : `需要角色 ${it.lv} 级`); return; }
  S.bag.splice(i, 1);
  if (S.eq[it.slot]) S.bag.push(S.eq[it.slot]);
  S.eq[it.slot] = e;
  dirty(); bump(); checkAch();
}
function unequip(slot) {
  if (!S.eq[slot]) return;
  if (bagUsed() >= bagCap()) { toast('背包满了'); return; }
  S.bag.push(S.eq[slot]); delete S.eq[slot]; dirty(); bump();
}
function sellEq(u) {
  const i = S.bag.findIndex(e => e.u === u); if (i < 0) return;
  const e = S.bag[i], p = Math.round(ITEMS[e.id].sell * QUAL[e.q].s);
  S.bag.splice(i, 1); S.gold += p; S.st.sold += p; bump(); checkAch();
}
function sellItem(id, n) {
  n = Math.min(n, S.inv[id] || 0); if (n <= 0) return;
  const p = ITEMS[id].sell * n; take(id, n); S.gold += p; S.st.sold += p; bump(); checkAch();
}

// ===== 每日委托 =====
function dayKey() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function genDaily() {
  const L = charLv(), qs = [];
  const mons = MONS.filter(m => m.r === 'n' && m.m < S.maps && m.lv <= L + 4);
  const m = pick(mons.length ? mons : MONS.filter(x => x.m === 0 && x.r === 'n').slice(0, 2));
  const kn = 20 + 10 * rnd(0, 3);
  qs.push({ type: 'kill', id: m.n, n: kn, have: 0, gold: Math.round(kn * (m.gold[0] + m.gold[1]) / 2 * 1.5) });
  const gs = ['mine', 'gath', 'wood', 'fish'].filter(k => S.unl[k]).flatMap(k => GATHER[k].filter(g => g.lv <= lv(k)).map(g => ({ k, ...g })));
  if (gs.length) { const g = pick(gs.slice(-4)), n = 40 + 20 * rnd(0, 3); qs.push({ type: 'get', id: g.id, n, have: 0, gold: Math.round(n * (6 + g.lv * 1.2)) }); }
  const rs = RECIPES.filter(r => S.unl[r.sk] && r.lv <= lv(r.sk) && ITEMS[r.out].k !== 'eq' && ITEMS[r.out].k !== 'tool');
  if (rs.length) { const r = pick(rs.slice(-6)), n = 10 + 5 * rnd(0, 3); qs.push({ type: 'make', id: r.out, n, have: 0, gold: Math.round(n * (15 + r.lv * 3)) }); }
  if (qs.length < 3) { const m2 = pick(MONS.filter(x => x.r === 'n' && x.m < S.maps && x.lv <= L + 8 && x.n !== m.n)) || m; const n = m2 === m ? 30 : 20; qs.push({ type: 'kill', id: m2.n, n, have: 0, gold: Math.round(n * (m2.gold[0] + m2.gold[1]) / 2 * 1.5) }); }
  S.daily = { day: dayKey(), q: qs, bonus: false };
}
function checkDaily() { if (S && (!S.daily || S.daily.day !== dayKey())) { genDaily(); bump(); } }
function qEvent(type, id, n) {
  if (!S.daily) return;
  for (const q of S.daily.q) if (q.type === type && q.id === id && !q.claimed && q.have < q.n) {
    q.have = Math.min(q.n, q.have + n);
    if (q.have >= q.n) { log(`委托完成：${QTXT[type]} ${q.id} ×${q.n}，去「委托」页领奖励。`, 'up'); toast('委托完成，可以领奖励了'); bump(); }
  }
}
const QTXT = { kill: '击败', get: '收集', make: '制作' };
function claimQuest(i) {
  const q = S.daily && S.daily.q[i]; if (!q || q.claimed || q.have < q.n) return;
  q.claimed = true; S.gold += q.gold; S.st.goldEarned = (S.st.goldEarned || 0) + q.gold; S.st.quests = (S.st.quests || 0) + 1;
  log(`领取委托奖励：${fmt(q.gold)} 金币。`, 'win');
  if (!S.daily.bonus && S.daily.q.every(x => x.claimed)) {
    S.daily.bonus = true; const b = 500 + charLv() * 100, sd = pick(MAPS.slice(0, S.maps).flatMap(m => m.seeds));
    S.gold += b; give(sd, 3); log(`今日委托全部完成！额外奖励 ${fmt(b)} 金币和 3 颗${sd}。`, 'up'); toast('今日委托全部完成！');
  }
  bump(); checkAch();
}

// ===== 属性计算 =====
function dirty() { statCache = null; }
function stats() {
  if (statCache) return statCache;
  const C = CLASSES[S.cls], L = charLv(), g = C.g;
  const gr = k => k === 'hp' && S.cls === 'mag' ? Math.round(g[k][0] + g[k][1] * (L - 1)) : Math.floor(g[k][0] + g[k][1] * (L - 1) + 1e-9);
  const sum = { pow: 0, acc: 0, def: 0, dr: 0, mp: 0, hp: 0, leech: 0, dmgRed: 0, dmgUp: 0, ivp: 0, xpP: 0, goldP: 0 };
  for (const s in S.eq) { const e = S.eq[s]; if (e) for (const k in sum) sum[k] += eqAll(e, k); }
  // 套装
  let setDef = 1, setAcc = 1, setMp = 1, setIv = 1, skDmg = 0;
  const sets = setInfo();
  for (const n in sets) {
    const x = sets[n]; if (x.n >= 5) S.st.fullSet = true;
    if (x.cls === 'war') { if (x.n >= 3) setDef = 1.05; if (x.n >= 5) sum.dmgRed += 3 + x.t; }
    if (x.cls === 'hun') { if (x.n >= 3) setAcc = 1.05; if (x.n >= 5) setIv = 1 - (2 + x.t) / 100; }
    if (x.cls === 'mag') { if (x.n >= 3) setMp = 1.1; if (x.n >= 5) skDmg = 6 + 2 * x.t; }
  }
  const w = S.eq.weapon ? ITEMS[S.eq.weapon.id] : null;
  const t = Math.floor(L / 10); // 天赋数
  let pow = gr('pow') + sum.pow, acc = (gr('acc') + sum.acc) * setAcc, defA = (gr('def') + sum.def) * setDef;
  if (S.cls === 'hun') { acc *= 1.10; pow *= 1.05; if (t >= 1) acc *= 1.05; if (t >= 2) pow *= 1.05; }
  if (S.cls === 'mag') { pow *= 1.10; if (t >= 2) pow *= 1.05; }
  if (S.cls === 'war' && t >= 2) pow *= 1.05;
  let maxHp = lv('hp') * 10 + gr('hp') + sum.hp;
  if (S.cls === 'war') { maxHp *= 1.1; if (t >= 1) maxHp *= 1.05; }
  const maxMp = (20 + lv('mp') * 5 + gr('mp') + sum.mp) * setMp;
  let regenMp = 1 + lv('mp') / 6;
  if (S.cls === 'mag') { regenMp *= 1.2; if (t >= 1) regenMp *= 1.2; }
  let dr = lv('def') * 0.375 + sum.dr + (S.cls === 'war' && t >= 3 ? 3 : 0);
  let iv = (w ? w.iv : 2.4) * (1 - lv('spd') * 0.0075) * (t >= 4 && S.cls !== 'mag' ? 0.95 : 1) * (1 - Math.min(20, sum.ivp) / 100) * setIv;
  const dmgSk = C.dmg;
  statCache = {
    pow, acc, defA, maxHp: Math.round(maxHp), maxMp: Math.round(maxMp), regenMp, dr, iv,
    dmgSk, type: C.type, leech: sum.leech, dmgRed: Math.min(40, sum.dmgRed), dmgUp: sum.dmgUp, xpP: sum.xpP, goldP: sum.goldP, skDmg, sets,
    maxHit: (lv(dmgSk) + 8) * (pow + 64) / 64,
    accR: (lv('acc') + 8) * (acc + 64), defR: (lv('def') + 8) * (defA + 64),
    talents: t,
  };
  return statCache;
}
function foodBuff(k) { const b = S.buff.food; if (!b || b.until < nowT()) return 0; const f = ITEMS[b.id].buff; return f && f[k] || 0; }
function potBuff(k) {
  const p = S.buff.pots[k]; if (!p) return 0;
  if (p.until && p.until < nowT()) { delete S.buff.pots[k]; return 0; }
  return p.v;
}
function usePotCharge(per) {
  for (const k in S.buff.pots) { const p = S.buff.pots[k]; if (p.per === per) { p.c--; if (p.c <= 0) { delete S.buff.pots[k]; log(`${p.n} 的效果结束了。`, 'sys'); } } }
}
// 游戏内时钟（离线模拟时推进）
let CLOCK = Date.now();
const nowT = () => CLOCK;

// ===== 经验 =====
function addXp(k, n) {
  if (n <= 0) return;
  if (S.act && S.act.dummy && (k === 'char' || (SKILLS[k] && SKILLS[k].g === 'c'))) return;  // 打稻草人不涨战斗经验
  const xb = potBuff('xp'); if (xb) n *= 1 + xb / 100;
  const before = lvOf(S.sk[k] || 0);
  S.sk[k] = Math.min(XP[MAXLV], (S.sk[k] || 0) + n);
  if (OFF) OFF.xp[k] = (OFF.xp[k] || 0) + n;
  const after = lvOf(S.sk[k]);
  if (after > before) {
    const name = k === 'char' ? '角色等级' : SKILLS[k].n;
    log(`${name}升到了 ${after} 级！`, 'up');
    if (OFF) OFF.lv[k] = after;
    dirty(); bump(); onLevel(k, after); checkAch();
  }
}

// ===== 新手流程 =====
const FLOW = [
  { fb: 2, goal: '打倒 5 只怪', done: s => s.st.kills >= 5, unlock: ['cook'], gift: ['铜厨锅'], msg: '解锁了烹饪：把打怪掉的生肉烤成烤肉，可以在战斗中自动回血。' },
  { fb: 3, goal: '烤 10 份肉', done: s => (s.st.made['烤肉'] || 0) >= 10, msg: '很好！角色升到 3 级会解锁采矿和采集。' },
  { goal: '角色升到 3 级', done: () => charLv() >= 3, unlock: ['mine', 'gath', 'wood'], gift: ['铜镐', '铜采集刀', '铜斧头'], msg: '解锁了采矿、采集和伐木，送你铜镐、铜采集刀和铜斧头。' },
  { fb: 4, goal: '挖 20 块铜矿石、砍 20 根橡木', done: s => (s.st.made['铜矿石'] || 0) >= 20 && (s.st.made['橡木'] || 0) >= 20, unlock: ['ref', 'smith', 'sew', 'craft'], gift: ['铜熔炉', '铜锻锤', '铜针', '铜刻刀'], msg: '解锁了精炼、锻造、缝纫、制作。把矿石炼成锭，再做一件护甲吧。' },
  { fb: 5, goal: '做出第一件 T1 护甲', done: s => s.st.firstArmor, msg: '护甲在「装备」页穿上。角色 5 级会解锁农耕。' },
  { goal: '角色升到 5 级', done: () => charLv() >= 5, unlock: ['farm', 'fish'], gift: ['铜锄头', '铜鱼竿'], seeds: 5, msg: '解锁了农耕和钓鱼，送你 5 颗土豆种子和一根铜鱼竿。田里的作物按真实时间生长，关掉页面也会长。' },
  { fb: 8, goal: '种下第一块地', done: s => s.farm.plots.some(p => p), msg: '角色 10 级后，可以挑战晨风草原的精英和首领。' },
  { goal: '角色升到 10 级', done: () => charLv() >= 10, msg: '击败灰鬃狼王可以解锁低语森林。15 级就能换 T2 装备了。' },
];
function checkFlow() {
  while (S.flow < FLOW.length && (FLOW[S.flow].done(S) || (FLOW[S.flow].fb && charLv() >= FLOW[S.flow].fb))) {
    const f = FLOW[S.flow];
    (f.unlock || []).forEach(k => (S.unl[k] = true));
    if (f.unlock && S.daily && S.daily.q.every(q => !q.have && !q.claimed)) genDaily();
    (f.gift || []).forEach(id => give(id, 1));
    if (f.seeds) give('土豆种子', f.seeds);
    log(f.msg, 'sys'); toast(f.msg);
    S.flow++; bump();
  }
}
function onLevel(k) { if (k === 'char') checkFlow(); }

// ===== 成就 =====
function checkAch() {
  for (const a of ACH) {
    if (S.ach[a.n] || !a.f(S)) continue;
    S.ach[a.n] = Date.now();
    if (a.gold) S.gold += a.gold;
    if (a.title) S.title = a.title;
    const m = `达成成就「${a.n}」${a.gold ? `，获得 ${fmt(a.gold)} 金币` : ''}${a.title ? `，称号「${a.title}」` : ''}`;
    log(m, 'up'); toast(m); bump();
  }
}

// ===== 战斗 =====
function resetFight() {
  F = { t: 0, mob: null, pt: 0.5, regen: 3, mpT: 3, eatCd: 0, potCd: 0, respawn: 0, spawn: 1, b: {}, cd: {}, dmgTaken: 0, ses: { kills: 0, gold: 0, xp: 0, dmg: 0, deaths: 0, t0: Date.now() } };
  if (S) { const st = stats(); F.hp = st.maxHp; F.mp = st.maxMp; }
}
function mapMons(m) { return MONS.filter(x => x.m === m); }
// ===== 训练稻草人 =====
const DUMMY0 = { lv: 10, hp: 0, type: 'mel', atk: 0, iv: 3, dr: -1 };
function dummyCfg() { return S.dmy = Object.assign({}, DUMMY0, S.dmy || {}); }
function dummyDef() {
  const c = dummyCfg();
  return { m: 0, n: '训练稻草人', lv: c.lv, type: c.type, hp: c.hp > 0 ? c.hp : 1e9, max: c.atk, iv: c.iv, gold: [0, 0], r: 'd', xp: 0, dr: c.dr };
}
function dpsReset() { F.dps = { dmg: 0, hits: 0, miss: 0, max: 0, sk: 0, dot: 0, t0: F.t, kills: 0, ttk: [] }; }
function startDummy() {
  S.act = { type: 'fight', map: 0, dummy: true };
  resetFight(); dpsReset(); F.spawn = F.t + 0.3;
  log('你走到训练稻草人面前，开始测试伤害。', 'sys');
  bump();
}
function pickMob() {
  if (S.act.dummy) return dummyDef();
  const a = S.act, list = mapMons(a.map);
  if (a.boss) return list.find(x => x.r === 'b');
  if (a.target) return list.find(x => x.n === a.target) || list[0];
  if (Math.random() < 0.1) return list.find(x => x.r === 'e');
  const n = list.filter(x => x.r === 'n');
  return n[Math.floor(Math.random() * n.length)];
}
function spawn() {
  const m = pickMob();
  F.mob = { d: m, hp: m.hp, max: m.hp, at: m.iv * 0.6, frz: 0, dots: [], t0: F.t };
  F.startHpFull = F.hp >= stats().maxHp;
  F.tookDmg = false;
  log(`${m.r === 'b' ? '首领' : m.r === 'e' ? '精英' : ''}${m.n}（${m.lv} 级）出现了。`, m.r === 'b' ? 'boss' : '');
}
function mobDR() { const m = F.mob; if (m.d.r === 'd' && m.d.dr >= 0) return Math.max(0, m.d.dr / 100 - (F.b.brk > F.t ? 0.3 : 0)); return Math.max(0, m.d.lv * 0.005 - (F.b.brk > F.t ? 0.3 : 0)); }
function counter(att, def) { return BEATS[att] === def ? 1.15 : BEATS[def] === att ? 0.85 : 1; }
function hitChance(A, D) { return Math.min(0.95, Math.max(0.05, A / (A + D) * 1.3)); }
function playerHit(mult, opt = {}) {
  const st = stats(), m = F.mob, md = m.d;
  const mR = (md.lv + 8) * (md.lv + 64);
  let A = st.accR * (1 + potBuff('acc') / 100) * (1 + foodBuff('acc') / 100);
  let ch = hitChance(A, mR) + (F.b.eye > F.t ? 0.3 : 0);
  addXp('spd', 0.8 * (5 + 3 * md.lv));
  if (!opt.sure && Math.random() > Math.min(0.95, ch)) { if (!opt.quiet) log(`你的攻击没有命中${md.n}。`, 'miss'); fx('m', 'miss'); if (F.dps) F.dps.miss++; return 0; }
  let max = st.maxHit * (1 + potBuff('pow') / 100);
  let d = rnd(1, Math.max(1, Math.floor(max))) * mult;
  const dr = mobDR() * (1 - (opt.pierce || 0));
  d *= (1 - dr) * counter(st.type, md.type);
  d *= 1 + (foodBuff('dmg') + st.dmgUp + (opt.name ? st.skDmg : 0)) / 100;
  if (F.b.cry > F.t) d *= 1.2;
  let crit = mult >= 2;
  if (S.cls === 'hun' && st.talents >= 3 && Math.random() < 0.1) { d *= 2; crit = true; }
  d = Math.max(1, Math.round(d));
  d = Math.min(d, m.hp);
  m.hp -= d;
  addXp(st.dmgSk, d * 3.75); addXp('hp', d * 3.75); addXp('acc', 1.2 * (5 + 3 * md.lv));
  if (st.leech) F.hp = Math.min(st.maxHp, F.hp + st.leech);
  if (!opt.quiet) log(`${opt.name ? opt.name + '：' : ''}你对${md.n}造成 ${d} 点伤害。`);
  fx('m', crit ? 'crit' : opt.name ? 'skill' : 'hit', d, opt.name);
  F.ses.dmg += d;
  if (F.dps) { F.dps.dmg += d; F.dps.hits++; if (opt.name) F.dps.sk++; if (d > F.dps.max) F.dps.max = d; }
  return d;
}
function castSkill(sk) {
  const st = stats(), e = sk.e, m = F.mob;
  let cost = sk.mp * (S.cls === 'mag' && st.talents >= 3 ? 0.85 : 1);
  F.mp -= cost; addXp('mp', cost * 15);
  F.cd[sk.n] = F.t + sk.cd * (S.cls === 'mag' && st.talents >= 4 ? 0.9 : 1);
  if (e.k === 'hit') {
    for (let i = 0; i < (e.n || 1) && m.hp > 0; i++) playerHit(e.m * rollMult(), { sure: e.sure, pierce: e.pierce, name: sk.n });
    if (e.dot && m.hp > 0) m.dots.push({ m: e.dot, end: F.t + e.dd, next: F.t + 1 });
  } else if (e.k === 'dot') {
    m.dots.push({ m: e.m, end: F.t + e.d, next: F.t + 1 }); log(`${sk.n}：${m.d.n}中毒了。`); fx('m', 'tag', 0, '中毒');
  } else if (e.k === 'buff') {
    F.b[e.b] = F.t + e.d; log(`你使用了${sk.n}。`, 'sys'); fx('p', 'tag', 0, sk.n);
  } else if (e.k === 'debuff') {
    F.b[e.b] = F.t + e.d; log(`${sk.n}：${m.d.n}的护甲被击碎了。`); fx('m', 'tag', 0, '破甲');
  } else if (e.k === 'freeze') {
    m.frz = F.t + e.d; m.at = Math.max(m.at, e.d); log(`冰霜新星冻住了${m.d.n}。`); fx('m', 'tag', 0, '冻结');
  } else if (e.k === 'shield') {
    F.shield = st.maxMp * 0.5; log(`法力护盾吸收 ${Math.round(F.shield)} 点伤害。`, 'sys'); fx('p', 'tag', 0, '护盾');
  }
}
function rollMult() { if (F.b.roll > F.t && F.rollNext) { F.rollNext = false; F.b.roll = 0; return 2; } return 1; }
function playerAct() {
  const st = stats(), m = F.mob;
  const L = lv(st.dmgSk);
  for (const n of S.set.skills) {
    const sk = CSKILLS.find(c => c.n === n && c.c === S.cls);
    if (!sk || sk.lv > L) continue;
    const cost = sk.mp * (S.cls === 'mag' && st.talents >= 3 ? 0.85 : 1);
    if (F.mp < cost || (F.cd[sk.n] || 0) > F.t) continue;
    if (sk.e.low && m.hp / m.max >= sk.e.low) continue;
    if (sk.e.k === 'buff' && F.b[sk.e.b] > F.t) continue;
    if (sk.e.k === 'shield' && F.shield > 0) continue;
    castSkill(sk);
    return;
  }
  playerHit(rollMult());
}
function mobAct() {
  const st = stats(), md = F.mob.d;
  if (md.r === 'd' && !md.max) return;
  const mult = md.r === 'b' ? 1.6 : md.r === 'e' ? 1.3 : 1;
  const A = (md.lv + 8) * (md.lv + 64);
  if (F.b.roll > F.t && !F.rollUsed) { F.rollUsed = true; F.rollNext = true; log(`你翻滚躲开了${md.n}的攻击。`, 'miss'); fx('p', 'miss', 0, '翻滚'); return; }
  if (Math.random() > hitChance(A, st.defR)) { log(`${md.n}的攻击被你躲开了。`, 'miss'); fx('p', 'miss'); return; }
  const raw = rnd(1, md.max);
  addXp('def', raw * 5.9);
  let dr = Math.min(60, st.dr + foodBuff('dr') + potBuff('dr')) / 100;
  let d = raw * (1 - dr) * counter(md.type, st.type);
  if (S.cls === 'war') d *= 0.9;
  if (st.dmgRed) d *= 1 - st.dmgRed / 100;
  if (F.b.wall > F.t) d *= 0.6;
  d = Math.max(1, Math.round(d));
  usePotCharge('hit');
  let abs = 0;
  if (F.shield > 0) { abs = Math.min(F.shield, d); F.shield -= abs; d -= abs; }
  if (d > 0) F.tookDmg = true;
  F.hp -= d;
  log(`${md.n}对你造成 ${d} 点伤害。`, 'hurt');
  fx('p', d > 0 ? 'hurt' : 'block', d > 0 ? d : abs);
  void mult;
}
function autoHeal() {
  const st = stats();
  if (F.eatCd <= F.t && F.hp < st.maxHp * S.set.eat / 100) {
    const miss = st.maxHp - F.hp;
    const foods = Object.keys(S.inv).filter(k => ITEMS[k].k === 'food' && S.inv[k] > 0).sort((a, b) => ITEMS[a].heal - ITEMS[b].heal);
    if (foods.length) {
      const f = foods.find(k => ITEMS[k].heal >= miss) || foods[foods.length - 1];
      take(f, 1); F.hp = Math.min(st.maxHp, F.hp + ITEMS[f].heal); F.eatCd = F.t + 3;
      if (ITEMS[f].buff) S.buff.food = { id: f, until: nowT() + 600000 };
      log(`你吃了一份${f}，回复 ${ITEMS[f].heal} 生命。`, 'heal'); fx('p', 'heal', ITEMS[f].heal);
    }
  }
  if (F.potCd <= F.t) {
    const pots = k => Object.keys(S.inv).filter(x => ITEMS[x].k === 'pot' && ITEMS[x].fx[k] && S.inv[x] > 0).sort((a, b) => ITEMS[a].fx[k] - ITEMS[b].fx[k]);
    if (F.hp < st.maxHp * S.set.hpPot / 100) {
      const p = pots('hpPct')[0];
      if (p) { take(p); F.hp = Math.min(st.maxHp, F.hp + st.maxHp * ITEMS[p].fx.hpPct / 100); F.potCd = F.t + 5; log(`你喝了${p}。`, 'heal'); fx('p', 'heal', Math.round(st.maxHp * ITEMS[p].fx.hpPct / 100)); return; }
    }
    if (F.mp < st.maxMp * S.set.mpPot / 100) {
      const p = pots('mp')[0];
      if (p) { take(p); F.mp = Math.min(st.maxMp, F.mp + ITEMS[p].fx.mp); F.potCd = F.t + 5; log(`你喝了${p}。`, 'heal'); fx('p', 'mana', ITEMS[p].fx.mp); }
    }
  }
}
function die() {
  const md = F.mob.d;
  if (S.act.dummy) { log('你被训练稻草人打倒了，10 秒后复活，不会丢失食物。', 'bad'); F.mob = null; F.respawn = F.t + 10; F.hp = 0; fx('p', 'dead'); return; }
  const foods = Object.keys(S.inv).filter(k => ITEMS[k].k === 'food').sort((a, b) => ITEMS[b].heal - ITEMS[a].heal);
  if (foods[0]) take(foods[0], 1);
  log(`你被${md.n}打倒了${foods[0] ? `，丢失 1 份${foods[0]}` : ''}。10 秒后复活。`, 'bad');
  if (OFF) OFF.deaths++;
  F.mob = null; F.respawn = F.t + 10; F.hp = 0; F.ses.deaths++; S.st.deaths = (S.st.deaths || 0) + 1; fx('p', 'dead');
  if (S.act.boss) { S.act.boss = false; log('首领战失败，回到普通战斗。', 'sys'); bump(); }
}
function kill() {
  if (S.act.dummy) { const m = F.mob; if (F.dps) { F.dps.kills++; F.dps.ttk.push(F.t - m.t0); } log(`训练稻草人被打倒了，用时 ${(F.t - m.t0).toFixed(1)} 秒，马上重新立起来。`, 'win'); F.mob = null; F.spawn = F.t + 0.5; return; }
  const md = F.mob.d, mp = MAPS[md.m], mult = md.r === 'b' ? 5 : md.r === 'e' ? 3 : 1;
  S.st.kills++; S.mapKills[md.m] = (S.mapKills[md.m] || 0) + 1;
  if (OFF) OFF.kills++;
  const st0 = stats(), cx = Math.round(md.xp * (1 + st0.xpP / 100));
  addXp('char', cx);
  const g = Math.round(rnd(md.gold[0], md.gold[1]) * (1 + st0.goldP / 100)); S.gold += g; if (OFF) OFF.gold += g;
  const drops = [];
  if (Math.random() < 0.4) { give(HIDES[mp.hide], mult); drops.push(HIDES[mp.hide]); }
  if (Math.random() < 0.3) { give(mp.meat, mult); drops.push(mp.meat); }
  if (Math.random() < 0.15) { give(MONMAT[md.m], mult); drops.push(MONMAT[md.m]); }
  if (mp.feather && Math.random() < 0.2) { const n = rnd(2, 4) * mult; give('羽毛', n); drops.push('羽毛×' + n); }
  mp.seeds.forEach(s => { if (Math.random() < 0.03) { give(s, mult); drops.push(s); } });
  if (md.r === 'e') { S.st.elite++; if (Math.random() < 0.03) dropGear(md.m, drops, ELITEQ); }
  if (md.r === 'b') {
    S.st.boss[md.m] = (S.st.boss[md.m] || 0) + 1;
    if (F.startHpFull && !F.tookDmg) S.st.flawless = true;
    dropGear(md.m, drops, BOSSQ);
    if (Math.random() < 0.05) { const q = rollQ(BOSSQ); giveEq(mp.uniq, q); drops.push(QUAL[q].n + mp.uniq); log(`首领掉落了独特装备「${mp.uniq}」！`, 'up'); }
    if (S.maps < md.m + 2 && md.m < 3) { S.maps = md.m + 2; log(`解锁了新地图：${MAPS[md.m + 1].n}。`, 'up'); toast(`解锁新地图：${MAPS[md.m + 1].n}`); }
    S.act.boss = false; bump();
  }
  F.ses.kills++; F.ses.gold += g; F.ses.xp += cx; S.st.goldEarned = (S.st.goldEarned || 0) + g; qEvent('kill', md.n, 1);
  S.st.mk = S.st.mk || {}; S.st.mk[md.n] = (S.st.mk[md.n] || 0) + 1;
  fx('m', 'kill', g);
  log(`你打倒了${md.n}，获得 ${cx} 角色经验、${g} 金币${drops.length ? '，' + drops.join('、') : ''}。`, 'win');
  F.mob = null; F.spawn = F.t + 1.5;
  checkFlow(); if (S.st.kills % 10 === 0 || md.r !== 'n') checkAch();
}
function rollQ(tab) { let r = Math.random() * 100; for (let i = 0; i < tab.length; i++) { if ((r -= tab[i]) < 0) return i; } return 0; }
function dropGear(m, drops, tab) {
  const pool = Object.values(ITEMS).filter(i => i.k === 'eq' && !i.uniq && i.t === m && (!i.cls || i.cls === S.cls));
  const it = pool[Math.floor(Math.random() * pool.length)], q = rollQ(tab);
  giveEq(it.id, q); drops.push(QUAL[q].n + it.id);
  if (q >= 5) { log(`${QUAL[q].n}装备「${it.id}」掉落了！`, 'boss'); toast(`${QUAL[q].n}掉落：${it.id}`); }
}
function fightStep(dt) {
  const st = stats();
  F.t += dt;
  // 回复
  if ((F.regen -= dt) <= 0) { F.regen += 3; if (F.hp > 0) F.hp = Math.min(st.maxHp, F.hp + st.maxHp * 0.01); F.mp = Math.min(st.maxMp, F.mp + st.regenMp); }
  if (!F.mob) {
    if (F.respawn) { if (F.t >= F.respawn) { F.respawn = 0; F.hp = st.maxHp; F.mp = Math.max(F.mp, st.maxMp * 0.5); F.spawn = F.t + 0.5; log('你复活了。', 'sys'); } return; }
    if (F.t >= F.spawn) { spawn(); F.pt = Math.min(F.pt, 0.8); }
    return;
  }
  const m = F.mob;
  // 持续伤害
  for (const d of m.dots) while (d.next <= F.t && d.next <= d.end && m.hp > 0) {
    d.next += 1; const v = Math.max(1, Math.round(rnd(1, Math.floor(st.maxHit)) * d.m * (1 - mobDR())));
    m.hp -= Math.min(v, m.hp); addXp(st.dmgSk, v * 3.75); addXp('hp', v * 3.75);
    fx('m', 'dot', v); if (F.dps) { F.dps.dmg += v; F.dps.dot += v; }
  }
  m.dots = m.dots.filter(d => d.end > F.t);
  if (m.hp <= 0) return kill();
  F.pt -= dt;
  if (F.pt <= 0) {
    const iv = st.iv * (1 - (potBuff('spd') + foodBuff('spd')) / 100);
    F.pt += iv; usePotCharge('atk'); playerAct();
    if (m.hp <= 0) return kill();
  }
  if (m.frz <= F.t) {
    m.at -= dt;
    if (m.at <= 0) { m.at += m.d.iv; mobAct(); if (F.hp <= 0) return die(); }
  }
  autoHeal();
}

// ===== 生活技能 =====
function toolTier(sk) {
  const tn = SKILLS[sk].tool; let best = -1;
  for (const id in S.inv) { const it = ITEMS[id]; if (it.k === 'tool' && it.tool === tn && it.t > best) best = it.t; }
  return best;
}
function actTime(sk) { const t = toolTier(sk); return SKILLS[sk].t * (1 - 0.05 * Math.max(0, t)); }
function recipeOf(a) { return a.r != null ? RECIPES[a.r] : null; }
function canDo(a, quiet) {
  const sk = a.sk;
  if (!S.unl[sk]) return '还没解锁';
  if (toolTier(sk) < 0) return `需要${SKILLS[sk].tool}`;
  if (a.r == null) { const g = GATHER[sk].find(x => x.id === a.id); if (lv(sk) < g.lv) return `需要${SKILLS[sk].n} ${g.lv} 级`; return canAdd(a.id) ? '' : '背包满了'; }
  const r = RECIPES[a.r];
  if (lv(sk) < r.lv) return `需要${SKILLS[sk].n} ${r.lv} 级`;
  for (const m in r.mats) if (!has(m, r.mats[m])) return `缺少${m}`;
  if (r.bottle && !has('药瓶')) return '缺少药瓶';
  if (ITEMS[r.out].k === 'eq' ? bagUsed() >= bagCap() : !canAdd(r.out)) return '背包满了';
  void quiet; return '';
}
function startAct(a) {
  const why = canDo(a);
  if (why) { toast(why); return false; }
  S.act = Object.assign({ type: 'do', p: 0 }, a);
  AS = { n: 0, xp: 0, t0: Date.now() };
  bump(); return true;
}
function startFight(map, target, boss) {
  if (map >= S.maps) return;
  const keep = S.act && S.act.type === 'fight' && S.act.map === map && !boss;
  S.act = { type: 'fight', map, target: target || null, boss: !!boss };
  if (!keep || boss) { const hp = F && F.hp, mp = F && F.mp; resetFight(); if (hp > 0 && F.respawn === 0) { F.hp = Math.min(hp, stats().maxHp); F.mp = mp; } }
  if (boss) { F.mob = null; F.spawn = F.t + 0.5; log(`你向${MAPS[map].n}的首领发起挑战！`, 'boss'); }
  bump();
}
function doStep(dt) {
  const a = S.act;
  a.p += dt;
  const T = actTime(a.sk);
  while (a.p >= T) {
    a.p -= T;
    const why = canDo(a);
    if (why) { log(`${SKILLS[a.sk].n}停下了：${why}。`, 'bad'); S.act = null; bump(); return; }
    perform(a);
  }
}
function perform(a) {
  const L = lv(a.sk), craftB = potBuff('craft');
  usePotCharge('act');
  if (a.r == null) {
    const g = GATHER[a.sk].find(x => x.id === a.id);
    let n = Math.random() < Math.floor(L / 10) * 0.02 ? 2 : 1;
    if (craftB && Math.random() < craftB / 100) n *= 2;
    give(a.id, n); S.st.made[a.id] = (S.st.made[a.id] || 0) + n;
    addXp(a.sk, 5 + 3 * g.lv); qEvent('get', a.id, n); AS.n += n; AS.xp += 5 + 3 * g.lv; fx('a', 'gain', n, a.id);
    if (a.sk === 'mine' && Math.random() < 0.02) { const t = rnd(0, ITEMS[a.id].t); give(GEMS[t] + '原石'); log(`你挖到了一块${GEMS[t]}原石！`, 'up'); }
    if (a.sk === 'gath' && ITEMS[a.id + '种子'] && Math.random() < 0.02) { give(a.id + '种子'); log(`你找到了一颗${a.id}种子。`, 'up'); }
    if (a.sk === 'wood') {
      if (Math.random() < 0.04) { give('树脂'); fx('a', 'gain', 1, '树脂'); }
      if (Math.random() < 0.01) { give('鸟巢'); log('你在树上找到了一个鸟巢！', 'up'); }
    }
    if (a.sk === 'fish') {
      if (L >= 30 && Math.random() < 0.01) { give('黑珍珠'); log('你钓到了一颗黑珍珠！', 'up'); }
      else if (L >= 10 && Math.random() < 0.02) { give('珍珠'); log('你钓到了一颗珍珠！', 'up'); }
      if (Math.random() < 0.03) { give('药瓶'); fx('a', 'gain', 1, '药瓶'); }
    }
    checkFlow();
    return;
  }
  const r = RECIPES[a.r], it = ITEMS[r.out];
  let matN = 0;
  for (const m in r.mats) { take(m, r.mats[m]); matN += r.mats[m]; }
  if (r.bottle) take('药瓶');
  const isCraft = CRAFTSK.includes(a.sk);
  addXp(a.sk, (5 + 3 * r.lv) * (isCraft ? Math.max(2, matN * 2) : 1)); AS.xp += (5 + 3 * r.lv) * (isCraft ? Math.max(2, matN * 2) : 1);
  if (a.sk === 'cook' && Math.random() < Math.max(0, 0.30 - (L - r.lv) * 0.02)) { log(`${r.out}烤焦了。`, 'miss'); fx('a', 'miss', 0, '烤焦了'); return; }
  if (it.k === 'eq') {
    const over = Math.min(15, L - r.lv);
    const q = craftQ(over);
    giveEq(r.out, q); qEvent('make', r.out, 1); AS.n++; fx('a', 'gain', 1, (q ? QUAL[q].n + ' ' : '') + r.out);
    if (q > S.st.bestCraftQ) S.st.bestCraftQ = q;
    if (['head', 'body', 'legs', 'hands', 'feet'].includes(it.slot)) S.st.firstArmor = true;
    log(`你做出了${q ? QUAL[q].n + '品质的' : ''}${r.out}。`, q >= 3 ? 'up' : '');
    checkAch();
  } else {
    let n = r.n;
    if (a.sk === 'ref' && Math.random() < Math.floor(L / 10) * 0.05) n++;
    if (craftB && Math.random() < craftB / 100) n *= 2;
    give(r.out, n); qEvent('make', r.out, n); AS.n += n; fx('a', 'gain', n, r.out);
  }
  S.st.made[r.out] = (S.st.made[r.out] || 0) + 1;
  checkFlow();
}

// ===== 农耕 =====
function plotCount() { return S.farm.plots.length; }
function plant(i, seed) {
  const sd = ITEMS[seed];
  if (!S.unl.farm || toolTier('farm') < 0) return toast('需要先解锁农耕并拥有锄头');
  if (lv('farm') < sd.lv) return toast(`需要农耕 ${sd.lv} 级`);
  if (S.farm.plots[i] || !take(seed)) return;
  S.farm.plots[i] = { seed, t: Date.now() };
  addXp('farm', 2); bump(); checkFlow();
}
function plotReady(p) { return p && Date.now() >= p.t + ITEMS[p.seed].grow * 60000; }
function harvest(i) {
  const p = S.farm.plots[i]; if (!plotReady(p)) return;
  const sd = ITEMS[p.seed];
  let n = rnd(sd.yld[0], sd.yld[1]);
  n = Math.round(n * (1 + lv('farm') / 100) + (Math.random() < (n * lv('farm') / 100) % 1 ? 1 : 0));
  if (!canAdd(sd.crop)) return toast('背包满了');
  give(sd.crop, n); S.farm.plots[i] = null; S.st.harvest += n;
  addXp('farm', sd.fx); log(`收获了 ${n} 份${sd.crop}。`, 'win'); bump(); checkAch();
}
function buyPlot() {
  const n = S.farm.bought; if (n >= 5) return;
  const need = (n + 1) * 8, p = PLOTP[n];
  if (lv('farm') < need) return toast(`农耕 ${need} 级才能开垦第 ${n + 3} 块地`);
  if (S.gold < p) return toast('金币不够');
  S.gold -= p; S.farm.bought++; S.farm.plots.push(null); bump();
}

// ===== 商店 =====
function shopOpen(x) { return !x.boss || (S.st.boss[x.boss - 1] || 0) > 0; }
function buy(id, n = 1) {
  const x = SHOP.find(s => s.id === id); if (!x || !shopOpen(x)) return;
  if (S.gold < x.p * n) return toast('金币不够');
  if (!canAdd(id)) return toast('背包满了');
  S.gold -= x.p * n; give(id, n); bump();
}
function buyBag() { const n = S.bagExt + 1, p = 1000 * n * n; if (S.gold < p) return toast('金币不够'); S.gold -= p; S.bagExt++; bump(); }

// ===== 使用物品 =====
function useItem(id) {
  const it = ITEMS[id]; if (!has(id)) return;
  if (id === '鸟巢') {
    take(id); give('羽毛', 5); const sd = pick(MAPS.slice(0, S.maps).flatMap(m => m.seeds)); give(sd); log(`你打开鸟巢，得到 5 根羽毛和 1 颗${sd}。`, 'up');
  } else if (it.k === 'food') {
    const st = stats(); take(id); if (F) F.hp = Math.min(st.maxHp, (F.hp || 0) + it.heal);
    if (it.buff) S.buff.food = { id, until: nowT() + 600000 };
    log(`你吃了${id}。`, 'heal');
  } else if (it.k === 'pot') {
    const fx = it.fx, st = stats();
    if (fx.b) { take(id); S.buff.pots[fx.b] = { n: id, v: fx.v, c: fx.c, per: fx.per, until: fx.sec ? nowT() + fx.sec * 1000 : 0 }; log(`你喝了${id}：${it.d}。`, 'sys'); }
    else if (fx.hpPct && F) { take(id); F.hp = Math.min(st.maxHp, F.hp + st.maxHp * fx.hpPct / 100); }
    else if (fx.mp && F) { take(id); F.mp = Math.min(st.maxMp, F.mp + fx.mp); }
  }
  bump();
}

// ===== 主循环 =====
function step(dt) {
  if (!S || !S.act) return;
  if (S.act.type === 'fight') fightStep(dt); else doStep(dt);
}
// 离线：按 70% 效率最多结算 12 小时，用同一套规则快速模拟
function offline(ms) {
  const real = Math.min(ms, 12 * 3600e3), sim = real * 0.7 / 1000;
  if (!S.act || sim < 30 || S.act.dummy) return null;  // 稻草人不做离线结算
  OFF = { real, sim, xp: {}, lv: {}, got: {}, used: {}, kills: 0, gold: 0, deaths: 0, act: actLabel() };
  QUIET = true;
  const startClock = CLOCK; CLOCK = Date.now() - real;
  const dt = 0.25; let t = 0;
  const g0 = S.gold;
  try {
    while (t < sim && S.act) {
      step(dt); t += dt; CLOCK += dt / 0.7 * 1000;
      if (S.act && S.act.type === 'fight' && OFF.deaths >= 20) break;
    }
  } finally { QUIET = false; CLOCK = Math.max(startClock, Date.now()); }
  const r = OFF; r.gold = S.gold - g0; r.stopped = !S.act; OFF = null;
  if (F) { const st = stats(); F.hp = Math.max(F.hp, st.maxHp * 0.5); }
  return r;
}
function actLabel() {
  const a = S && S.act; if (!a) return '空闲';
  if (a.type === 'fight' && a.dummy) return '训练稻草人';
  if (a.type === 'fight') return `${a.boss ? '挑战首领' : '战斗'} · ${MAPS[a.map].n}`;
  return `${SKILLS[a.sk].n} · ${a.r != null ? RECIPES[a.r].out : a.id}`;
}

if (typeof module !== 'undefined') module.exports = { get S() { return S; }, set S(v) { S = v; }, get F() { return F; }, startChar, step, offline, stats, startAct, startFight, lv, charLv, give, equip, RECIPES, resetFight, LOG, setQuiet: v => (QUIET = v), plant, harvest };
