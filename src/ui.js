// ===== 界面 =====
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let VIEW = null, PAGE = 'fight', renderedV = -1, pressing = false, lastRender = 0;
const LIFE = ['mine', 'gath', 'wood', 'fish', 'farm', 'ref', 'smith', 'sew', 'craft', 'cook', 'enh'];
const COMBAT = ['hp', 'mp', 'def', 'spd', 'acc', 'mel', 'rng', 'mag'];
const LOCKMSG = { cook: '打倒 5 只怪后解锁', mine: '角色 3 级解锁', gath: '角色 3 级解锁', wood: '角色 3 级解锁', fish: '角色 5 级解锁', ref: '完成采矿采集目标后解锁', smith: '完成采矿采集目标后解锁', sew: '完成采矿采集目标后解锁', craft: '完成采矿采集目标后解锁', farm: '角色 5 级解锁', enh: '即将开放' };

document.body.insertAdjacentHTML('afterbegin', iconDefs());
const iw = (id, inner, sk) => `<div class="iw"><span class="ib">${sk ? skIcon(id) : iconOf(id)}</span><div>${inner}</div></div>`;
const mi = id => `<i class="mi">${iconOf(id)}</i>`;
function pct(k) { const x = S.sk[k] || 0, L = lvOf(x); if (L >= MAXLV) return 100; return (x - XP[L]) / (XP[L + 1] - XP[L]) * 100; }
function bar(cls, w, extra = '') { return `<div class="bar ${cls}" ${extra}><i style="width:${w}%"></i></div>`; }
const isLocked = k => SKILLS[k].locked || (SKILLS[k].g === 'l' && !S.unl[k]) || (['mel', 'rng', 'mag'].includes(k) && CLASSES[S.cls].dmg !== k);

function navHtml() {
  const sk = k => {
    const lk = isLocked(k), on = PAGE === k || (PAGE === 'combat' && SKILLS[k].g === 'c');
    return `<button class="sk${lk ? ' lk' : ''}${on ? ' on' : ''}" data-a="page" data-v="${SKILLS[k].g === 'c' ? 'combat' : k}" ${lk && SKILLS[k].g === 'l' ? 'data-lock="1"' : ''}>
      <span class="nm">${skIcon(k)}${SKILLS[k].n}</span><b data-lv="${k}">${lk && SKILLS[k].g === 'l' ? '未开' : lv(k)}</b>${bar('xp', pct(k), `data-xp="${k}"`)}</button>`;
  };
  const pg = (p, n) => `<button class="pg${PAGE === p ? ' on' : ''}" data-a="page" data-v="${p}">${n}</button>`;
  return `<div class="grp">${pg('fight', '主页')}${pg('maps', '地图')}${pg('bag', '背包')}${pg('gear', '装备')}${pg('daily', '每日委托')}${pg('shop', '商店')}${pg('ach', '成就')}${pg('stats', '统计')}${pg('notes', '更新公告')}${pg('set', '存档与设置')}</div>
  <h3>战斗技能</h3><div class="grp sks">${COMBAT.map(sk).join('')}</div>
  <h3>生活技能</h3><div class="grp sks">${LIFE.map(sk).join('')}</div>`;
}

function render() {
  if (!S) return;
  const tb = $('#tabbar'); if (tb) tb.innerHTML = [['fight', '主页'], ['skills', '技能'], ['bag', '背包'], ['gear', '装备'], ['more', '更多']].map(([p, n]) => `<button class="${PAGE === p || (p === 'fight' && PAGE === 'maps') || (p === 'skills' && (SKILLS[PAGE] || PAGE === 'combat')) || (p === 'more' && ['shop', 'ach', 'set', 'daily', 'stats', 'notes', 'cheat', 'dummy'].includes(PAGE)) ? 'on' : ''}" data-a="page" data-v="${p}">${n}</button>`).join('');
  renderedV = S._v; lastRender = Date.now();
  $('#nav').innerHTML = navHtml();
  const P = PAGES[PAGE] || PAGES.fight;
  document.body.dataset.pg = PAGE;
  const main = $('#main'), y = main.scrollTop;
  const fl = S.flow < FLOW.length ? `<div class="goal"><b>当前目标</b><span>${FLOW[S.flow].goal}</span></div>` : '';
  main.innerHTML = fl + P();
  main.scrollTop = y;
  const lg = $('#log'); if (lg) lg.innerHTML = logHtml();
  live();
}

// ----- 战斗页（纯文字） -----
const PAGES = {};
PAGES.fight = () => {
  const a = S.act && S.act.type === 'fight' ? S.act : null, cur = VIEW != null ? VIEW : a ? a.map : (S.lastMap || 0);
  const kills = S.mapKills[cur] || 0, mons = MONS.filter(m => m.m === cur);
  const st = stats();
  const tabs = MAPS.map((m, i) => `<button class="tab${cur === i ? ' on' : ''}" data-a="map" data-v="${i}" ${i >= S.maps ? 'disabled' : ''}>${m.n}<small>${i >= S.maps ? '未解锁' : m.rec + ' 级'}</small></button>`).join('');
  const bossOk = a && !a.boss && ((S.mapKills[a.map] || 0) >= 30 || (S.st.boss[a.map] || 0) > 0);
  const where = a && a.dummy ? '训练场 · 训练稻草人' : a ? `${MAPS[a.map].n} · ${a.boss ? '首领战' : a.target ? '只打' + a.target : '随机怪物'}` : '';
  const arena = a ? `<div class="card arena">
    <div class="arh"><span>${where}</span></div>
    <div class="duel2">
      <div class="fc me" id="fcP"><div class="fxl" id="fxP"></div>
        <div class="fn"><b>${esc(S.name)}</b><small>${CLASSES[S.cls].n} · <span class="t-${st.type}">${TYPEN[st.type]}</span></small></div>
        <div class="bar big hp" id="php"><i></i><em id="phpT"></em></div>
        <div class="bar big mp" id="pmp"><i></i><em id="pmpT"></em></div>
        <div class="atkl"><span>出手</span><div class="bar atk" id="patk"><i></i></div><em>${st.iv.toFixed(1)} 秒</em></div>
      </div>
      <div class="fc mob" id="fcM"><div class="fxl" id="fxM"></div>
        <div class="fn"><b id="mobN">寻找怪物…</b><small id="mobS"></small></div>
        <div class="bar big hp" id="mhp"><i></i><em id="mhpT"></em></div>
        <p class="minfo" id="mInfo"></p>
        <div class="atkl"><span>出手</span><div class="bar atk" id="matk"><i></i></div><em id="matkT"></em></div>
      </div>
    </div>
    <p class="buffs" id="buffs"></p>
    ${a.dummy ? `<div class="ses dps"><span>DPS <b id="dS">0</b></span><span>总伤害 <b id="dD">0</b></span><span>时长 <b id="dT">0 秒</b></span><span>命中率 <b id="dH">—</b></span><span>平均每击 <b id="dA">—</b></span><span>最高一击 <b id="dM">0</b></span><span>技能次数 <b id="dK">0</b></span><span>持续伤害 <b id="dO">0</b></span><span>击倒 <b id="dN">0</b> 次</span><span>平均击倒 <b id="dW">—</b></span></div>
    <p class="note">打稻草人不获得经验、金币和掉落，也不进离线结算。</p>
    <div class="arb"><button class="btn sm hot" data-a="page" data-v="dummy">调整稻草人</button><button class="btn sm" data-a="dpsreset">重新计时</button><button class="btn sm ghost" data-a="stop">停止</button></div>`
    : `<div class="ses"><span>本次击杀 <b id="sK">0</b></span><span>金币 <b id="sG">0</b></span><span>经验 <b id="sX">0</b></span><span>每小时 <b id="sH">—</b> 只</span></div>
    <div class="arb">${bossOk ? `<button class="btn sm hot" data-a="boss" data-v="${a.map}">挑战首领</button>` : ''}<button class="btn sm" data-a="page" data-v="maps">换地图</button><button class="btn sm ghost" data-a="stop">停止</button></div>`}
  </div>
  <div class="card logc"><div class="ch"><h2>战斗记录</h2></div><div id="log2">${logHtml()}</div></div>`
  : S.act && S.act.type === 'do' ? workPanel(S.act)
  : `<div class="card idle"><h2>现在空闲</h2><p>选一张地图和要打的怪物，角色就会一直挂机打下去。也可以去「技能」练采矿、采集这些生活技能。</p><div class="row"><button class="btn hot" data-a="page" data-v="maps">选择地图</button><button class="btn" data-a="page" data-v="skills">生活技能</button></div></div>`;
  const D = S.daily, dqd = D ? D.q.filter(q => q.have >= q.n && !q.claimed).length : 0;
  const dcard = D ? `<button class="card dq" data-a="page" data-v="daily"><span>${skIcon('enh')}每日委托</span><span>${D.q.map(q => `<i class="${q.claimed ? 'c' : q.have >= q.n ? 'r' : ''}">${QTXT[q.type]}${q.id} ${q.have}/${q.n}</i>`).join('')}</span>${dqd ? `<b>${dqd} 个可领奖</b>` : ''}</button>` : '';
  return `<section class="fight">${arena}${dcard}
  <div class="card"><div class="ch"><h2>补给</h2><span class="tag">生命低于 ${S.set.eat}% 自动进食</span></div>
    <div class="chips">${Object.keys(S.inv).filter(k => (ITEMS[k].k === 'food' || ITEMS[k].k === 'pot') && S.inv[k] > 0).map(k => `<span class="chip">${mi(k)}${k} <b data-cnt="${k}">${fmt(S.inv[k])}</b></span>`).join('') || '<span class="note">背包里没有食物。去烹饪做一些吧。</span>'}</div>
  </div></section>`;
};

PAGES.maps = () => {
  const a = S.act && S.act.type === 'fight' ? S.act : null, cur = VIEW != null ? VIEW : a ? a.map : (S.lastMap || 0);
  const kills = S.mapKills[cur] || 0, mons = MONS.filter(m => m.m === cur);
  const st = stats();
  const tabs = MAPS.map((m, i) => `<button class="tab${cur === i ? ' on' : ''}" data-a="map" data-v="${i}" ${i >= S.maps ? 'disabled' : ''}>${m.n}<small>${i >= S.maps ? '未解锁' : m.rec + ' 级'}</small></button>`).join('');
  return `<section><div class="ch"><h1>选择地图</h1><button class="btn sm ghost" data-a="page" data-v="fight">返回战斗</button></div>
  <div class="card"><div class="tabs" role="tablist">${tabs}</div>
    <div class="ch"><h2>${MAPS[cur].n} <small>推荐 ${MAPS[cur].rec} 级 · 已打 ${fmt(kills)} 只</small></h2>
    ${a && a.boss ? '<span class="tag boss">首领战中</span>' : kills >= 30 || (S.st.boss[cur] || 0) > 0 ? `<button class="btn sm hot" data-a="boss" data-v="${cur}">挑战首领</button>` : `<span class="tag">再打 ${30 - kills} 只出现首领</span>`}</div>
    <div class="list">${mons.map(m => { const A = (m.lv + 8) * (m.lv + 64), on = a && a.map === cur && a.target === m.n;
      return `<div class="it mon ${m.r}${on ? ' on' : ''}"><div><b>${m.n}</b> <small>${m.lv} 级 · <span class="t-${m.type}">${TYPEN[m.type]}</span>${m.r === 'e' ? ' · 精英' : m.r === 'b' ? ' · 首领' : ''}</small>
        <p>生命 ${m.hp} · 伤害 1–${m.max} · 金币 ${m.gold[0]}–${m.gold[1]} · 经验 ${m.xp}</p><p>你命中 ${Math.round(hitChance(st.accR, A) * 100)}% · 它命中 ${Math.round(hitChance(A, st.defR) * 100)}%${(S.st.mk || {})[m.n] ? ' · 已击杀 ' + fmt(S.st.mk[m.n]) : ''}</p></div>
        ${m.r === 'b' ? '' : `<button class="btn sm${on ? ' on' : ''}" data-a="target" data-v="${cur}|${m.n}">${on ? '正在打' : '只打它'}</button>`}</div>`; }).join('')}</div>
    <div class="row"><button class="btn${a && a.map === cur && !a.target && !a.boss ? ' on' : ''}" data-a="target" data-v="${cur}|">${a && a.map === cur && !a.target && !a.boss ? '正在随机打本图怪物' : '随机打本图怪物'}</button></div>
    <div class="drops"><b>本图掉落</b>${[[HIDES[MAPS[cur].hide], '40%'], [MAPS[cur].meat, '30%'], [MONMAT[cur], '15%'], ...(MAPS[cur].feather ? [['羽毛', '20%']] : []), ...MAPS[cur].seeds.map(x => [x, '3%'])].map(([x, p]) => `<span>${mi(x)}${x} <small>${p}</small></span>`).join('')}
    <p class="note">精英：掉落翻 3 倍，3% 掉本阶装备。首领：掉落翻 5 倍，必掉一件本阶装备，5% 掉独特饰品「${MAPS[cur].uniq}」。</p></div>
    <p class="note">克制：近战克远程，远程克魔法，魔法克近战（伤害 ×1.15 / ×0.85）。你是${TYPEN[st.type]}。</p>
  </div></section>`;
};


// 主页上的生活活动面板
function workPanel(d) {
  const k = d.sk, r = d.r != null ? RECIPES[d.r] : null, out = r ? r.out : d.id;
  const mats = r ? Object.entries(r.mats).map(([m, c]) => `<span>${mi(m)}${m}×${c} <small>有 <b data-cnt="${m}">${fmt(S.inv[m] || 0)}</b></small></span>`).join('') + (r.bottle ? `<span>${mi('药瓶')}药瓶×1 <small>有 <b data-cnt="药瓶">${fmt(S.inv['药瓶'] || 0)}</b></small></span>` : '') : '';
  return `<div class="card arena">
    <div class="arh"><span>${skIcon(k)}正在${SKILLS[k].n}</span><small>每次 ${actTime(k).toFixed(2)} 秒</small></div>
    <div class="fc wk" id="fcA"><div class="fxl" id="fxA"></div>
      <div class="iw"><span class="ib">${iconOf(out)}</span><div><b>${out}</b><p class="note">背包里有 ${ITEMS[out].k === 'eq' ? S.bag.filter(e => e.id === out).length + ' 件' : `<b data-cnt="${out}">${fmt(S.inv[out] || 0)}</b>`}</p></div></div>
      <div class="bar big act" id="actp"><i></i><em id="actT"></em></div>
      ${mats ? `<p class="mats">${mats}</p>` : ''}
      <div class="atkl"><span>${SKILLS[k].n} <b data-lv="${k}">${lv(k)}</b> 级</span>${bar('xp', pct(k), `data-xp="${k}"`)}<em data-xpt="${k}"></em></div>
    </div>
    <div class="ses"><span>本次获得 <b id="aN">0</b></span><span>经验 <b id="aX">0</b></span><span>每小时 <b id="aH">—</b> 个</span><span>${r ? '材料还够 <b id="aL">—</b> 次' : '工具 <b>' + (toolTier(k) < 0 ? '无' : METALS[toolTier(k)] + SKILLS[k].tool) + '</b>'}</span></div>
    <div class="arb"><button class="btn sm" data-a="page" data-v="${k}">换${SKILLS[k].n}目标</button><button class="btn sm" data-a="page" data-v="maps">去战斗</button><button class="btn sm ghost" data-a="stop">停止</button></div>
  </div>
  <div class="card logc"><div class="ch"><h2>记录</h2></div><div id="log2">${logHtml()}</div></div>`;
}

// 战斗反馈：飘字和受击抖动
const FXTXT = { gain: (v, n) => '+' + v + ' ' + n, hit: v => '−' + v, skill: (v, n) => n + ' −' + v, crit: v => '暴击 −' + v, dot: v => '−' + v, hurt: v => '−' + v, block: v => '护盾 ' + v, heal: v => '+' + v, mana: v => '+' + v + ' 魔力', kill: v => '击败 +' + v + ' 金币', dead: () => '倒下了', tag: (v, n) => n };
ON.fx = (side, kind, v, n) => {
  if (PAGE !== 'fight' || document.hidden) return;
  const box = $(side === 'm' ? '#fxM' : side === 'a' ? '#fxA' : '#fxP'), card = $(side === 'm' ? '#fcM' : side === 'a' ? '#fcA' : '#fcP');
  if (!box) return;
  const t = kind === 'miss' ? (side === 'm' ? '未命中' : n || '闪避') : FXTXT[kind](v, n);
  if (side === 'a') { card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop'); }
  while (box.childElementCount > 5) box.firstElementChild.remove();
  const s = document.createElement('span');
  s.className = 'fl ' + kind; s.textContent = t; s.style.left = (25 + Math.random() * 50) + '%';
  box.appendChild(s); setTimeout(() => s.remove(), 1100);
  if (['hit', 'skill', 'crit', 'hurt'].includes(kind)) {
    card.classList.remove('shk', 'big'); void card.offsetWidth; card.classList.add('shk'); if (kind === 'crit') card.classList.add('big');
  }
  if (kind === 'heal') { card.classList.remove('glow'); void card.offsetWidth; card.classList.add('glow'); }
};

// 手机用：技能总览 和 更多
PAGES.skills = () => `<section><h1>技能</h1><h3>战斗技能</h3><div class="grid">${COMBAT.map(k => skCard(k)).join('')}</div>
  <h3>生活技能</h3><div class="grid">${LIFE.map(k => skCard(k)).join('')}</div></section>`;
function skCard(k) {
  const lk = isLocked(k), g = SKILLS[k].g;
  return `<button class="skc${lk ? ' lk' : ''}" data-a="page" data-v="${g === 'c' ? 'combat' : k}"><span>${skIcon(k)}${SKILLS[k].n}</span><b data-lv="${k}">${lk && g === 'l' ? '未开' : lv(k)}</b>${bar('xp', pct(k), `data-xp="${k}"`)}</button>`;
}
PAGES.more = () => { const dq = S.daily ? S.daily.q.filter(q => q.have >= q.n && !q.claimed).length : 0;
  return `<section><h1>更多</h1><div class="grid">${[['notes', '更新公告', 'tome', '#ffb08f', '当前 v' + GAME_VER], ['daily', '每日委托', 'star', '#f2c14e', dq ? dq + ' 个可领奖' : '今日 ' + (S.daily ? S.daily.q.filter(q => q.claimed).length : 0) + ' / 3'], ['shop', '商店', 'ingot', '#f2c14e', ''], ['ach', '成就', 'target', '#e8873a', `${ACH.filter(a => S.ach[a.n]).length} / ${ACH.length}`], ['stats', '统计', 'tome', '#8a9ab0', ''], ['combat', '战斗技能与职业', 'sword', '#c8ccd2', ''], ['set', '存档与设置', 'gem', '#7fd6ee', ''], ['dummy', '训练稻草人', 'target', '#d9a441', '测试伤害 DPS'], ...(CHEAT_ON ? [['cheat', '内测修改器', 'hammer', '#ff6a3d', '仅测试用']] : [])].map(([p, n, g, c, sub]) => `<button class="skc${p === 'daily' && dq ? ' hot' : ''}" data-a="page" data-v="${p}"><span><svg class="ic" viewBox="0 0 32 32" style="color:${c}"><use href="#g-${g}"/></svg>${n}</span><small>${sub}</small></button>`).join('')}</div></section>`; };

// ----- 训练稻草人 -----
PAGES.dummy = () => {
  const c = dummyCfg(), st = stats(), A = (c.lv + 8) * (c.lv + 64);
  const f = (id, n, v, note, attr = '') => `<label class="dmf"><span>${n}<small>${note}</small></span><input type="number" id="dm-${id}" value="${v}" inputmode="decimal" class="chi" ${attr}></label>`;
  return `<section><h1>训练稻草人</h1>
  <p class="note">稻草人用来测试伤害和 DPS。属性可以随便调，打它不给经验、金币和掉落，但会照常消耗食物和药水。</p>
  <div class="card"><h2>稻草人属性</h2><div class="dmg">
    ${f('lv', '等级', c.lv, '影响你的命中率和默认减伤', 'min="1" max="99"')}
    ${f('hp', '生命', c.hp, '0 = 无限；填数字可测击倒用时', 'min="0"')}
    ${f('dr', '减伤 %', c.dr, '-1 = 按等级（等级 × 0.5%）', 'min="-1" max="90" step="0.5"')}
    ${f('atk', '还手最大伤害', c.atk, '0 = 不还手', 'min="0"')}
    ${f('iv', '还手间隔（秒）', c.iv, '还手时每隔几秒打你一次', 'min="0.5" step="0.1"')}
    <label class="dmf"><span>攻击类型<small>影响克制：近战克远程，远程克魔法，魔法克近战</small></span><select id="dm-type" class="chi">${['mel', 'rng', 'mag'].map(t => `<option value="${t}"${t === c.type ? ' selected' : ''}>${TYPEN[t]}</option>`).join('')}</select></label>
  </div>
  <p class="note">按当前设置：你命中它约 ${Math.round(hitChance(st.accR, A) * 100)}%，克制系数 ×${counter(st.type, c.type).toFixed(2)}，你的最大伤害 ${st.maxHit.toFixed(1)}，攻击间隔 ${st.iv.toFixed(2)} 秒。</p>
  <div class="row"><button class="btn hot" data-a="dmgo">保存并开始</button><button class="btn" data-a="dmdef">恢复默认</button><button class="btn ghost" data-a="page" data-v="more">返回</button></div></div>
  <div class="card"><h2>快速预设</h2><div class="row">${DMPRE.map((o, i) => `<button class="btn sm" data-a="dmpre" data-v="${i}">${o.n}</button>`).join('')}</div><p class="note">选预设只会填进上面的格子，按「保存并开始」才生效。</p></div>
  </section>`;
};
const DMPRE = [
  { n: '木桩（1 级、无减伤）', lv: 1, hp: 0, dr: 0, atk: 0, iv: 3 },
  { n: '草原首领级', lv: 12, hp: 600, dr: -1, atk: 0, iv: 3 },
  { n: '熔火首领级', lv: 44, hp: 5000, dr: -1, atk: 0, iv: 3 },
  { n: '会还手的 30 级', lv: 30, hp: 0, dr: -1, atk: 60, iv: 2.5 },
];
function dmRead() {
  const n = (id, d, lo, hi) => { const v = parseFloat($('#dm-' + id).value); return isNaN(v) ? d : Math.max(lo, Math.min(hi, v)); };
  S.dmy = { lv: Math.round(n('lv', 10, 1, 99)), hp: Math.round(n('hp', 0, 0, 1e8)), dr: n('dr', -1, -1, 90), atk: Math.round(n('atk', 0, 0, 1e5)), iv: n('iv', 3, 0.5, 60), type: $('#dm-type').value };
}
const DUMMYACT = {
  dmgo: () => { dmRead(); startDummy(); PAGE = 'fight'; render(); $('#main').scrollTop = 0; },
  dmdef: () => { S.dmy = Object.assign({}, DUMMY0); render(); },
  dmpre: v => { const o = Object.assign({}, DMPRE[+v]); delete o.n; S.dmy = Object.assign({}, dummyCfg(), o); render(); },
  dpsreset: () => { dpsReset(); render(); },
};

// ----- 内测修改器 -----
let CHQ = 0;
const CHEATSK = () => ['char', ...Object.keys(SKILLS).filter(k => !SKILLS[k].locked && !(['mel', 'rng', 'mag'].includes(k) && CLASSES[S.cls].dmg !== k))];
const skName = k => k === 'char' ? '角色等级' : SKILLS[k].n;
PAGES.cheat = () => {
  const items = Object.keys(ITEMS);
  return `<section><h1>内测修改器 <small>仅测试用</small></h1>
  <p class="note">这里的修改会直接写进存档，统计页会标记「使用过修改器」。建议先在「存档与设置」导出一份存档。</p>
  <div class="card"><h2>等级</h2><div class="chg">${CHEATSK().map(k => `<label><span>${skName(k)}</span><input type="number" min="1" max="${MAXLV}" inputmode="numeric" id="ch-${k}" value="${k === 'char' ? charLv() : lv(k)}"></label>`).join('')}</div>
  <div class="row"><button class="btn hot" data-a="chlv">应用等级</button><button class="btn" data-a="chmax">全部 ${MAXLV} 级</button></div></div>
  <div class="card"><h2>金币</h2><div class="row"><input type="number" id="ch-gold" inputmode="numeric" value="${S.gold}" class="chi"><button class="btn hot" data-a="chgold">设为</button>${[10000, 100000, 1000000].map(n => `<button class="btn sm" data-a="chgadd" data-v="${n}">+${fmt(n)}</button>`).join('')}</div></div>
  <div class="card"><h2>添加物品</h2>
    <div class="row"><input list="ch-items" id="ch-item" placeholder="输入物品名，如 铁长剑" class="chi wide"><datalist id="ch-items">${items.map(i => `<option value="${i}">`).join('')}</datalist></div>
    <div class="row"><label class="chl">数量 <input type="number" id="ch-n" min="1" value="1" inputmode="numeric" class="chi sm"></label>
    <label class="chl">装备品质 <select id="ch-q" class="chi">${QUAL.map((q, i) => `<option value="${i}"${i === CHQ ? ' selected' : ''}>${q.n}</option>`).join('')}</select></label>
    <button class="btn hot" data-a="chitem">添加</button></div>
    <p class="note">装备按所选品质给，蓝色以上会自动随机词条；材料、食物、种子等直接加到数量。</p>
    <div class="row">${[['mats', '每种材料 +100'], ['food', '每种食物药水 +50'], ['seed', '每种种子 +20'], ['tools', '全部工具（最高阶）']].map(([v, n]) => `<button class="btn sm" data-a="chpack" data-v="${v}">${n}</button>`).join('')}</div></div>
  <div class="card"><h2>解锁与其他</h2><div class="row">
    <button class="btn" data-a="chun" data-v="maps">解锁全部地图</button><button class="btn" data-a="chun" data-v="life">解锁全部生活技能</button><button class="btn" data-a="chun" data-v="flow">跳过新手引导</button>
    <button class="btn" data-a="chun" data-v="heal">回满生命魔力</button><button class="btn" data-a="chun" data-v="daily">刷新每日委托</button><button class="btn" data-a="chun" data-v="farm">作物立即成熟</button><button class="btn" data-a="chun" data-v="bag">清空背包装备</button>
  </div></div></section>`;
};
function cheatMark() { S.cheat = true; dirty(); bump(); }
function setLv(k, L) { L = Math.max(1, Math.min(MAXLV, Math.round(L) || 1)); S.sk[k] = XP[L] || 0; }
const CHEATACT = {
  chlv: () => { CHEATSK().forEach(k => { const el = $('#ch-' + k); if (el) setLv(k, +el.value); }); cheatMark(); toast('等级已修改'); render(); },
  chmax: () => { CHEATSK().forEach(k => setLv(k, MAXLV)); cheatMark(); toast(`全部设为 ${MAXLV} 级`); render(); },
  chgold: () => { S.gold = Math.max(0, Math.floor(+$('#ch-gold').value || 0)); cheatMark(); render(); },
  chgadd: v => { S.gold += +v; cheatMark(); toast(`金币 +${fmt(+v)}`); render(); },
  chitem: () => {
    const id = $('#ch-item').value.trim(), n = Math.max(1, Math.min(9999, Math.floor(+$('#ch-n').value || 1))); CHQ = +$('#ch-q').value;
    if (!ITEMS[id]) return toast('没有这个物品，请从列表里选');
    if (ITEMS[id].k === 'eq') { let k = 0; for (let i = 0; i < Math.min(n, 100); i++) if (giveEq(id, CHQ)) k++; toast(`添加了 ${k} 件${QUAL[CHQ].n}${id}`); }
    else { S.inv[id] = (S.inv[id] || 0) + n; toast(`添加了 ${id}×${n}`); }
    cheatMark(); render();
  },
  chpack: v => {
    const all = Object.values(ITEMS);
    if (v === 'mats') all.filter(i => i.k === 'mat').forEach(i => S.inv[i.id] = (S.inv[i.id] || 0) + 100);
    if (v === 'food') all.filter(i => i.k === 'food' || i.k === 'pot').forEach(i => S.inv[i.id] = (S.inv[i.id] || 0) + 50);
    if (v === 'seed') all.filter(i => i.k === 'seed').forEach(i => S.inv[i.id] = (S.inv[i.id] || 0) + 20);
    if (v === 'tools') { const best = {}; all.filter(i => i.k === 'tool').forEach(i => { if (!best[i.tool] || i.t > best[i.tool].t) best[i.tool] = i; }); Object.values(best).forEach(i => S.inv[i.id] = Math.max(1, S.inv[i.id] || 0)); }
    cheatMark(); toast('已添加'); render();
  },
  chun: v => {
    if (v === 'maps') { S.maps = MAPS.length; MAPS.forEach((m, i) => S.mapKills[i] = Math.max(S.mapKills[i] || 0, 30)); }
    if (v === 'life') Object.keys(SKILLS).forEach(k => { if (SKILLS[k].g === 'l' && !SKILLS[k].locked) S.unl[k] = true; });
    if (v === 'flow') { while (S.flow < FLOW.length) { const f = FLOW[S.flow]; (f.unlock || []).forEach(k => (S.unl[k] = true)); (f.gift || []).forEach(id => give(id, 1)); S.flow++; } }
    if (v === 'heal') { const st = stats(); F.hp = st.maxHp; F.mp = st.maxMp; }
    if (v === 'daily') { genDaily(); }
    if (v === 'farm') { (S.farm.plots || []).forEach(p => { if (p) p.t = 0; }); }
    if (v === 'bag') return modal('<h2>清空背包装备</h2><p>删除背包里所有装备？身上穿着的不受影响。</p><div class="row"><button class="btn hot" data-m="ok">清空</button><button class="btn ghost" data-m="x">取消</button></div>', m => { if (m === 'ok') { S.bag = []; cheatMark(); render(); } });
    cheatMark(); toast('完成'); render();
  },
};

// ----- 战斗技能页 -----
PAGES.combat = () => {
  const C = CLASSES[S.cls], st = stats(), L = charLv();
  const row = (k, d) => `<div class="srow${isLocked(k) ? ' lk' : ''}"><b>${skIcon(k)}${SKILLS[k].n}</b><span class="lvn"><b data-lv="${k}">${lv(k)}</b> 级</span><small data-xpt="${k}"></small>${bar('xp', pct(k), `data-xp="${k}"`)}<p>${d}</p></div>`;
  const mine = CSKILLS.filter(c => c.c === S.cls), dl = lv(C.dmg);
  return `<section><h1>战斗技能</h1>
  <div class="card srows">
  ${row('hp', `最大生命 ${st.maxHp}`)}${row('mp', `最大魔力 ${st.maxMp}，每 3 秒回复 ${st.regenMp.toFixed(1)}`)}
  ${row('def', `防御评分 ${fmt(st.defR)}，减伤 ${Math.min(60, st.dr).toFixed(1)}%`)}${row('spd', `攻击间隔 ${st.iv.toFixed(2)} 秒`)}
  ${row('acc', `攻击评分 ${fmt(st.accR)}`)}${['mel', 'rng', 'mag'].map(k => row(k, k === C.dmg ? `最大伤害 ${st.maxHit.toFixed(1)}，强度 ${st.pow.toFixed(1)}` : '本职业不使用')).join('')}
  </div>
  <div class="card"><div class="ch"><h2>职业技能</h2><span class="tag">最多装备 3 个，按顺序自动释放</span></div>
  <div class="cs">${mine.map(c => { const on = S.set.skills.indexOf(c.n); return `<div class="csk${c.lv > dl ? ' lk' : ''}${on >= 0 ? ' on' : ''}"><b>${c.n}</b><small>${TYPEN[C.type]} ${c.lv} 级解锁 · ${c.mp} 魔力 · 冷却 ${c.cd} 秒</small><p>${c.d}</p>
    ${c.lv > dl ? '' : `<button class="btn sm${on >= 0 ? ' on' : ''}" data-a="cskill" data-v="${c.n}">${on >= 0 ? '第 ' + (on + 1) + ' 位 · 卸下' : '装备'}</button>`}</div>`; }).join('')}</div></div>
  <div class="card"><h2>职业与天赋</h2><p>${C.n}特性：${C.trait}</p>
  <ul class="tal">${C.tal.map((t, i) => `<li class="${L >= (i + 1) * 10 ? 'on' : 'lk'}"><b>${(i + 1) * 10} 级</b> ${t}</li>`).join('')}</ul></div></section>`;
};

// ----- 生活技能页 -----
// 制造类技能的筛选（按阶级、类别、能不能做）
const LIFEF = {};
const catOf = it => !it ? '其他' : it.k === 'eq' ? ({ weapon: '武器', off: '副手', neck: '饰品', ring: '饰品' }[it.slot] || '护甲') : ({ tool: '工具', mat: '材料', food: '食物', pot: '药水' }[it.k] || '其他');
function lifeFilter(k, list) {
  const f = LIFEF[k] || (LIFEF[k] = { t: 'all', c: 'all', can: false });
  const tiers = [...new Set(list.map(x => x.tier))].sort(), cats = [...new Set(list.map(x => x.cat))];
  const n = (t, c) => list.filter(x => (t === 'all' || x.tier === t) && (c === 'all' || x.cat === c)).length;
  const html = `<div class="card lf"><div class="ftabs">${[['all', '全部阶级'], ...tiers.map(t => [t, 'T' + (t + 1) + ' · ' + TIERLV[t] + ' 级起'])].map(([t, nm]) => `<button class="ft${f.t === t ? ' on' : ''}" data-a="lft" data-v="${k}|t|${t}">${nm}<small>${n(t, f.c)}</small></button>`).join('')}</div>
    ${cats.length > 1 ? `<div class="ftabs">${[['all', '全部类别'], ...cats.map(c => [c, c])].map(([c, nm]) => `<button class="ft${f.c === c ? ' on' : ''}" data-a="lft" data-v="${k}|c|${c}">${nm}<small>${n(f.t, c)}</small></button>`).join('')}</div>` : ''}
    <label class="lfc"><input type="checkbox" data-a="lft" data-v="${k}|can|${f.can ? 0 : 1}"${f.can ? ' checked' : ''}> 只看现在能做的</label></div>`;
  const out = list.filter(x => (f.t === 'all' || x.tier === f.t) && (f.c === 'all' || x.cat === f.c) && (!f.can || (lv(k) >= x.lv && !canDo(x.a))));
  return { html, out };
}
function lifePage(k) {
  if (SKILLS[k].locked) return `<section><h1>强化</h1><div class="card"><p>强化会在未来版本开放：强化装备、调整和重铸装备词条。</p></div></section>`;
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
  let fhtml = '';
  if (!GATHER[k]) { list.forEach(x => { x.tier = x.it && x.it.t != null ? x.it.t : tierOf(x.lv); x.cat = catOf(x.it); }); const r = lifeFilter(k, list); fhtml = r.html; list = r.out; }
  const T = actTime(k);
  const desc = it => it && it.k === 'eq' ? eqDesc({ id: it.id, q: 0 }) : it && it.k === 'food' ? `回复 ${it.heal} 生命${it.bd ? '，' + it.bd : ''}` : it && it.k === 'pot' ? it.d : '';
  return `<section><h1>${skIcon(k)}${SKILLS[k].n} <small>${L} 级</small></h1>
  <div class="card now"><div class="ch"><h2>${cur ? '正在' + SKILLS[k].n + '：' + (cur.r != null ? RECIPES[cur.r].out : cur.id) : '空闲'}</h2>${cur ? '<button class="btn ghost" data-a="stop">停止</button>' : ''}</div>
    ${bar('act', 0, 'id="actp"')}
    <p class="note">每次 ${T.toFixed(2)} 秒 · 工具：${tt < 0 ? '没有（商店 50 金币买铜' + SKILLS[k].tool + '）' : METALS[tt] + SKILLS[k].tool}${k === 'cook' ? ' · 烧焦率 30% − 超出等级 × 2%' : ''}${CRAFTSK.includes(k) ? ' · 经验 = 基础 × 材料件数 × 2' : ''}</p></div>
  ${fhtml}<div class="list">${list.length ? '' : '<p class="note">没有符合筛选的配方。</p>'}${list.map(x => {
    const lk = L < x.lv, why = lk ? '' : canDo(x.a);
    const mats = x.r ? Object.entries(x.r.mats).map(([m, c]) => `<span class="${has(m, c) ? '' : 'miss'}">${mi(m)}${m}×${c}<small> 有 <b data-cnt="${m}">${fmt(S.inv[m] || 0)}</b></small></span>`).join('') + (x.r.bottle ? `<span class="${has('药瓶') ? '' : 'miss'}">${mi('药瓶')}药瓶×1</span>` : '') : '';
    return `<div class="it${lk ? ' lk' : ''}${x.active ? ' on' : ''}">${iw(x.n, `<b>${x.n}</b> <small>${x.lv} 级 · ${fmt(x.xp)} 经验 · 有 <b data-cnt="${x.n}">${fmt(S.inv[x.n] || 0)}</b></small>
      ${desc(x.it) ? `<p>${desc(x.it)}</p>` : ''}${mats ? `<p class="mats">${mats}</p>` : ''}`)}
      <button class="btn${x.active ? ' on' : ''}" data-a="do" data-v='${JSON.stringify(x.a)}' ${lk ? 'disabled' : ''}>${lk ? x.lv + ' 级' : x.active ? '进行中' : why ? why : '开始'}</button></div>`;
  }).join('')}</div></section>`;
}
LIFE.forEach(k => (PAGES[k] = () => lifePage(k)));
function farmPage() {
  const seeds = Object.keys(S.inv).filter(k => ITEMS[k].k === 'seed');
  const n = S.farm.bought;
  return `<section><h1>${skIcon('farm')}农耕 <small>${lv('farm')} 级</small></h1>
  <p class="note">作物按真实时间生长，关掉页面也会长。农耕每级产量 +1%。</p>
  <div class="plots">${S.farm.plots.map((p, i) => {
    if (!p) return `<div class="plot empty"><b>第 ${i + 1} 块地 · 空</b>${seeds.length ? `<div class="chips">${seeds.map(s => `<button class="btn sm" data-a="plant" data-v="${i}|${s}" ${lv('farm') < ITEMS[s].lv ? 'disabled' : ''}>${mi(s)}种${ITEMS[s].crop}（${S.inv[s]}）</button>`).join('')}</div>` : '<small>没有种子。打怪会掉，商店也卖。</small>'}</div>`;
    const sd = ITEMS[p.seed], ready = plotReady(p);
    return `<div class="plot${ready ? ' ready' : ''}"><b>${mi(sd.crop)}第 ${i + 1} 块地 · ${sd.crop}</b>${bar('grow', 0, `data-plot="${i}"`)}<small data-plott="${i}"></small>${ready ? `<button class="btn hot" data-a="harvest" data-v="${i}">收获</button>` : ''}</div>`;
  }).join('')}</div>
  ${n < 5 ? `<div class="card"><p>开垦第 ${n + 3} 块地：需要农耕 ${(n + 1) * 8} 级，${fmt(PLOTP[n])} 金币。</p><button class="btn" data-a="plot">开垦</button></div>` : ''}
  <div class="card"><h2>作物表</h2><div class="list">
  ${Object.values(ITEMS).filter(i => i.k === 'seed').sort((a, b) => a.lv - b.lv).map(s => `<div class="it mon${lv('farm') < s.lv ? ' lk' : ''}">${iw(s.crop, `<b>${s.crop}</b> <small>${s.lv} 级</small><p>生长 ${s.grow} 分钟 · 每块 ${s.yld.join('–')} 个 · ${s.fx} 经验</p>`)}</div>`).join('')}</div></div></section>`;
}

// ----- 背包 -----
function eqDesc(e) {
  const it = ITEMS[e.id], st = it.st || {}, N = { pow: '强度', acc: '精准', def: '防御', dr: '减伤', mp: '魔力', hp: '生命' };
  const parts = Object.keys(st).filter(k => N[k]).map(k => `${N[k]} ${k === 'dr' ? eqStat(e, k) + '%' : '+' + eqStat(e, k)}`);
  if (it.iv) parts.push(`间隔 ${it.iv} 秒`);
  if (it.note) parts.push(it.note);
  return `${SLOTS[it.slot]}${it.cls ? ' · ' + CLASSES[it.cls].n : ''} · ${it.lv} 级 · ${parts.join('，')}${it.set ? ` · ${it.set}` : ''}${afHtml(e)}`;
}
function afHtml(e) {
  const n = AFFN[e.q] || 0; if (!n) return '';
  const a = e.af || [];
  return `<span class="afl">${a.map(x => `<i>◆ ${afTxt(x)}</i>`).join('')}${a.length < n ? '<i class="emp">◇ 空词条栏</i>'.repeat(n - a.length) : ''}</span>`;
}
let BAGTAB = 'all';
const BAGTABS = [['all', '全部'], ['eq', '装备'], ['mat', '材料'], ['use', '食物药水'], ['seed', '种子'], ['tool', '工具']];
const cntFmt = n => n >= 1e4 ? (n / 1e3).toFixed(n >= 1e5 ? 0 : 1) + 'k' : String(n);
PAGES.bag = () => {
  const inv = Object.keys(S.inv).filter(k => S.inv[k] > 0);
  const kindOf = i => ITEMS[i].k === 'food' || ITEMS[i].k === 'pot' ? 'use' : ITEMS[i].k;
  const cell = i => `<button class="cell" data-a="item" data-v="${i}" title="${i}">${iconOf(i)}<b data-cntc="${i}">${cntFmt(S.inv[i])}</b><span>${i}</span></button>`;
  const cellEq = e => `<button class="cell q${e.q}b" data-a="itemeq" data-v="${e.u}" title="${e.id}">${iconOf(e.id)}${canWear(e) ? '' : '<i class="nw">✕</i>'}<span class="${QUAL[e.q].c}">${e.id}</span></button>`;
  const order = ['mat', 'use', 'seed', 'tool'], nm = { mat: '材料', use: '食物药水', seed: '种子', tool: '工具' };
  const eqs = S.bag.slice().sort((a, b) => ITEMS[b.id].lv - ITEMS[a.id].lv || b.q - a.q);
  const sec = (k, n, cells) => cells ? `<h3>${n}</h3><div class="inv">${cells}</div>` : '';
  let body = '';
  if (BAGTAB === 'all' || BAGTAB === 'eq') body += sec('eq', '装备', eqs.map(cellEq).join(''));
  for (const k of order) if (BAGTAB === 'all' || BAGTAB === k) body += sec(k, nm[k], inv.filter(i => kindOf(i) === k).sort((a, b) => ITEMS[a].lv - ITEMS[b].lv).map(cell).join(''));
  return `<section><h1>背包 <small>${bagUsed()} / ${bagCap()} 格 · ${fmt(S.gold)} 金币</small></h1>
  <div class="ftabs">${BAGTABS.map(([k, n]) => `<button class="${BAGTAB === k ? 'on' : ''}" data-a="bagtab" data-v="${k}">${n}</button>`).join('')}</div>
  <div class="bagx"><div><b>背包 ${bagUsed()} / ${bagCap()} 格</b><small>扩容一次 +20 格，花费 ${fmt(1000 * (S.bagExt + 1) ** 2)} 金币</small></div><button class="btn${S.gold >= 1000 * (S.bagExt + 1) ** 2 ? ' hot' : ''}" data-a="bagext">扩容</button></div>
  ${(BAGTAB === 'all' || BAGTAB === 'eq') && S.bag.some(e => recipeFor(e.id)) ? `<div class="salvx"><span>批量拆解</span>${[[0, '普通'], [1, '优良及以下'], [2, '精致及以下']].map(([q, n]) => { const c = S.bag.filter(e => e.q <= q && recipeFor(e.id)).length; return `<button class="btn sm" data-a="salvall" data-v="${q}"${c ? '' : ' disabled'}>${n} (${c})</button>`; }).join('')}</div>` : ''}
  ${body || '<p class="note">这里是空的。</p>'}
  <p class="note">点格子查看详情、使用或出售。材料同种无限堆叠，装备每件占 1 格。</p></section>`;
};
function itemModal(i) {
  const it = ITEMS[i], n = S.inv[i] || 0; if (!n) return;
  const d = it.k === 'food' ? `回复 ${it.heal} 生命${it.bd ? '，' + it.bd : ''}` : it.k === 'pot' ? it.d : it.k === 'seed' ? `种在农田里，${it.grow} 分钟长成${it.crop}` : it.k === 'tool' ? `${SKILLS[Object.keys(SKILLS).find(k => SKILLS[k].tool === it.tool)]?.n || ''}工具，放在背包里自动生效，等阶越高动作越快` : it.note || (it.fish ? '鱼，可以拿去烹饪' : '材料');
  const use = ['food', 'pot'].includes(it.k) || i === '鸟巢';
  modal(`<div class="iw"><span class="ib big">${iconOf(i)}</span><div><h2>${i}</h2><p class="note">${it.lv} 级 · 有 ${fmt(n)} 个 · 单价 ${it.sell} 金币</p></div></div>
    <p>${d}</p>${srcHtml(i)}
    <div class="row">${use ? '<button class="btn hot" data-m="use">使用</button>' : ''}${it.k !== 'tool' ? `<button class="btn" data-m="1">卖 1</button>${n >= 10 ? '<button class="btn" data-m="10">卖 10</button>' : ''}<button class="btn" data-m="all">全卖（${fmt(n * it.sell)} 金币）</button>` : ''}<button class="btn ghost" data-m="x">关闭</button></div>`,
    m => { if (m === 'use') useItem(i); else if (m === '1' || m === '10') sellItem(i, Math.min(+m, S.inv[i] || 0)); else if (m === 'all') sellItem(i, S.inv[i] || 0); render(); });
}
// ----- 装备对比 / 快速换装 -----
const CMPK = [['pow', '强度'], ['acc', '精准'], ['def', '防御'], ['dr', '减伤', '%'], ['hp', '生命'], ['mp', '魔力'], ['leech', '吸血'], ['dmgRed', '受伤降低', '%'], ['dmgUp', '伤害提升', '%'], ['xpP', '战斗经验', '%'], ['goldP', '金币', '%']];
const r1 = v => Math.round(v * 10) / 10;
const eqLbl = e => `<span class="${QUAL[e.q].c}">${QUAL[e.q].n} ${e.id}</span>`;
const findEq = u => S.bag.find(x => x.u === u) || Object.values(S.eq).find(x => x && x.u === u);
const isWorn = e => Object.values(S.eq).includes(e);
function eqScore(e) {
  if (!e) return 0;
  const g = k => eqAll(e, k), iv = ivEff(e);
  const s = g('pow') * 3 + g('acc') + g('def') + g('dr') * 8 + g('hp') * 0.3 + g('mp') * 0.2 + g('leech') * 10 + g('dmgRed') * 15 + g('dmgUp') * 20 + g('xpP') * 3 + g('goldP') * 2;
  return iv ? s * 2.4 / iv : s;
}
function slotItems(s) { return S.bag.filter(e => ITEMS[e.id] && ITEMS[e.id].slot === s); }
function slotBetter(s) { const cur = eqScore(S.eq[s]); return slotItems(s).filter(e => canWear(e) && eqScore(e) > cur + 0.01).length; }
function diffLine(a, b) {
  const p = CMPK.map(([k, n, u = '']) => { const d = r1(eqAll(a, k) - eqAll(b, k)); return d ? `<i class="${d > 0 ? 'up' : 'dn'}">${n} ${d > 0 ? '+' : ''}${d}${u}</i>` : ''; }).filter(Boolean);
  const ia = ivEff(a), ib = ivEff(b);
  if (ia && ib && ia !== ib) { const d = Math.round((ia - ib) * 100) / 100; p.push(`<i class="${d < 0 ? 'up' : 'dn'}">间隔 ${d > 0 ? '+' : ''}${d}秒</i>`); }
  return p.length ? p.join('') : '<i>属性相同</i>';
}
function cmpHtml(a, b, la, lb) {
  const cell = (d, u, lowGood) => `<td class="${d ? ((d > 0) !== !!lowGood ? 'up' : 'dn') : ''}">${d ? (d > 0 ? '+' : '') + d + u : '—'}</td>`;
  const rows = CMPK.map(([k, n, u = '']) => {
    const x = r1(eqAll(a, k)), y = r1(eqAll(b, k)); if (!x && !y) return '';
    return `<tr><td>${n}</td><td>${x ? x + u : '—'}</td><td>${y ? y + u : '—'}</td>${cell(r1(x - y), u)}</tr>`;
  });
  const ia = ivEff(a), ib = ivEff(b);
  if (ia || ib) rows.push(`<tr><td>攻击间隔</td><td>${ia ? ia + '秒' : '—'}</td><td>${ib ? ib + '秒' : '—'}</td>${ia && ib ? cell(Math.round((ia - ib) * 100) / 100, '秒', 1) : '<td>—</td>'}</tr>`);
  const la2 = a ? ITEMS[a.id].lv : 0, lb2 = b ? ITEMS[b.id].lv : 0;
  rows.unshift(`<tr><td>需要等级</td><td>${a ? la2 : '—'}</td><td>${b ? lb2 : '—'}</td><td>${a && b && la2 !== lb2 ? (la2 > lb2 ? '+' : '') + (la2 - lb2) : '—'}</td></tr>`);
  const sa = Math.round(eqScore(a)), sb = Math.round(eqScore(b));
  rows.push(`<tr class="tot"><td>综合评分</td><td>${sa}</td><td>${sb}</td>${cell(sa - sb, '')}</tr>`);
  return `<div class="cmpw"><p class="cmph"><span><b>A</b> ${a ? eqLbl(a) : '空着'}${la ? ` <small>${la}</small>` : ''}${a ? afHtml(a) : ''}</span><span><b>B</b> ${b ? eqLbl(b) : '空着'}${lb ? ` <small>${lb}</small>` : ''}${b ? afHtml(b) : ''}</span></p>
  <table class="cmp"><thead><tr><th>属性</th><th>A</th><th>B</th><th>A−B</th></tr></thead><caption>数值已包含词条</caption><tbody>${rows.join('')}</tbody></table></div>`;
}
function eqModal(u, vsU) {
  const e = findEq(u); if (!e) return;
  const it = ITEMS[e.id], worn = isWorn(e), cur = S.eq[it.slot];
  const vs = vsU ? findEq(vsU) : (worn ? null : cur);
  const others = slotItems(it.slot).filter(x => x !== e).length + (cur && cur !== e ? 1 : 0);
  const price = Math.round(it.sell * QUAL[e.q].s), salv = salvageGain(e);
  const tag = x => x && isWorn(x) ? '身上' : '背包';
  modal(`<div class="iw"><span class="ib big">${iconOf(e.id)}</span><div><h2 class="${QUAL[e.q].c}">${QUAL[e.q].n} ${e.id}</h2><p class="note">${eqDesc(e)}${worn ? ' · <b>穿着中</b>' : ''}</p></div></div>
    ${vs ? cmpHtml(e, vs, tag(e), tag(vs)) : worn ? '' : cmpHtml(e, null, '背包', '')}
    ${worn || canWear(e) ? '' : '<p class="note">现在还不能穿（等级或职业不符）。</p>'}${!worn && salv ? `<p class="note">拆解可得：${Object.entries(salv).map(([k, v]) => k + '×' + v).join('、')}（返还 ${SALVP[e.q]}% 材料）</p>` : ''}${worn ? '' : srcHtml(e.id)}
    <div class="row">${worn ? '<button class="btn" data-m="uneq">卸下</button>' : canWear(e) ? '<button class="btn hot" data-m="eq">穿上</button>' : ''}${others ? '<button class="btn" data-m="cmp">和其他装备对比</button>' : ''}${worn ? '' : `<button class="btn" data-m="sell">卖 ${fmt(price)} 金币</button>`}${!worn && salv ? '<button class="btn" data-m="salv">拆解</button>' : ''}<button class="btn ghost" data-m="x">关闭</button></div>`,
    m => {
      if (m === 'eq') equip(u); else if (m === 'uneq') unequip(it.slot); else if (m === 'sell') sellEq(u); else if (m === 'salv') salvage(u);
      else if (m === 'cmp') return cmpPick(u);
      render();
    });
}
function cmpPick(u) {
  const e = findEq(u); if (!e) return;
  const s = ITEMS[e.id].slot, cur = S.eq[s];
  const list = [cur, ...slotItems(s).sort((a, b) => eqScore(b) - eqScore(a))].filter(x => x && x !== e);
  modal(`<h2>选一件和 ${eqLbl(e)} 对比</h2><div class="list pick">${list.map(x => `<button class="it pk" data-m="c${x.u}">${iw(x.id, `<b class="${QUAL[x.q].c}">${QUAL[x.q].n} ${x.id}</b>${isWorn(x) ? ' <small class="worn">穿着中</small>' : ''}<p class="dl">${diffLine(x, e)}</p>`)}</button>`).join('')}</div>
    <div class="row"><button class="btn ghost" data-m="back">返回</button></div>`,
    m => { if (m && m[0] === 'c') eqModal(u, +m.slice(1)); else if (m === 'back') eqModal(u); });
}
function slotPick(s) {
  const cur = S.eq[s], list = slotItems(s).sort((a, b) => (canWear(b) - canWear(a)) || (eqScore(b) - eqScore(a)));
  modal(`<h2>更换${SLOTS[s]}</h2>
    <div class="it on">${cur ? iw(cur.id, `<b class="${QUAL[cur.q].c}">${QUAL[cur.q].n} ${cur.id}</b> <small class="worn">穿着中</small><p>${eqDesc(cur)}</p>`) : '<p class="note">这个部位现在空着。</p>'}</div>
    ${list.length ? `<p class="note">背包里有 ${list.length} 件可换，绿色是比身上好的属性，红色是变差的。</p><div class="list pick">${list.map(x => { const ok = canWear(x); return `<div class="it pk${ok ? '' : ' lk'}">${iw(x.id, `<b class="${QUAL[x.q].c}">${QUAL[x.q].n} ${x.id}</b> <small>${ITEMS[x.id].lv} 级</small><p class="dl">${ok ? diffLine(x, cur) : '<i class="dn">等级或职业不符</i>'}</p>`)}<span class="bt">${ok ? `<button class="btn sm hot" data-m="e${x.u}">穿上</button>` : ''}<button class="btn sm" data-m="c${x.u}">对比</button></span></div>`; }).join('')}</div>` : '<p class="note">背包里没有这个部位的装备。</p>'}
    <div class="row">${cur ? '<button class="btn" data-m="uneq">卸下</button>' : ''}<button class="btn ghost" data-m="x">关闭</button></div>`,
    m => {
      if (!m) return;
      if (m[0] === 'e') { equip(+m.slice(1)); render(); }
      else if (m[0] === 'c') eqModal(+m.slice(1));
      else if (m === 'uneq') { unequip(s); render(); }
    });
}
function bestGear() {
  let n = 0;
  Object.keys(SLOTS).forEach(s => {
    const best = slotItems(s).filter(canWear).sort((a, b) => eqScore(b) - eqScore(a))[0];
    if (best && eqScore(best) > eqScore(S.eq[s]) + 0.01) { equip(best.u); n++; }
  });
  toast(n ? `换上了 ${n} 件更好的装备` : '身上已经是最好的装备了');
  render();
}
function setHtml() {
  const sets = setInfo(), ks = Object.keys(sets);
  if (!ks.length) return '<div class="card sets"><h2>套装</h2><p class="note">同一阶、本职业的 5 件护甲（头、身、腿、手、脚）凑齐 3 件和 5 件各有一档套装效果。</p></div>';
  return `<div class="card sets"><h2>套装</h2>${ks.map(n => { const x = sets[n], f = SETFX[x.cls]; return `<div class="setr"><b>${n} ${x.n}/5</b><span class="${x.n >= 3 ? 'on' : ''}">3 件：${f.n3}</span><span class="${x.n >= 5 ? 'on' : ''}">5 件：${f.n5(x.t)}</span></div>`; }).join('')}</div>`;
}
PAGES.gear = () => {
  const st = stats();
  return `<section><h1>装备</h1>
  <div class="card"><div class="gtop"><p class="note">点任意部位可快速更换，并查看属性对比。</p><button class="btn sm hot" data-a="bestgear"${Object.keys(SLOTS).some(slotBetter) ? '' : ' disabled'}>一键换上最好装备</button></div><div class="slots">${Object.keys(SLOTS).map(s => { const e = S.eq[s]; return `<div class="slot${e ? '' : ' empty'}" data-a="slotpick" data-v="${s}"><small>${SLOTS[s]}${(() => { const n = slotItems(s).length, b = slotBetter(s); return n ? `<em class="sb${b ? ' up' : ''}">${b ? `↑ ${b} 件更好` : `可换 ${n}`}</em>` : ''; })()}</small>${e ? `${iw(e.id, `<b class="${QUAL[e.q].c}">${QUAL[e.q].n} ${e.id}</b><p>${eqDesc(e)}</p>`)}<button class="btn sm ghost" data-a="uneq" data-v="${s}">卸下</button>` : `<div class="iw"><span class="ib none"><svg class="ic" viewBox="0 0 32 32"><use href="#g-${SLOTG[s] || (s === 'weapon' ? 'sword' : 'shield')}"/></svg></span><p class="note">空着</p></div>`}</div>`; }).join('')}</div></div>
  ${setHtml()}
  <div class="card"><h2>属性</h2><div class="stats">
  ${[['最大生命', st.maxHp], ['最大魔力', st.maxMp], ['强度', st.pow.toFixed(1)], ['最大伤害', st.maxHit.toFixed(1)], ['攻击评分', fmt(st.accR)], ['防御评分', fmt(st.defR)], ['减伤', Math.min(60, st.dr).toFixed(1) + '%'], ['攻击间隔', st.iv.toFixed(2) + ' 秒']].map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join('')}</div></div>
  <p class="note">穿戴看角色等级（现在 ${charLv()} 级）。护甲、副手只能穿本职业的。</p></section>`;
};
PAGES.shop = () => `<section><h1>商店 <small>${fmt(S.gold)} 金币</small></h1>
  <div class="card"><h2>购买</h2><div class="list">${SHOP.map(x => { const op = shopOpen(x); return `<div class="it${op ? '' : ' lk'}">${iw(x.id, `<b>${x.id}</b> <small>${fmt(x.p)} 金币 · 有 <b data-cnt="${x.id}">${fmt(S.inv[x.id] || 0)}</b>${op ? '' : ' · 击败' + MAPS[x.boss - 1].n + '首领后上架'}</small>`)}
    <div class="bt"><button class="btn" data-a="buy" data-v="${x.id}|1" ${op ? '' : 'disabled'}>买 1</button>${ITEMS[x.id].k === 'tool' ? '' : `<button class="btn" data-a="buy" data-v="${x.id}|10" ${op ? '' : 'disabled'}>买 10</button>`}</div></div>`; }).join('')}
  <div class="it"><div><b>背包扩容 +20 格</b> <small>${fmt(1000 * (S.bagExt + 1) ** 2)} 金币</small></div><button class="btn" data-a="bagext">扩容</button></div></div></div>
  <p class="note">卖东西在「背包」页。卖价偏低，打怪是主要的金币来源。</p></section>`;
PAGES.ach = () => {
  const done = ACH.filter(a => S.ach[a.n]).length;
  return `<section><h1>成就 <small>${done} / ${ACH.length}</small></h1>${S.title ? `<p>当前称号：<b class="q3">${S.title}</b></p>` : ''}
  <div class="list">${ACH.map(a => `<div class="it${S.ach[a.n] ? ' done' : ''}"><div><b>${a.n}</b> <small>${a.g}</small><p>${a.d}</p></div><small>${[a.gold ? fmt(a.gold) + ' 金币' : '', a.title ? '称号「' + a.title + '」' : ''].filter(Boolean).join('，')}${S.ach[a.n] ? ' · 已达成' : ''}</small></div>`).join('')}</div></section>`;
};
PAGES.set = () => setPage();


// ----- 物品来源与用途 -----
function itemSources(id) {
  const out = [];
  for (const k in GATHER) { const g = GATHER[k].find(x => x.id === id); if (g) out.push(`${SKILLS[k].n} ${g.lv} 级`); }
  RECIPES.filter(r => r.out === id).forEach(r => out.push(`${SKILLS[r.sk].n} ${r.lv} 级制作`));
  MAPS.forEach((m, i) => { if (HIDES[m.hide] === id || m.meat === id || (m.feather && id === '羽毛') || MONMAT[i] === id || m.seeds.includes(id)) out.push(`${m.n}怪物掉落`); if (m.uniq === id) out.push(`${m.n}首领 5% 掉落`); });
  if (ITEMS[id].k === 'eq' && !ITEMS[id].uniq && !RECIPES.some(r => r.out === id)) out.push('首领和精英掉落');
  if (SHOP.some(x => x.id === id)) out.push('商店');
  if (id === '树脂' || id === '鸟巢') out.push('伐木时偶尔获得');
  if (id === '珍珠' || id === '黑珍珠') out.push('钓鱼时偶尔获得');
  if (id.endsWith('原石')) out.push('采矿时 2% 几率');
  if (id.endsWith('种子') && ITEMS[ITEMS[id].crop] && HERBS.some(h => h[0] === ITEMS[id].crop)) out.push('采集草药时 2% 几率');
  if (id === '药瓶') out.push('钓鱼时 3% 几率');
  return [...new Set(out)];
}
function itemUses(id) {
  const rs = RECIPES.filter(r => r.mats[id] || (id === '药瓶' && r.bottle));
  return [...new Set(rs.map(r => r.out))];
}
function srcHtml(id) {
  const so = itemSources(id), us = itemUses(id);
  return `${so.length ? `<p class="note"><b>来源：</b>${so.join('、')}</p>` : ''}${us.length ? `<p class="note"><b>用途：</b>${us.slice(0, 12).map(u => `${mi(u)}${u}`).join('、')}${us.length > 12 ? ` 等 ${us.length} 种` : ''}</p>` : ''}`;
}

// ----- 每日委托 -----
PAGES.daily = () => {
  checkDaily();
  const D = S.daily, done = D.q.filter(q => q.claimed).length;
  return `<section><h1>每日委托 <small>${done} / ${D.q.length} · 每天零点刷新</small></h1>
  <div class="list">${D.q.map((q, i) => { const ok = q.have >= q.n;
    return `<div class="it${q.claimed ? ' done' : ok ? ' on' : ''}">${iw(q.type === 'kill' ? '狼牙' : q.id, `<b>${QTXT[q.type]} ${q.id} ×${q.n}</b> <small>奖励 ${fmt(q.gold)} 金币</small>${bar('xp', q.have / q.n * 100)}<p>${q.have} / ${q.n}${q.type === 'kill' ? ' · ' + MAPS[MONS.find(m => m.n === q.id).m].n : ''}</p>`)}
    ${q.claimed ? '<span class="tag">已领取</span>' : `<button class="btn${ok ? ' hot' : ''}" data-a="claim" data-v="${i}" ${ok ? '' : 'disabled'}>${ok ? '领奖励' : '进行中'}</button>`}</div>`; }).join('')}</div>
  <div class="card"><p>三个委托都领完，额外奖励 <b>${fmt(500 + charLv() * 100)} 金币</b>和 3 颗种子。${D.bonus ? '今天已经拿到了。' : ''}</p><p class="note">委托按你当前的等级和已解锁的内容生成，离线挂机的进度也算。</p></div></section>`;
};

// ----- 更新公告 -----
const noteHtml = n => `<div class="card"><div class="ch"><h2>v${n.v} · ${n.t}</h2><span class="tag">${n.d}</span></div><ul class="notes">${n.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
PAGES.notes = () => `<section><h1>更新公告 <small>${SERVER_TAG} · v${GAME_VER}</small></h1>${NOTES.map(noteHtml).join('')}</section>`;
function showNotes() {
  if (!S || S.seenVer === GAME_VER) return;
  S.seenVer = GAME_VER;
  const n = NOTES[0];
  modal(`<h2>版本更新 v${n.v}</h2><p class="note">${n.d} · ${n.t}</p><ul class="notes">${n.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="row"><button class="btn hot" data-m="ok">知道了</button><button class="btn ghost" data-m="all">查看全部公告</button></div>`, m => { if (m === 'all') { PAGE = 'notes'; render(); } });
}

// ----- 统计 -----
PAGES.stats = () => {
  const st = S.st, days = Math.max(1, Math.ceil((Date.now() - S.created) / 86400000));
  const sum = ids => ids.reduce((a, i) => a + (st.made[i] || 0), 0);
  const rows = [...(S.cheat ? [['修改器', '使用过']] : []), ['游戏天数', days + ' 天'], ['角色等级', charLv() + ' 级'], ['击杀怪物', fmt(st.kills)], ['击杀精英', fmt(st.elite)], ['击败首领', fmt(Object.values(st.boss).reduce((a, b) => a + b, 0))], ['倒下次数', fmt(st.deaths || 0)],
    ['累计获得金币', fmt(st.goldEarned || 0)], ['卖出物品金币', fmt(st.sold)], ['完成委托', fmt(st.quests || 0)], ['收获作物', fmt(st.harvest)], ['钓到的鱼', fmt(sum(FISH.map(f => f[0])))], ['砍下的木头', fmt(sum(WOODS))],
    ['挖到的矿石', fmt(sum(GATHER.mine.map(g => g.id)))], ['成就', `${ACH.filter(a => S.ach[a.n]).length} / ${ACH.length}`]];
  const mk = Object.entries(st.mk || {}).sort((a, b) => b[1] - a[1]);
  const made = Object.entries(st.made).filter(([k]) => RECIPES.some(r => r.out === k)).sort((a, b) => b[1] - a[1]).slice(0, 12);
  return `<section><h1>统计</h1><div class="card"><div class="stats">${rows.map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join('')}</div></div>
  ${mk.length ? `<div class="card"><h2>怪物击杀</h2><div class="list">${mk.map(([n, c]) => `<div class="it mon"><div><b>${n}</b> <small>${MAPS[MONS.find(m => m.n === n).m].n}</small></div><b>${fmt(c)}</b></div>`).join('')}</div></div>` : ''}
  ${made.length ? `<div class="card"><h2>做得最多的东西</h2><div class="inv">${made.map(([k, c]) => `<div class="cell">${iconOf(k)}<b>${cntFmt(c)}</b><span>${k}</span></div>`).join('')}</div></div>` : ''}
  <p class="note">怪物击杀从这个版本开始记录。</p></section>`;
};

// ----- 实时刷新 -----
function setBar(el, p) { if (el) el.firstElementChild.style.width = Math.max(0, Math.min(100, p)) + '%'; }
function txt(sel, v) { const e = typeof sel === 'string' ? $(sel) : sel; if (e && e.textContent !== v) e.textContent = v; }
function live() {
  if (!S) return;
  txt('#srvtag', SERVER_TAG); txt('#srvtag2', SERVER_TAG + ' · v' + GAME_VER);
  txt('#gold', fmt(S.gold)); txt('#clv', charLv()); txt('#act', actLabel()); setBar($('#cxp'), pct('char'));
  txt('#title', S.title ? '「' + S.title + '」' : '');
  document.querySelectorAll('[data-lv]').forEach(e => { const k = e.dataset.lv; if (!(isLocked(k) && SKILLS[k].g === 'l')) txt(e, String(lv(k))); });
  document.querySelectorAll('[data-xp]').forEach(e => setBar(e, pct(e.dataset.xp)));
  document.querySelectorAll('[data-xpt]').forEach(e => { const k = e.dataset.xpt, L = lv(k); txt(e, L >= MAXLV ? '满级' : `${fmt(S.sk[k] - XP[L])} / ${fmt(XP[L + 1] - XP[L])}`); });
  document.querySelectorAll('[data-cnt]').forEach(e => txt(e, fmt(S.inv[e.dataset.cnt] || 0)));
  document.querySelectorAll('[data-cntc]').forEach(e => txt(e, cntFmt(S.inv[e.dataset.cntc] || 0)));
  if (F) {
    const st = stats(), fighting = S.act && S.act.type === 'fight';
    setBar($('#hHp'), F.hp / st.maxHp * 100); txt('#hHpT', `${Math.max(0, Math.round(F.hp))}/${st.maxHp}`);
    setBar($('#hMp'), F.mp / st.maxMp * 100); txt('#hMpT', `${Math.round(F.mp)}/${st.maxMp}`);
    if (PAGE === 'fight' && fighting) {
      setBar($('#php'), F.hp / st.maxHp * 100); txt('#phpT', `${Math.max(0, Math.round(F.hp))} / ${st.maxHp}${F.shield > 0 ? ' 盾' + Math.round(F.shield) : ''}`);
      setBar($('#pmp'), F.mp / st.maxMp * 100); txt('#pmpT', `${Math.round(F.mp)} / ${st.maxMp}`);
      const m = F.mob;
      txt('#mobN', m ? m.d.n : F.respawn ? '你倒下了' : '寻找怪物…');
      txt('#mobS', m ? `${m.d.lv} 级 · ${TYPEN[m.d.type]}${m.d.r === 'b' ? ' · 首领' : m.d.r === 'e' ? ' · 精英' : m.d.r === 'd' ? ' · 减伤 ' + (mobDR() * 100).toFixed(1) + '%' : ''}${m.frz > F.t ? ' · 冻结' : ''}` : F.respawn ? `${Math.max(0, Math.ceil(F.respawn - F.t))} 秒后复活` : '');
      setBar($('#mhp'), m ? m.hp / m.max * 100 : 0); txt('#mhpT', m ? (m.max >= 1e9 ? '生命无限' : `${Math.round(m.hp)} / ${m.max}`) : '');
      const fm = $('#fcM'); if (fm) fm.classList.toggle('gone', !m);
      setBar($('#patk'), m ? (1 - F.pt / st.iv) * 100 : 0);
      setBar($('#matk'), m ? (1 - m.at / m.d.iv) * 100 : 0); txt('#matkT', m ? m.d.iv + ' 秒' : '');
      const b = [];
      if (S.buff.food && S.buff.food.until > nowT()) b.push(`${S.buff.food.id}（${Math.ceil((S.buff.food.until - nowT()) / 60000)} 分钟）`);
      for (const k in S.buff.pots) { const p = S.buff.pots[k]; b.push(`${p.n}（${p.until ? Math.ceil((p.until - nowT()) / 60000) + ' 分钟' : '剩 ' + p.c + ' 次'}）`); }
      txt('#buffs', b.length ? '增益：' + b.join('、') : '');
      if (m) { const A = (m.d.lv + 8) * (m.d.lv + 64); txt('#mInfo', `${m.d.max ? '伤害 1–' + m.d.max : '不还手'} · 命中它 ${Math.round(hitChance(st.accR, A) * 100)}%`); } else txt('#mInfo', '');
      const se = F.ses, hr = (Date.now() - se.t0) / 3600000;
      if (F.dps) { const D = F.dps, T = Math.max(0.001, F.t - D.t0), sw = D.hits + D.miss; txt('#dS', (D.dmg / T).toFixed(1)); txt('#dD', fmt(D.dmg)); txt('#dT', T < 60 ? T.toFixed(0) + ' 秒' : Math.floor(T / 60) + ' 分 ' + Math.floor(T % 60) + ' 秒'); txt('#dH', sw ? Math.round(D.hits / sw * 100) + '%' : '—'); txt('#dA', D.hits ? ((D.dmg - D.dot) / D.hits).toFixed(1) : '—'); txt('#dM', fmt(D.max)); txt('#dK', fmt(D.sk)); txt('#dO', fmt(D.dot)); txt('#dN', fmt(D.kills)); txt('#dW', D.ttk.length ? (D.ttk.reduce((x, y) => x + y, 0) / D.ttk.length).toFixed(1) + ' 秒' : '—'); }
      txt('#sK', fmt(se.kills)); txt('#sG', '+' + fmt(se.gold)); txt('#sX', '+' + fmt(se.xp)); txt('#sH', hr > 1 / 60 && se.kills ? fmt(se.kills / hr) : '—');
    }
  }
  setBar($('#hAct'), S.act && S.act.type === 'do' ? S.act.p / actTime(S.act.sk) * 100 : 0);
  if (S.act && S.act.type === 'do') {
    const T = actTime(S.act.sk); setBar($('#actp'), S.act.p / T * 100); txt('#actT', `${Math.max(0, T - S.act.p).toFixed(1)} 秒`);
    if ($('#aN')) {
      const hr = (Date.now() - AS.t0) / 3600000; txt('#aN', '+' + fmt(AS.n)); txt('#aX', '+' + fmt(AS.xp)); txt('#aH', hr > 1 / 120 && AS.n ? fmt(AS.n / hr) : '—');
      const r = S.act.r != null ? RECIPES[S.act.r] : null;
      if (r) txt('#aL', fmt(Math.min(...Object.entries(r.mats).map(([m, c]) => Math.floor((S.inv[m] || 0) / c)), r.bottle ? S.inv['药瓶'] || 0 : 1e9)));
    }
  }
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
  page: v => { PAGE = v; render(); $('#main').scrollTop = 0; },
  map: v => { VIEW = S.lastMap = +v; PAGE = 'maps'; render(); },
  target: v => { const [m, t] = v.split('|'); VIEW = null; startFight(+m, t || null); PAGE = 'fight'; render(); $('#main').scrollTop = 0; },
  boss: v => { VIEW = null; startFight(+v, null, true); PAGE = 'fight'; render(); $('#main').scrollTop = 0; },
  stop: () => { S.act = null; bump(); render(); },
  do: v => { if (startAct(JSON.parse(v))) render(); },
  cskill: v => { const a = S.set.skills, i = a.indexOf(v); if (i >= 0) a.splice(i, 1); else { if (a.length >= 3) return ON.toast('最多装备 3 个职业技能，先卸下一个'); a.push(v); } render(); },
  item: v => itemModal(v), itemeq: v => eqModal(+v), bagtab: v => { BAGTAB = v; render(); },
  claim: v => { claimQuest(+v); render(); },
  equip: v => { equip(+v); render(); }, uneq: v => { unequip(v); render(); }, slotpick: v => slotPick(v), lft: v => { const [k, f, x] = v.split('|'); const o = LIFEF[k] || (LIFEF[k] = { t: 'all', c: 'all', can: false }); o[f] = f === 'can' ? x === '1' : x === 'all' || f === 'c' ? x : +x; render(); }, salvall: v => { const q = +v, c = S.bag.filter(e => e.q <= q && recipeFor(e.id)).length; modal(`<h2>批量拆解</h2><p>把背包里 ${c} 件${QUAL[q].n}${q ? '及以下' : ''}品质的装备全部拆成材料？身上穿着的不会拆。</p><div class="row"><button class="btn hot" data-m="ok">拆解</button><button class="btn ghost" data-m="x">取消</button></div>`, m => { if (m === 'ok') { const n = salvageAll(q); toast(`拆解了 ${n} 件装备`); render(); } }); }, bestgear: () => bestGear(),
  selleq: v => { sellEq(+v); render(); },
  sell: v => { const [id, n] = v.split('|'); sellItem(id, n === 'all' ? S.inv[id] : +n); render(); },
  use: v => { useItem(v); render(); },
  buy: v => { const [id, n] = v.split('|'); buy(id, +n); render(); },
  bagext: () => { buyBag(); render(); },
  plant: v => { const [i, s] = v.split('|'); plant(+i, s); render(); },
  harvest: v => { harvest(+v); render(); },
  plot: () => { buyPlot(); render(); },
};
document.addEventListener('pointerdown', () => (pressing = true), true);
document.addEventListener('pointerup', () => setTimeout(() => (pressing = false), 50), true);
document.addEventListener('pointercancel', () => (pressing = false), true);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  if (b.dataset.lock) { ON.toast(LOCKMSG[b.dataset.v] || '还没解锁'); }
  const f = ACTIONS[b.dataset.a] || SETACT[b.dataset.a] || CHEATACT[b.dataset.a] || DUMMYACT[b.dataset.a]; if (f) f(b.dataset.v);
});
