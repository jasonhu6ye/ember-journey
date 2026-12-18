// ===== 存档：本地轮换 + 每日快照 + 云存档 + 导出导入 =====
const SAVE = { idb: null, slot: 0, cloud: null, uid: null, cloudState: '连接中…', cloudT: 0, lastLocal: 0, lastCloud: 0, pendingCloud: null };
function hash(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16); }
function localDay(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function pack() {
  S.t = Date.now();
  const o = Object.assign({}, S); delete o._v;
  const data = JSON.stringify(o);
  return { t: S.t, ver: SAVE_VER, data, sum: hash(data), name: S.name, cls: S.cls, lv: charLv() };
}
function valid(rec) { return rec && typeof rec.data === 'string' && hash(rec.data) === rec.sum; }
function unpack(rec) {
  const o = JSON.parse(rec.data);
  return migrate(o);
}
function migrate(o) {
  // 以后版本在这里按 o.ver 升级存档
  o.ver = SAVE_VER;
  o.set = Object.assign({ eat: 50, hpPot: 30, mpPot: 25, skills: [], autoBoss: false }, o.set || {});
  o.buff = o.buff || { food: null, pots: {} };
  if (o.daily === undefined) o.daily = null;
  // 第二版：新增伐木、钓鱼。木头从采集移到伐木，伐木经验按原采集经验同步
  for (const k in SKILLS) if (o.sk[k] == null) o.sk[k] = 0;
  o.unl = o.unl || {};
  if (o.unl.wood == null) {
    o.unl.wood = !!o.unl.gath; if (o.unl.gath) { o.sk.wood = Math.max(o.sk.wood || 0, o.sk.gath || 0); o.inv['铜斧头'] = o.inv['铜斧头'] || 1; }
  }
  if (o.unl.fish == null) { o.unl.fish = !!o.unl.farm; if (o.unl.farm) o.inv['铜鱼竿'] = o.inv['铜鱼竿'] || 1; }
  if (o.act && o.act.type === 'do' && o.act.sk === 'gath' && WOODS.includes(o.act.id)) o.act.sk = 'wood';
  o.st = Object.assign({ kills: 0, elite: 0, boss: {}, sold: 0, harvest: 0, bestCraftQ: -1, legend: false, flawless: false, made: {} }, o.st || {});
  // v0.6.3：品质从 5 档改为 7 档（普通/优良/精致/优秀/史诗/传说/神话）。旧的 精良→精致、史诗→史诗、传说→传说
  if (!o.qv) {
    const QM = [0, 1, 2, 4, 5], fix = e => { if (e && e.q != null) e.q = QM[e.q] ?? e.q; };
    (o.bag || []).forEach(fix); Object.values(o.eq || {}).forEach(fix);
    if (o.st.bestCraftQ > 0) o.st.bestCraftQ = QM[o.st.bestCraftQ] ?? o.st.bestCraftQ;
    o.qv = 2;
  }
  // v0.6.5：蓝色及以上的旧装备按品质送一次随机词条
  if (!o.afv) {
    (o.bag || []).forEach(e => { if (!e.af) rollAffix(e); }); Object.values(o.eq || {}).forEach(e => { if (e && !e.af) rollAffix(e); });
    o.afv = 1;
  }
  return o;
}

// IndexedDB 小封装
function idbOpen() {
  return new Promise((res) => {
    try {
      const r = indexedDB.open('ember-journey', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null);
    } catch (e) { res(null); }
  });
}
function idbDo(mode, fn) {
  return new Promise((res) => {
    if (!SAVE.idb) return res(null);
    try { const tx = SAVE.idb.transaction('kv', mode), st = tx.objectStore('kv'); const r = fn(st); tx.oncomplete = () => res(r ? r.result : true); tx.onerror = () => res(null); tx.onabort = () => res(null); }
    catch (e) { res(null); }
  });
}
const idbGet = k => idbDo('readonly', st => st.get(k));
const idbPut = (k, v) => idbDo('readwrite', st => st.put(v, k));
const idbDel = k => idbDo('readwrite', st => st.delete(k));
const idbKeys = () => idbDo('readonly', st => st.getAllKeys());

async function saveLocal(reason) {
  if (!S) return;
  const rec = pack();
  // 1) 轮换 3 个存档位，写后读回校验
  SAVE.slot = (SAVE.slot + 1) % 3;
  let ok = false;
  if (SAVE.idb) {
    await idbPut('slot' + SAVE.slot, rec);
    const back = await idbGet('slot' + SAVE.slot);
    ok = valid(back) && back.t === rec.t;
    await idbPut('slotIdx', SAVE.slot);
    // 2) 每日快照，保留 7 天
    const day = 'day-' + localDay();
    if (!(await idbGet(day))) {
      await idbPut(day, rec);
      const keys = ((await idbKeys()) || []).filter(k => String(k).startsWith('day-')).sort();
      while (keys.length > 7) await idbDel(keys.shift());
    }
  }
  // 3) localStorage 也存一份（IndexedDB 不可用时的后备）
  try { localStorage.setItem('ember-journey-save', JSON.stringify(rec)); ok = true; } catch (e) { /* 空间不足或不可用 */ }
  SAVE.lastLocal = Date.now();
  SAVE.localOk = ok;
  void reason;
}
async function loadLocal() {
  const cands = [];
  if (SAVE.idb) {
    for (let i = 0; i < 3; i++) { const r = await idbGet('slot' + i); if (valid(r)) cands.push(r); }
    const idx = await idbGet('slotIdx'); if (typeof idx === 'number') SAVE.slot = idx;
  }
  try { const r = JSON.parse(localStorage.getItem('ember-journey-save') || 'null'); if (valid(r)) cands.push(r); } catch (e) { }
  const hot = window.claude && window.claude.hot && window.claude.hot.data;
  if (hot && hot.save && valid(hot.save)) cands.push(hot.save);
  cands.sort((a, b) => b.t - a.t);
  return cands[0] || null;
}
async function listSnapshots() {
  const keys = ((await idbKeys()) || []).filter(k => String(k).startsWith('day-')).sort().reverse();
  const out = [];
  for (const k of keys) { const r = await idbGet(k); if (valid(r)) out.push({ k, r }); }
  return out;
}

// 云存档：每人一份私有文档，存在 artifact 的数据库里
async function cloudInit() {
  try {
    if (!window.claude || !window.claude.use) { SAVE.cloudState = '当前环境不支持云存档'; return; }
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) { SAVE.cloudState = '云存档不可用（需要登录 Claude 打开本页）'; renderSetIfOpen(); return; }
    SAVE.uid = await user.id();
    SAVE.cloud = db;
    SAVE.cloudState = '已连接';
    const snap = await db.doc(`data/users/${SAVE.uid}/main`).get();
    const rec = snap.exists ? snap.data() : null;
    if (rec && valid(rec)) {
      SAVE.cloudT = rec.t;
      if (!S) { adoptSave(rec, '已从云存档恢复进度'); }
      else if (rec.t > S.t + 30000 && rec.t > (S.cloudT || 0)) {
        if (S.t > (S.cloudT || 0) + 30000) askConflict(rec);
        else adoptSave(rec, '已换成云端更新的存档');
      }
    }
    if (S) await saveCloud();
    renderSetIfOpen();
  } catch (e) { SAVE.cloudState = '云存档连接失败，稍后会重试'; SAVE.cloud = null; renderSetIfOpen(); }
}
async function saveCloud() {
  if (!SAVE.cloud || !S || SAVE.pendingCloud) return;
  const rec = pack();
  try {
    SAVE.pendingCloud = SAVE.cloud.doc(`data/users/${SAVE.uid}/main`).set(rec);
    await SAVE.pendingCloud;
    S.cloudT = rec.t; SAVE.cloudT = rec.t; SAVE.lastCloud = Date.now(); SAVE.cloudState = '已同步';
    // 每天一份云端快照
    const day = localDay();
    if (S.cloudDay !== day) { await SAVE.cloud.doc(`data/users/${SAVE.uid}/snap-${new Date().getDay()}`).set(rec); S.cloudDay = day; }
  } catch (e) { SAVE.cloudState = '上传失败，稍后重试'; }
  SAVE.pendingCloud = null;
}
function adoptSave(rec, msg) {
  S = unpack(rec); S._v = 0; dirty(); resetFight();
  const r = offline(Date.now() - S.t);
  if (r) showOffline(r);
  saveLocal('adopt');
  ON.toast(msg); showGame(); render();
}
function askConflict(rec) {
  modal(`<h2>发现两份不同的进度</h2><p>这台设备和云端都有新的进度，选一份继续玩。没选的那份会留在每日快照里。</p>
  <div class="two"><div><b>这台设备</b><p>${esc(S.name)} · ${charLv()} 级</p><small>${new Date(S.t).toLocaleString('zh-CN')}</small><button class="btn" data-m="local">用这台设备的</button></div>
  <div><b>云端</b><p>${esc(rec.name)} · ${rec.lv} 级</p><small>${new Date(rec.t).toLocaleString('zh-CN')}</small><button class="btn" data-m="cloud">用云端的</button></div></div>`, v => {
    if (v === 'cloud') adoptSave(rec, '已换成云端的存档'); else { S.cloudT = rec.t; saveCloud(); }
  });
}

// 导出 / 导入
function b64e(s) { const b = new TextEncoder().encode(s); let x = ''; for (let i = 0; i < b.length; i += 0x8000) x += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(x); }
function b64d(s) { const x = atob(s); const b = new Uint8Array(x.length); for (let i = 0; i < x.length; i++) b[i] = x.charCodeAt(i); return new TextDecoder().decode(b); }
function exportCode() { const r = pack(); return 'EMBER1:' + b64e(JSON.stringify(r)); }
function importCode(code) {
  code = code.trim();
  if (!code.startsWith('EMBER1:')) throw new Error('这不是《余烬之旅》的存档码');
  const rec = JSON.parse(b64d(code.slice(7)));
  if (!valid(rec)) throw new Error('存档码不完整或被改动过');
  return rec;
}

// ----- 设置页 -----
let SNAPS = null;
function renderSetIfOpen() { if (PAGE === 'set') render(); }
function setPage() {
  if (!SNAPS) listSnapshots().then(s => { SNAPS = s; renderSetIfOpen(); });
  const ago = t => t ? Math.max(0, Math.round((Date.now() - t) / 1000)) + ' 秒前' : '还没有';
  return `<section><h1>存档与设置</h1>
  <div class="card"><h2>存档状态</h2>
  <div class="stats"><div><small>本地自动保存</small><b>${ago(SAVE.lastLocal)}</b></div><div><small>云存档</small><b>${esc(SAVE.cloudState)}</b></div><div><small>上次云同步</small><b>${ago(SAVE.lastCloud)}</b></div></div>
  <p class="note">本地每 10 秒存一次，轮流写 3 个位置，每天留一份快照（保留 7 天）。用 Claude 账号打开本页时，进度每 2 分钟和离开页面时上传到云端，换设备或清缓存都能找回。</p>
  <div class="row"><button class="btn" data-a="savenow">立即保存</button></div></div>
  <div class="card"><h2>手动备份</h2><p class="note">存档码是一串文字，复制下来存到备忘录或发给自己，随时可以导入恢复。</p>
  <div class="row"><button class="btn" data-a="export">生成存档码</button><button class="btn ghost" data-a="dl" id="dlbtn">下载存档文件</button></div>
  <textarea id="code" rows="3" placeholder="点「生成存档码」，或者把存档码粘贴到这里再点「导入」" aria-label="存档码"></textarea>
  <div class="row"><button class="btn" data-a="copy">复制</button><button class="btn ghost" data-a="import">导入存档码</button></div></div>
  <div class="card"><h2>每日快照</h2>${SNAPS && SNAPS.length ? `<div class="list">${SNAPS.map(s => `<div class="it"><div><b>${s.k.slice(4)}</b> <small>${esc(s.r.name)} · ${s.r.lv} 级</small></div><button class="btn ghost" data-a="restore" data-v="${s.k}">回到这一天</button></div>`).join('')}</div>` : '<p class="note">还没有快照，或者这个浏览器不支持 IndexedDB。</p>'}</div>
  <div class="card"><h2>战斗设置</h2>
  ${[['eat', '生命低于多少时自动进食'], ['hpPot', '生命低于多少时喝生命药水'], ['mpPot', '魔力低于多少时喝魔力药水']].map(([k, n]) => `<label class="rng"><span>${n}</span><input type="range" id="set-${k}" min="10" max="90" step="5" value="${S.set[k]}" data-s="${k}"><b>${S.set[k]}%</b></label>`).join('')}</div>
  <div class="card"><h2>重新开始</h2><p class="note">删除这个角色，从头再来。删除前会先存一份快照。</p><button class="btn danger" data-a="wipe">删除角色</button></div></section>`;
}
const SETACT = {
  savenow: async () => { await saveLocal('manual'); await saveCloud(); S.lastBackup = Date.now(); ON.toast('已保存'); render(); },
  export: () => { $('#code').value = exportCode(); S.lastBackup = Date.now(); hideBanner(); },
  copy: async () => { const t = $('#code'); if (!t.value) t.value = exportCode(); try { await navigator.clipboard.writeText(t.value); ON.toast('已复制存档码'); S.lastBackup = Date.now(); hideBanner(); } catch (e) { t.select(); ON.toast('复制被浏览器拦住了，请手动全选复制'); } },
  dl: async () => {
    try { const d = await window.claude.use('downloads'); if (!d) throw 0; await d.save({ filename: `余烬之旅-${esc(S.name)}-${localDay()}.txt`, data: exportCode() }); S.lastBackup = Date.now(); hideBanner(); }
    catch (e) { ON.toast('这里不能下载文件，请用「复制」备份存档码'); }
  },
  import: () => {
    let rec; try { rec = importCode($('#code').value); } catch (e) { return ON.toast(e.message); }
    modal(`<h2>导入这个存档？</h2><p>${esc(rec.name)} · ${rec.lv} 级 · ${new Date(rec.t).toLocaleString('zh-CN')}</p><p class="note">当前进度会被替换，但会先存一份快照。</p><div class="row"><button class="btn" data-m="ok">导入</button><button class="btn ghost" data-m="no">取消</button></div>`,
      async v => { if (v !== 'ok') return; await idbPut('day-' + localDay() + '-导入前', pack()); S = null; adoptSave(rec, '存档已导入'); SNAPS = null; });
  },
  restore: async k => {
    const r = await idbGet(k); if (!valid(r)) return ON.toast('这份快照读不出来');
    modal(`<h2>回到 ${esc(k.slice(4))}？</h2><p>${esc(r.name)} · ${r.lv} 级</p><p class="note">当前进度会先存一份快照。</p><div class="row"><button class="btn" data-m="ok">回到这一天</button><button class="btn ghost" data-m="no">取消</button></div>`,
      async v => { if (v !== 'ok') return; await idbPut('day-' + localDay() + '-回滚前', pack()); adoptSave(r, '已回到 ' + k.slice(4)); SNAPS = null; });
  },
  wipe: () => modal(`<h2>确定删除角色？</h2><p class="note">删除后回到建角色页面。可以在每日快照里找回。</p><div class="row"><button class="btn danger" data-m="ok">删除</button><button class="btn ghost" data-m="no">取消</button></div>`,
    async v => { if (v !== 'ok') return; await idbPut('day-' + localDay() + '-删除前', pack()); for (let i = 0; i < 3; i++) await idbDel('slot' + i); try { localStorage.removeItem('ember-journey-save'); } catch (e) { } if (SAVE.cloud) { try { await SAVE.cloud.doc(`data/users/${SAVE.uid}/main`).delete(); } catch (e) { } } S = null; showCreate(); }),
};
document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.s; if (k && S) { S.set[k] = +e.target.value; e.target.nextElementSibling.textContent = e.target.value + '%'; } });

// ----- 弹窗 -----
function modal(html, cb) {
  const m = $('#modal'); m.innerHTML = `<div class="box">${html}</div>`; m.hidden = false;
  m.onclick = e => { const b = e.target.closest('[data-m]'); if (!b && e.target !== m) return; m.hidden = true; m.onclick = null; cb && cb(b ? b.dataset.m : null); };
}
function showOffline(r, after) {
  const h = Math.floor(r.real / 3600e3), mi = Math.round(r.real % 3600e3 / 60000);
  const xs = Object.entries(r.xp).map(([k, v]) => `<li>${k === 'char' ? '角色' : SKILLS[k].n} +${fmt(v)} 经验${r.lv[k] ? `（升到 ${r.lv[k]} 级）` : ''}</li>`).join('');
  const got = Object.entries(r.got).map(([k, v]) => `${k}×${fmt(v)}`).join('、'), used = Object.entries(r.used).map(([k, v]) => `${k}×${fmt(v)}`).join('、');
  modal(`<h2>离线了 ${h ? h + ' 小时 ' : ''}${mi} 分钟</h2><p class="note">按 70% 效率结算，最多 12 小时。离线时在做：${esc(r.act)}。</p>
  ${r.kills ? `<p>打倒 ${fmt(r.kills)} 只怪，获得 ${fmt(r.gold)} 金币${r.deaths ? `，倒下 ${r.deaths} 次` : ''}。</p>` : ''}
  <ul>${xs || '<li>没有获得经验</li>'}</ul>${got ? `<p><b>获得：</b>${got}</p>` : ''}${used ? `<p><b>消耗：</b>${used}</p>` : ''}${r.stopped ? '<p class="note">中途因为材料不够或背包满了停下了。</p>' : ''}
  <div class="row"><button class="btn" data-m="ok">好的</button></div>`, () => after && setTimeout(after, 50));
}
function hideBanner() { const b = $('#banner'); if (b) b.hidden = true; }
function checkBanner() {
  const b = $('#banner'); if (!b || !S) return;
  const need = Date.now() - (S.lastBackup || 0) > 3 * 86400e3;
  b.hidden = !!SAVE.cloud;
  if (!SAVE.cloud) b.querySelector('span').textContent = need ? '已经 3 天没备份了，清除浏览器数据会丢失存档。' : '云存档没有连接，存档只在这个浏览器里。';
}

// ----- 建角色 -----
function showCreate() {
  $('#app').hidden = true; $('#create').hidden = false;
  $('#create').innerHTML = `<div class="cbox"><h1>余烬之旅</h1><p><span class="srv">${SERVER_TAG} · v${GAME_VER}</span></p><p>一款文字放置 RPG。选一个职业，起个名字，开始挂机。</p>
  <label for="nm">角色名</label><input id="nm" maxlength="12" placeholder="例如：灰烬旅人" autocomplete="off">
  <div class="cls">${Object.entries(CLASSES).map(([k, c]) => `<button class="clsb" data-c="${k}"><b>${c.n}</b><small>${TYPEN[c.type]} · ${c.armor}</small><p>${c.trait}</p></button>`).join('')}</div>
  <p class="note">职业建好后不能更换。存档自动保存在浏览器里，用 Claude 账号打开时还会同步到云端。</p></div>`;
  $('#create').onclick = e => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    const name = ($('#nm').value || '').trim() || '无名旅人';
    startChar(name.slice(0, 12), b.dataset.c);
    saveLocal('new'); saveCloud(); showGame(); render();
  };
}
function showGame() { $('#create').hidden = true; $('#app').hidden = false; checkBanner(); }

// ----- 主循环 -----
let lastTick = Date.now();
function tick() {
  const now = Date.now();
  let dt = (now - lastTick) / 1000; lastTick = now; CLOCK = now;
  if (!S) return;
  if (dt > 60) { const r = offline(dt * 1000); if (r) showOffline(r); render(); dt = 0; }
  while (dt > 0) { const d = Math.min(0.1, dt); step(d); dt -= d; }
  if (now - (tick.dq || 0) > 5000) { tick.dq = now; checkDaily(); }
  if (S._v !== renderedV && !pressing && PAGE !== 'cheat' && PAGE !== 'dummy' && now - lastRender > 400) render();
  if (!document.hidden) live();
  if (now - SAVE.lastLocal > 10000) saveLocal('auto');
  if (SAVE.cloud && now - SAVE.lastCloud > 120000) saveCloud();
}
document.addEventListener('visibilitychange', () => { if (document.hidden && S) { saveLocal('hide'); saveCloud(); } else { tick(); } });
window.addEventListener('pagehide', () => { if (S) { try { localStorage.setItem('ember-journey-save', JSON.stringify(pack())); } catch (e) { } saveLocal('hide'); saveCloud(); } });

async function boot() {
  SAVE.idb = await idbOpen();
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }
  try { window.claude && window.claude.hot && window.claude.hot.snapshot && window.claude.hot.snapshot(() => ({ save: S ? pack() : null })); } catch (e) { }
  const rec = await loadLocal();
  if (rec) {
    S = unpack(rec); S._v = 0; resetFight(); showGame();
    const r = offline(Date.now() - S.t); render(); if (r) showOffline(r, showNotes); else setTimeout(showNotes, 300);
    log(`欢迎回来，${S.name}。`, 'sys');

  } else showCreate();
  lastTick = Date.now();
  setInterval(tick, 100);
  setInterval(checkBanner, 60000);
  cloudInit();
}
