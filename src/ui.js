// ===== 界面 =====
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let PAGE = 'fight', renderedV = -1, pressing = false, lastRender = 0;
const LIFE = ['mine', 'gath', 'farm', 'ref', 'smith', 'sew', 'craft', 'cook', 'enh'];
const COMBAT = ['hp', 'mp', 'def', 'spd', 'acc', 'mel', 'rng', 'mag'];
const LOCKMSG = { cook: '打倒 5 只怪后解锁', mine: '角色 3 级解锁', gath: '角色 3 级解锁', ref: '完成采矿采集目标后解锁', smith: '完成采矿采集目标后解锁', sew: '完成采矿采集目标后解锁', craft: '完成采矿采集目标后解锁', farm: '角色 5 级解锁', enh: '即将开放' };

function pct(k) { const x = S.sk[k] || 0, L = lvOf(x); if (L >= MAXLV) return 100; return (x - XP[L]) / (XP[L + 1] - XP[L]) * 100; }
function bar(cls, w, extra = '') { return `<div class="bar ${cls}" ${extra}><i style="width:${w}%"></i></div>`; }
const isLocked = k => SKILLS[k].locked || (SKILLS[k].g === 'l' && !S.unl[k]) || (['mel', 'rng', 'mag'].includes(k) && CLASSES[S.cls].dmg !== k);

function navHtml() {
  const sk = k => {
    const lk = isLocked(k), on = PAGE === k || (PAGE === 'combat' && SKILLS[k].g === 'c');
    return `<button class="sk${lk ? ' lk' : ''}${on ? ' on' : ''}" data-a="page" data-v="${SKILLS[k].g === 'c' ? 'combat' : k}" ${lk && SKILLS[k].g === 'l' ? 'data-lock="1"' : ''}>
      <span class="nm">${SKILLS[k].n}</span><b data-lv="${k}">${lk && SKILLS[k].g === 'l' ? '未开' : lv(k)}</b>${bar('xp', pct(k), `data-xp="${k}"`)}</button>`;
  };
  const pg = (p, n) => `<button class="pg${PAGE === p ? ' on' : ''}" data-a="page" data-v="${p}">${n}</button>`;
  return `<div class="grp">${pg('fight', '战斗')}${pg('bag', '背包')}${pg('gear', '装备')}${pg('shop', '商店')}${pg('ach', '成就')}${pg('set', '存档与设置')}</div>
  <h3>战斗技能</h3><div class="grp sks">${COMBAT.map(sk).join('')}</div>
  <h3>生活技能</h3><div class="grp sks">${LIFE.map(sk).join('')}</div>`;
}

function render() {
  if (!S) return;
  renderedV = S._v; lastRender = Date.now();
  $('#nav').innerHTML = navHtml();
  const P = PAGES[PAGE] || PAGES.fight;
  const main = $('#main'), y = main.scrollTop;
  const fl = S.flow < FLOW.length ? `<div class="goal"><b>当前目标</b><span>${FLOW[S.flow].goal}</span></div>` : '';
  main.innerHTML = fl + P();
  main.scrollTop = y;
  const lg = $('#log'); if (lg) lg.innerHTML = logHtml();
  live();
}

// ----- 战斗页 -----
function sceneSvg() {
  const m = MAPS[S.act && S.act.type === 'fight' ? S.act.map : 0];
  return `<svg class="scene" viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${m.sky[0]}"/><stop offset="1" stop-color="${m.sky[1]}"/></linearGradient></defs>
  <rect width="400" height="150" fill="url(#sky)"/>
  <circle cx="320" cy="38" r="16" fill="${m.sky[1]}" opacity=".8"/>
  <path d="M0 95 Q60 60 120 88 T240 80 T400 86 V150 H0Z" fill="${m.hills[0]}" opacity=".75"/>
  <path d="M0 112 Q80 92 170 108 T330 100 T400 106 V150 H0Z" fill="${m.hills[1]}"/>
  <path d="M0 128 Q120 118 220 126 T400 124 V150 H0Z" fill="${m.hills[2]}"/>
  <g id="hero" transform="translate(150 92)">${heroSvg()}</g>
  <g id="foe" transform="translate(255 92)"></g>
  </svg>`;
}
function heroSvg() {
  const c = S.cls;
  const body = `<ellipse cx="0" cy="40" rx="16" ry="4" fill="#000" opacity=".25"/><path d="M-9 38 L-6 14 H6 L9 38 Z" fill="#3b2a22"/><path d="M-10 18 Q0 6 10 18 L8 26 H-8Z" fill="${c === 'war' ? '#8c96a3' : c === 'hun' ? '#6b7b3c' : '#5b3f8c'}"/><circle cx="0" cy="2" r="7" fill="#e9c3a0"/>`;
  if (c === 'war') return body + `<path d="M-8 -2 Q0 -12 8 -2 Z" fill="#8c96a3"/><rect x="11" y="-8" width="3" height="30" fill="#d7dde4" transform="rotate(20 12 20)"/><circle cx="-12" cy="20" r="8" fill="#9a5b2e" stroke="#d7b46a" stroke-width="2"/>`;
  if (c === 'hun') return body + `<path d="M-7 -1 Q0 -10 7 -1 L4 -6Z" fill="#4c5a2a"/><path d="M13 -6 Q24 14 13 34" fill="none" stroke="#8a5a2b" stroke-width="3"/><line x1="13" y1="-6" x2="13" y2="34" stroke="#eee" stroke-width=".8"/>`;
  return body + `<path d="M-8 0 L0 -18 L8 0Z" fill="#5b3f8c"/><line x1="13" y1="-10" x2="13" y2="38" stroke="#8a5a2b" stroke-width="3"/><circle cx="13" cy="-12" r="5" fill="#ff6a3d"/>`;
}
function foeSvg(md) {
  if (!md) return '';
  const n = md.n, s = md.r === 'b' ? 1.45 : md.r === 'e' ? 1.2 : 1;
  const tint = { mel: '#7a5a44', rng: '#5c6b3a', mag: '#5a4a8a' }[md.type];
  let g;
  if (/鼠|狼|猪|蜥/.test(n)) {
    const col = /雪|霜/.test(n) ? '#e8eef5' : /蜥/.test(n) ? '#c2401c' : /鼠/.test(n) ? '#8d8178' : '#6e6258';
    g = `<path d="M-26 30 Q-30 6 -4 6 Q22 2 26 18 L34 16 Q34 26 24 28 L22 38 H16 L14 30 H-12 L-14 38 H-20Z" fill="${col}"/><circle cx="26" cy="16" r="2" fill="#200"/>${/猪/.test(n) ? '<path d="M30 24 l8 -6" stroke="#fff" stroke-width="2"/>' : ''}`;
  } else if (/蜘蛛/.test(n)) {
    g = `<ellipse cx="0" cy="22" rx="16" ry="11" fill="#2b2230"/><circle cx="14" cy="18" r="7" fill="#2b2230"/>${[-12, -4, 4, 12].map(x => `<path d="M${x} 24 q-6 8 -10 16 M${x} 24 q6 8 10 16" stroke="#2b2230" stroke-width="2" fill="none"/>`).join('')}<circle cx="17" cy="16" r="1.5" fill="#e33"/>`;
  } else if (/树/.test(n)) {
    g = `<rect x="-7" y="6" width="14" height="34" fill="#5b3b23"/><circle cx="0" cy="0" r="20" fill="#355e33"/><circle cx="-12" cy="8" r="12" fill="#2c5230"/><circle cx="12" cy="8" r="12" fill="#2c5230"/><circle cx="-5" cy="18" r="2" fill="#ffd36a"/><circle cx="5" cy="18" r="2" fill="#ffd36a"/>`;
  } else if (/精灵|小鬼|炎魔/.test(n)) {
    const c1 = /冰/.test(n) ? '#bfe3ff' : '#ff8a3d', c2 = /冰/.test(n) ? '#6aa8e0' : '#c2401c';
    g = `<path d="M0 -14 Q20 8 12 30 Q0 42 -12 30 Q-20 8 0 -14Z" fill="${c2}"/><path d="M0 -4 Q11 12 6 26 Q0 32 -6 26 Q-11 12 0 -4Z" fill="${c1}"/><circle cx="-4" cy="14" r="2" fill="#201"/><circle cx="4" cy="14" r="2" fill="#201"/>${/炎魔/.test(n) ? '<path d="M-12 -6 l-6 -12 l10 6 M12 -6 l6 -12 l-10 6" fill="#3a1410" stroke="#3a1410" stroke-width="3"/>' : ''}`;
  } else {
    const skin = /哥布林/.test(n) ? '#7d9a4a' : '#d9b38c';
    g = `<path d="M-9 38 L-6 14 H6 L9 38 Z" fill="#3b2a22"/><path d="M-11 18 Q0 6 11 18 L9 27 H-9Z" fill="${tint}"/><circle cx="0" cy="2" r="8" fill="${skin}"/>${/哥布林/.test(n) ? '<path d="M-8 0 l-8 -5 l6 8 M8 0 l8 -5 l-6 8" fill="' + skin + '"/>' : ''}${/女巫|萨满/.test(n) ? '<path d="M-10 -3 L0 -22 L10 -3Z" fill="#3a2f5a"/>' : ''}${/骑士|督军/.test(n) ? '<path d="M-9 -1 Q0 -14 9 -1Z" fill="#8c96a3"/>' : ''}<line x1="-14" y1="-6" x2="-14" y2="36" stroke="#6b4a2a" stroke-width="3"/>`;
  }
  return `<g transform="scale(${-s} ${s})"><ellipse cx="0" cy="40" rx="20" ry="4" fill="#000" opacity=".25"/>${g}</g>`;
}

const PAGES = {};
PAGES.fight = () => {
  const a = S.act && S.act.type === 'fight' ? S.act : null, cur = a ? a.map : 0;
  const kills = S.mapKills[cur] || 0, mons = MONS.filter(m => m.m === cur);
  const st = stats();
  return `<section class="fight">
  <div class="stage">${sceneSvg()}
    <div class="hud l"><b>${esc(S.name)}</b><span>${CLASSES[S.cls].n} · ${TYPEN[st.type]}</span>${bar('hp', 100, 'id="php"')}<small id="phpT"></small>${bar('mp', 100, 'id="pmp"')}<small id="pmpT"></small></div>
    <div class="hud r"><b id="mobN">—</b><span id="mobS"></span>${bar('hp', 0, 'id="mhp"')}<small id="mhpT"></small></div>
    <div class="atk">${bar('atk', 0, 'id="patk"')}</div>
  </div>
  <div class="row maps">${MAPS.map((m, i) => `<button class="map${cur === i ? ' on' : ''}" data-a="map" data-v="${i}" ${i >= S.maps ? 'disabled' : ''}><b>${m.n}</b><small>${i >= S.maps ? '击败上一张地图首领解锁' : '推荐 ' + m.rec + ' 级'}</small></button>`).join('')}</div>
  ${a ? '' : `<p class="note">现在没有在战斗。选一张地图开始挂机。</p>`}
  <div class="card"><div class="ch"><h2>${MAPS[cur].n}</h2>
    ${S.act && S.act.boss ? '<span class="tag boss">首领战中</span>' : kills >= 30 || (S.st.boss[cur] || 0) > 0 ? `<button class="btn hot" data-a="boss">挑战首领</button>` : `<span class="tag">再打 ${30 - kills} 只怪出现首领</span>`}</div>
    <table class="mons stack"><thead><tr><th>怪物</th><th>等级</th><th>类型</th><th>生命</th><th>最大伤害</th><th>命中你</th><th></th></tr></thead><tbody>
    ${mons.map(m => { const A = (m.lv + 8) * (m.lv + 64), mine = hitChance(st.accR, A); return `<tr class="${m.r}"><td><b>${m.n}</b>${m.r === 'e' ? ' <span class="tag">精英</span>' : m.r === 'b' ? ' <span class="tag boss">首领</span>' : ''}</td><td>${m.lv}</td><td class="t-${m.type}">${TYPEN[m.type]}</td><td>${m.hp}</td><td>${m.max}</td><td>${Math.round(hitChance(A, st.defR) * 100)}%（你 ${Math.round(mine * 100)}%）</td>
      <td>${m.r === 'b' ? '' : `<button class="btn sm${a && a.target === m.n ? ' on' : ''}" data-a="target" data-v="${m.n}">${a && a.target === m.n ? '只打它中' : '只打它'}</button>`}</td></tr>`; }).join('')}
    </tbody></table>
    <div class="row"><button class="btn${a && !a.target && !a.boss ? ' on' : ''}" data-a="target" data-v="">随机打本图怪物</button>
    ${a ? '<button class="btn ghost" data-a="stop">停止战斗</button>' : ''}</div>
    <p class="note">克制：近战克远程，远程克魔法，魔法克近战（伤害 ×1.15 / ×0.85）。你是${TYPEN[st.type]}。</p>
  </div>
  <div class="card"><div class="ch"><h2>补给</h2><span class="tag">生命低于 ${S.set.eat}% 自动进食</span></div>
    <div class="chips">${Object.keys(S.inv).filter(k => ITEMS[k].k === 'food' || ITEMS[k].k === 'pot').map(k => `<span class="chip">${k} <b data-cnt="${k}">${fmt(S.inv[k])}</b></span>`).join('') || '<span class="note">背包里没有食物。去烹饪做一些吧。</span>'}</div>
    <p class="note" id="buffs"></p>
  </div><div class="card" id="logm"><h2>战斗日志</h2><div id="log2">${logHtml()}</div></div></section>`;
};

// ----- 战斗技能页 -----
PAGES.combat = () => {
  const C = CLASSES[S.cls], st = stats(), L = charLv();
  const row = (k, d) => `<tr class="${isLocked(k) ? 'lk' : ''}"><td><b>${SKILLS[k].n}</b></td><td data-lv="${k}">${lv(k)}</td><td>${bar('xp', pct(k), `data-xp="${k}"`)}<small data-xpt="${k}"></small></td><td>${d}</td></tr>`;
  const mine = CSKILLS.filter(c => c.c === S.cls), dl = lv(C.dmg);
  return `<section><h1>战斗技能</h1>
  <div class="card"><table class="stack"><thead><tr><th>技能</th><th>等级</th><th>经验</th><th>当前效果</th></tr></thead><tbody>
  ${row('hp', `最大生命 ${st.maxHp}`)}${row('mp', `最大魔力 ${st.maxMp}，每 3 秒回复 ${st.regenMp.toFixed(1)}`)}
  ${row('def', `防御评分 ${fmt(st.defR)}，减伤 ${Math.min(60, st.dr).toFixed(1)}%`)}${row('spd', `攻击间隔 ${st.iv.toFixed(2)} 秒`)}
  ${row('acc', `攻击评分 ${fmt(st.accR)}`)}${['mel', 'rng', 'mag'].map(k => row(k, k === C.dmg ? `最大伤害 ${st.maxHit.toFixed(1)}，强度 ${st.pow.toFixed(1)}` : '本职业不使用')).join('')}
  </tbody></table></div>
  <div class="card"><div class="ch"><h2>职业技能</h2><span class="tag">最多装备 3 个，按顺序自动释放</span></div>
  <div class="cs">${mine.map(c => { const on = S.set.skills.indexOf(c.n); return `<div class="csk${c.lv > dl ? ' lk' : ''}${on >= 0 ? ' on' : ''}"><b>${c.n}</b><small>${TYPEN[C.type]} ${c.lv} 级解锁 · ${c.mp} 魔力 · 冷却 ${c.cd} 秒</small><p>${c.d}</p>
    ${c.lv > dl ? '' : `<button class="btn sm${on >= 0 ? ' on' : ''}" data-a="cskill" data-v="${c.n}">${on >= 0 ? '第 ' + (on + 1) + ' 位 · 卸下' : '装备'}</button>`}</div>`; }).join('')}</div></div>
  <div class="card"><h2>职业与天赋</h2><p>${C.n}特性：${C.trait}</p>
  <ul class="tal">${C.tal.map((t, i) => `<li class="${L >= (i + 1) * 10 ? 'on' : 'lk'}"><b>${(i + 1) * 10} 级</b> ${t}</li>`).join('')}</ul></div></section>`;
};

// ----- 生活技能页 -----
function lifePage(k) {
  if (SKILLS[k].locked) return `<section><h1>强化</h1><div class="card"><p>强化在下一个版本开放：装备 +1 到 +10，每级主属性 +4%。</p></div></section>`;
  if (!S.unl[k]) return `<section><h1>${SKILLS[k].n}</h1><div class="card"><p>还没解锁：${LOCKMSG[k]}。</p></div></section>`;
  if (k === 'farm') return farmPage();
  const L = lv(k), tt = toolTier(k), cur = S.act && S.act.type === 'do' && S.act.sk === k ? S.act : null;
  let list;
  if (GATHER[k]) list = GATHER[k].map(g => ({ a: { sk: k, id: g.id }, n: g.id, lv: g.lv, xp: 5 + 3 * g.lv, need: '', active: cur && cur.id === g.id }));
  else list = RECIPES.map((r, i) => [r, i]).filter(([r]) => r.sk === k).map(([r, i]) => {
    const mn = Object.values(r.mats).reduce((a, b) => a + b, 0), it = ITEMS[r.out];
    return { a: { sk: k, r: i }, n: r.out, lv: r.lv, xp: (5 + 3 * r.lv) * (CRAFTSK.includes(k) ? Math.max(2, mn * 2) : 1), r, it, active: cur && cur.r === i };
  }).filter(x => !x.it.cls || x.it.cls === S.cls || x.it.k !== 'eq');
  list.sort((a, b) => a.lv - b.lv);
  const T = actTime(k);
  const desc = it => it && it.k === 'eq' ? eqDesc({ id: it.id, q: 0 }) : it && it.k === 'food' ? `回复 ${it.heal} 生命${it.bd ? '，' + it.bd : ''}` : it && it.k === 'pot' ? it.d : '';
  return `<section><h1>${SKILLS[k].n} <small>${L} 级</small></h1>
  <div class="card now"><div class="ch"><h2>${cur ? '正在' + SKILLS[k].n + '：' + (cur.r != null ? RECIPES[cur.r].out : cur.id) : '空闲'}</h2>${cur ? '<button class="btn ghost" data-a="stop">停止</button>' : ''}</div>
    ${bar('act', 0, 'id="actp"')}
    <p class="note">每次 ${T.toFixed(2)} 秒 · 工具：${tt < 0 ? '没有（商店 50 金币买铜' + SKILLS[k].tool + '）' : METALS[tt] + SKILLS[k].tool}${k === 'cook' ? ' · 烧焦率 30% − 超出等级 × 2%' : ''}${CRAFTSK.includes(k) ? ' · 经验 = 基础 × 材料件数 × 2' : ''}</p></div>
  <div class="list">${list.map(x => {
    const lk = L < x.lv, why = lk ? '' : canDo(x.a);
    const mats = x.r ? Object.entries(x.r.mats).map(([m, c]) => `<span class="${has(m, c) ? '' : 'miss'}">${m}×${c}<small> 有 <b data-cnt="${m}">${fmt(S.inv[m] || 0)}</b></small></span>`).join('') + (x.r.bottle ? `<span class="${has('药瓶') ? '' : 'miss'}">药瓶×1</span>` : '') : '';
    return `<div class="it${lk ? ' lk' : ''}${x.active ? ' on' : ''}"><div><b>${x.n}</b> <small>${x.lv} 级 · ${fmt(x.xp)} 经验 · 有 <b data-cnt="${x.n}">${fmt(S.inv[x.n] || 0)}</b></small>
      ${desc(x.it) ? `<p>${desc(x.it)}</p>` : ''}${mats ? `<p class="mats">${mats}</p>` : ''}</div>
      <button class="btn${x.active ? ' on' : ''}" data-a="do" data-v='${JSON.stringify(x.a)}' ${lk ? 'disabled' : ''}>${lk ? x.lv + ' 级' : x.active ? '进行中' : why ? why : '开始'}</button></div>`;
  }).join('')}</div></section>`;
}
LIFE.forEach(k => (PAGES[k] = () => lifePage(k)));
function farmPage() {
  const seeds = Object.keys(S.inv).filter(k => ITEMS[k].k === 'seed');
  const n = S.farm.bought;
  return `<section><h1>农耕 <small>${lv('farm')} 级</small></h1>
  <p class="note">作物按真实时间生长，关掉页面也会长。农耕每级产量 +1%。</p>
  <div class="plots">${S.farm.plots.map((p, i) => {
    if (!p) return `<div class="plot empty"><b>第 ${i + 1} 块地 · 空</b>${seeds.length ? `<div class="chips">${seeds.map(s => `<button class="btn sm" data-a="plant" data-v="${i}|${s}" ${lv('farm') < ITEMS[s].lv ? 'disabled' : ''}>种${ITEMS[s].crop}（${S.inv[s]}）</button>`).join('')}</div>` : '<small>没有种子。打怪会掉，商店也卖。</small>'}</div>`;
    const sd = ITEMS[p.seed], ready = plotReady(p);
    return `<div class="plot${ready ? ' ready' : ''}"><b>第 ${i + 1} 块地 · ${sd.crop}</b>${bar('grow', 0, `data-plot="${i}"`)}<small data-plott="${i}"></small>${ready ? `<button class="btn hot" data-a="harvest" data-v="${i}">收获</button>` : ''}</div>`;
  }).join('')}</div>
  ${n < 5 ? `<div class="card"><p>开垦第 ${n + 3} 块地：需要农耕 ${(n + 1) * 8} 级，${fmt(PLOTP[n])} 金币。</p><button class="btn" data-a="plot">开垦</button></div>` : ''}
  <div class="card"><h2>作物表</h2><table class="stack"><thead><tr><th>种子</th><th>等级</th><th>生长</th><th>产量</th><th>经验</th></tr></thead><tbody>
  ${Object.values(ITEMS).filter(i => i.k === 'seed').sort((a, b) => a.lv - b.lv).map(s => `<tr class="${lv('farm') < s.lv ? 'lk' : ''}"><td>${s.crop}</td><td>${s.lv}</td><td>${s.grow} 分钟</td><td>${s.yld.join('–')}</td><td>${s.fx}</td></tr>`).join('')}</tbody></table></div></section>`;
}

// ----- 背包 -----
function eqDesc(e) {
  const it = ITEMS[e.id], st = it.st || {}, N = { pow: '强度', acc: '精准', def: '防御', dr: '减伤', mp: '魔力', hp: '生命' };
  const parts = Object.keys(st).filter(k => N[k]).map(k => `${N[k]} ${k === 'dr' ? eqStat(e, k) + '%' : '+' + eqStat(e, k)}`);
  if (it.iv) parts.push(`间隔 ${it.iv} 秒`);
  if (it.note) parts.push(it.note);
  return `${SLOTS[it.slot]}${it.cls ? ' · ' + CLASSES[it.cls].n : ''} · ${it.lv} 级 · ${parts.join('，')}`;
}
PAGES.bag = () => {
  const groups = [['mat', '材料'], ['food', '食物'], ['pot', '药水'], ['seed', '种子'], ['tool', '工具']];
  const inv = Object.keys(S.inv).filter(k => S.inv[k] > 0);
  return `<section><h1>背包 <small>${bagUsed()} / ${bagCap()} 格</small></h1>
  <p class="note">材料同种无限堆叠，装备每件占 1 格。背包满了会拿不到新东西，可以在商店扩容。</p>
  <div class="card"><h2>装备 <small>${S.bag.length} 件</small></h2>${S.bag.length ? `<div class="list">${S.bag.slice().sort((a, b) => ITEMS[b.id].lv - ITEMS[a.id].lv).map(e => `<div class="it"><div><b class="${QUAL[e.q].c}">${QUAL[e.q].n} ${e.id}</b><p>${eqDesc(e)}</p></div>
    <div class="bt">${canWear(e) ? `<button class="btn" data-a="equip" data-v="${e.u}">穿上</button>` : ''}<button class="btn ghost" data-a="selleq" data-v="${e.u}">卖 ${fmt(Math.round(ITEMS[e.id].sell * QUAL[e.q].m))}</button></div></div>`).join('')}</div>` : '<p class="note">没有多余的装备。</p>'}</div>
  ${groups.map(([k, n]) => { const xs = inv.filter(i => ITEMS[i].k === k).sort((a, b) => ITEMS[a].lv - ITEMS[b].lv); return xs.length ? `<div class="card"><h2>${n}</h2><div class="list">${xs.map(i => `<div class="it"><div><b>${i}</b> <small>×<b data-cnt="${i}">${fmt(S.inv[i])}</b> · 单价 ${ITEMS[i].sell}</small>${ITEMS[i].k === 'food' ? `<p>回复 ${ITEMS[i].heal} 生命${ITEMS[i].bd ? '，' + ITEMS[i].bd : ''}</p>` : ITEMS[i].k === 'pot' ? `<p>${ITEMS[i].d}</p>` : ''}</div>
    <div class="bt">${['food', 'pot'].includes(k) ? `<button class="btn" data-a="use" data-v="${i}">使用</button>` : ''}${k !== 'tool' ? `<button class="btn ghost" data-a="sell" data-v="${i}|1">卖 1</button><button class="btn ghost" data-a="sell" data-v="${i}|all">全卖</button>` : ''}</div></div>`).join('')}</div></div>` : ''; }).join('')}</section>`;
};
PAGES.gear = () => {
  const st = stats();
  return `<section><h1>装备</h1>
  <div class="card"><div class="slots">${Object.keys(SLOTS).map(s => { const e = S.eq[s]; return `<div class="slot"><small>${SLOTS[s]}</small>${e ? `<b class="${QUAL[e.q].c}">${QUAL[e.q].n} ${e.id}</b><p>${eqDesc(e)}</p><button class="btn sm ghost" data-a="uneq" data-v="${s}">卸下</button>` : '<p class="note">空</p>'}</div>`; }).join('')}</div></div>
  <div class="card"><h2>属性</h2><div class="stats">
  ${[['最大生命', st.maxHp], ['最大魔力', st.maxMp], ['强度', st.pow.toFixed(1)], ['最大伤害', st.maxHit.toFixed(1)], ['攻击评分', fmt(st.accR)], ['防御评分', fmt(st.defR)], ['减伤', Math.min(60, st.dr).toFixed(1) + '%'], ['攻击间隔', st.iv.toFixed(2) + ' 秒']].map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join('')}</div></div>
  <p class="note">穿戴看角色等级（现在 ${charLv()} 级）。护甲、副手只能穿本职业的。</p></section>`;
};
PAGES.shop = () => `<section><h1>商店 <small>${fmt(S.gold)} 金币</small></h1>
  <div class="card"><h2>购买</h2><div class="list">${SHOP.map(x => { const op = shopOpen(x); return `<div class="it${op ? '' : ' lk'}"><div><b>${x.id}</b> <small>${fmt(x.p)} 金币 · 有 <b data-cnt="${x.id}">${fmt(S.inv[x.id] || 0)}</b>${op ? '' : ' · 击败' + MAPS[x.boss - 1].n + '首领后上架'}</small></div>
    <div class="bt"><button class="btn" data-a="buy" data-v="${x.id}|1" ${op ? '' : 'disabled'}>买 1</button>${ITEMS[x.id].k === 'tool' ? '' : `<button class="btn" data-a="buy" data-v="${x.id}|10" ${op ? '' : 'disabled'}>买 10</button>`}</div></div>`; }).join('')}
  <div class="it"><div><b>背包扩容 +10 格</b> <small>${fmt(1000 * (S.bagExt + 1) ** 2)} 金币</small></div><button class="btn" data-a="bagext">扩容</button></div></div></div>
  <p class="note">卖东西在「背包」页。卖价偏低，打怪是主要的金币来源。</p></section>`;
PAGES.ach = () => {
  const done = ACH.filter(a => S.ach[a.n]).length;
  return `<section><h1>成就 <small>${done} / ${ACH.length}</small></h1>${S.title ? `<p>当前称号：<b class="q3">${S.title}</b></p>` : ''}
  <div class="list">${ACH.map(a => `<div class="it${S.ach[a.n] ? ' done' : ''}"><div><b>${a.n}</b> <small>${a.g}</small><p>${a.d}</p></div><small>${[a.gold ? fmt(a.gold) + ' 金币' : '', a.title ? '称号「' + a.title + '」' : ''].filter(Boolean).join('，')}${S.ach[a.n] ? ' · 已达成' : ''}</small></div>`).join('')}</div></section>`;
};
PAGES.set = () => setPage();

// ----- 实时刷新 -----
function setBar(el, p) { if (el) el.firstElementChild.style.width = Math.max(0, Math.min(100, p)) + '%'; }
function txt(sel, v) { const e = typeof sel === 'string' ? $(sel) : sel; if (e && e.textContent !== v) e.textContent = v; }
function live() {
  if (!S) return;
  txt('#gold', fmt(S.gold)); txt('#clv', charLv()); txt('#act', actLabel()); setBar($('#cxp'), pct('char'));
  txt('#title', S.title ? '「' + S.title + '」' : '');
  document.querySelectorAll('[data-lv]').forEach(e => { const k = e.dataset.lv; if (!(isLocked(k) && SKILLS[k].g === 'l')) txt(e, String(lv(k))); });
  document.querySelectorAll('[data-xp]').forEach(e => setBar(e, pct(e.dataset.xp)));
  document.querySelectorAll('[data-xpt]').forEach(e => { const k = e.dataset.xpt, L = lv(k); txt(e, L >= MAXLV ? '满级' : `${fmt(S.sk[k] - XP[L])} / ${fmt(XP[L + 1] - XP[L])}`); });
  document.querySelectorAll('[data-cnt]').forEach(e => txt(e, fmt(S.inv[e.dataset.cnt] || 0)));
  if (PAGE === 'fight' && F) {
    const st = stats();
    setBar($('#php'), F.hp / st.maxHp * 100); txt('#phpT', `生命 ${Math.max(0, Math.round(F.hp))} / ${st.maxHp}${F.shield > 0 ? ' · 护盾 ' + Math.round(F.shield) : ''}`);
    setBar($('#pmp'), F.mp / st.maxMp * 100); txt('#pmpT', `魔力 ${Math.round(F.mp)} / ${st.maxMp}`);
    const m = F.mob, foe = $('#foe');
    if (foe && foe.dataset.n !== (m ? m.d.n : '')) { foe.dataset.n = m ? m.d.n : ''; foe.innerHTML = foeSvg(m && m.d); }
    txt('#mobN', m ? m.d.n : F.respawn ? '你倒下了' : '寻找怪物…');
    txt('#mobS', m ? `${m.d.lv} 级 · ${TYPEN[m.d.type]}${m.d.r === 'b' ? ' · 首领' : m.d.r === 'e' ? ' · 精英' : ''}` : F.respawn ? `${Math.max(0, Math.ceil(F.respawn - F.t))} 秒后复活` : '');
    setBar($('#mhp'), m ? m.hp / m.max * 100 : 0); txt('#mhpT', m ? `生命 ${Math.round(m.hp)} / ${m.max}` : '');
    setBar($('#patk'), m ? (1 - F.pt / st.iv) * 100 : 0);
    const b = [];
    if (S.buff.food && S.buff.food.until > nowT()) b.push(`${S.buff.food.id}：${ITEMS[S.buff.food.id].bd}（${Math.ceil((S.buff.food.until - nowT()) / 60000)} 分钟）`);
    for (const k in S.buff.pots) { const p = S.buff.pots[k]; b.push(`${p.n}：${p.until ? Math.ceil((p.until - nowT()) / 60000) + ' 分钟' : '剩 ' + p.c + ' 次'}`); }
    txt('#buffs', b.length ? '生效中：' + b.join('；') : '');
  }
  if (S.act && S.act.type === 'do') setBar($('#actp'), S.act.p / actTime(S.act.sk) * 100);
  document.querySelectorAll('[data-plot]').forEach(e => { const p = S.farm.plots[e.dataset.plot]; if (!p) return; const tot = ITEMS[p.seed].grow * 60000, el = Date.now() - p.t; setBar(e, el / tot * 100); txt(e.nextElementSibling, el >= tot ? '可以收获了' : `还要 ${Math.ceil((tot - el) / 60000)} 分钟`); if (el >= tot && !e.parentNode.classList.contains('ready')) bump(); });
}
function logHtml() {
  return LOG.slice(-60).reverse().map(l => `<p class="${l.cls || ''}"><time>${new Date(l.t).toLocaleTimeString('zh-CN', { hour12: false })}</time>${esc(l.msg)}</p>`).join('');
}
let logTimer = 0;
ON.log = () => { if (logTimer) return; logTimer = setTimeout(() => { logTimer = 0; const h = logHtml(); for (const el of [$('#log'), $('#log2')]) if (el) el.innerHTML = h; }, 300); };
ON.ui = () => {};
ON.toast = m => { const el = $('#toast'); el.textContent = m; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 3500); };

// ----- 操作 -----
const ACTIONS = {
  page: v => { PAGE = v; render(); $('#main').scrollTop = 0; document.body.classList.remove('navopen'); },
  map: v => { startFight(+v, null); PAGE = 'fight'; render(); },
  target: v => { const m = S.act && S.act.type === 'fight' ? S.act.map : 0; startFight(m, v || null); render(); },
  boss: () => { startFight(S.act && S.act.type === 'fight' ? S.act.map : 0, null, true); render(); },
  stop: () => { S.act = null; bump(); render(); },
  do: v => { if (startAct(JSON.parse(v))) render(); },
  cskill: v => { const a = S.set.skills, i = a.indexOf(v); if (i >= 0) a.splice(i, 1); else { if (a.length >= 3) return ON.toast('最多装备 3 个职业技能，先卸下一个'); a.push(v); } render(); },
  equip: v => { equip(+v); render(); }, uneq: v => { unequip(v); render(); },
  selleq: v => { sellEq(+v); render(); },
  sell: v => { const [id, n] = v.split('|'); sellItem(id, n === 'all' ? S.inv[id] : +n); render(); },
  use: v => { useItem(v); render(); },
  buy: v => { const [id, n] = v.split('|'); buy(id, +n); render(); },
  bagext: () => { buyBag(); render(); },
  plant: v => { const [i, s] = v.split('|'); plant(+i, s); render(); },
  harvest: v => { harvest(+v); render(); },
  plot: () => { buyPlot(); render(); },
  menu: () => document.body.classList.toggle('navopen'),
};
document.addEventListener('pointerdown', () => (pressing = true), true);
document.addEventListener('pointerup', () => setTimeout(() => (pressing = false), 50), true);
document.addEventListener('pointercancel', () => (pressing = false), true);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  if (b.dataset.lock) { ON.toast(LOCKMSG[b.dataset.v] || '还没解锁'); }
  const f = ACTIONS[b.dataset.a] || SETACT[b.dataset.a]; if (f) f(b.dataset.v);
});
