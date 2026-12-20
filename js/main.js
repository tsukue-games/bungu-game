/* =====================================================================
   main.js … 画面の切りかえ・ボタン操作・描画をまとめるファイル
   ルールの計算は engine.js にまかせ、ここは「見せる」「受け取る」だけ。
   ===================================================================== */

const $ = id => document.getElementById(id);
const unitMap = new Map(UNITS.map(u => [u.id, u])), unitOf = id => unitMap.get(id);

/* ---------- セーブデータ（ブラウザの localStorage に保存） ---------- */
const SAVE_KEY = 'bungu-sensen-v2', OLD_KEY = 'bungu-sensen-v1';
const newSave = () => ({ cleared: 0, stickers: 0, levels: {}, owned: [], team: [], pulls: 0, foe: 1, allEvents: false, gachaEvent: '',
  sup: 0,                                              // 超スーパー激ムズコースの進み
  rainbow: 0,                                          // 虹色チケット。運営からだけ届き、虹色のひきだしを引くのに使う
  rebel: 0, holy: 0,                                   // 神への反逆編と、聖夜の破壊神の進み（rebel.js）
  digi: 0,                                             // 「挑めデジタルの世界」の進み（digital.js）
  tapedg: 0,                                           // 「色がない世界の文房具の世界へ」の進み（tape.js）
  godForm: 0, godSkin: false,                          // 破壊の神の姿（1=反乱した破壊神）と、クリスマスの衣装を着ているか
  wait: 0,                                             // 前の版で、章のボスを倒して止まっていたステージ（boss.js の openWaiting が開く）
  giftNo: 0,                                           // 最後に受け取った贈り物の番号（boss.js）
  firstGift: false,                                    // はじめての勝負のごほうび（シール）を、もう受け取ったか
  forms: {},                                           // 第四形態より先に進んだ文具の、姿の番号（3=第四形態）
  story: 0, medals: 0, gold: 0, third: [],             // 授業中ストーリーの進み・進化メダル・第三形態の文具
  up: Object.fromEntries(Object.keys(UPGRADES).map(k => [k, 0])),
  balls: Object.fromEntries(Object.keys(UPGRADES).map(k => [k, 0])),   // 設備ボールのガチャで出た、まだ使っていないボールの数
  items: Object.fromEntries(ITEMS.map(i => [i.id, 1])) });   // アイテムは最初に1つずつもらえる
function readSave(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
function writeSave(key, data) { try { localStorage.setItem(key, JSON.stringify(data)); return true; } catch (e) { return false; } }
const store = () => savePlayer();                    // 自動セーブ。だれの記録かは account.js が見分ける
/* 読み込んだ記録を点検する。こわれた値や知らない文具は捨てる */
function cleanSave(raw) {
  const s = newSave(), num = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v)) || 0));
  if (!raw || typeof raw !== 'object') return s;
  const ids = list => [...new Set(Array.isArray(list) ? list : [])].filter(id => unitOf(id));
  s.cleared = num(raw.cleared, STAGES.length);
  s.stickers = num(raw.stickers, 9999999);
  s.rainbow = num(raw.rainbow, 99999);
  s.pulls = num(raw.pulls, 9999999);
  s.giftNo = num(raw.giftNo, 1e12);
  s.sup = num(raw.sup, SUPER.length);
  s.rebel = num(raw.rebel, REBEL.length); s.holy = num(raw.holy, HOLY.length); s.digi = num(raw.digi, DIGI.length); s.tapedg = num(raw.tapedg, TAPEDG.length);
  s.godForm = s.rebel >= REBEL.length && raw.godForm === 1 ? 1 : 0; s.godSkin = s.holy >= HOLY.length && raw.godSkin === true;
  if (raw.wait === s.cleared + 1 && s.cleared % 5 === 4) s.wait = raw.wait;
  for (const u of UNITS) { const lv = num((raw.levels || {})[u.id], RULES.maxLevel); if (lv > 1) s.levels[u.id] = lv; }
  s.owned = ids(raw.owned); s.team = ids(raw.team);
  s.story = num(raw.story, STORY.length); s.medals = num(raw.medals, 99999); s.gold = num(raw.gold, 99999);
  s.third = ids(raw.third).filter(id => s.owned.includes(id) && (s.levels[id] || 1) >= RULES.thirdLevel);
  for (const id of s.third) { const f = num((raw.forms || {})[id], maxForm(unitOf(id))); if (f > 2) s.forms[id] = f; }
  for (const k in UPGRADES) { s.up[k] = num((raw.up || {})[k], RULES.ballMax); s.balls[k] = num((raw.balls || {})[k], 9999); }
  if (raw.items) for (const i of ITEMS) if (i.id in raw.items) s.items[i.id] = num(raw.items[i.id], RULES.itemMax);   // 新しく増えたアイテムは1つもらえる
  // 敵の強さは、もう選べない（全員「むずかしい」。RULES.hardFoe）。前に選んでいた倍率は使わない
  s.allEvents = raw.allEvents === true;
  if (GACHA_EVENTS.some(e => e.id === raw.gachaEvent)) s.gachaEvent = raw.gachaEvent;
  // はじめての勝負のごほうび：この版より前から遊んでいる人（何か進んでいる人）は、もう勝負をしたので、もらわない
  s.firstGift = raw.firstGift === true || !!(s.cleared || s.stickers || s.pulls || s.story || s.sup || s.rebel || s.holy || s.digi || s.tapedg);
  return s;
}
/* ステージで仲間になる文具を加え、編成の空きをうめる */
function tidySave() {
  for (const u of UNITS) if (!u.drawer && u.unlock <= save.cleared && !save.owned.includes(u.id)) joinUnit(u.id);
  if (save.sup >= SUPER.length) for (const u of UNITS) if (isSecret(u) && !save.owned.includes(u.id)) joinUnit(u.id);   // 激ムズコース完全クリアのごほうび
  for (const u of UNITS) if (u.course && save[u.course] >= ROUTE_STAGES[u.course].length && !save.owned.includes(u.id)) joinUnit(u.id);   // コース完全クリアのごほうび
  save.team = save.team.filter(id => save.owned.includes(id)).slice(0, RULES.teamSize);
  if (!save.team.length) save.team = save.owned.slice(0, RULES.teamSize);
}
function isSecret(u) { return u.drawer === 8; }
const ROUTE_STAGES = { digi: DIGI, tapedg: TAPEDG };                   // ごほうびの文具がいるコース（UNITS の course）
function joinUnit(id) {
  save.owned.push(id);
  if (save.team.length < RULES.teamSize) save.team.push(id);
}
let save = newSave();                                  // パスワードで入ると、その人の記録に入れかわる
tidySave();
/* 破壊の神は、第2章「床の大平原」をクリアした人のところに、いつもいる */
const hasGod = () => save.cleared >= GOD.stage;
/* 破壊の神の、いまの姿（絵の名前・名前・ダメージ）。反乱した破壊神への進化と、衣装で変わる */
const godNow = () => { const r = save.godForm === 1; return { rebel: r, id: save.godSkin ? (r ? 'hanranxmas' : 'hakaixmas') : r ? GOD.rebel.id : GOD.id, name: r ? GOD.rebel.name : GOD.name, damage: r ? GOD.rebel.damage : GOD.damage, note: r ? GOD.rebel.note : GOD.note }; };
const canRebel = () => save.rebel >= REBEL.length && save.godForm !== 1;
const hasSkin = () => save.holy >= HOLY.length;
const levelOf = id => save.levels[id] || 1;
/* いまの姿の番号。0=はじめの姿 1=第二形態 2=第三形態 3=第四形態 … */
const formOf = id => save.third.includes(id) ? save.forms[id] || 2 : levelOf(id) >= RULES.evoLevel ? 1 : 0;
const nameOf = u => formName(u, formOf(u.id));
const defOf = u => formDef(u, formOf(u.id));   // いまの姿の能力

/* ---------- 画面の切りかえ ---------- */
let duel = null;                                       // 2人対戦の最中なら、その情報（duel.js）
function show(name) {
  if (duel && name !== 'battle') leaveDuel();
  const kicked = name !== 'battle' && player.kicked;
  if (kicked) name = 'title';
  for (const s of ['title', 'prep', 'battle']) $(s).hidden = s !== name;
  if (name !== 'battle') { battle = null; Sound.playSong('map'); }
  if (name === 'prep') openTab('stage');
  if (name === 'title') labelStart();
  if (kicked) { forget(); openEnter(false, kicked); }
}
function labelStart() {
  $('btnStart').textContent = !player.id ? 'パスワードで入る' : save.cleared || save.pulls || save.stickers ? 'つづきから' : 'はじめる';
  $('btnNew').hidden = !!player.id;
  for (const id of ['btnLeave', 'titleSave']) $(id).hidden = !player.id;
}
let picked = 0, tab = 'stage';
function openTab(name) {
  tab = name;
  for (const t of ['stage', 'team', 'shop', 'drawer', 'duel']) $('tab-' + t).hidden = t !== name;
  document.querySelectorAll('#tabs button').forEach(b => b.dataset.tab === name ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (name === 'stage') goFront();
  if (name === 'drawer') $('pulled').replaceChildren();
  renderPrep();
}
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => openTab(b.dataset.tab));

/* 部品を作る小さな道具 */
function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}
function button(label, fn, cls) { const b = el('button', cls, label); b.onclick = fn; return b; }
function icon(id, evo, mono) {   // mono：白黒にする（色がない世界の敵）
  const c = document.createElement('canvas');
  c.width = c.height = 150;
  if (!eye || spriteCache.has(spriteKey(id, 0, evo, mono))) drawIcon(c, id, evo, mono);
  else { c.pic = [id, evo, mono]; eye.observe(c); }           // 文具が600体以上いるので、画面に入ってから描く
  return c;
}
const eye = !window.IntersectionObserver ? null : new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) { eye.unobserve(e.target); drawIcon(e.target, ...e.target.pic); } }, { rootMargin: '150px' });

/* 属性の札。only を渡すと、そこに無い属性をうすく表示する */
const typeTag = (list, only) => !list || !list.length ? '' : list.length === ALL.length ? '<span class="tag" style="background:#b3261e">すべての属性</span>'
  : list.map(t => `<span class="tag${only && !only.includes(t) ? ' off' : ''}" style="background:${TYPES[t].color}">${TYPES[t].name}</span>`).join(' ');
const affinityHtml = (u, only) => [u.strong.length && 'とくい ' + typeTag(u.strong, only), u.guard.length && 'ガード ' + typeTag(u.guard, only)].filter(Boolean).join('　');
/* 専用効果の説明 */
const specialHtml = u => !u.special ? '' : `<div class="sp">★ <b>${u.special.name}</b>　${typeTag([u.special.type])} だけに効く<br>${SPECIAL_TEXT[u.special.kind](u.special.value)}</div>`;
const rankOf = u => u.event ? 5 : u.drawer || 1;
const isLimited = u => u.drawer === 6 && !u.course;   // ガチャに出る限定キャラ（コースのごほうびは入らない）
const isStar = u => u.drawer >= 6;                     // 限定と伝説レア。登場の演出や光り方が、とくべつ
/* いま開かれているガチャのイベント（全員イベント、管理者モードで選んだもの、日付の順に優先） */
const gachaEventNow = () => worldGacha() || GACHA_EVENTS.find(e => e.id === save.gachaEvent) || gachaEventOn(new Date());
/* いまガチャに出る限定キャラ（管理者モードの「全イベント」か、限定まつりで全員） */
const limitedNow = () => UNITS.filter(u => u.months && (save.allEvents || isLimited(u) && (gachaEventNow() || {}).allLimited || u.season && worldSeason({ id: u.season }) || u.months.includes(new Date().getMonth() + 1)));
/* いまガチャに出る伝説レア。季節限定のものは、その季節だけ */
const legendsNow = () => { const now = limitedNow(); return UNITS.filter(u => u.drawer === 7 && !u.course && (!u.months || now.includes(u))); };   // コースのごほうびの伝説レアは、ガチャに出ない
const ratesNow = () => gachaRates(GACHAS[gachaNo], gachaEventNow(), legendsNow().length);
/* 高すぎて、設備の「ノート」を上げないと呼べない文具の、必要なLv（0 なら、いらない） */
const deskNoteFor = cost => Math.max(0, Math.ceil((cost / RULES.ideaMax[RULES.ideaMax.length - 1] - 1) / UPGRADES.note.step));
const noteFor = cost => RULES.ideaMax.findIndex(m => m >= cost) + 1;   // その値段を払うのに必要なノートのLv

function renderPrep() {
  $('stickers').textContent = save.stickers;
  ({ stage: renderStages, team: renderTeam, shop: renderShop, drawer: renderDrawer, duel: renderDuel })[tab]();
}

/* ---------- ステージの地図 ---------- */
/* 冒険は5つ。進み具合は別々に記録する（key は save の中の名前、per は1章のステージ数、
   hp はペン立ての体力を決める数、open は遊べる条件、note はボタンの小さな説明） */
const TAPE_OPEN = 20;                                  // 「色がない世界の文房具の世界へ」が開くステージ
const DESK_END = 50; // デジタルの世界が開くステージ（図かんの旅のもとの最後。地上編・地中編はこのあとに足した）
const ROUTES = {
  main:  { name: '図かんの旅', key: 'cleared', stages: STAGES, chapters: CHAPTERS, per: 5, nodes: [[10, 68], [30, 44], [50, 70], [69, 44], [88, 60]], hp: i => i, note: () => '' },
  story: { name: '授業中ストーリー', key: 'story', stages: STORY, chapters: STORY_CHAPTERS, per: 3, nodes: [[17, 66], [50, 42], [83, 62]], hp: i => i * 2.5, note: () => '・進化メダルがもらえる' },
  rebel: { name: '神への反逆編', key: 'rebel', stages: REBEL, chapters: REBEL_CHAPTERS, per: 5, nodes: [[10, 44], [30, 70], [50, 42], [70, 70], [89, 44]], hp: i => 20 + i * 1.5, open: hasGod, end: REBEL_END, note: () => hasGod() ? '・全部クリアで破壊の神が進化' : `・ステージ${GOD.stage}クリアで開く` },
  super: { name: '超スーパー激ムズコース', key: 'sup', stages: SUPER, chapters: SUPER_CHAPTERS, per: 7, nodes: [[8, 70], [22, 42], [36, 70], [50, 42], [64, 70], [78, 42], [92, 66]], hp: () => DESK_END, note: () => `・1回だけ挑戦できる・シール${SUPER[Math.min(save.sup, SUPER.length - 1)].reward}枚` },
  digi:  { name: '文房具はもういらない！？挑めデジタルの世界', key: 'digi', stages: DIGI, chapters: DIGI_CHAPTERS, per: 5, nodes: [[10, 66], [30, 42], [50, 68], [70, 42], [89, 62]], hp: i => DESK_END + i * 2, open: () => save.cleared >= DESK_END, end: DIGI_END, note: () => save.cleared < DESK_END ? `・ステージ${DESK_END}クリアで開く` : save.owned.includes('tablet') ? '・むずかしさ★10' : '・むずかしさ★10・全部クリアで限定キャラ' },
  tapedg: { name: '色がない世界の文房具の世界へ', key: 'tapedg', stages: TAPEDG, chapters: TAPE_CHAPTERS, per: 5, nodes: [[10, 64], [30, 40], [50, 66], [70, 40], [89, 60]], hp: i => TAPE_OPEN + i * 2, open: () => save.cleared >= TAPE_OPEN, end: TAPE_END, note: () => save.cleared < TAPE_OPEN ? `・ステージ${TAPE_OPEN}クリアで開く` : save.owned.includes('nijitape') ? '・むずかしさ★5' : '・むずかしさ★5・全部クリアで伝説レア' },
  holy:  { name: '聖夜の破壊神', key: 'holy', stages: HOLY, chapters: HOLY_CHAPTERS, per: 5, nodes: [[10, 66], [30, 42], [50, 68], [70, 42], [89, 60]], hp: i => 8 + i * 3, open: () => openEvents().some(e => e.id === 'xmas'), end: HOLY_END, note: () => hasSkin() ? '・クリスマスのイベント' : '・クリスマスのイベント・全部クリアで破壊の神の衣装がもらえる' }
};
const routeOpen = k => !ROUTES[k].open || ROUTES[k].open();
let route = 'main';                                    // 地図に出している冒険
let chapterNo = 0;                                     // 地図に出している章
/* まだクリアしていない、いちばん先のステージを選ぶ */
function goFront() { if (!routeOpen(route)) route = 'main'; const R = ROUTES[route]; picked = Math.min(save[R.key], R.stages.length - 1); chapterNo = Math.floor(picked / R.per); pickedEvent = null; }
function routeTabs() {
  const box = el('div', 'routes');
  for (const k in ROUTES) {
    if (k === 'holy' && !routeOpen(k)) continue;        // 季節のコースは、開いているときだけ出す
    const R = ROUTES[k], b = button(`<strong>${R.name}</strong><small>${save[R.key]} / ${R.stages.length} クリア${R.note()}</small>`, () => { route = k; goFront(); renderStages(); }, k);
    b.setAttribute('aria-pressed', k === route); b.disabled = !routeOpen(k);
    box.append(b);
  }
  return box;
}
/* 進化メダルのもらえる数。2回目からは少なめ。金のメダルは確率で出る */
const medalFor = i => i < save.story ? { medal: Math.ceil(STORY[i].medal / 3), gold: 0, maybe: STORY[i].gold } : { medal: STORY[i].medal, gold: STORY[i].gold, maybe: 0 };
/* 出撃。お話のあるステージは、初めてのときだけ先にお話を見せる */
function sortie(i, from) {
  const R = ROUTES[from], talk = R.stages[i].talk;
  if (talk && i >= save[R.key]) openTalk(talk, () => startBattle(i, null, from));
  else startBattle(i, null, from);
}
function renderStages() {
  if (!routeOpen(route)) goFront();                    // 季節のコースが終わったとき
  const R = ROUTES[route], { stages, chapters, per, nodes } = R, cleared = save[R.key], story = route === 'story', sup = route === 'super';
  const tabs = el('div', 'chapterTabs' + (story ? ' six' : chapters.length === 4 ? ' four' : chapters.length > 10 ? ' seven' : '')); tabs.hidden = chapters.length < 2;
  chapters.forEach((c, i) => {
    const b = button(`${c.name.replace('　', '<br>')}`, () => { chapterNo = i; pickedEvent = null; if (i * per <= cleared) picked = Math.min(cleared, i * per + per - 1); renderStages(); });
    b.style.setProperty('--c', c.color); b.setAttribute('aria-pressed', i === chapterNo);
    if (i * per > cleared) b.classList.add('shut');
    tabs.append(b);
  });
  const lead = story ? [el('p', 'storyLead', `授業中も、机の上では戦いが始まっている。先生に見つからないように進もう！<br>${medalHtml()}`)] : sup ? [el('p', 'superLead', '<b>いちばん強い文具をそろえた人だけが挑める、7つのコース。</b><br>クリアしたコースは、もう一度できない。「特攻！ランドセルカッター！」の「最後のボスを数発で倒す」力も、ここのボスには効かない。<br><b>7コースすべてクリアすると、化け物級の「秘伝レア」が仲間になる！</b>' + (player.boss ? '<br>（運営のアカウントは、クリアしたコースももう一度できます。2回目からは、ごほうびはありません）' : ''))] : R.end ? [skyLead(route)] : openEvents().map(eventBanner);
  $('chapters').replaceChildren(routeTabs(), ...worldBanner(), ...lead, tabs, ...chapters.map((c, ci) => {
    if (ci !== chapterNo) return '';
    const box = el('div', 'chapter' + (ci * per > cleared ? ' shut' : ''),
      `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${nodes.map(n => n.join()).join(' ')}" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="3" stroke-dasharray="7 7" vector-effect="non-scaling-stroke"/></svg><h3>${c.name}</h3>`);
    box.style.background = c.color;
    if (ci * per > cleared) box.append(el('p', 'shutNote', `ステージ${ci * per}をクリアすると開きます`));
    nodes.forEach(([x, y], i) => {
      const n = ci * per + i, b = button(n + 1, () => { picked = n; pickedEvent = null; renderStages(); });
      b.disabled = n > cleared || sup && n < cleared && !player.boss;   // 運営は、クリアした激ムズコースももう一度できる
      b.style.left = x + '%'; b.style.top = y + '%';
      if (n < cleared) b.classList.add('done');
      if (i === per - 1) b.classList.add('boss');
      b.setAttribute('aria-pressed', n === picked && !pickedEvent);
      b.setAttribute('aria-label', `ステージ${n + 1}${n < cleared && sup && b.disabled ? '（クリア済み）' : b.disabled ? '（まだ行けません）' : ' ' + stages[n].name}`);
      box.append(b);
    });
    return box;
  }), ...(route === 'main' && (chapterNo + 1) * per === GOD.stage ? [godHint()] : []));
  if (pickedEvent) return renderEvent(pickedEvent);
  if (sup && cleared >= stages.length && !player.boss) return $('stageInfo').replaceChildren(el('h2', '', '7コースすべてクリア！'), el('p', '', 'おめでとう！ もう、この机によごれはいない。'));
  const s = stages[picked], done = picked < cleared, foes = foesBox(s), m = story && medalFor(picked);
  $('stageInfo').replaceChildren(
    el('h2', '', `${picked + 1}. ${s.name}`),
    el('p', '', s.tip),
    el('p', 'note', `ごほうび：シール${stickerFor(picked, route)}枚${m ? `、はなまるメダル${m.medal}枚${m.gold ? `、金のメダル${m.gold}枚` : ''}${m.maybe ? `、金のメダル${m.maybe}枚（${percent(RULES.goldAgain)}の確率）` : ''}` : ''}${done ? '（クリア済み）' : ''}`),
    ...(save.foe > 1 ? [el('p', 'foeNote', `敵の強さ：${foeName()}（${save.foe}倍）　シールも${save.foe}倍`)] : []),
    foes, button('出撃', () => sortie(picked, route), 'primary'), ...(s.talk ? [button('お話を読む', () => openTalk(s.talk, () => {}))] : []), ...((story || R.end) && cleared >= stages.length ? [button('エンディングを見る', () => openTalk(story ? STORY_END : R.end, () => {}))] : []), teamBox(s));
}
/* 神への反逆編・聖夜の破壊神の、地図の上に出す説明 */
function skyLead(k) {
  const box = el('div', 'skyLead ' + k), text = el('div');
  if (k === 'rebel') {
    box.append(icon(save.godForm === 1 ? godNow().id : GOD.rebel.id), text);
    text.innerHTML = `<b>古い文房具を捨てようとする神々に、破壊の神がそむいた。</b><br>${REBEL.length}ステージをすべてクリアすると、破壊の神を「${GOD.rebel.name}」に進化できる。シール${GOD.cost}枚のまま、画面の敵全員に${bigNum(GOD.rebel.damage)}ダメージ！`;
    if (canRebel()) text.append(button(`「${GOD.rebel.name}」に進化する`, evolveGod, 'primary'));
    else if (save.godForm === 1) text.append(el('p', '', '進化ずみ。戦闘中の空で、あなたを待っている。'));
  } else if (k === 'digi') {
    const u = unitOf('tablet'), has = save.owned.includes(u.id);
    box.append(icon(u.id, has ? formOf(u.id) : 0), text);
    text.innerHTML = `<b>「文房具は、もういらない」…デジタルの世界の帝王が、机にせめてきた！</b><br>むずかしさ★10。超スーパー激ムズコースより強い敵ばかり。${DIGI.length}ステージすべてクリアすると、限定キャラ「${u.name}」が仲間になる（ガチャには出ない）。<br>遠くまでとどくフラッシュライトで攻撃。戦場にいるときに、もう一度カードを押すと大爆発して、周りの敵に${bigNum(u.blast)}ダメージ！（自分はやられる）${has ? '<br><b>仲間になっている！</b>' : ''}`;
  } else if (k === 'tapedg') {
    const u = unitOf('nijitape'), has = save.owned.includes(u.id);
    box.append(icon(u.id, has ? formOf(u.id) : 0), text);
    text.innerHTML = `<b>机の引き出しのおくに、色がない世界が！ 白と黒だけのテープ台が、とじこめられている。</b><br>むずかしさ★5。${TAPEDG.length}ステージすべてクリアすると、伝説レア「${u.name}」が仲間になる（ガチャには出ない）。<br>はじめてプレイヤーが作ったキャラ。基地から動かずに、戦場のずっと先までセロハンテープをのばして、敵をぐるぐる巻きにする。基地で足ぶみしているあいだは、一歩ごとに仲間の体力を${u.stepHeal}回復する。戦場にいるときに、もう一度カードを押すと、テープを全部出しきって、いちばん体力の多い敵に${bigNum(u.blast)}ダメージ！（テープ台はいなくなる）${has ? '<br><b>仲間になっている！</b>' : ''}`;
  } else {
    box.append(icon(save.godForm === 1 ? 'hanranxmas' : 'hakaixmas'), text);
    text.innerHTML = `<b>クリスマスのイベント！ うばわれたプレゼントを取りかえそう。</b><br>${HOLY.length}ステージをすべてクリアすると、破壊の神の「${GOD.skin}」がもらえる。${hasGod() ? '' : `（破壊の神は、ステージ${GOD.stage}のクリアで仲間になる）`}`;
    if (hasSkin()) text.append(skinPick());
  }
  return box;
}
/* 衣装を着がえるボタン */
function skinPick() {
  const row = el('div', 'row skinPick');
  for (const [on, name] of [[false, 'いつもの姿'], [true, GOD.skin]]) { const b = button(name, () => { save.godSkin = on; store(); Sound.play('note'); renderPrep(); }); b.setAttribute('aria-pressed', save.godSkin === on); row.append(b); }
  return row;
}
/* 破壊の神を、反乱した破壊神に進化させる */
function evolveGod() {
  if (!canRebel()) return;
  save.godForm = 1; store(); Sound.start(); Sound.play('win');
  if (battle) show('prep'); else renderPrep();
  openTalk(REBEL_BORN, () => {});
}
/* 神への反逆編・聖夜の破壊神のクリア */
function endSky() {
  const k = playing, R = ROUTES[k], i = stageNo, first = i >= save[R.key], got = stickerFor(i, k), last = i + 1 >= R.stages.length, home = ['作戦ノートへ', () => show('prep')];
  save.stickers += got;
  if (first) save[R.key] = i + 1;
  let text = `シールを${got}枚もらった！`;
  if (first && !last && (i + 1) % R.per === 0) text += `\n「${R.chapters[(i + 1) / R.per].name.replace('　', ' ')}」が始まる！`;
  if (first && last && k === 'rebel') text += `\n神への反逆編、${R.stages.length}ステージすべてクリア！\n破壊の神を「${GOD.rebel.name}」に進化できるようになった！`;
  if (first && last && k === 'digi') { const u = unitOf('tablet'), had = save.owned.includes(u.id); tidySave(); text += `\n「${R.name}」${R.stages.length}ステージすべてクリア！${had ? '' : `\n限定キャラ「${u.name}」が仲間になった！\n戦場にいるときに、もう一度カードを押すと大爆発！`}`; }
  if (first && last && k === 'tapedg') { const u = unitOf('nijitape'), had = save.owned.includes(u.id); tidySave(); text += `\n「${R.name}」${R.stages.length}ステージすべてクリア！${had ? '' : `\n伝説レア「${u.name}」が仲間になった！\nはじめてプレイヤーが作ったキャラだよ！`}`; }
  if (first && last && k === 'holy') { save.godSkin = true; text += `\n破壊の神の「${GOD.skin}」をもらった！${hasGod() ? '\nもう着ている。「編成・強化」の文具ずかんで、いつでも着がえられる。' : `\nステージ${GOD.stage}をクリアして破壊の神を仲間にすると、着た姿で来てくれる。`}`; }
  store();
  const done = () => popup(last && first ? ({ rebel: '反逆、成功！！', digi: 'デジタルの世界、制覇！！', tapedg: '色がない世界、とっぱ！！' }[k] || 'メリークリスマス！') : 'きれいになった！', text, [...(last ? [] : [['次のステージ', () => sortie(i + 1, k)]]), ...(k === 'rebel' && canRebel() ? [['進化させる', evolveGod]] : []), home]);
  if (last && first) openTalk(k === 'digi' ? [...R.end, ...DIGI_BORN] : k === 'tapedg' ? [...R.end, ...TAPE_BORN] : R.end, done); else done();
  if ($('talk').open) $('talk').onclose = () => { $('talk').onclose = null; done(); };   // Esc キーで閉じても、結果は見せる
}
/* 第2章の地図の下に出す、破壊の神のお知らせ */
function godHint() {
  const d = el('div', 'godHint'); d.append(icon(godNow().id), el('p', '', hasGod() ? `<strong>限定キャラ「${godNow().name}」が仲間になっている！</strong><br>戦闘中、空にいるこの姿をタップすると力を貸してくれる。` : `<strong>ステージ${GOD.stage}をクリアすると、限定キャラ「${GOD.name}」が必ず仲間になる！</strong><br>ガチャでは手に入らない。`));
  return d;
}
function foesBox(s) {
  const foes = el('div', 'foes');
  for (const id of new Set([...s.waves.map(w => w.e), ...s.onHalf, ...(s.guest ? [s.guest] : [])])) {
    const e = ENEMIES[id], d = el('div');
    d.append(icon(id, 0, s.theme === 'tapecave'));   // 色がない世界の敵は白黒で見せる
    d.insertAdjacentHTML('beforeend', `${e.name}<br>${typeTag(e.type)}`);
    foes.append(d);
  }
  return foes;
}

/* ---------- 季節のイベント ---------- */
let pickedEvent = null, eventLv = 0;
const openEvents = () => EVENTS.filter(ev => save.allEvents || worldSeason(ev) || ev.months.includes(new Date().getMonth() + 1));
const monthText = ev => ev.months.join('月・') + '月';
function eventBanner(ev) {
  const u = unitOf(ev.unit), b = button('', () => { pickedEvent = ev; renderStages(); }, 'event');
  b.style.background = ev.color;
  b.setAttribute('aria-pressed', pickedEvent === ev);
  b.append(icon(u.id, formOf(u.id)), el('span', '', `<small>季節のイベント（${monthText(ev)}だけ開催）</small><strong>${ev.name}</strong><small>${save.owned.includes(u.id) ? `${nameOf(u)} Lv${levelOf(u.id)} が仲間` : `クリアすると「${u.name}」が仲間に`}</small>`));
  return b;
}
function renderEvent(ev) {
  const u = unitOf(ev.unit), has = save.owned.includes(u.id), L = EVENT_LEVELS[eventLv], s = eventStage(ev, eventLv), pick = el('div', 'levels');
  EVENT_LEVELS.forEach((x, i) => { const b = button(x.name, () => { eventLv = i; renderStages(); }); b.setAttribute('aria-pressed', i === eventLv); pick.append(b); });
  const gain = !has ? `「${u.name}」が仲間になる` : L.up && levelOf(u.id) < RULES.maxLevel ? `${nameOf(u)}のLvが${L.up}上がる` : '';
  const card = el('div', 'member big');
  card.append(icon(u.id, has && formOf(u.id)), el('div', '', `<strong>${has ? nameOf(u) : u.name}</strong><div class="aff">${affinityHtml(u)}</div>${specialHtml(u)}`));
  $('stageInfo').replaceChildren(el('h2', '', ev.name), el('p', '', ev.story), card, pick,
    el('p', 'note', `ごほうび：シール${L.stickers * save.foe * stickerBonus()}枚${gain ? '、' + gain : ''}`),
    ...(save.foe > 1 ? [el('p', 'foeNote', `敵の強さ：${foeName()}（${save.foe}倍）`)] : []),
    foesBox(s), button('イベントに出撃', () => startBattle(stageNo, { ev, lv: eventLv }), 'primary'), teamBox(s));
}
function endEvent() {
  const { ev, lv } = eventNow, L = EVENT_LEVELS[lv], u = unitOf(ev.unit), got = L.stickers * save.foe * stickerBonus();
  save.stickers += got;
  let text = `シールを${got}枚もらった！`;
  if (!save.owned.includes(u.id)) { joinUnit(u.id); text += `\nイベント限定「${u.name}」が仲間になった！`; }
  else if (L.up && levelOf(u.id) < RULES.maxLevel) {
    const before = levelOf(u.id);
    save.levels[u.id] = Math.min(RULES.maxLevel, before + L.up);
    text += `\n${nameOf(u)}がLv${save.levels[u.id]}になった！${before < RULES.evoLevel && formOf(u.id) ? '（進化！）' : ''}`;
  }
  store();
  popup('イベントクリア！', text, [['もう一度', retry], ['作戦ノートへ', () => show('prep')]]);
}

const foeName = () => FOE_MODES.find(m => m.mag === save.foe).name;
/* 出撃メンバーの対応属性。このステージに出る属性だけを、はっきり見せる */
function memberRows(s) {
  const types = [...new Set([...s.waves.map(w => w.e), ...s.onHalf, ...(s.guest ? [s.guest] : [])].flatMap(id => ENEMIES[id].type))];
  return save.team.map(id => {
    const u = defOf(unitOf(id)), row = el('div', 'member');
    row.append(icon(id, formOf(id)), el('div', '', `${nameOf(unitOf(id))}<div class="aff">${affinityHtml(u, types)}${u.special ? ' ★ ' + typeTag([u.special.type], types) : ''}</div>`));
    return row;
  });
}
function teamBox(s) {
  const box = el('div', 'teamBox');
  box.append(el('h3', '', '出撃メンバーの属性'), el('p', 'note', 'ここに出ない属性はうすく表示。★は専用効果'), ...memberRows(s), button('属性表を見る', openTypes));
  return box;
}
const stickerCut = from => from === 'main' || from === 'story' ? RULES.stickerCut : 1;   // 図かんの旅と授業中だけ、シールを減らす
const stickerFor = (i, from) => from === 'super' ? SUPER[i].reward : Math.ceil(ROUTES[from].stages[i].reward / stickerCut(from) / (i < save[ROUTES[from].key] ? 3 : 1)) * save.foe * stickerBonus();

/* ---------- 属性表 ---------- */
let pausedForTypes = false;
function openTypes() {
  // 戦闘中に開いたときは、閉じるまで時間を止める
  pausedForTypes = !!battle && !battle.result && !paused;
  if (pausedForTypes) togglePause();
  const faces = (list, t) => { const d = el('div', 'faces'); const has = x => !x.evo || save.owned.includes(x.id), sorted = [...list].sort((a, b) => has(b) - has(a)), most = 24;   // 仲間を先に、24体まで
    for (const x of sorted.slice(0, most)) { const f = el('div', has(x) ? '' : 'notyet'); f.append(icon(x.id), (x.special && x.special.type === t ? '★' : '') + x.name); d.append(f); } if (sorted.length > most) d.append(el('div', 'rest', `ほか<br>${sorted.length - most}体`)); return d; };
  $('typeRows').replaceChildren(...ALL.map(t => {
    const row = el('section', 'typeRow'), has = k => UNITS.filter(u => u[k].includes(t));
    row.append(el('h3', '', typeTag([t])));
    for (const [label, list] of [['この属性の敵', Object.values(ENEMIES).filter(e => e.type.includes(t))], ['とくいな文具', has('strong')], ['ガードできる文具', has('guard')]]) {
      const c = el('div'); c.append(el('h4', '', label), faces(list, t)); row.append(c);
    }
    return row;
  }));
  // 戦闘中は、いま戦っている味方と敵をいちばん上に出す
  if (battle) {
    const now = el('section', 'nowBattle'), mine = el('div'), foe = el('div'), team = el('div', 'nowTeam');
    team.append(...memberRows(battle.stage));
    mine.append(el('h3', '', 'この戦いの味方'), team); foe.append(el('h3', '', 'この戦いの敵'), foesBox(battle.stage));
    now.append(mine, foe);
    $('typeRows').prepend(now);
  }
  $('types').showModal();
  $('types').scrollTop = 0;
}
$('types').addEventListener('close', () => { if (pausedForTypes && battle && paused) togglePause(); pausedForTypes = false; });
$('typesClose').onclick = () => $('types').close();
document.querySelectorAll('.typeBtn').forEach(b => b.onclick = openTypes);

/* ---------- 編成と強化 ---------- */
let typePick = null, rankPick = 0, ownedOnly = true, findText = '', listMax = 60;   // 文具ずかんの、しぼりこみ
function abilityText(u) {
  const a = [];
  if (u.area) a.push('範囲攻撃');
  if (u.slow) a.push('おそくする');
  if (u.stop) a.push('止める');
  if (u.push) a.push('押し返す');
  if (u.crit) a.push('大当たり');
  if (u.coin) a.push(`ひらめき${u.coin}倍`);
  if (u.heal) a.push('味方を回復');
  if (u.revive) a.push('一度だけ復活');
  if (u.bossKill) a.push(`ボスに${u.bossKill}倍`);
  if (u.lastCut) a.push(`最後のボスを${u.lastCut}発で倒す`);
  if (u.stretch) a.push('刃をのばして遠くも切る');
  if (u.summon) a.push(`${u.summon.every}秒ごとに竜の手下を呼ぶ`);
  if (u.stepHeal) a.push(`足ぶみで仲間を${u.stepHeal}ずつ回復`);
  if (u.blastOne) a.push(`いちばん強い敵に${bigNum(u.blast)}ダメージ`);
  return a.join('・');
}
function toggleTeam(id) {
  const i = save.team.indexOf(id);
  if (i >= 0) { if (save.team.length > 1) save.team.splice(i, 1); }
  else if (save.team.length < RULES.teamSize) save.team.push(id);
  store(); renderTeam();
}
function renderTeam() {
  $('teamCount').textContent = `${save.team.length} / ${RULES.teamSize}（押すと外れます）`;
  $('slots').replaceChildren(...Array.from({ length: RULES.teamSize }, (_, i) => {
    const id = save.team[i];
    if (!id) { const e = button('空き', null, 'empty'); e.disabled = true; return e; }
    const b = button('', () => toggleTeam(id));
    b.append(icon(id, formOf(id)), nameOf(unitOf(id)));
    return b;
  }));
  $('typeFilter').replaceChildren(...[null, ...ALL].map(t => {
    const b = button(t ? TYPES[t].name : 'ぜんぶ', () => { typePick = t; listMax = 60; renderTeam(); });
    b.setAttribute('aria-pressed', typePick === t);
    if (t) b.style.setProperty('--c', TYPES[t].color);
    return b;
  }));
  $('rankFilter').replaceChildren(...[0, 8, 7, 4, 3, 2, 6, 5, 1].map(r => {
    const all = UNITS.filter(u => !r || rankOf(u) === r), b = button(`${r ? RANK[r] : 'ぜんぶ'} <small>${all.filter(u => save.owned.includes(u.id)).length}/${all.length}</small>`, () => { rankPick = r; listMax = 60; renderTeam(); });
    b.setAttribute('aria-pressed', rankPick === r);
    return b;
  }));
  $('evoBar').innerHTML = `${medalHtml()}　<small>進化できる文具：${save.owned.filter(id => evoState(unitOf(id)) === 'ready').length}体</small>`;
  renderUnitList();
}
/* 文具ずかん。数が多いので60体ずつ見せる */
function renderUnitList() {
  const order = [8, 7, 6, 5, 4, 3, 2, 1], word = findText.normalize('NFKC').trim(), has = u => save.owned.includes(u.id);
  const list = UNITS.filter(u => (!rankPick || rankOf(u) === rankPick) && (!ownedOnly || has(u) || isFamous(u)) && (!typePick || defOf(u).strong.includes(typePick) || defOf(u).guard.includes(typePick)) && (!word || (has(u) || isFamous(u)) && nameOf(u).normalize('NFKC').includes(word)))
    .sort((a, b) => order.indexOf(rankOf(a)) - order.indexOf(rankOf(b)) || has(b) - has(a) || levelOf(b.id) - levelOf(a.id));
  const out = []; let r = 0;
  for (const u of list.slice(0, listMax)) { if (rankOf(u) !== r) { r = rankOf(u); out.push(el('h3', '', RANK[r])); } out.push(unitRow(u)); }
  if ((!rankPick || rankPick === 6) && !typePick && (GOD.name + ' ' + godNow().name).includes(word)) out.unshift(el('h3', '', '戦場の空にいる限定キャラ'), godRow());
  if (!out.length) out.push(el('p', 'note', 'あてはまる文具はありません。'));
  if (list.length > listMax) out.push(button(`もっと見る（あと${list.length - listMax}体）`, () => { listMax += 60; renderUnitList(); }, 'more'));
  $('unitList').replaceChildren(...out);
}
$('ownedOnly').onchange = () => { ownedOnly = $('ownedOnly').checked; listMax = 60; renderUnitList(); };
$('findUnit').oninput = () => { findText = $('findUnit').value; listMax = 60; renderUnitList(); };
/* 伝説レアと秘伝は、仲間でなくても、いつもずかんに名前と絵を出す（いることに気づけるように） */
const isFamous = u => u.drawer >= 7 || !!u.course;
/* コースのごほうびの文具の、仲間にする方法 */
const courseHow = u => { const R = Object.values(ROUTES).find(r => r.key === u.course); return `「${R.name}」の${R.stages.length}ステージをすべてクリアすると必ずもらえる。ガチャには出ない（いま ${Math.min(R.stages.length, save[R.key])} / ${R.stages.length}）`; };
/* 長い名前の一覧を、はじめの数体だけにする */
const someNames = list => list.slice(0, 8).map(u => u.name).join('、') + (list.length > 8 ? ` など全${list.length}体` : '');
/* 破壊の神の説明。編成しなくてよいので、ボタンは進化と着がえだけ */
function godRow() {
  const row = el('div', 'unit god' + (hasGod() ? '' : ' famous')), G = godNow();
  row.append(icon(G.id), el('div', '', `<strong>${G.name}</strong> <span class="notYet${hasGod() ? ' ready' : ''}">${hasGod() ? '仲間になっている' : 'まだ仲間でない'}</span>
    <p>${G.note}<br>編成に入れなくても、戦闘中の空にいる。タップしてシール${GOD.cost}枚を払うと、画面の中にいる敵全員に${bigNum(G.damage)}ダメージ。砦には当たらない。2人対戦には出てこない。</p><p class="howGet">${hasGod() ? '編成しなくてよい' : `仲間にするには：ステージ${GOD.stage}（${CHAPTERS[GOD.stage / 5 - 1].name.split('　')[1]}の最後）をクリアすると必ずもらえる。ガチャには出ない`}</p>${G.rebel ? '' : `<p>「神への反逆編」を${REBEL.length}ステージともクリアすると、「${GOD.rebel.name}」（${bigNum(GOD.rebel.damage)}ダメージ）に進化できる。いま ${save.rebel} / ${REBEL.length}</p>`}`));
  const acts = el('div', 'acts');
  if (hasGod() && canRebel()) acts.append(button(`「${GOD.rebel.name}」に進化する`, evolveGod, 'evo ready'));
  if (hasSkin()) acts.append(skinPick());
  if (acts.childNodes.length) row.append(acts);
  return row;
}
function unitRow(u) {
    const has = save.owned.includes(u.id), lv = levelOf(u.id), row = el('div', 'unit' + (has ? '' : isFamous(u) ? ' famous' : ' locked'));
    row.append(icon(u.id, has && formOf(u.id)));
    if (!has && isFamous(u)) {
      row.append(el('div', '', `<strong>${u.name}</strong> <span class="notYet">まだ仲間でない</span>${u.months ? ` <span class="notYet season">${monthText(u)}限定</span>` : ''}<div class="aff">${affinityHtml(u)}</div>
        <p>${u.note}<br>体力 ${bigNum(u.hp)}　攻撃 ${bigNum(u.atk)}　ひらめき ${u.cost}<br>${abilityText(u)}</p><p class="howGet">仲間にするには：${u.course ? courseHow(u) : isSecret(u) ? `超スーパー激ムズコースを7つともクリアすると必ずもらえる。ガチャには出ない（いま ${Math.min(SUPER.length, save.sup)} / ${SUPER.length}）` : `${u.months ? monthText(u) + 'だけ、' : ''}ガチャで出る（10万回に1回）`}</p>`));
      return row;
    }
    if (!has) {
      row.append(el('div', '', `<strong>？？？</strong><p>${u.event ? `イベント「${EVENTS.find(v => v.unit === u.id).name}」（${monthText(EVENTS.find(v => v.unit === u.id))}）でもらえる` : u.drawer ? `ガチャで出る（${RANK[u.drawer]}${isLimited(u) ? '：' + monthText(u) : ''}）` : `ステージ${u.unlock}をクリアすると仲間になる`}</p>`));
      return row;
    }
    const st = evoState(u), form = formOf(u.id), power = powerOf(lv, form >= 2), ab = abilityText(defOf(u));
    row.append(el('div', '', `<strong>${nameOf(u)}　Lv${lv}</strong>${form >= 2 ? ` <span class="thirdMark">${formLabel(form)}</span>` : ''}
      <div class="aff">${affinityHtml(defOf(u))}</div>${specialHtml(u)}
      <p>${u.note}<br>体力 ${bigNum(defOf(u).hp * power)}　攻撃 ${bigNum(defOf(u).atk * power)}　ひらめき ${u.cost}${deskNoteFor(u.cost) ? `<br>設備の「ノート」をLv${deskNoteFor(u.cost)}まで上げると呼べる（いま Lv${save.up.note}）` : ''}${ab ? '<br>' + ab : ''}</p>`));
    const acts = el('div', 'acts'), inTeam = save.team.includes(u.id), max = lv >= RULES.maxLevel;
    const t = button(inTeam ? '編成中' : '編成する', () => toggleTeam(u.id), inTeam ? 'in' : '');
    t.disabled = !inTeam && save.team.length >= RULES.teamSize;
    const up = button(max ? 'Lv最大' : `${lv + 1 === RULES.evoLevel ? 'Lv5で第二形態に' : 'Lvを上げる'}（シール${levelCost(lv)}枚）`, () => {
      save.stickers -= levelCost(lv);
      save.levels[u.id] = lv + 1;
      store(); Sound.play(lv + 1 === RULES.evoLevel ? 'win' : 'note'); renderPrep();
    });
    up.disabled = max || save.stickers < levelCost(lv);
    acts.append(t, up, button('進化', () => openEvolve(u.id), 'evo ' + st));
    row.append(acts);
    return row;
}

/* ---------- 設備とアイテム ---------- */
const percent = n => Math.round(n * 100) + '%';
function upgradeText(k, lv) {
  const u = UPGRADES[k], p = upPower(lv);   // Lv11から先（ボールで上げたぶん）は、半分だけ効く
  if (k === 'cook') return `待ち時間 −${percent(u.step * p)}`;
  if (k === 'rate') return `たまる速さ ＋${percent(u.step * p)}`;
  return `${k === 'note' ? '上限' : '威力'} ＋${percent(u.step * p)}・${k === 'note' ? '値段' : '待ち時間'} −${percent(u.sub * p)}`;
}
/* 設備ボールの絵（CSS でかく丸いボール）。k は UPGRADES の名前 */
function ballEl(k, cls = '') {
  const b = el('i', 'ball ' + cls), [a, c] = UPGRADES[k].color;
  b.style.setProperty('--a', a); b.style.setProperty('--b', c); b.title = UPGRADES[k].ball;
  return b;
}
/* まだボールが要る設備（Lv とボールの数を足しても、ボールの最大Lvにとどかない設備）。ガチャからは、これのボールだけが出る */
const ballKinds = () => Object.keys(UPGRADES).filter(k => save.up[k] + save.balls[k] < RULES.ballMax);
let ballPulling = false;
/* 設備ボールのガチャを n 回引く。まだ要る設備のボールが、同じ確率で出る */
function pullBalls(n) {
  const cost = n === 10 ? RULES.ballCost10 : RULES.ballCost;
  if (ballPulling || save.stickers < cost || !ballKinds().length) return;
  const got = [];
  for (let i = 0; i < n; i++) {
    const kinds = ballKinds();
    if (!kinds.length) break;
    const k = kinds[Math.floor(Math.random() * kinds.length)];
    save.balls[k]++; got.push(k);
  }
  save.stickers -= cost;
  store();                                            // 演出の前に保存
  ballPulling = true; Sound.play('drawer');
  $('stickers').textContent = save.stickers; $('ballPulled').replaceChildren();
  renderShop();
  $('ballMachine').classList.remove('spin'); void $('ballMachine').offsetWidth; $('ballMachine').classList.add('spin');
  setTimeout(() => {
    ballPulling = false;
    $('ballPulled').replaceChildren(...got.map((k, i) => { const d = el('div', 'ballPrize'); d.style.animationDelay = i * 0.08 + 's'; d.append(ballEl(k, 'big'), el('span', '', UPGRADES[k].ball)); return d; }));
    Sound.play('note'); renderShop();
  }, 700);
}
$('btnBall1').onclick = () => pullBalls(1);
$('btnBall10').onclick = () => pullBalls(10);
function renderShop() {
  const kinds = ballKinds();
  if (!$('ballMachine').children.length) $('ballMachine').append(...Object.keys(UPGRADES).map(k => ballEl(k)));
  $('ballNote').innerHTML = `設備ごとに色のちがう、丸いボールが出る。ボール1つで、その設備のLvが1上がる。シールで上げられるのはLv${RULES.maxUpgrade}までだけど、ボールならLv${RULES.maxUpgrade}からでも上げられる（Lv${RULES.ballMax}まで。Lv${RULES.maxUpgrade + 1}から先は、1Lvで半分だけ強くなる）。<br>${kinds.length ? `出るボール：${kinds.map(k => UPGRADES[k].ball).join('・')}（どれも同じ確率）` : `すべての設備が、もっているボールでLv${RULES.ballMax}まで上がる。もう引かなくていい！`}`;
  $('btnBall1').innerHTML = `1回引く（シール${RULES.ballCost}枚）`; $('btnBall10').innerHTML = `10連で引く（シール${RULES.ballCost10}枚）`;
  $('btnBall1').disabled = ballPulling || !kinds.length || save.stickers < RULES.ballCost;
  $('btnBall10').disabled = ballPulling || !kinds.length || save.stickers < RULES.ballCost10;
  $('upList').replaceChildren(...Object.keys(UPGRADES).map(k => {
    const u = UPGRADES[k], lv = save.up[k], max = lv >= RULES.maxUpgrade, top = lv >= RULES.ballMax, n = save.balls[k], row = el('div', 'good');
    const info = el('div', '', `<strong>${u.name}　Lv${lv}</strong><p>${u.note}<br>いま：${upgradeText(k, lv)}${top ? '' : `<br>次：${upgradeText(k, lv + 1)}`}</p>`);
    const have = el('p', 'balls'); have.append(ballEl(k), `${u.ball}：${n}こ`); info.append(have);
    row.append(info);
    const b = button(max ? `シールはLv${RULES.maxUpgrade}まで` : `Lvを上げる<br>シール${upgradeCost(lv)}枚`, () => {
      save.stickers -= upgradeCost(lv); save.up[k]++;
      store(); Sound.play('note'); renderPrep();
    });
    b.disabled = max || save.stickers < upgradeCost(lv);
    const ball = button(top ? 'Lv最大' : `ボールで上げる<br>${u.ball} 1こ`, () => {
      if (save.balls[k] < 1 || save.up[k] >= RULES.ballMax) return;
      save.balls[k]--; save.up[k]++;
      store(); Sound.play('note'); renderPrep();
    }, 'useBall');
    ball.disabled = top || n < 1;
    const acts = el('div', 'upBtns'); acts.append(b, ball);
    row.append(acts);
    return row;
  }));
  $('itemList').replaceChildren(...ITEMS.map(i => {
    const row = el('div', 'good item'), n = save.items[i.id];
    row.append(icon('it_' + i.id), el('div', '', `<strong>${i.name}</strong>　もっている数 ${n}<p>${i.note}</p>`));
    const b = button(`1つ買う<br>シール${i.price}枚`, () => {
      save.stickers -= i.price; save.items[i.id]++;
      store(); Sound.play('summon'); renderPrep();
    });
    b.disabled = n >= RULES.itemMax || save.stickers < i.price;
    row.append(b);
    return row;
  }));
}

/* ---------- ひきだしガチャ ---------- */
let pulling = false, gachaNo = 0;
const price10 = g => Math.round(g.cost10 * (1 - ((gachaEventNow() || {}).off || 0)));
const times10 = () => 10 + ((gachaEventNow() || {}).extra || 0);
const isFree = () => save.pulls === 0 && gachaNo === 0;   // 最初の1回だけ、銅が無料
/* ガチャのイベントの看板 */
function gachaBanner() {
  const e = gachaEventNow(), box = $('gachaEvent');
  box.hidden = !e;
  if (!e) return;
  const now = new Date(), last = Math.min(e.to, new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()), left = last - now.getDate();
  const when = worldGacha() ? `みんなのイベント・${leftText()}` : save.gachaEvent ? '管理者モードで開催中' : `${now.getMonth() + 1}月${e.from}日〜${last}日　${left ? 'あと' + left + '日' : '今日まで'}`;
  const type = pickTypeOn(now);
  box.style.background = e.color;
  box.innerHTML = `<small>ガチャのイベント（${when}）</small><strong>${e.name}</strong><p>${e.text}${e.pick ? `<br>今月の属性：${typeTag([type])}　${UNITS.filter(u => u.drawer === 4 && u.strong.includes(type)).length}体がとくい` : ''}</p>`;
}
function renderDrawer() {
  const G = GACHAS[gachaNo], free = isFree(), e = gachaEventNow(), rate = ratesNow();
  gachaBanner();
  $('gachaRanks').replaceChildren(...GACHAS.map((x, i) => {
    const b = button(`${x.name}<small>1回 ${x.rainbow ? '虹色チケット' : 'シール'}${x.cost}枚</small>`, () => { gachaNo = i; $('pulled').replaceChildren(); renderDrawer(); }, x.id);
    b.setAttribute('aria-pressed', i === gachaNo); b.disabled = pulling;
    return b;
  }));
  $('chest').dataset.rank = G.id; $('gachaNote').textContent = G.note;
  $('btnPull1').textContent = free ? '1回引く（初回無料）' : `1回引く（シール${G.cost}枚）`;
  $('btnPull10').textContent = `${e && e.extra ? `10連＋おまけ${e.extra}回` : '10連で引く'}（シール${price10(G)}枚）${e && e.off ? ' 3割引き' : ''}`;
  $('btnPull1').disabled = pulling || (!free && save.stickers < G.cost);
  $('btnPull10').disabled = pulling || save.stickers < price10(G);
  if (G.rainbow) {
    $('btnPull1').textContent = `1回引く（虹色チケット${G.cost}枚）`; $('btnPull10').textContent = `10連で引く（虹色チケット${G.cost10}枚）`;
    $('btnPull1').disabled = pulling || save.rainbow < G.cost; $('btnPull10').disabled = pulling || save.rainbow < G.cost10;
  }
  $('limited').replaceChildren(...limitedNow().sort((a, b) => b.drawer - a.drawer).map(limitedCard));
  $('pullNote').textContent = G.rainbow ? `あなたの虹色チケット：${save.rainbow}枚。このひきだしは虹色チケットだけで引けます（シールでは引けません）。チケットは運営からだけもらえます。限定と伝説レアは、季節に関係なく全員が出ます（秘伝レアは出ません）。` : `10連は、${RANK[G.sure]}以上が1つ必ず出ます。シールはステージのごほうびで集まります（課金はありません）。`;
  $('rates').innerHTML = [7, 6, 4, 3, 2, 1].filter(r => rate[r]).map(r => `<tr><td><strong>${RANK[r]}</strong></td><td>${Number(rate[r].toFixed(3))}%${r === 7 && !G.rainbow ? '（1体ごとに10万回に1回）' : ''}${r !== 7 && rate[r] > G.rate[r] ? ' <b class="upMark">アップ中</b>' : ''}</td><td>${r === 1 ? 'ステージで仲間になった文具' : someNames(r === 6 ? (G.rainbow ? UNITS : limitedNow()).filter(isLimited) : r === 7 ? (G.rainbow ? UNITS.filter(u => u.drawer === 7) : legendsNow()) : UNITS.filter(u => u.drawer === r))}</td></tr>`).join('');
}
/* 今月の限定キャラの紹介 */
function limitedCard(u) {
  const has = save.owned.includes(u.id), lv = levelOf(u.id), max = lv >= RULES.maxLevel, d = defOf(u), p = powerOf(lv, formOf(u.id) === 2), box = el('div', 'limited' + (u.season ? ' ' + u.season : ''));
  const legend = u.drawer === 7, b = legend ? el('p', 'odds', '10万回に1回') : button(max ? 'Lv最大' : `限定確定で引く<br>シール${RULES.drawerCostL}枚`, () => pull(1, 6, u.id), 'gold');
  b.disabled = pulling || max || save.stickers < RULES.drawerCostL;
  box.append(icon(u.id, has && formOf(u.id)), el('div', '', `<small>${legend ? 'クリスマス限定の伝説レア' : '限定キャラ'}（${monthText(u)}だけガチャに登場）</small><strong>${has ? nameOf(u) + '　Lv' + lv : u.name}</strong>
    <div class="aff">${affinityHtml(d)}</div><p>${u.note}<br>体力 ${bigNum(u.hp * p)}　攻撃 ${bigNum(u.atk * p)}　${abilityText(d)}<br>呼ぶ値段：ひらめき${u.cost}（${deskNoteFor(u.cost) ? `設備の「ノート」をLv${deskNoteFor(u.cost)}` : `ノートLv${noteFor(u.cost)}`}まで上げると呼べる）</p>${specialHtml(u)}`), b);
  return box;
}
function pull(times, least, only) {
  if (pulling) return;
  const G = GACHAS[gachaNo], e = gachaEventNow(), ten = times === 10;
  const rb = !!G.rainbow && !only && !least;          // 虹色チケットで引く
  const cost = rb ? (ten ? G.cost10 : G.cost) : only ? RULES.drawerCostL : ten ? price10(G) : isFree() ? 0 : G.cost;
  if ((rb ? save.rainbow : save.stickers) < cost) return;
  const prizes = [], count = ten ? (rb ? 10 : times10()) : times;
  const opt = rb ? { rate: gachaRates(G), limited: UNITS.filter(u => u.months).map(u => u.id), rainbow: true }
    : { rate: ratesNow(), limited: only ? [only] : limitedNow().map(u => u.id), pick: e && e.pick ? pickTypeOn(new Date()) : null };
  for (let i = 0; i < count; i++) {
    const sure = ten && i === count - 1 && !prizes.some(p => p.rank >= G.sure && p.rank !== 5);
    const p = openDrawer(save.owned, save.levels, Math.random, { ...opt, least: least || (sure ? G.sure : 1) });
    if (!p) break;
    if (p.isNew) joinUnit(p.unit.id); else save.levels[p.unit.id] = levelOf(p.unit.id) + 1;
    p.lv = levelOf(p.unit.id);
    prizes.push(p);
  }
  if (!prizes.length) { $('pullNote').textContent = `${only ? 'この限定キャラ' : G.name + 'から出る文具'}は、すべて最大レベルです。引き出しは空っぽ！`; return; }
  if (rb) save.rainbow -= cost; else save.stickers -= cost;
  save.pulls += prizes.length;
  store();                                            // 演出の前に保存。途中で閉じても結果は残る
  pulling = true;
  $('pulled').replaceChildren();
  $('chest').classList.remove('open'); void $('chest').offsetWidth; $('chest').classList.add('open');
  Sound.play('drawer');
  $('stickers').textContent = save.stickers;
  renderDrawer();
  setTimeout(() => {
    pulling = false;
    $('pulled').replaceChildren(...prizes.map((p, i) => {
      const evo = p.lv >= RULES.evoLevel, d = el('div', 'prize r' + p.rank);
      d.style.animationDelay = i * 0.09 + 's';
      d.append(icon(p.unit.id, evo));
      d.insertAdjacentHTML('beforeend', `${RANK[p.rank]}<br><strong>${evo ? p.unit.evo : p.unit.name}</strong><br>${p.isNew ? '<b>新しい仲間！</b>' : p.lv === RULES.evoLevel ? '<b>進化した！</b>' : 'Lv' + p.lv + ' に上がった'}`);
      return d;
    }));
    if (prizes.some(p => p.rank >= 4)) Sound.play('boom');
    if (prizes.some(p => p.rank >= 3)) Sound.play('win');
    renderPrep();
  }, 900);
}
$('btnPull1').onclick = () => pull(1);
$('btnPull10').onclick = () => pull(10);

/* ---------- セーブ画面 ----------
   ふだんは自動セーブ。ここでは3つの枠への保存と、ファイルへの書き出しができる */
const SLOTS = [1, 2, 3], slotKey = n => `${playerKey(player.id)}-slot-${n}`;   // 枠も人ごとに分ける
const summary = s => `ステージ${s.cleared}までクリア${s.story ? `・授業中${s.story}` : ''}${s.rebel ? `・反逆編${s.rebel}` : ''}${s.digi ? `・デジタル${s.digi}` : ''}${s.tapedg ? `・テープ${s.tapedg}` : ''}・仲間${s.owned.length}種類・シール${s.stickers}枚`;
const dateText = t => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleString('ja-JP', { dateStyle: 'medium', timeStyle: 'short' }); };
const sayS = text => { $('saveMsg').textContent = text; };

function openSaves() {
  renderSlots();
  sayS(store() ? '' : 'このブラウザでは記録を残せません。ファイルに書き出してください。');
  if (!$('saves').open) $('saves').showModal();
}
function renderSlots() {
  $('nowSave').textContent = 'いまの記録：' + summary(save);
  $('slotList').replaceChildren(...SLOTS.map(n => {
    const old = readSave(slotKey(n)), row = el('div', 'slot');
    row.append(el('div', '', `<strong>枠${n}</strong><br><small>${old ? summary(cleanSave(old.data)) + '<br>' + dateText(old.at) : '空き'}</small>`));
    const put = button('保存', () => {
      if (old && !confirm(`枠${n}の記録に上書きします。よろしいですか？`)) return;
      const ok = writeSave(slotKey(n), { at: Date.now(), data: save });
      renderSlots(); sayS(ok ? `枠${n}に保存しました。` : '保存できませんでした。');
    }, 'primary');
    const get = button('読み込む', () => {
      if (confirm(`いまの記録を、枠${n}の記録に置きかえます。よろしいですか？`)) useSave(old.data, `枠${n}を読み込みました。`);
    });
    get.disabled = !old;
    put.setAttribute('aria-label', `枠${n}に保存`); get.setAttribute('aria-label', `枠${n}を読み込む`);
    row.append(put, get);
    return row;
  }));
}
function useSave(data, message) {
  const giftNo = save.giftNo, rainbow = save.rainbow;  // 前の記録に戻しても、贈り物を二重に受け取らない。虹色チケットも今の数のまま（引き直しはできない）
  save = cleanSave(data); save.giftNo = giftNo; save.rainbow = rainbow; if (!player.boss) dropAdmin();
  tidySave(); store(); openTab('stage'); labelStart(); renderSlots(); sayS(message);
}
$('saveOut').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ game: 'bungu-sensen', at: Date.now(), data: save })], { type: 'application/json' }));
  a.download = 'bungu-save.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  sayS('bungu-save.json を書き出しました。');
};
$('saveIn').onclick = () => $('saveFile').click();
$('saveFile').onchange = async () => {
  const file = $('saveFile').files[0];
  $('saveFile').value = '';                           // 同じファイルをもう一度選べるようにする
  if (!file) return;
  let pack = null;
  try { pack = JSON.parse(await file.text()); } catch (e) { /* 下で知らせる */ }
  if (!pack || pack.game !== 'bungu-sensen' || !pack.data) { sayS('このゲームのセーブファイルではないようです。記録は変わっていません。'); return; }
  if (confirm('いまの記録を、ファイルの記録に置きかえます。よろしいですか？\n' + summary(cleanSave(pack.data)))) useSave(pack.data, 'ファイルから読み込みました。');
};
$('saveClose').onclick = () => $('saves').close();
document.querySelectorAll('.saveBtn').forEach(b => b.onclick = openSaves);

/* ---------- 管理者モード ----------
   テスト用の近道。運営のアカウント（player.boss）だけが開ける。だれが運営かは、
   記録を預かる側が決める。そのうえで、data.js の adminPass も聞く。 */
let isAdmin = false, pausedForAdmin = false;
/* 運営でない人の記録に残っている、管理者モードの設定をふつうに戻す */
function dropAdmin() {
  isAdmin = false;
  if (save.foe === 1 && !save.allEvents && !save.gachaEvent) return false;
  save.foe = 1; save.allEvents = false; save.gachaEvent = '';
  return true;
}
function openAdmin() {
  if (!player.boss || battle && battle.result) return;
  // 戦闘中に開いたときは、閉じるまで時間を止めて「敵を呼ぶ」画面を出す
  if (battle && !$('admin').open && !paused) { pausedForAdmin = true; togglePause(); }
  $('adminLock').hidden = isAdmin; $('adminPanel').hidden = !isAdmin;
  $('adminHome').hidden = !!battle; $('adminCall').hidden = !battle;
  if (battle && isAdmin) renderCall();
  $('adminPass').value = ''; $('adminMsg').textContent = '';
  markFoe();
  if (!$('admin').open) { $('admin').showModal(); $('admin').scrollTop = 0; }   // 前に下まで見ていても、いちばん上から出す
  if (!isAdmin) $('adminPass').focus();
}
$('adminLock').onsubmit = e => {
  e.preventDefault();
  // 全角の「４４４４」も受け付ける
  if (player.boss && $('adminPass').value.normalize('NFKC').trim() === RULES.adminPass) { isAdmin = true; Sound.start(); Sound.play('note'); openAdmin(); }
  else { $('adminMsg').textContent = 'パスワードが違います。'; $('adminPass').select(); }
};
$('admin').addEventListener('close', () => { if (pausedForAdmin && battle && paused) togglePause(); pausedForAdmin = false; });

/* 戦闘中の管理者の機能を使ってよいか。運営のアカウントで、パスワードを入れたあとの、1人用の戦いだけ */
const canCheat = () => isAdmin && player.boss && !!battle && !duel && !battle.result;
$('cheatKill').onclick = () => {
  if (!canCheat()) return;
  const n = battle.clearFoes(camX - 30, camX + viewW + 30);
  if (!n) { $('adminMsg').textContent = '画面の中に敵がいません。'; return; }
  Sound.play('boom'); shake = 12; $('admin').close();   // 閉じると時間が動き出し、敵がいっせいに倒れる
};
$('cheatIdea').onclick = () => { if (!canCheat()) return; battle.fillIdea(); Sound.play('note'); $('adminMsg').textContent = `お金（ひらめき）を ${battle.ideaMax()} まで増やしました。`; };
$('cheatNote').onclick = () => { if (!canCheat()) return; battle.fullNote(); Sound.play('note'); $('adminMsg').textContent = `ノートを最大Lvにしました。お金は ${battle.ideaMax()} までためられます。`; };
// 閉じると時間が動き出し、そのまま勝ちになる。ごほうびや限定の文具も、ふつうに勝ったときと同じ
$('cheatWin').onclick = () => { if (!canCheat()) return; battle.winNow(); Sound.play('boom'); shake = 12; $('admin').close(); };

/* 戦闘中に敵を呼ぶ画面 */
let callCount = 1, callNear = false;
function renderCall() {
  const pick = (box, list, now, set) => $(box).replaceChildren(...list.map(([label, v]) => {
    const b = button(label, () => { set(v); renderCall(); });
    b.setAttribute('aria-pressed', v === now);
    return b;
  }));
  pick('callCount', [1, 3, 5, 10, 30, 100].map(n => [n + '体', n]), callCount, v => { callCount = v; });
  pick('callPlace', [['敵の砦から', false], ['ライトの場所に', true]], callNear, v => { callNear = v; });
  const cardOf = e => {
    const b = button('', () => callFoe(e), 'callFoe');
    b.title = e.note;
    b.append(icon(e.id));
    b.insertAdjacentHTML('beforeend', `<span>${e.name}</span>${typeTag(e.type)}`);
    return b;
  };
  const all = Object.values(ENEMIES);
  $('callBoss').replaceChildren(...all.filter(e => e.boss).map(cardOf));
  $('callFoes').replaceChildren(...all.filter(e => !e.boss).map(cardOf));
}
function callFoe(e) {
  if (!canCheat()) return;
  const n = battle.callEnemy(e.id, callCount, callNear ? battle.lamp.x : null);
  if (n) Sound.play('summon');
  $('adminMsg').textContent = n ? `「${e.name}」を${n}体呼びました。閉じると動き出します。` : 'いまは呼べません。';
}
function adminDo(message, work) {
  if (!isAdmin || !player.boss) return;
  work(); tidySave(); store(); goFront(); renderPrep();
  markFoe(); Sound.play('note');
  $('adminMsg').textContent = message + '（シール ' + save.stickers + '枚）';
}
$('gachaModes').append(...[{ id: '', name: '日付どおり' }, ...GACHA_EVENTS].map(e => {
  const b = button(e.name, () => adminDo(`ガチャのイベントを「${e.name}」にしました`, () => { save.gachaEvent = e.id; }));
  b.dataset.gacha = e.id;
  return b;
}));
function markFoe() {
  document.querySelectorAll('[data-gacha]').forEach(b => b.setAttribute('aria-pressed', b.dataset.gacha === save.gachaEvent));
  document.querySelectorAll('[data-foe]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.foe) === save.foe));
}
$('adminItems').onclick = () => adminDo('アイテムを10個ずつもらいました', () => ITEMS.forEach(i => { save.items[i.id] = Math.min(RULES.itemMax, save.items[i.id] + 10); }));
$('adminEvents').onclick = () => adminDo(save.allEvents ? 'イベントと限定ガチャを、今月のものだけに戻しました' : '全イベントと全限定ガチャを開きました', () => { save.allEvents = !save.allEvents; pickedEvent = null; });
$('adminUps').onclick = () => adminDo(`設備をすべて最大レベル（ボールで上げられるLv${RULES.ballMax}）にしました`, () => { for (const k in UPGRADES) save.up[k] = RULES.ballMax; });
document.querySelectorAll('[data-gift]').forEach(b => b.onclick = () => adminDo('シールを' + b.dataset.gift + '枚もらいました', () => { save.stickers += Number(b.dataset.gift); }));
$('adminStages').onclick = () => adminDo('全ステージを開きました（授業中ストーリー・神への反逆編・聖夜の破壊神も）', () => { save.cleared = STAGES.length; save.story = STORY.length; save.rebel = REBEL.length; save.holy = HOLY.length; save.wait = 0; });
/* 選んだ場所をクリアにする。冒険はステージを選んで、そこまで。季節のイベントは難しさを選ぶ（限定の文具が仲間になる） */
const clearOption = (value, text) => { const o = document.createElement('option'); o.value = value; o.textContent = text; return o; };
$('clearPlace').replaceChildren(...Object.keys(ROUTES).map(k => clearOption('r:' + k, ROUTES[k].name)), ...EVENTS.map(ev => clearOption('e:' + ev.id, '季節のイベント：' + ev.name)));
function fillClearUpTo() {
  const [t, k] = $('clearPlace').value.split(':');
  const list = t === 'r' ? ROUTES[k].stages.map((s, i) => `ステージ${i + 1}${s.name ? '「' + s.name + '」' : ''}まで`) : EVENT_LEVELS.map(L => `「${L.name}」`);
  $('clearUpTo').replaceChildren(...list.map((text, i) => clearOption(i, text)));
  $('clearUpTo').value = t === 'r' ? list.length - 1 : 0;
}
$('clearPlace').onchange = fillClearUpTo; fillClearUpTo();
$('clearGo').onclick = () => {
  if (!isAdmin || !player.boss) return;
  const [t, k] = $('clearPlace').value.split(':'), n = Number($('clearUpTo').value);
  if (t === 'r') {
    const R = ROUTES[k];
    if (!R || !(n >= 0 && n < R.stages.length)) return;
    if (save[R.key] > n) { $('adminMsg').textContent = `${R.name}は、もうステージ${save[R.key]}までクリアしています。`; return; }
    const later = k === 'rebel' && !hasGod() ? `（図かんの旅のステージ${GOD.stage}をクリアすると出てきます）` : k === 'digi' && !routeOpen(k) ? `（図かんの旅のステージ${DESK_END}をクリアすると出てきます）` : k === 'tapedg' && !routeOpen(k) ? `（図かんの旅のステージ${TAPE_OPEN}をクリアすると出てきます）` : routeOpen(k) ? '' : '（開催中だけ出てきます）';
    const mate = UNITS.find(u => u.course === k && n + 1 >= R.stages.length && !save.owned.includes(u.id));
    return adminDo(`${R.name}をステージ${n + 1}までクリアにしました${later}${mate ? `。「${mate.name}」が仲間になりました` : ''}`, () => { save[R.key] = n + 1; if (k === 'main') save.wait = 0; });
  }
  const ev = EVENTS.find(e => e.id === k), L = EVENT_LEVELS[n];
  if (!ev || !L) return;
  const u = unitOf(ev.unit), has = save.owned.includes(u.id), full = levelOf(u.id) >= RULES.maxLevel;
  const text = !has ? `「${u.name}」が仲間になりました` : !L.up ? `${nameOf(u)}は、もう仲間です（Lvを上げるときは「ふつう」か「むずかしい」）` : full ? `${nameOf(u)}は、もう最大Lvです` : `${nameOf(u)}のLvが${L.up}上がりました`;
  adminDo(`${ev.name}の「${L.name}」をクリアにしました。${text}`, () => { if (!has) joinUnit(u.id); else if (L.up) save.levels[u.id] = Math.min(RULES.maxLevel, levelOf(u.id) + L.up); });
};
/* キャラと形態を選ぶ。形態はLvとつながっているので、選んだ形態に合うLvにする（0:はじめの姿 Lv1〜4 / 1:第二形態 Lv5〜 / 2〜:第三形態から先 Lv10） */
const PICK_ORDER = [8, 7, 6, 5, 4, 3, 2, 1];
$('pickUnit').replaceChildren(...[...UNITS].sort((a, b) => PICK_ORDER.indexOf(rankOf(a)) - PICK_ORDER.indexOf(rankOf(b))).map(u => clearOption(u.id, `${RANK[rankOf(u)]}：${u.name}`)));
function fillPickForm() {
  const u = unitOf($('pickUnit').value);
  $('pickForm').replaceChildren(...Array.from({ length: maxForm(u) + 1 }, (_, f) => clearOption(f, `${formLabel(f)}：${formName(u, f)}`)));
  $('pickForm').value = save.owned.includes(u.id) ? formOf(u.id) : maxForm(u);
}
$('pickUnit').onchange = fillPickForm; fillPickForm();
$('pickGo').onclick = () => {
  const u = unitOf($('pickUnit').value), f = Number($('pickForm').value);
  if (!u || !(f >= 0 && f <= maxForm(u))) return;
  adminDo(`「${formName(u, f)}」（${formLabel(f)}）にしました`, () => {
    if (!save.owned.includes(u.id)) joinUnit(u.id);
    const lv = levelOf(u.id);
    save.third = save.third.filter(id => id !== u.id); delete save.forms[u.id];
    if (f === 0) save.levels[u.id] = Math.min(lv, RULES.evoLevel - 1);
    else if (f === 1) save.levels[u.id] = Math.max(lv, RULES.evoLevel);
    else { save.levels[u.id] = RULES.maxLevel; save.third.push(u.id); if (f > 2) save.forms[u.id] = f; }
    if (save.levels[u.id] <= 1) delete save.levels[u.id];
  });
  fillPickForm();
};
$('adminRainbow').onclick = () => adminDo('虹色チケットを10枚もらいました', () => { save.rainbow = Math.min(99999, save.rainbow + 10); });
$('adminUnits').onclick = () => adminDo('全文具が仲間になりました', () => UNITS.forEach(u => { if (!save.owned.includes(u.id)) joinUnit(u.id); }));
$('adminLevels').onclick = () => adminDo('仲間の文具を最大レベルにしました', () => save.owned.forEach(id => { save.levels[id] = RULES.maxLevel; }));
$('adminMedals').onclick = () => adminDo('はなまるメダル50枚と、金のメダル10枚をもらいました', () => { save.medals = Math.min(99999, save.medals + 50); save.gold = Math.min(99999, save.gold + 10); });
$('adminThird').onclick = () => adminDo('仲間の文具を、全員いちばん上の形態にしました', () => { for (const id of save.owned) { save.levels[id] = RULES.maxLevel; if (maxForm(unitOf(id)) > 2) save.forms[id] = maxForm(unitOf(id)); } save.third = [...save.owned]; });
$('adminOut').onclick = () => { isAdmin = false; $('admin').close(); };
$('adminClose').onclick = $('adminClose2').onclick = $('callClose').onclick = () => $('admin').close();
document.querySelectorAll('.adminBtn').forEach(b => b.onclick = openAdmin);

/* ---------- 戦闘の開始と終了 ---------- */
/* ひらめきやノートの持ち主。1人用では戦場そのもの、対戦では自分の席 */
const me = () => battle.seats ? battle.seats[1] : battle;
let battle = null, stageNo = 0, paused = false, speed = 1, effects = [], shake = 0, cards = [], bossOn = false;
/* 曲は、敵の強さで変わる。ステージの強さ（mag × late）が min 以上なら、その段の曲 [ふだんの曲, ボスの曲]。
   ふつう：図かん1〜25・授業中・聖夜 / つよい：26〜60・反逆編のあと半分・色がない世界 / すごくつよい：61〜70 / さいきょう：超スーパー激ムズ・デジタル */
const MUSIC_TIERS = [{ min: 80, songs: ['battle4', 'boss3'] }, { min: 15, songs: ['battle3', 'boss2'] }, { min: 3, songs: ['battle2', 'boss'] }, { min: 0, songs: ['battle', 'boss'] }];
function musicTier() {
  const s = battle && !duel && battle.stage, pow = s ? (s.mag || 1) * (s.late || 1) : 0;
  return MUSIC_TIERS.find(m => pow >= m.min);
}
const songNow = () => musicTier().songs[bossOn ? 1 : 0];

let eventNow = null;                                  // イベントに挑戦中なら { ev, lv }
let playing = 'main';                                  // 戦っている冒険（ROUTES の名前）
const retry = () => startBattle(stageNo, eventNow, playing);
function startBattle(i, event, from) {
  stageNo = i; eventNow = event || null; playing = from || 'main';
  const stage = eventNow ? eventStage(eventNow.ev, eventNow.lv) : ROUTES[playing].stages[i];
  show('battle');
  battle = new Battle(stage, save.levels, eventNow ? EVENT_LEVELS[eventNow.lv].hpStage : ROUTES[playing].hp(i), { up: save.up, foe: RULES.hardFoe, bossHp: RULES.bossHp, team: save.team.map(unitOf), third: save.third, forms: save.forms });
  $('foeLabel').textContent = save.foe > 1 ? `ゴミ箱の砦（敵${save.foe}倍）` : 'ゴミ箱の砦';
  paused = false; effects = []; shake = 0; bossOn = false; stock = 0;
  camX = 0; setFollow(true);
  $('pop').hidden = true;
  $('btnPause').disabled = $('btnAdmin').disabled = false;
  Sound.start(); Sound.playSong(songNow());
  cards = save.team.map((id, k) => {
    const u = unitOf(id), d = defOf(u), b = button('', () => battle && !paused && pressCard(u), 'card' + (isStar(u) ? ' lim' : ''));
    b.title = u.note;
    b.append(icon(id, formOf(id)));
    b.insertAdjacentHTML('beforeend', `<span>${isLimited(u) ? nameOf(u).split(' ')[1] : nameOf(u)}</span><div class="cardAff">${cardTags(d.strong, 'とくい')}${cardTags(d.guard, 'ガード', 'hollow')}</div><strong>${u.cost}</strong><kbd>${k + 1}</kbd><div class="cool"></div>${u.blast ? `<em class="blastMark">${u.blastLabel || '爆発！'}</em>` : ''}`);
    if (u.blast) b.title += '\n戦場にいるときに、' + (u.blastText || `もう一度押すと大爆発（周りの敵に${bigNum(u.blast)}ダメージ。自分はやられる）`);
    return { u, b, cool: b.querySelector('.cool') };
  });
  $('cards').replaceChildren(...cards.map(c => c.b));
  itemBtns = ITEMS.map(it => {
    const b = button('', () => useItem(it.id));
    b.title = it.name + '：' + it.note;
    b.append(icon('it_' + it.id));
    b.insertAdjacentHTML('beforeend', '<b></b><kbd>' + it.key + '</kbd><div class="cool"></div>');
    return { it, b, num: b.querySelector('b'), cool: b.querySelector('.cool') };
  });
  $('items').replaceChildren(...itemBtns.map(x => x.b));
  $('god').hidden = !hasGod(); paintGod(); godSay('');
  $('tip').textContent = stage.tip;
  $('tip').style.opacity = 1;
  resize();
}

/* カードを押したとき。自爆できる文具が戦場にいれば爆発させ、いなければ呼ぶ（2人対戦では、呼ぶだけ） */
function pressCard(u) {
  if (!duel && u.blast && battle.detonate(u)) return true;
  return me().summon(u);
}
/* カードに出す小さな属性の札。色ぬり＝とくい、白ぬき＝ガード */
const cardTags = (list, label, cls) => !list.length ? '' : (list.length === ALL.length ? [['すべて', '#b3261e']] : list.map(t => [TYPES[t].name, TYPES[t].color]))
  .map(([n, c]) => `<i class="${cls || ''}" style="--c:${c}" title="${label}：${n}">${n}</i>`).join('');
let showTags = true;                                   // 味方の頭の上に属性の札を出すか
$('btnTags').onclick = () => { showTags = !showTags; $('btnTags').textContent = showTags ? '味方の札 オン' : '味方の札 オフ'; };

let itemBtns = [];
function useItem(id) {
  // 自動そうさは、一度使えばその戦いのあいだ何度でも入れたり切ったりできる
  if (id === 'computer' && battle && !paused && battle.robot) { battle.robot.on = !battle.robot.on; Sound.play('note'); return; }
  if (!battle || paused || !(save.items[id] > 0) || !battle.useItem(id)) return;
  save.items[id]--; battle.itemsUsed = (battle.itemsUsed || 0) + 1;
  store();
}

/* 破壊の神をタップしたとき。シールを払うのは、画面の中の敵に当たったときだけ */
let godTimer = 0;
function godSay(text) { clearTimeout(godTimer); $('godSay').textContent = text; $('godSay').hidden = !text; if (text) godTimer = setTimeout(() => godSay(''), 1800); }
function callGod() {
  if (!battle || duel || paused || battle.result || !hasGod() || watched() || battle.godCd > 0) return;
  if (save.stickers < GOD.cost) { Sound.play('warn'); return godSay(`シールが足りない（あと${GOD.cost - save.stickers}枚）`); }
  if (!battle.godStrike(camX - 30, camX + viewW + 30, godNow().damage)) return godSay('画面の中に敵がいない');
  godSay(''); save.stickers -= GOD.cost; store();
}
$('god').onclick = () => { $('god').blur(); callGod(); };    // blur：このあと Space を押したときに、もう一度押したことにしない
/* 空にいる破壊の神の、絵と名前を、いまの姿にする */
function paintGod() {
  const G = godNow(), text = `シール${GOD.cost}枚で、画面の中の敵全員に${bigNum(G.damage)}ダメージ`;
  drawIcon($('godPic'), G.id);
  $('godName').textContent = G.name; $('godCost').textContent = GOD.cost + 'シール';
  $('god').title = `${G.name}：${text}`; $('god').setAttribute('aria-label', `${G.name}に頼む。${text}`);
  $('god').classList.toggle('rebel', G.rebel);
}
paintGod();

let popExtra = '';                                     // 次の結果の画面に書き足す文（はじめての勝負のごほうび）
function popup(title, text, buttons) {
  $('popTitle').textContent = title;
  $('popText').textContent = text + popExtra; popExtra = '';
  $('popBtns').replaceChildren(...buttons.map(([label, fn], i) => button(label, fn, i ? '' : 'primary')));
  $('pop').hidden = false;
  $('popBtns').firstChild.focus();
}

function togglePause() {
  if (!battle || battle.result) return;
  if (duel) return duelPause();
  paused = !paused;
  if (paused) {
    Sound.stopMusic();
    popup('一時停止中', `1〜8：文具を呼ぶ　Q：ノート　Space：ぶんちん\nZ X C V B N M G：アイテム${hasGod() ? '　H：' + godNow().name : ''}\n←→：ライト　A・D：画面を動かす　P：再開`,
      [['つづける', togglePause], ['やり直す', retry], ['作戦ノートへ', () => show('prep')]]);
  } else { $('pop').hidden = true; Sound.playSong(songNow()); }
}

function endBattle(win) {
  Sound.stopMusic(); Sound.play(win ? 'win' : 'lose');
  $('btnPause').disabled = $('btnAdmin').disabled = true;
  const home = ['作戦ノートへ', () => show('prep')];
  if (!save.firstGift) {   // はじめての勝負が終わったら（勝っても負けても）、1回だけシールをもらえる
    save.firstGift = true; save.stickers += RULES.firstGift; store();
    popExtra = `\nはじめての勝負のごほうび：シール${RULES.firstGift}枚！`;
  }
  if (!win) {
    const got = playing === 'super' ? 0 : 2;   // 超スーパー激ムズコースでは、負けてもシールはもらえない
    save.stickers += got; store();
    popup('ペン立てが倒された…', `${battle.stage.tip}\n${got ? `参加賞：シール${got}枚` : '激ムズコースでは、負けたときのシールはもらえない。'}`, [['もう一度', retry], home]);
    return;
  }
  if (eventNow) return endEvent();
  if (playing === 'story') return endStory();
  if (playing === 'super') return endSuper();
  if (ROUTES[playing].end) return endSky();
  const text = clearMain(stageNo);
  const next = stageNo + 1 < STAGES.length ? [['次のステージ', () => startBattle(stageNo + 1)]] : [];
  popup('きれいになった！', text, [...next, home, ['ガチャへ', () => { show('prep'); openTab('drawer'); }]]);
}
/* 図かんの旅のクリアを記録して、ごほうびの説明文を返す */
function clearMain(i) {
  const got = stickerFor(i, 'main'), first = i >= save.cleared;
  save.stickers += got;
  let text = `シールを${got}枚もらった！`;
  if (first) {
    save.cleared = i + 1; save.wait = 0;
    const mate = UNITS.find(u => !u.drawer && u.unlock === save.cleared);
    tidySave();
    const gift = ITEMS[i % ITEMS.length];
    save.items[gift.id] = Math.min(RULES.itemMax, save.items[gift.id] + 1);
    text += `\nアイテム「${gift.name}」を1つ手に入れた！`;
    if (mate) text += `\n「${mate.name}」が仲間になった！`;
    if (save.cleared === GOD.stage) text += `\n限定キャラ「${GOD.name}」が仲間になった！\n戦闘中、空にいる姿をタップしよう。\n新しい冒険「神への反逆編」も開いた！`;
    if (save.cleared === STAGES.length) text += '\n図かんの旅もこれでおしまい。全ステージクリア、おめでとう！';
    else if (save.cleared % 5 === 0) text += `\n${CHAPTERS[save.cleared / 5].name}が開いた！`;
    if (save.cleared === DESK_END) text += '\nさらに、新しい冒険「文房具はもういらない！？挑めデジタルの世界」も開いた！';
  }
  store();
  return text;
}
/* 超スーパー激ムズコースのクリア。1コースにつき1回だけ */
function endSuper() {
  const i = stageNo, home = ['作戦ノートへ', () => show('prep')];
  if (i !== save.sup) return popup('クリア！', 'このコースのごほうびは、もう受け取っています。', [...(player.boss ? [['もう一度', retry]] : []), home]);
  const last = i + 1 >= SUPER.length, secret = UNITS.find(isSecret), had = save.owned.includes(secret.id), up = last && had && levelOf(secret.id) < RULES.maxLevel;
  save.sup = i + 1; save.stickers += SUPER[i].reward; tidySave();
  if (up) save.levels[secret.id] = levelOf(secret.id) + 1;   // 前にガチャで仲間になっていた人は、Lvを上げる
  store();
  popup(last ? '7コース完全クリア！！' : `コース${i + 1} クリア！`, `シールを${SUPER[i].reward}枚もらった！\nこのコースは、もう一度できない。${last ? '\nすべての超スーパー激ムズコースを制覇した！' + (!had ? '\n秘伝レア「' + secret.name + '」が仲間になった！' : up ? '\n秘伝レア「' + secret.name + '」のLvが1上がった！' : '') : `\n次のコースのごほうびは、シール${SUPER[i + 1].reward}枚。`}`, [...(last ? [] : [['次のコース', () => startBattle(i + 1, null, 'super')]]), home]);
}

/* 授業中ストーリーのクリア。シールと進化メダルをもらう */
function endStory() {
  const i = stageNo, first = i >= save.story, got = stickerFor(i, 'story'), m = medalFor(i), gold = m.gold || (m.maybe && Math.random() < RULES.goldAgain ? m.maybe : 0);
  save.stickers += got; save.medals = Math.min(99999, save.medals + m.medal); save.gold = Math.min(99999, save.gold + gold);
  if (first) save.story = i + 1;
  store();
  let text = `シール${got}枚と、はなまるメダル${m.medal}枚をもらった！${gold ? `\n金のメダルも${gold}枚手に入れた！` : ''}`;
  if (first && save.story < STORY.length && save.story % 3 === 0) text += `\n「${STORY_CHAPTERS[save.story / 3].name.replace('　', ' ')}」が始まる！`;
  const ready = save.owned.filter(id => evoState(unitOf(id)) === 'ready').length;
  if (ready) text += `\n次の姿に進化できる文具が${ready}体いる！`;
  const last = i + 1 >= STORY.length;
  const done = () => popup(last ? 'はなまる、いただきました！' : 'きれいになった！', text, [...(last ? [] : [['次のステージ', () => sortie(i + 1, 'story')]]), ['作戦ノートへ', () => show('prep')], ['進化する', () => { show('prep'); openTab('team'); openEvolve(); }]]);
  if (last && first) openTalk(STORY_END, done); else done();
  if ($('talk').open) $('talk').onclose = () => { $('talk').onclose = null; done(); };   // Esc キーで閉じても、結果は見せる
}

/* ---------- 操作 ---------- */
$('btnStart').onclick = () => { Sound.start(); if (player.id) show('prep'); else openEnter(false); };
$('btnTitle').onclick = () => show('title');
$('btnReset').onclick = () => {
  if (confirm('クリア記録・仲間・レベルをすべて消します。よろしいですか？')) { save = { ...newSave(), giftNo: save.giftNo, rainbow: save.rainbow }; tidySave(); store(); openTab('stage'); }   // 虹色チケットは消さない
};
$('btnPause').onclick = () => togglePause();
$('btnNote').onclick = () => battle && !paused && me().upgradeNote();
$('btnWeight').onclick = () => battle && !paused && me().dropWeight();
/* 押すたびに 1→2→3→4→1倍速（RULES.speeds）。2人対戦は、いつも1倍 */
$('btnSpeed').onclick = () => { const S = RULES.speeds; speed = S[(S.indexOf(speed) + 1) % S.length]; $('btnSpeed').textContent = speed + '倍速'; };
$('btnMute').onclick = () => { Sound.muted = !Sound.muted; $('btnMute').textContent = Sound.muted ? '音 オフ' : '音 オン'; };
const musicBtns = document.querySelectorAll('.musicBtn');
const labelMusic = () => musicBtns.forEach(b => b.textContent = Sound.musicOff ? '曲 オフ' : '曲 オン');
musicBtns.forEach(b => b.onclick = () => { Sound.musicOff = !Sound.musicOff; labelMusic(); });
labelMusic();

const view = $('view'), g = view.getContext('2d');
const H = 480, GROUND = 400;               // 戦場の高さと、地面の位置（ゲーム内の長さ）
let scale = 1, offY = 0, viewW = 1200, camX = 0, follow = true, drag = null;

function setFollow(on) { follow = on; $('btnFollow').hidden = on; }
$('btnFollow').onclick = () => setFollow(true);
function scrollBy(dx) { setFollow(false); camX = clampCam(camX + dx); }
/* 画面が戦場より広いときは中央に置く */
const clampCam = x => viewW >= battle.width ? (battle.width - viewW) / 2 : Math.max(0, Math.min(battle.width - viewW, x));

/* 押すとライト移動、なぞると画面が横に動く */
view.addEventListener('pointerdown', e => { if (battle && !paused) { drag = { x: e.clientX, last: e.clientX, moved: false }; view.setPointerCapture(e.pointerId); } });
view.addEventListener('pointermove', e => {
  if (!drag || !battle || paused) return;
  if (Math.abs(e.clientX - drag.x) > 8) drag.moved = true;
  if (drag.moved) scrollBy((drag.last - e.clientX) / scale);
  drag.last = e.clientX;
});
view.addEventListener('pointerup', e => {
  if (drag && !drag.moved && battle && !paused && !(duel && duel.kind === 'local')) me().moveLamp(camX + (e.clientX - view.getBoundingClientRect().left) / scale);
  drag = null;
});
view.addEventListener('pointercancel', () => { drag = null; });
view.addEventListener('wheel', e => { if (battle && !paused) { e.preventDefault(); scrollBy((e.deltaX || e.deltaY) / scale); } }, { passive: false });

addEventListener('keydown', e => {
  if (!battle || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
  const k = e.key.toLowerCase();
  if (duel && duelKey(e)) return;
  if ((k === 'p' || k === 'escape') && !e.repeat) return togglePause();
  if (paused || battle.result) return;
  if (k === ' ') { e.preventDefault(); me().dropWeight(); }
  else if (k === 'q') me().upgradeNote();
  else if (k === 'a') scrollBy(-70);
  else if (k === 'd') scrollBy(70);
  else if (k === 'arrowleft') { e.preventDefault(); me().moveLamp(me().lamp.goal - 60); }
  else if (k === 'arrowright') { e.preventDefault(); me().moveLamp(me().lamp.goal + 60); }
  else if (cards[k - 1]) { if (!(e.repeat && cards[k - 1].u.blast)) pressCard(cards[k - 1].u); }   // 押しっぱなしで、呼んだすぐあとに爆発しないように
  else if (k === GOD.key.toLowerCase()) { if (!e.repeat) callGod(); }
  else if (!duel) { const it = ITEMS.find(x => x.key.toLowerCase() === k); if (it) useItem(it.id); }
});
// 別のタブに移ったら自動で一時停止
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (battle && !paused && !(duel && duel.kind === 'online')) togglePause(); Sound.stopMusic(); }
  else if (!battle && Sound.ctx) Sound.playSong('map');
  else if (duel && duel.kind === 'online' && !battle.result) Sound.playSong('battle');
});

function resize() {
  const r = view.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  if (!r.width || !battle) return;
  view.width = r.width * d; view.height = r.height * d;
  scale = duel && duel.kind === 'local' ? Math.min(r.height / H, r.width / battle.width) : Math.min(r.height / H, r.width / 640);   // 2人で見るときは全体を映す
  viewW = r.width / scale;
  offY = (r.height - H * scale) * 0.6;
  camX = clampCam(camX);
}
addEventListener('resize', resize);

/* 先頭どうしの真ん中を映す */
function moveCamera(dt) {
  if (!follow) return;
  const mine = battle.fighters.filter(f => f.side === 1).map(f => f.x), foe = battle.fighters.filter(f => f.side === -1).map(f => f.x);
  const front = mine.length ? Math.max(...mine) : battle.baseL, near = foe.length ? Math.min(...foe) : front + 400;
  const mid = front + Math.min(260, Math.max(-100, (near - front) / 2));
  camX = clampCam(camX + (mid - viewW / 2 - camX) * Math.min(1, dt * 3));
}

/* ---------- 描画 ---------- */
function put(name, frame, x, y, o) {
  g.save();
  g.translate(x, y);
  if (o.rot) g.rotate(o.rot);
  if (o.s) g.scale(o.flip ? -o.s : o.s, o.s);
  const p = sprite(name, frame, o.evo, o.mono, o.bare);
  g.drawImage(p.img, p.x, p.y, p.w, p.h);
  if (o.after) o.after();                             // 絵と同じ向き・大きさで、あとから描き足す部品（ヨトバリの杖）
  g.restore();
}

const BOOKS = ['#8c4a3c', '#3f5f7d', '#b88a3a', '#55704a', '#6a4a72'];
/* 教室と6つの編の景色。ground は [地面, 線] の色、far は横420ごとに描く奥の景色 */
const WORLD = {
  class: { ground: ['#c99a63', '#a97c49'], far(x, b, k) {
    if (k !== 1) {                                      // 黒板
      box(g, x + 16, b - 236, 388, 176, 5, '#9a6a3c'); box(g, x + 26, b - 226, 368, 156, 3, '#2f6350'); box(g, x + 20, b - 66, 380, 10, 3, '#c79a64');
      for (const [p, c] of [[60, '#fff'], [88, '#f3a7bd'], [116, '#ffe27a']]) box(g, x + p, b - 72, 22, 6, 3, c);
      const [head, text] = battle.stage.board || ['', '']; g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,.92)'; g.font = '700 26px "BIZ UDPGothic","Meiryo",sans-serif'; g.fillText(head, x + 44, b - 188);
      g.font = '700 34px "BIZ UDPGothic","Meiryo",sans-serif'; g.fillStyle = '#fff3b0'; g.fillText(text, x + 60, b - 128); line(g, [[x + 42, b - 176], [x + 380, b - 176]], 'rgba(255,255,255,.4)', 2); g.textAlign = 'center';
    } else {                                            // 窓とカーテン
      for (const p of [30, 220]) { box(g, x + p, b - 246, 170, 190, 4, '#f7f2e4'); box(g, x + p + 10, b - 236, 150, 170, 2, '#a9daf2'); dot(g, x + p + 50, b - 186, 18, '#fff'); dot(g, x + p + 74, b - 192, 22, '#fff'); dot(g, x + p + 98, b - 184, 16, '#fff'); box(g, x + p + 82, b - 236, 6, 170, 0, '#f7f2e4'); for (const q of [4, 138]) poly(g, [[x + p + q, b - 250], [x + p + q + 30, b - 250], [x + p + q + 22, b - 54], [x + p + q + 2, b - 54]], '#f2b56a'); }
      dot(g, x + 410, b - 262, 24, '#fffdf6'); line(g, [[x + 410, b - 262], [x + 410, b - 278]], INK, 3); line(g, [[x + 410, b - 262], [x + 421, b - 256]], INK, 3);
    }
  } },
  japan: { ground: ['#86a95c', '#6f9148'], far(x, b, k) {
    if (k === 0) { poly(g, [[x - 60, b], [x + 170, b - 250], [x + 220, b - 250], [x + 450, b]], '#7f93b8'); poly(g, [[x + 106, b - 180], [x + 170, b - 250], [x + 220, b - 250], [x + 284, b - 180], [x + 240, b - 198], [x + 200, b - 172], [x + 154, b - 198]], '#fff'); }
    if (k === 1) { for (const p of [110, 250]) box(g, x + p, b - 170, 20, 170, 2, '#c8452f'); box(g, x + 70, b - 190, 240, 22, 4, '#c8452f'); box(g, x + 96, b - 140, 188, 14, 2, '#c8452f'); box(g, x + 62, b - 202, 256, 12, 4, '#3a2c2c'); }
    if (k === 2) { line(g, [[x + 190, b], [x + 180, b - 80], [x + 220, b - 130]], '#6b4a3a', 18); for (const [p, q, r] of [[120, 130, 46], [180, 170, 56], [250, 150, 52], [210, 110, 40]]) dot(g, x + p, b - q, r, '#f3a9bd'); }
  } },
  future: { ground: ['#28305a', '#4be0e6'], far(x, b, k) {
    [[0, 90, 190], [100, 70, 270], [180, 110, 150], [300, 80, 230]].forEach(([p, w, h], i) => { g.globalAlpha = 0.8; box(g, x + p, b - h - k * 14, w, h + k * 14, 10, i % 2 ? '#3a3f7c' : '#2b2f63'); g.globalAlpha = 0.85; for (let r = 0; r < 7; r++) for (let c = 0; c < 3; c++) if ((r * 3 + c + i + k) % 4) { g.fillStyle = (r + i) % 3 ? '#8ff2f5' : '#ff9ad5'; g.fillRect(x + p + 12 + c * (w - 24) / 3, b - h + 16 + r * 24, 12, 8); } });
    g.globalAlpha = 0.9; g.fillStyle = '#ffd84d'; g.beginPath(); g.ellipse(x + 210, b - 320 - k * 14, 36, 11, 0, 0, 7); g.fill(); dot(g, x + 210, b - 330 - k * 14, 14, '#d9f7ff');
  } },
  hell: { ground: ['#571d1b', '#ff8a3c'], far(x, b, k) {
    g.globalAlpha = 0.85; [[0, 150, 190], [110, 120, 260], [220, 170, 160], [330, 120, 220]].forEach(([p, w, h], i) => { poly(g, [[x + p, b], [x + p + w * 0.4, b - h], [x + p + w * 0.55, b - h + 24], [x + p + w, b]], i % 2 ? '#3d1216' : '#5c1a1a'); });
    g.globalAlpha = 1; if (k === 1) { poly(g, [[x + 60, b], [x + 170, b - 170], [x + 230, b - 170], [x + 340, b]], '#2b0d12'); poly(g, [[x + 172, b - 168], [x + 228, b - 168], [x + 240, b - 110], [x + 214, b - 130], [x + 206, b - 60], [x + 188, b - 120], [x + 166, b - 100]], '#ff7a2e'); }
  } },
  heaven: { ground: ['#f3f0ff', '#cdc6ee'], far(x, b, k) {
    if (k === 1) for (const p of [70, 270]) { box(g, x + p, b - 210, 46, 210, 4, '#fffdf4'); box(g, x + p - 10, b - 222, 66, 16, 4, '#f4dfa0'); for (const q of [12, 24, 36]) line(g, [[x + p + q, b - 200], [x + p + q, b - 10]], '#e6ddc6', 3); }
    if (k === 2) ['#ff9a9a', '#ffd48a', '#fff3a0', '#a8e6b0', '#9fc9ff'].forEach((c, i) => { g.globalAlpha = 0.6; g.strokeStyle = c; g.lineWidth = 13; g.beginPath(); g.arc(x + 200, b + 10, 190 - i * 13, Math.PI, 0); g.stroke(); });
    g.globalAlpha = 0.95; for (const [p, q, r] of [[20, 20, 44], [80, 34, 56], [150, 18, 46], [260, 26, 52], [330, 14, 40]]) dot(g, x + p, b - q, r, '#ffffff');
  } },
  space: { ground: ['#5d5a75', '#47445c'], far(x, b, k, n) {
    for (let i = 0; i < 16; i++) { const p = (i * 137 + n * 61) % 420, q = (i * 89 + 40) % 330; g.globalAlpha = 0.4 + (i % 4) * 0.2; dot(g, x + p, b - 40 - q, 1.5 + i % 3, '#fff8d8'); } g.globalAlpha = 1;
    if (k === 0) { dot(g, x + 200, b - 230, 58, '#e0a25c'); g.strokeStyle = '#f5d9a0'; g.lineWidth = 10; g.beginPath(); g.ellipse(x + 200, b - 230, 104, 22, -0.3, 0, 7); g.stroke(); g.save(); g.beginPath(); g.rect(x + 90, b - 330, 220, 96); g.clip(); dot(g, x + 200, b - 230, 58, '#e0a25c'); g.restore(); }
    if (k === 1) { dot(g, x + 240, b - 190, 74, '#4a86c9'); g.save(); g.beginPath(); g.arc(x + 240, b - 190, 74, 0, 7); g.clip(); dot(g, x + 210, b - 220, 30, '#6cc07a'); dot(g, x + 270, b - 160, 34, '#6cc07a'); g.restore(); }
    if (k === 2) { poly(g, [[x + 120, b - 150], [x + 150, b - 210], [x + 180, b - 150]], '#e2533f'); box(g, x + 120, b - 150, 60, 110, 4, '#eef2f6'); dot(g, x + 150, b - 112, 14, '#8fd0ff'); poly(g, [[x + 120, b - 70], [x + 96, b - 30], [x + 120, b - 40]], '#e2533f'); poly(g, [[x + 180, b - 70], [x + 204, b - 30], [x + 180, b - 40]], '#e2533f'); }
  } },
  temple: { ground: ['#b9aed6', '#8f82b5'], far(x, b, k) {      // 神々の神殿
    g.globalAlpha = 0.9;
    if (k === 0) { for (const p of [30, 130, 230, 330]) { box(g, x + p, b - 214, 40, 214, 3, '#e9e3f6'); box(g, x + p - 8, b - 226, 56, 14, 3, '#d8b45a'); box(g, x + p - 6, b - 14, 52, 14, 3, '#cfc5e6'); for (const q of [10, 20, 30]) line(g, [[x + p + q, b - 206], [x + p + q, b - 20]], '#c3b8de', 3); } box(g, x + 14, b - 248, 378, 22, 3, '#e9e3f6'); poly(g, [[x + 4, b - 248], [x + 203, b - 322], [x + 402, b - 248]], '#d6cdec'); dot(g, x + 203, b - 276, 18, '#d8b45a'); }
    if (k === 1) { g.globalAlpha = 0.75; g.strokeStyle = '#e8c873'; g.lineWidth = 12; g.beginPath(); g.arc(x + 210, b - 190, 96, 0, 7); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(x + 210, b - 190, 74, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283; line(g, [[x + 210 + Math.cos(t) * 100, b - 190 + Math.sin(t) * 100], [x + 210 + Math.cos(t) * 122, b - 190 + Math.sin(t) * 122]], '#e8c873', 7); } g.globalAlpha = 0.9; box(g, x + 190, b - 96, 40, 96, 3, '#cfc5e6'); box(g, x + 172, b - 14, 76, 14, 3, '#e9e3f6'); }
    if (k === 2) { for (const p of [60, 280]) { box(g, x + p, b - 80, 70, 80, 4, '#cfc5e6'); box(g, x + p - 8, b - 92, 86, 14, 3, '#e9e3f6'); poly(g, [[x + p + 14, b - 92], [x + p + 56, b - 92], [x + p + 48, b - 150], [x + p + 22, b - 150]], '#d8b45a'); poly(g, [[x + p + 20, b - 150], [x + p + 35, b - 206], [x + p + 50, b - 150]], '#ff9a3c'); poly(g, [[x + p + 27, b - 150], [x + p + 35, b - 182], [x + p + 43, b - 150]], '#ffe27a'); } }
    g.globalAlpha = 0.8; for (const [p, q, r] of [[10, 8, 30], [58, 14, 38], [380, 8, 34], [336, 12, 26]]) dot(g, x + p, b - q, r, '#f6f2ff');
  } },
  snow: { ground: ['#eef6ff', '#c9dcee'], far(x, b, k, n) {       // 雪のクリスマスの夜
    for (let i = 0; i < 14; i++) { const p = (i * 137 + n * 61) % 420, q = (i * 97 + 30) % 320; g.globalAlpha = 0.5 + (i % 3) * 0.2; dot(g, x + p, b - 30 - q, 2 + i % 3, '#fff'); }
    g.globalAlpha = 1; g.fillStyle = '#d7e6f5'; g.beginPath(); g.ellipse(x + 210, b + 14, 260, 62, 0, 0, 7); g.fill();
    if (k === 0) for (const [p, s] of [[90, 1], [290, 1.35]]) { box(g, x + p - 9 * s, b - 46 * s, 18 * s, 46 * s, 2, '#6b4a3a'); for (const [y, w, h] of [[36, 74, 66], [78, 58, 58], [118, 40, 52]]) { poly(g, [[x + p - w * s, b - y * s], [x + p, b - (y + h) * s], [x + p + w * s, b - y * s]], '#2c6a4e'); poly(g, [[x + p - w * 0.45 * s, b - (y + h * 0.55) * s], [x + p, b - (y + h) * s], [x + p + w * 0.45 * s, b - (y + h * 0.55) * s], [x + p, b - (y + h * 0.42) * s]], '#f7fbff'); } for (const [q, y, c] of [[-40, 48, '#ffd84d'], [26, 54, '#ff6a5a'], [-10, 72, '#7fd0ff'], [-24, 98, '#ff6a5a'], [20, 104, '#ffd84d'], [2, 134, '#7fd0ff']]) dot(g, x + p + q * s, b - y * s, 5 * s, c); drawEvo(g, [x + p, b - 176 * s, 'star']); }
    if (k === 1) { box(g, x + 110, b - 140, 190, 140, 3, '#7a4438'); poly(g, [[x + 84, b - 134], [x + 205, b - 236], [x + 326, b - 134]], '#f7fbff'); poly(g, [[x + 112, b - 134], [x + 205, b - 212], [x + 298, b - 134]], '#5c2f2a'); box(g, x + 252, b - 232, 30, 58, 2, '#8c5a48'); box(g, x + 246, b - 240, 42, 14, 5, '#f7fbff'); for (const p of [132, 234]) { box(g, x + p, b - 104, 44, 44, 3, '#ffdf8a'); line(g, [[x + p + 22, b - 104], [x + p + 22, b - 60]], '#7a4438', 4); line(g, [[x + p, b - 82], [x + p + 44, b - 82]], '#7a4438', 4); } box(g, x + 188, b - 72, 34, 72, 3, '#a8323a'); dot(g, x + 205, b - 50, 9, '#2f9d62'); }
    if (k === 2) { dot(g, x + 206, b - 42, 48, '#fbfdff'); dot(g, x + 206, b - 112, 34, '#fbfdff'); box(g, x + 178, b - 152, 56, 10, 3, '#2c2a3a'); box(g, x + 188, b - 186, 36, 36, 3, '#2c2a3a'); box(g, x + 188, b - 162, 36, 8, 0, '#d8263a'); for (const p of [-10, 10]) dot(g, x + 206 + p, b - 118, 4, INK); poly(g, [[x + 206, b - 110], [x + 206, b - 102], [x + 180, b - 104]], '#f08a24'); line(g, [[x + 180, b - 82], [x + 232, b - 82]], '#d8263a', 11); line(g, [[x + 160, b - 60], [x + 124, b - 92]], '#7a5232', 6); line(g, [[x + 252, b - 60], [x + 290, b - 88]], '#7a5232', 6); }
  } },
  past: { ground: ['#c3985a', '#a47c42'], far(x, b, k) {
    if (k === 0) { poly(g, [[x, b], [x + 150, b - 210], [x + 220, b - 210], [x + 370, b]], '#8a5a44'); poly(g, [[x + 150, b - 210], [x + 220, b - 210], [x + 236, b - 160], [x + 208, b - 178], [x + 190, b - 130], [x + 168, b - 176], [x + 140, b - 166]], '#f0693c'); g.globalAlpha = 0.5; for (const [p, q, r] of [[185, 236, 24], [205, 270, 32], [180, 310, 40]]) dot(g, x + p, b - q, r, '#e8dccb'); g.globalAlpha = 1; }
    if (k === 1) { poly(g, [[x + 20, b], [x + 170, b - 170], [x + 320, b]], '#e0b96e'); poly(g, [[x + 170, b - 170], [x + 320, b], [x + 210, b]], '#c79a4e'); for (let i = 1; i < 5; i++) line(g, [[x + 20 + i * 30, b - i * 34], [x + 320 - i * 30, b - i * 34]], '#b98b42', 3); }
    if (k === 2) for (const [p, h] of [[110, 150], [260, 200]]) { line(g, [[x + p, b], [x + p + 14, b - h]], '#8a6238', 16); for (const t of [-2.6, -2, -1.2, -0.5, 0.1]) { g.strokeStyle = '#5f8f4a'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + p + 14, b - h); g.quadraticCurveTo(x + p + 14 + Math.cos(t) * 50, b - h + Math.sin(t) * 50 - 12, x + p + 14 + Math.cos(t) * 76, b - h + Math.sin(t) * 46 + 26); g.stroke(); } }
  } },
  digital: { ground: ['#0b1838', '#2fd0ff'], far(x, b, k, n) {   // デジタルの世界：光る回路のビルと、うかぶ画面と、0と1
    g.globalAlpha = 0.5; g.fillStyle = '#5fe8ff'; g.font = '700 22px monospace'; g.textAlign = 'center';
    for (let i = 0; i < 12; i++) { const p = (i * 137 + n * 61) % 420, q = (i * 89 + 40) % 300; g.fillText((i + n) % 3 ? '1' : '0', x + p, b - 60 - q); }
    g.globalAlpha = 0.85;
    [[10, 80, 170], [120, 60, 250], [220, 90, 200], [330, 70, 150]].forEach(([p, w, h], i) => {
      box(g, x + p, b - h, w, h, 4, i % 2 ? '#13265a' : '#172f6e');
      for (let r = 0; r < 6; r++) line(g, [[x + p + 10, b - h + 20 + r * 26], [x + p + w * 0.5, b - h + 20 + r * 26], [x + p + w * 0.5 + 10, b - h + 30 + r * 26], [x + p + w - 10, b - h + 30 + r * 26]], (r + i) % 3 ? '#2fd0ff' : '#ff6ad5', 2);
      dot(g, x + p + w - 12, b - h + 12, 4, '#ffe14a');
    });
    g.globalAlpha = 0.8;
    if (k === 0) { box(g, x + 140, b - 330 - (n % 2) * 20, 150, 96, 8, '#e8f6ff'); box(g, x + 140, b - 330 - (n % 2) * 20, 150, 18, 8, '#5f8cff'); for (const [q, c] of [[0, '#ff6a5a'], [14, '#ffe14a'], [28, '#4cc95f']]) dot(g, x + 282 - q, b - 321 - (n % 2) * 20, 4, c); for (let r = 0; r < 3; r++) box(g, x + 154, b - 298 + r * 18 - (n % 2) * 20, 90 - r * 20, 8, 3, '#9fb4d9'); }
    if (k === 1) { g.strokeStyle = '#5fe8ff'; g.lineWidth = 6; for (const r of [26, 50, 74]) { g.beginPath(); g.arc(x + 210, b - 220, r, Math.PI * 1.25, Math.PI * 1.75); g.stroke(); } dot(g, x + 210, b - 206, 10, '#5fe8ff'); }
    if (k === 2) { box(g, x + 120, b - 300, 70, 120, 12, '#0e1a3a'); box(g, x + 126, b - 292, 58, 96, 6, '#2fd0ff'); dot(g, x + 155, b - 188, 4, '#e8f6ff'); box(g, x + 250, b - 260, 120, 80, 6, '#e8f6ff'); poly(g, [[x + 296, b - 246], [x + 296, b - 206], [x + 306, b - 214], [x + 314, b - 198], [x + 320, b - 201], [x + 312, b - 217], [x + 324, b - 219]], '#1a1f3a'); }   // マウスのやじるし
    g.textAlign = 'center';
  } },
  tapecave: { ground: ['#5c5c5c', '#444444'], far(x, b, k, n) {   // 色がない世界の文房具の世界：白と黒と灰色だけ。石のかべと、たれ下がるテープ（あかりは置かない）
    g.globalAlpha = 0.6;
    for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) box(g, x + c * 72 + (r % 2) * 36 - 36, b - 60 - r * 48, 68, 44, 4, (r + c + n) % 3 ? '#3c3c3c' : '#4a4a4a');
    g.globalAlpha = 0.9;
    for (const [p, h] of [[130, 120], [180, 80], [380, 150]]) { g.globalAlpha = 0.55; box(g, x + p, b - 380, 22, h + 40, 2, '#f2f2f2'); g.globalAlpha = 0.9; poly(g, [[x + p, b - 340 + h], [x + p + 22, b - 340 + h], [x + p + 16, b - 330 + h], [x + p + 8, b - 336 + h]], '#f2f2f2'); }   // たれ下がるテープ
    if (k === 1) { g.strokeStyle = '#d0d0d0'; g.lineWidth = 16; g.beginPath(); g.arc(x + 240, b - 34, 34, 0, 7); g.stroke(); dot(g, x + 240, b - 34, 18, '#3c3c3c'); }   // 大きなテープの輪
    if (k === 2) for (let i = 0; i < 4; i++) { g.globalAlpha = 0.3; g.strokeStyle = i % 2 ? '#bdbdbd' : '#ffffff'; g.lineWidth = 8; g.beginPath(); g.arc(x + 210, b - 120, 90 - i * 11, Math.PI, 0); g.stroke(); }   // おくで光る、白い光
  } },
  surface: { ground: ['#b9b3a1', '#9a937f'], far(x, b, k) {       // 地上編：町の家、信号機と電柱、公園のすべり台
    g.globalAlpha = 0.9;
    if (k === 0) for (const [p, w, h, c, r] of [[20, 150, 130, '#f2e2c4', '#c8553f'], [200, 170, 170, '#dfeaf2', '#3f6a9a']]) {
      box(g, x + p, b - h, w, h, 3, c); poly(g, [[x + p - 14, b - h + 2], [x + p + w / 2, b - h - 62], [x + p + w + 14, b - h + 2]], r);
      for (const q of [0.18, 0.6]) { box(g, x + p + w * q, b - h + 26, 38, 32, 3, '#9fd0ef'); line(g, [[x + p + w * q + 19, b - h + 26], [x + p + w * q + 19, b - h + 58]], c, 3); }
      box(g, x + p + w * 0.42, b - 62, 30, 62, 3, '#8a5a3a'); dot(g, x + p + w * 0.42 + 24, b - 32, 3, '#ffd84d');
    }
    if (k === 1) {
      box(g, x + 60, b - 300, 14, 300, 3, '#8f8a80'); for (const q of [250, 270]) line(g, [[x + 46, b - q], [x + 88, b - q]], '#6f6a62', 5);   // 電柱と電線
      g.globalAlpha = 0.6; g.strokeStyle = '#4a4640'; g.lineWidth = 2; for (const q of [250, 270]) { g.beginPath(); g.moveTo(x - 360, b - q); g.quadraticCurveTo(x - 150, b - q + 30, x + 67, b - q); g.stroke(); } g.globalAlpha = 0.9;
      box(g, x + 250, b - 220, 10, 220, 2, '#6f747a'); box(g, x + 214, b - 268, 82, 42, 8, '#3a3f46');                             // 信号機
      [['#ff5a4a', 0], ['#ffd84d', 1], ['#4cd46a', 2]].forEach(([c, i]) => { g.globalAlpha = i === 0 ? 1 : 0.35; dot(g, x + 232 + i * 23, b - 247, 9, c); }); g.globalAlpha = 0.9;
      line(g, [[x + 330, b], [x + 330, b - 90]], '#7a5232', 12); dot(g, x + 330, b - 120, 46, '#5fa04a'); dot(g, x + 304, b - 100, 30, '#6db455'); dot(g, x + 358, b - 104, 30, '#4f8f3e');
    }
    if (k === 2) {
      line(g, [[x + 90, b], [x + 90, b - 130]], '#d8453a', 6); line(g, [[x + 120, b], [x + 120, b - 130]], '#d8453a', 6);              // すべり台
      for (let q = 20; q < 130; q += 24) line(g, [[x + 90, b - q], [x + 120, b - q]], '#d8453a', 4);
      box(g, x + 84, b - 138, 44, 12, 3, '#ffd84d'); poly(g, [[x + 120, b - 136], [x + 128, b - 128], [x + 250, b - 12], [x + 250, b], [x + 236, b], [x + 120, b - 120]], '#4aa8e0');
      for (const [p, r] of [[300, 54], [372, 40]]) { line(g, [[x + p, b], [x + p, b - r * 1.6]], '#7a5232', 12); dot(g, x + p, b - r * 2.1, r, '#5fa04a'); dot(g, x + p - r * 0.5, b - r * 1.7, r * 0.6, '#6db455'); }
    }
    g.globalAlpha = 0.85; for (const [p, q, r] of [[60, 300, 26], [92, 306, 34], [126, 298, 24]]) dot(g, x + p + k * 90, b - q, r, '#ffffff');   // 雲
  } },
  under: { ground: ['#5a3a22', '#3e2716'], far(x, b, k, n) {       // 地中編：土の層、根っこ、石、水晶、マグマ
    g.globalAlpha = 0.5; [[340, '#3a2616'], [250, '#4a3020'], [160, '#5a3a26']].forEach(([q, c], i) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, b - q); for (let p = 0; p <= 420; p += 70) g.quadraticCurveTo(x + p + 35, b - q + ((p / 70 + i + n) % 2 ? 18 : -18), x + p + 70, b - q); g.lineTo(x + 420, b - q + 60); g.lineTo(x, b - q + 60); g.fill(); });
    g.globalAlpha = 0.8;
    for (const [p, q, r] of [[40, 90, 14], [150, 200, 10], [300, 60, 16], [370, 230, 9], [220, 120, 8]]) { g.fillStyle = '#8a7a6a'; g.beginPath(); g.ellipse(x + p, b - q, r * 1.4, r, 0.3, 0, 7); g.fill(); }   // 小石
    if (k === 0) { g.strokeStyle = '#a07a4a'; g.lineCap = 'round'; for (const [p, d] of [[80, 1], [250, -1]]) { g.lineWidth = 10; g.beginPath(); g.moveTo(x + p, b - 360); g.quadraticCurveTo(x + p + 40 * d, b - 290, x + p, b - 220); g.quadraticCurveTo(x + p - 30 * d, b - 180, x + p + 10 * d, b - 140); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(x + p + 6 * d, b - 260); g.quadraticCurveTo(x + p + 60 * d, b - 240, x + p + 70 * d, b - 200); g.stroke(); } }
    if (k === 1) for (const [p, h, c] of [[120, 120, '#9fe8ff'], [150, 80, '#c8a8ff'], [176, 100, '#9fe8ff'], [300, 70, '#c8a8ff']]) { poly(g, [[x + p - 14, b], [x + p - 10, b - h * 0.8], [x + p, b - h], [x + p + 10, b - h * 0.8], [x + p + 14, b]], c); g.globalAlpha = 0.5; poly(g, [[x + p - 4, b - 8], [x + p, b - h + 10], [x + p + 4, b - 8]], '#ffffff'); g.globalAlpha = 0.8; }
    if (k === 2) { g.fillStyle = '#ff6a1c'; g.beginPath(); g.ellipse(x + 220, b - 6, 150, 22, 0, 0, 7); g.fill(); g.fillStyle = '#ffd84d'; g.beginPath(); g.ellipse(x + 220, b - 8, 90, 10, 0, 0, 7); g.fill(); for (const [p, q, r] of [[170, 34, 9], [240, 52, 7], [280, 30, 10]]) dot(g, x + p, b - q, r, '#ff8a3c'); }
  } }
};
/* 奥の景色。手前より半分の速さで動かして、奥行きを出す */
function drawFar(theme, left, right) {
  const base = GROUND - 60;
  if (WORLD[theme]) { for (let n = Math.floor(left / 420) - 1; n * 420 < right; n++) WORLD[theme].far(n * 420, base, ((n % 3) + 3) % 3, n); g.globalAlpha = 1; return; }
  if (theme === 'bed') {                              // 大きなまくらの山
    for (let n = Math.floor(left / 300); n * 300 < right; n++) {
      const x = n * 300, h = 120 + ((n * 47) % 60 + 60) % 60;
      box(g, x + 10, base - h, 250, h + 40, 46, ['#fff3e2', '#f6d7c3', '#dbe9ef'][(n % 3 + 3) % 3]);
      g.globalAlpha = 0.5; line(g, [[x + 60, base - h + 34], [x + 130, base - h + 52], [x + 205, base - h + 32]], '#d9b295', 4); g.globalAlpha = 1;
    }
  } else if (theme === 'floor') {                            // 机やいすの足
    for (let x = Math.floor(left / 330) * 330; x < right; x += 330) {
      g.globalAlpha = 0.45; g.fillStyle = '#5e3c25'; g.fillRect(x + 40, base - 700, 34, 700); g.fillRect(x + 190, base - 700, 22, 660);
      g.fillStyle = '#2c2a3a'; g.beginPath(); g.ellipse(x + 201, base - 22, 22, 20, 0, 0, 7); g.fill();
      g.fillStyle = '#fff3d6'; g.globalAlpha = 0.18; g.fillRect(x + 46, base - 700, 7, 700);
    }
  } else {
    const tall = theme === 'shelf' ? 90 : 0;
    const from = Math.floor(left / 360);
    for (let n = from; n * 360 < right; n++) {
      let x = n * 360;
      for (let i = 0; i < 5; i++) {
        const k = ((n * 3 + i * 7) % 5 + 5) % 5, w = 34 + k * 9, h = 130 + tall + ((n * 53 + i * 37) % 80 + 80) % 80;
        g.globalAlpha = 0.5; g.fillStyle = BOOKS[k]; g.fillRect(x, base - h, w - 3, h);
        g.globalAlpha = 0.35; g.fillStyle = '#fff3d6'; g.fillRect(x + 6, base - h + 18, w - 15, 8);
        x += w;
      }
    }
    if (theme === 'shelf') { g.globalAlpha = 0.55; g.fillStyle = '#3b2a22'; g.fillRect(left, base - 340, right - left, 22); }
  }
  g.globalAlpha = 1;
}
function drawGround(theme, left, right, bottom) {
  if (theme === 'bed') {                              // しま模様の毛布
    const t = GROUND - 60, mid = camX + viewW / 2, S = ['#d9743f', '#f7e3c6', '#8f5233', '#f7e3c6', '#e39a62'];
    const X = (x, k) => mid + (x - mid) * k;
    g.fillStyle = S[1]; g.fillRect(left, t, right - left, bottom - t);
    for (let n = Math.floor(left / 64) - 2; n * 64 < right + 128; n++) poly(g, [[X(n * 64, 0.94), t], [X(n * 64 + 65, 0.94), t], [X(n * 64 + 65, 1.2), bottom], [X(n * 64, 1.2), bottom]], S[(n % 5 + 5) % 5]);
    g.fillStyle = 'rgba(90,45,20,.25)'; g.fillRect(left, t - 2, right - left, 5);
    return;
  }
  const top = GROUND - 60, desk = theme === 'desk', world = WORLD[theme];
  g.fillStyle = world ? world.ground[0] : desk ? '#1f6b5a' : theme === 'floor' ? '#b07848' : '#5b3f30';
  g.fillRect(left, top, right - left, bottom - top);
  g.strokeStyle = world ? world.ground[1] : desk ? '#3d8a77' : theme === 'floor' ? '#8c5a32' : '#472f23'; g.lineWidth = desk ? 1.2 : 2.5;
  g.beginPath();
  for (let y = top + 24; y < bottom; y += 30) { g.moveTo(left, y); g.lineTo(right, y); }
  const gapX = desk ? 60 : 210, mid = camX + viewW / 2;
  for (let x = Math.floor(left / gapX) * gapX; x < right; x += gapX) { g.moveTo(mid + (x - mid) * 0.94, top); g.lineTo(mid + (x - mid) * 1.2, bottom); }
  g.stroke();
  g.fillStyle = desk ? '#e9e2c8' : 'rgba(0,0,0,.3)'; g.fillRect(left, top - 2, right - left, 4);
}

function drawLamp(top, lamp, shade) {
  const x = lamp.x, r = RULES.lampRadius;
  const light = g.createLinearGradient(0, top, 0, GROUND + 20);
  light.addColorStop(0, 'rgba(255,240,170,.75)'); light.addColorStop(1, 'rgba(255,240,170,.22)');
  g.globalAlpha = shade ? 0.4 : 1;                    // 相手のライトはうすく
  g.fillStyle = light; g.beginPath();
  g.moveTo(x - 26, top + 40); g.lineTo(x + 26, top + 40);
  g.lineTo(x + r, GROUND + 8); g.ellipse(x, GROUND + 8, r, 24, 0, 0, Math.PI); g.closePath(); g.fill();
  line(g, [[x, top - 300], [x, top + 18]], '#34384b', 7);
  poly(g, [[x - 14, top + 14], [x + 14, top + 14], [x + 36, top + 44], [x - 36, top + 44]], shade ? '#8d8a94' : '#e2533f');
  g.globalAlpha = 1;
}

/* 授業中ストーリーの先生。ふだんは黒板のほうを向き、ときどきふりむく */
const watched = () => !!battle.teacher && battle.teacher.state === 'look';
function drawTeacher() {
  const st = battle.teacher.state, x = camX + viewW * 0.56, shaky = st === 'warn' ? Math.sin(battle.teacher.t * 30) * 0.03 : 0;
  put('teacher', st === 'look' ? 0 : 1, x, GROUND - 52, { rot: shaky, s: 1.08 });
  g.textAlign = 'center'; g.font = '900 46px "BIZ UDPGothic","Meiryo",sans-serif'; g.lineWidth = 8; g.lineJoin = 'round'; g.strokeStyle = INK;
  if (st !== 'write') { const s = st === 'look' ? '！' : '？'; g.strokeText(s, x - 58, GROUND - 190); g.fillStyle = st === 'look' ? '#ff6a4a' : '#ffe07a'; g.fillText(s, x - 58, GROUND - 190); }
}

/* 頭の上に出す属性の札。敵は持っている属性、味方は対応属性。
   重なるときは上へずらし、同じキャラが並ぶときは1つにまとめる */
function drawAllTags() {
  const placed = [], seen = [], foes = battle.fighters.filter(o => o.side === -1).sort((a, b) => a.x - b.x);
  const mine = showTags ? battle.fighters.filter(o => o.side === 1).sort((a, b) => b.x - a.x) : [];
  for (const f of [...foes, ...mine]) {
    if (f.x < camX - 60 || f.x > camX + viewW + 60 || seen.some(s => s.id === f.def.id && Math.abs(s.x - f.x) < (f.side === 1 ? 90 : 40))) continue;
    seen.push({ id: f.def.id, x: f.x });
    const tags = f.side === -1 ? f.def.type.map(t => TYPES[t]) : [...allyTags(f.def.strong), ...allyTags(f.def.guard, true)], half = tagWidth(tags) / 2;
    let y = GROUND - (f.def.boss ? 218 : isStar(f.def) ? (f.evo > 2 ? 206 + (f.evo - 3) * 10 : 168) : f.evo === 2 ? 158 : 137) - (FLOAT[f.def.id] || 0);   // 浮いているキャラは、そのぶん上に
    while (placed.some(p => Math.abs(p.x - f.x) < p.half + half + 3 && Math.abs(p.y - y) < 18) && y > 60) y -= 19;
    placed.push({ x: f.x, y, half });
    drawTags(tags, f.x, y);
  }
}
const allyTags = (list, hollow) => list.length === ALL.length ? [{ name: 'すべて', color: '#b3261e', hollow }] : list.map(t => ({ ...TYPES[t], hollow }));
const tagWidth = tags => tags.reduce((s, t) => s + t.name.length * 12 + 10, -2);
function drawTags(types, x, y) {
  g.font = '700 12px "BIZ UDPGothic","Meiryo",sans-serif'; g.textAlign = 'center';
  const ws = types.map(t => t.name.length * 12 + 8);
  let left = x - tagWidth(types) / 2;
  types.forEach((t, i) => {
    box(g, left - 1, y - 8, ws[i] + 2, 17, 4, t.hollow ? t.color : '#fffdf6'); box(g, left + (t.hollow ? 1 : 0), y - (t.hollow ? 6 : 7), ws[i] - (t.hollow ? 2 : 0), t.hollow ? 13 : 15, 3, t.hollow ? '#fffdf6' : t.color);
    g.fillStyle = t.hollow ? t.color : '#fff'; g.fillText(t.name, left + ws[i] / 2, y + 5);
    left += ws[i] + 2;
  });
}

const AURA = { nijitape: '#e6e6e6', tablet: '#5fe8ff', yotobari: '#a08bff', yukishiro: '#d8f3ff', hoshiochi: '#ffb347', randcut: '#ff5a6a', santafude: '#ffd84d', monokeshi: '#3fd0a0', sumiryu: '#9a6bff' };
const FREE_FLY = { sumiryu: 1, miniryu: 0.8 };       // 空を自由に飛びまわる大きさ（浮いているキャラのうち、秘伝の龍とその手下）
const MOUTH = { sumiryu: [96, -122], miniryu: [44, -36] };   // 絵の中の、龍の口の場所
function drawFighter(f) {
  const lane = (f.id * 7) % 22, y = GROUND + lane - 4, boss = f.def.boss, s = boss ? 1.25 : f.evo > 2 ? 1.16 + (f.evo - 2) * 0.03 : [1, 1.08, 1.16][f.evo] || 1;
  let x = f.x, rot = 0, bob = 0, frame = 0, wand = 0, glow = 0;
  const lift = (FLOAT[f.def.id] || 0) * s;           // 浮いているキャラは、地面から少し上に
  if (watched()) { /* 先生が見ている間は、ただの文房具のふり */ }
  else if (f.state === 'knock') { rot = -f.side * 0.35; bob = -Math.sin((0.35 - f.t) / 0.35 * Math.PI) * 34; }
  else if (f.stop > 0) rot = Math.sin(battle.time * 40) * 0.03;
  else if (lift) {                                    // 浮いているキャラ：ゆっくり上下にただよい、形も少しずつ変わる。ふりかぶりと攻撃も、なめらかに
    const t = battle.time + f.id * 0.37, k = f.side, ease = q => q * q * (3 - 2 * q), back = Math.min(0.45, f.def.interval * 0.4);
    frame = (Math.sin(t * 3.2) + 1) / 2; bob = Math.sin(t * 2.3) * 6; rot = Math.sin(t * 1.7) * 0.035; wand = Math.sin(t * 2.6) * 0.12;
    let rise = 0, dash = 0;                           // rise：ふりかぶりで上がる量 / dash：攻撃でとびこむ量（どちらも 0〜1）
    if (f.state === 'walk') rot += k * 0.04;
    else if (f.state === 'windup') { const q = ease(Math.max(0, Math.min(1, 1 - f.t / f.def.windup))); rot -= k * 0.14 * q; x -= k * 6 * q; wand = -1.1 * q; glow = q; rise = q; }
    else if (f.rest > f.def.interval - back) { const q = (f.def.interval - f.rest) / back, p = Math.sin(Math.min(1, q) * Math.PI); x += k * 12 * p; rot += k * 0.12 * p; glow = 1 - Math.min(1, q); dash = p;
      wand = q < 0.4 ? -1.1 + 1.9 * ease(q / 0.4) : 0.8 * (1 - ease(Math.min(1, (q - 0.4) / 0.6))); }   // 杖を上から前へふり下ろし、もとにもどす
    const free = FREE_FLY[f.def.id];
    if (free) {                                       // 秘伝の龍と手下：8の字をえがいて、前後・上下に大きく自由に飛びまわる。ときどき高くまいあがる
      const w = t * 0.85, soar = Math.max(0, Math.sin(t * 0.33)) ** 2;
      x += (Math.sin(w) * 26 + k * dash * 20) * free;
      bob += (Math.sin(w * 2) * 14 - soar * 26 - rise * 24 + dash * 10) * free;
      rot += (Math.cos(w) * 0.08 + Math.cos(w * 2) * 0.05 - k * rise * 0.1) * free;
    }
  }
  else if (f.state === 'walk') { frame = Math.floor(f.age * 6) % 2; rot = Math.sin(f.age * 12) * 0.05; bob = -Math.abs(Math.sin(f.age * 12)) * 4; }
  else if (f.state === 'windup') rot = -f.side * 0.22;
  else if (f.rest > f.def.interval - 0.15) { x += f.side * 14; rot = f.side * 0.24; }
  bob -= lift;
  const mouth = MOUTH[f.def.id];
  if (mouth) f.mouth = [x + f.side * mouth[0] * s, y + bob + mouth[1] * s];   // 火をはくときの、口の場所（飛びまわっても、口から火が出るように）
  if (isStar(f.def)) {                                // 限定と伝説レアの足もとの光
    const r = 62 + Math.sin(battle.time * 4) * 6; g.strokeStyle = f.evo > 2 ? formColor(f.def.id, f.evo) : AURA[f.def.id]; g.lineWidth = f.evo > 2 ? 8 : 5; g.globalAlpha = 0.85;
    g.beginPath(); g.ellipse(f.x, y + 2, r, r * 0.22, 0, 0, 7); g.stroke(); g.globalAlpha = 1;
  }
  if (f.evo === 2 && !isStar(f.def)) {             // 第三形態の足もとの光
    const r = 44 + Math.sin(battle.time * 5 + f.id) * 4; g.strokeStyle = '#ffd95a'; g.lineWidth = 4; g.globalAlpha = 0.8;
    g.beginPath(); g.ellipse(f.x, y + 2, r, r * 0.24, 0, 0, 7); g.stroke(); g.globalAlpha = 1;
  }
  if (duel) { g.strokeStyle = f.side === 1 ? '#3d8fd1' : '#e2533f'; g.lineWidth = 5; g.beginPath(); g.ellipse(f.x, y + 2, 34 * s, 9, 0, 0, 7); g.stroke(); }   // 対戦の色わけ：左が青、右が赤
  if (f.raged) {                                      // 本気モードの赤い光
    const p = (battle.time * 1.6) % 1; g.strokeStyle = '#ff4a2e'; g.lineWidth = 9 * (1 - p) + 1; g.globalAlpha = 1 - p;
    g.beginPath(); g.ellipse(f.x, y, 60 + p * 80, 14 + p * 18, 0, 0, 7); g.stroke(); g.globalAlpha = 1;
    for (const k of [-1, 1]) line(g, [[f.x + k * 92, y - 190], [f.x + k * 80, y - 206], [f.x + k * 98, y - 214], [f.x + k * 88, y - 232]], '#ff4a2e', 6);
  }
  g.fillStyle = 'rgba(10,25,30,.35)'; g.beginPath(); g.ellipse(f.x, y + 2, 28 * s, 6, 0, 0, 7); g.fill();
  const wavy = f.def.id === 'yotobari';             // ヨトバリの杖は、絵からはずして、ここで動かす
  put(f.def.id, frame, x, y + bob, { rot, s, evo: f.evo, flip: f.side === -1 && !f.def.type, mono: f.side === -1 && !!battle.stage && battle.stage.theme === 'tapecave',   // 色がない世界では、敵はみんな白黒
    bare: wavy, after: wavy && (() => { g.translate(YOTO_HAND[0], YOTO_HAND[1]); yotoWand(g, wand, glow, true); }) });
  if (f.slow > 0) { g.fillStyle = 'rgba(255,243,209,.9)'; g.beginPath(); g.ellipse(f.x, y, 26 * s, 6, 0, 0, 7); g.fill(); }
  if (f.stop > 0) { g.save(); g.translate(f.x, y - 34 * s - lift); g.rotate(-0.25); g.globalAlpha = 0.75; g.fillStyle = '#e6cf95'; g.fillRect(-42 * s, -9, 84 * s, 18); g.restore(); }
  const low = y - (boss ? 196 : 112);
  if (f.weak > 0) poly(g, [[f.x - 34, low - 12], [f.x - 22, low - 12], [f.x - 22, low], [f.x - 16, low], [f.x - 28, low + 13], [f.x - 40, low], [f.x - 34, low]], '#3d8fd1');
  if (f.crack > 0) line(g, [[f.x + 22, low - 12], [f.x + 30, low - 4], [f.x + 22, low + 2], [f.x + 32, low + 12]], '#ff5a3c', 4);
  if (f.side === 1 && battle.buff.power > 0) poly(g, [[f.x - 8, y - 112], [f.x, y - 122], [f.x + 8, y - 112]], '#ff8a3c');
  if (f.hp < f.maxHp) {
    const w = boss ? 130 : 44, top = y - (boss ? 205 : 124) - lift;
    g.fillStyle = INK; g.fillRect(f.x - w / 2 - 1, top - 1, w + 2, 7);
    g.fillStyle = f.side === 1 ? '#7fd18b' : '#ff8a70'; g.fillRect(f.x - w / 2, top, w * Math.max(0, f.hp / f.maxHp), 5);
  }
}

function drawEffects(dt) {
  effects = effects.filter(e => (e.t += dt) < e.life);
  for (const e of effects) {
    const p = e.t / e.life;
    g.globalAlpha = 1 - p;
    if (e.kind === 'spark') {
      g.strokeStyle = e.color; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath();
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * 6.28 + e.x, r1 = e.r * (0.3 + p * 0.5), r2 = e.r * (0.6 + p * 0.7);
        g.moveTo(e.x + Math.cos(a) * r1, e.y + Math.sin(a) * r1); g.lineTo(e.x + Math.cos(a) * r2, e.y + Math.sin(a) * r2);
      }
      g.stroke();
    } else if (e.kind === 'snow') {                     // 星と雪が、広い範囲にふりそそぐ
      for (let i = 0; i < 26; i++) {
        const r = k => { const v = Math.sin((i + 1) * k) * 999; return v - Math.floor(v); }, x = e.x + (r(12.9) - 0.5) * 620 + Math.sin(p * 5 + i) * 16, y = GROUND - 330 + r(78.2) * 130 + p * (190 + r(37.7) * 110);
        if (i % 3) dot(g, x, y, 4 + r(5.1) * 5, '#fffdf6'); else drawEvo(g, [x, y, 'star']);
      }
    } else if (e.kind === 'flash') {                    // 画面全体が光る
      g.globalAlpha = (1 - p) * 0.5; g.fillStyle = e.color || '#f3e6ff'; g.fillRect(camX - 40, -600, viewW + 80, 1600);
    } else if (e.kind === 'tape') {                     // のびるセロハンテープ。テープ台から敵まで、すきとおった帯（色はつけない）
      const y = GROUND - 62 + (e.dy || 0), k = e.side, end = e.from + (e.x - e.from) * Math.min(1, p * 3), a = p < 0.6 ? 1 : (1 - p) / 0.4;
      g.globalAlpha = a * 0.8; line(g, [[e.from + k * 30, y], [end, y]], '#ffffff', 16);
      g.globalAlpha = a * 0.7; for (const d of [-8, 8]) line(g, [[e.from + k * 30, y + d], [end, y + d]], '#8a8a8a', 1.6);
    } else if (e.kind === 'wrap') {                     // ぐるぐる巻き。敵のまわりに、白いテープの輪が巻きつく
      g.globalAlpha = Math.min(1, (1 - p) * 2) * 0.9; const sc = e.size || 1, n = Math.min(e.rings || 4, 1 + Math.floor(p * 8));
      for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(e.x, GROUND - (30 + i * 18) * sc, 34 * sc, 9 * sc, -0.15, 0, 7); g.strokeStyle = '#7a7a7a'; g.lineWidth = 8; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.stroke(); }
    } else if (e.kind === 'cone') {                     // フラッシュライトの光。タブレットから敵へ広がる
      const y = GROUND - 70, k = e.side, w = 30 + Math.abs(e.x - e.from) * 0.32;
      g.globalAlpha = (1 - p) * 0.55; poly(g, [[e.from + k * 18, y - 8], [e.x + k * 30, y - w], [e.x + k * 30, y + w * 0.7], [e.from + k * 18, y + 8]], '#f4feff');
      g.globalAlpha = (1 - p) * 0.8; poly(g, [[e.from + k * 18, y - 3], [e.x + k * 30, y - w * 0.4], [e.x + k * 30, y + w * 0.3], [e.from + k * 18, y + 3]], '#bff6ff');
    } else if (e.kind === 'pixels') {                   // 爆発で飛び散る、四角い光のつぶ
      for (let i = 0; i < 30; i++) {
        const r = q => { const v = Math.sin((i + 1) * q) * 999; return v - Math.floor(v); }, t = r(12.9) * 6.283, d = (60 + r(78.2) * 300) * Math.min(1, p * 1.6), s = 6 + r(5.1) * 10;
        g.fillStyle = ['#5fe8ff', '#ffe14a', '#ffffff', '#ff6ad5'][i % 4]; g.fillRect(e.x + Math.cos(t) * d - s / 2, GROUND - 80 + Math.sin(t) * d * 0.6 + p * p * 120 - s / 2, s, s);
      }
    } else if (e.kind === 'bolt') {                     // 破壊の神の手から、敵へ落ちるいなずま
      const dx = e.x - e.from, dy = e.y - e.top, far = Math.hypot(dx, dy) || 1, n = Math.max(4, Math.round(far / 62)), pts = [];
      for (let i = 0; i <= n; i++) { const q = i / n, j = i && i < n ? (i % 2 ? 1 : -1) * (13 + Math.abs(Math.sin(i * 12.9 + e.x)) * 15) : 0; pts.push([e.from + dx * q - dy / far * j, e.top + dy * q + dx / far * j]); }
      const [c1, c2] = e.hue || ['#8a4bff', '#ffe14a'];
      line(g, pts, c1, (e.hue ? 22 : 16) * (1 - p)); line(g, pts, c2, (e.hue ? 12 : 9) * (1 - p)); line(g, pts, '#fff', 3.5 * (1 - p));
    } else if (e.kind === 'shot') {
      g.globalAlpha = 1; g.strokeStyle = e.side === 1 ? '#e8edf1' : '#ffb09c'; g.lineWidth = 5;
      g.strokeRect(e.from + (e.x - e.from) * p - 8, e.y - 6, 16, 10);
    } else if (e.kind === 'beam') {
      line(g, [[e.from, e.y], [e.x, e.y]], e.side === 1 ? '#ff5a4a' : '#ffb09c', 12 * (1 - p)); line(g, [[e.from, e.y], [e.x, e.y]], '#fff', 4 * (1 - p));
    } else if (e.kind === 'wave') {
      if (e.fill) { g.fillStyle = e.fill; g.globalAlpha = (1 - p) * 0.6; g.beginPath(); g.ellipse(e.x, GROUND - 40, e.r * Math.min(1, p * 2.5), 120 * Math.min(1, p * 2.5), 0, 0, 7); g.fill(); g.globalAlpha = 1 - p; }
      g.strokeStyle = e.color || '#fffdf6'; g.lineWidth = 12 * (1 - p); g.beginPath(); g.ellipse(e.x, GROUND + 6, e.r * p, 26 * p, 0, 0, 7); g.stroke();
    } else if (e.kind === 'slash') {
      const r = 70 * Math.min(1, p * 3);
      for (const k of [1, -1]) { line(g, [[e.x - r, e.y - r * k], [e.x + r, e.y + r * k]], '#8fd0ff', 12 * (1 - p)); line(g, [[e.x - r, e.y - r * k], [e.x + r, e.y + r * k]], '#fff', 5 * (1 - p)); }
    } else if (e.kind === 'circle') {                   // 紫の魔法陣。敵の足もとでまわりながら開き、光の柱が立つ
      const R = (e.r || 70) * Math.min(1, p * 4), cy = GROUND + 4, spin = e.t * 2.4 + e.x;
      if (p < 0.7) {
        const h = 230 * Math.min(1, p * 5), w = R * 0.5, lg = g.createLinearGradient(0, cy - h, 0, cy);
        lg.addColorStop(0, 'rgba(160,139,255,0)'); lg.addColorStop(1, 'rgba(200,184,255,.85)');
        g.globalAlpha = 1 - p / 0.7; g.fillStyle = lg; g.fillRect(e.x - w, cy - h, w * 2, h);
      }
      g.globalAlpha = Math.min(1, (1 - p) * 2.5);
      g.save(); g.translate(e.x, cy); g.scale(1, 0.3);
      g.lineWidth = 7; g.strokeStyle = '#7a4fe0'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
      g.lineWidth = 3; g.strokeStyle = '#e0d4ff'; g.beginPath(); g.arc(0, 0, R * 0.8, 0, 7); g.stroke();
      g.lineWidth = 4; g.strokeStyle = '#b89cff'; g.beginPath();
      for (let i = 0; i <= 5; i++) { const t = spin + i * Math.PI * 0.8, px = Math.cos(t) * R * 0.8, py = Math.sin(t) * R * 0.8; i ? g.lineTo(px, py) : g.moveTo(px, py); }   // 星
      g.stroke();
      for (let i = 0; i < 12; i++) { const t = -spin * 0.7 + i * Math.PI / 6; dot(g, Math.cos(t) * R * 0.9, Math.sin(t) * R * 0.9, 3.5, i % 2 ? '#fff6c9' : '#c9b8ff'); }   // まわりの小さな文字
      g.restore();
    } else if (e.kind === 'flame') {                    // 紫のほのお。地面から何本も立ちのぼって、ゆらぐ
      const s = e.size || 1, rise = Math.min(1, p * 3), base = GROUND + 2;
      g.globalAlpha = Math.min(1, (1 - p) * 2);
      for (let i = 0; i < 7; i++) {
        const r = q => { const v = Math.sin((i + 1) * q + e.x) * 999; return v - Math.floor(v); };
        const x = e.x + (r(12.9) - 0.5) * 80 * s, h = (50 + r(78.2) * 80) * s * rise * (1 - p * 0.4), w = (12 + r(5.1) * 10) * s, sway = Math.sin(e.t * 18 + i) * 7 * s;
        for (const [k, c] of [[1, '#5a2fb8'], [0.72, '#a070ff'], [0.42, '#f3e8ff']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - w * k, base); g.quadraticCurveTo(x - w * k, base - h * k * 0.55, x + sway * k, base - h * k); g.quadraticCurveTo(x + w * k, base - h * k * 0.55, x + w * k, base); g.closePath(); g.fill(); }
      }
    } else if (e.kind === 'breath') {                   // 口からはく、紫の火のいき
      const k = e.side, x0 = e.sx != null ? e.sx : e.from + k * e.dx, y0 = e.sy != null ? e.sy : GROUND - e.dy, x1 = e.x, y1 = GROUND - 40, reach = Math.min(1, p * 3.5), s = e.size || 1;
      g.globalAlpha = Math.min(1, (1 - p) * 2) * 0.9;
      for (let i = 0; i < 14; i++) { const q = i / 13 * reach, wob = Math.sin(e.t * 30 + i * 1.7) * 6 * s; dot(g, x0 + (x1 - x0) * q, y0 + (y1 - y0) * q + wob, (5 + q * 15) * s, i % 3 ? '#9a6bff' : '#ecdfff'); }
    } else if (e.kind === 'blade') {                    // ランドセルカッターの、のびる刃。ぐーんとのびて、少し止まり、もどる
      const k = e.side, y = GROUND - 66, x0 = e.from + k * 34, out = p < 0.3 ? p / 0.3 : p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4, len = Math.abs(e.x + k * 40 - x0) * out, x1 = x0 + k * len;
      g.globalAlpha = 1;
      if (len > 4) {
        poly(g, [[x0, y - 13], [x1 - k * 18, y - 13], [x1 + k * 4, y + 13], [x0, y + 13]], '#4aa3e0');
        poly(g, [[x0, y - 9], [x1 - k * 18, y - 9], [x1 - k * 2, y + 9], [x0, y + 9]], '#dff6ff');
        for (let d = 28; d < len - 20; d += 28) line(g, [[x0 + k * d, y + 9], [x0 + k * (d + 12), y - 9]], '#7fb6d9', 2);   // カッターの刃の折り線
        line(g, [[x0, y - 2], [x1 - k * 12, y - 2]], '#ffffff', 3);
        g.globalAlpha = 0.5; dot(g, x1, y, 18, '#bfe9ff'); g.globalAlpha = 1;
      }
    } else if (e.kind === 'text') {
      const x = e.fixed ? camX + viewW / 2 : e.x;
      g.globalAlpha = Math.min(1, (1 - p) * 2);
      g.fillStyle = e.color || '#fff1a8'; g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; g.textAlign = 'center';
      g.font = `900 ${e.size}px "BIZ UDPGothic","Meiryo",sans-serif`;
      if (e.fixed) { const w = g.measureText(e.text).width, most = viewW * 0.94; if (w > most) g.font = g.font.replace(/[\d.]+px/, e.size * most / w + 'px'); }   // 長い文字は、画面に収まる大きさにする
      g.strokeText(e.text, x, e.y - p * 40); g.fillText(e.text, x, e.y - p * 40);
    }
  }
  g.globalAlpha = 1;
}

/* 下の小さな地図。緑=味方、赤=敵、黄=ライト、白わく=今見えている範囲 */
function drawMiniMap(bottom) {
  const w = Math.min(460, viewW * 0.7), k = w / battle.width, x = camX + (viewW - w) / 2, y = bottom - 18;
  box(g, x - 8, y - 9, w + 16, 18, 4, 'rgba(20,24,40,.75)');
  g.fillStyle = '#f4c542'; g.globalAlpha = 0.45; g.fillRect(x + (me().lamp.x - RULES.lampRadius) * k, y - 7, RULES.lampRadius * 2 * k, 14); g.globalAlpha = 1;
  for (const f of battle.fighters) dot(g, x + f.x * k, y, f.def.boss ? 6 : 3, f.side === 1 ? '#8fe39c' : '#ff7a60');
  g.strokeStyle = '#fff'; g.lineWidth = 2;
  const l = Math.max(0, camX), r = Math.min(battle.width, camX + viewW);
  g.strokeRect(x + l * k, y - 8, (r - l) * k, 16);
}

function draw(dt) {
  const d = view.width / (view.getBoundingClientRect().width || 1), theme = duel ? battle.theme : eventNow ? eventNow.ev.theme : playing === 'story' ? 'class' : battle.stage.theme || CHAPTERS[Math.floor(stageNo / 5)].theme;
  let sx = 0, sy = 0;
  if (shake > 0) { shake = Math.max(0, shake - dt * 30); sx = Math.sin(battle.time * 90) * shake; sy = Math.cos(battle.time * 70) * shake * 0.6; }
  const look = cam => g.setTransform(d * scale, 0, 0, d * scale, d * scale * (sx - cam), d * (offY + sy * scale));
  const top = -offY / scale - 20, bottom = view.height / d / scale - offY / scale;
  look(0);
  const wall = g.createLinearGradient(0, 0, 0, GROUND - 60);
  wall.addColorStop(0, battle.stage.sky[0]); wall.addColorStop(1, battle.stage.sky[1]);
  g.fillStyle = wall; g.fillRect(-30, top, viewW + 60, GROUND - top);
  look(camX * 0.5); drawFar(theme, camX * 0.5 - 30, camX * 0.5 + viewW + 30);
  look(camX); if (battle.teacher) drawTeacher();
  drawGround(theme, camX - 30, camX + viewW + 30, bottom + 30);
  if (duel) drawLamp(top + 24, battle.seats[-1].lamp, true);
  drawLamp(top + 24, me().lamp);
  put('penstand', 0, battle.baseL - 35, GROUND + 4, { rot: (battle.playerHp / battle.playerMax - 1) * 0.12, s: 1.15 });
  put(duel ? 'penstand' : 'bin', 0, battle.baseR + 35, GROUND + 4, { rot: (1 - battle.enemyHp / battle.enemyMax) * 0.12, s: 1.15, flip: !!duel, mono: !!battle.stage && battle.stage.theme === 'tapecave' });
  [...battle.fighters].sort((a, b) => (a.id * 7) % 22 - (b.id * 7) % 22).forEach(drawFighter);
  if (!duel) drawAllTags();
  for (const w of duel ? [battle.seats[1].weight, battle.seats[-1].weight] : [battle.weight]) if (w.falling > 0) {
    const y = GROUND - 420 * Math.pow(w.falling / RULES.weightFall, 0.6);
    poly(g, [[w.x - 70, y], [w.x - 54, y - 60], [w.x + 54, y - 60], [w.x + 70, y]], '#3b3f55');
    poly(g, [[w.x - 54, y - 60], [w.x - 40, y - 72], [w.x + 40, y - 72], [w.x + 54, y - 60]], '#6d7390');
    dot(g, w.x, y - 82, 14, '#f4c542');
  }
  drawEffects(dt);
  drawMiniMap(bottom);
}

const calm = matchMedia('(prefers-reduced-motion: reduce)');   // 動きや光をひかえめにする設定
/* engine.js から届いた出来事を、音と演出に変える */
function handleEvents() {
  const b = battle;
  for (const e of b.events.splice(0)) {
    if (e.type === 'hit') {
      const y = GROUND - 42, who = e.who && b.fighters.find(o => o.id === e.who), mouth = who && who.mouth ? { sx: who.mouth[0], sy: who.mouth[1] } : {};   // 火をはいた龍の、いまの口の場所
      const def = unitOf(e.id) || MINIONS[e.id] || {}, fx = def.fx;
      if (fx === 'cutter') effects.push({ kind: 'slash', x: e.x, y, t: 0, life: 0.4 }, { kind: 'slash', x: e.x + 70, y: y - 20, t: 0, life: 0.45 }, { kind: 'slash', x: e.x - 50, y: y - 10, t: 0, life: 0.35 });
      else if (fx === 'slash') effects.push({ kind: 'slash', x: e.x, y, t: 0, life: 0.3 });
      else if (fx === 'flash') effects.push({ kind: 'cone', side: e.side, from: e.from, x: e.x, t: 0, life: 0.35 });
      else if (fx === 'tape') {                          // 基地からテープをのばし、当たった敵をひとりずつぐるぐる巻きに
        const xs = e.xs && e.xs.length ? e.xs : [e.x], far = xs.reduce((a, x) => (x - a) * e.side > 0 ? x : a, xs[0]), spots = [];
        for (const x of xs) if (!spots.some(s => Math.abs(s - x) < 40)) spots.push(x);
        effects.push({ kind: 'tape', side: e.side, from: e.from, x: far, t: 0, life: 0.6 }, ...spots.slice(0, 8).map(x => ({ kind: 'wrap', x, t: 0, life: 0.9 })));
      }
      else if (fx && !['night', 'xmas', 'magic', 'ryu', 'flame'].includes(fx) || ['stapler', 'sticky', 'lead', 'fountain'].includes(e.id)) effects.push({ kind: fx === 'beam' ? 'beam' : 'shot', side: e.side, from: e.from, x: e.x, y, t: 0, life: 0.14 });
      effects.push({ kind: 'spark', x: e.x, y, r: e.big || e.crit ? 52 : 26, color: e.side === 1 ? '#fff1a8' : '#ffb09c', t: 0, life: 0.28 });
      if (e.crit) effects.push({ kind: 'text', text: '大当たり！', color: '#d7ee3f', x: e.x, y: GROUND - 120, size: 30, t: 0, life: 0.8 });
      else if (e.guard && Math.random() < 0.5) effects.push({ kind: 'text', text: 'ガード', color: '#bfe4ff', x: e.x, y: GROUND - 115, size: 18, t: 0, life: 0.6 });
      else if (e.bonus && e.big) effects.push({ kind: 'text', text: 'とくい攻撃！', color: '#ffd0c2', x: e.x, y: GROUND - 120, size: 20, t: 0, life: 0.7 });
      if (e.id === 'mofudog') {
        effects.push({ kind: 'text', text: 'ワン！', color: '#ffe07a', x: e.from - 70, y: GROUND - 160, size: 46, t: 0, life: 0.8 }, { kind: 'wave', x: e.x, r: 150, t: 0, life: 0.5 });
        shake = 6; Sound.play('bark');
      } else if (fx === 'night') {
        effects.push({ kind: 'wave', x: e.x, r: 330, color: '#a08bff', fill: '#1a1533', t: 0, life: 0.9 }, { kind: 'spark', x: e.x, y, r: 150, color: '#c9b8ff', t: 0, life: 0.6 }, { kind: 'text', text: unitOf(e.id).shout + '！', color: '#d3c6ff', x: e.x, y: GROUND - 165, size: 46, t: 0, life: 1 });
        shake = 14; Sound.play('boom');
      } else if (fx === 'magic' || fx === 'ryu') {     // ヨトバリ：敵の足もとに紫の魔法陣 / スミリュウ：遠くは魔法陣、近くは紫のほのお
        const spots = []; for (const x of e.xs && e.xs.length ? e.xs : [e.x]) if (!spots.some(s => Math.abs(s - x) < 45)) spots.push(x);
        const near = x => fx === 'ryu' && Math.abs(x - e.from) <= def.near;
        for (const x of spots.slice(0, 10)) effects.push(near(x) ? { kind: 'flame', x, size: 1.1, t: 0, life: 0.8 } : { kind: 'circle', x, r: fx === 'ryu' ? 82 : 72, t: 0, life: 1 });
        const close = spots.filter(near);
        if (close.length) effects.push({ kind: 'breath', side: e.side, from: e.from, dx: 96, dy: 150, ...mouth, x: close[0], size: 1.2, t: 0, life: 0.6 });
        effects.push({ kind: 'text', text: def.shout + '！', color: '#d3c6ff', x: e.x, y: GROUND - 175, size: 44, t: 0, life: 1 });
        shake = fx === 'ryu' ? 14 : 10; Sound.play('boom');
      } else if (fx === 'flame') {                       // ちび墨龍の、小さな紫のほのお
        effects.push({ kind: 'breath', side: e.side, from: e.from, dx: 42, dy: 72, ...mouth, x: e.x, size: 0.55, t: 0, life: 0.45 }, { kind: 'flame', x: e.x, size: 0.55, t: 0, life: 0.55 });
        Sound.play('hit');
      } else if (fx === 'xmas') {
        effects.push({ kind: 'wave', x: e.x, r: 320, color: '#ffd84d', fill: '#e6fbff', t: 0, life: 0.8 }, { kind: 'snow', x: e.x, t: 0, life: 1.5 }, { kind: 'text', text: unitOf(e.id).shout + '！', color: '#ffe68a', x: e.x, y: GROUND - 165, size: 42, t: 0, life: 1.1 });
        shake = 10; Sound.play('boom'); Sound.play('note');
      } else if (fx === 'cutter') {
        effects.push({ kind: 'wave', x: e.x, r: 260, color: '#ff5a6a', fill: '#ffe1a8', t: 0, life: 0.6 }, { kind: 'text', text: unitOf(e.id).shout + '！', color: '#ffd84d', x: e.x, y: GROUND - 165, size: 40, t: 0, life: 0.9 });
        shake = 14; Sound.play('crit'); Sound.play('boom');
      } else if (fx === 'flash') {
        effects.push({ kind: 'wave', x: e.x, r: 200, color: '#5fe8ff', fill: '#f4feff', t: 0, life: 0.5 });
        if (!effects.some(x => x.text === 'フラッシュ！' && x.t < 0.5)) effects.push({ kind: 'text', text: 'フラッシュ！', color: '#bff6ff', x: e.x, y: GROUND - 150, size: 32, t: 0, life: 0.7 });
        shake = Math.max(shake, 5); Sound.play('crit');
      } else if (fx === 'tape') {
        if (!effects.some(x => x.text === 'ぐるぐる巻き！' && x.t < 0.6)) effects.push({ kind: 'text', text: 'ぐるぐる巻き！', color: '#ffd0f0', x: e.x, y: GROUND - 150, size: 32, t: 0, life: 0.8 });
        shake = Math.max(shake, 4); Sound.play('crit');
      } else if (fx === 'boom') {
        effects.push({ kind: 'wave', x: e.x, r: 240, t: 0, life: 0.6 }, { kind: 'spark', x: e.x, y, r: 130, color: '#f08a24', t: 0, life: 0.5 }, { kind: 'text', text: unitOf(e.id).shout ? unitOf(e.id).shout + '！' : e.id === 'bombpen' ? 'ドカーン！' : 'ドン！', color: '#ffb35c', x: e.x, y: GROUND - 150, size: 42, t: 0, life: 0.8 });
        shake = 12; Sound.play('boom');
      } else Sound.play(e.crit ? 'crit' : e.big ? 'big' : 'hit');
    } else if (e.type === 'stretch') {                  // ランドセルカッターが、刃をのばした
      effects.push({ kind: 'blade', side: e.side, from: e.from, x: e.x, t: 0, life: 0.6 }, { kind: 'slash', x: e.x, y: GROUND - 60, t: 0, life: 0.35 });
      if (!effects.some(x => x.text === 'のびろ！カッター！' && x.t < 1.5)) effects.push({ kind: 'text', text: 'のびろ！カッター！', color: '#bfe9ff', x: (e.from + e.x) / 2, y: GROUND - 150, size: 30, t: 0, life: 0.9 });
      shake = Math.max(shake, 6); Sound.play('crit');
    } else if (e.type === 'stepheal') {                 // テープ台の足ぶみで、仲間の体力が回復した
      for (const x of e.xs) if (!effects.some(o => o.step && Math.abs(o.x - x) < 30 && o.t < 0.35)) effects.push({ kind: 'text', step: true, text: '+' + e.amount, color: '#9df0a8', x, y: GROUND - 105, size: 18, t: 0, life: 0.6 });
    } else if (e.type === 'minion') {                   // スミリュウが、ちび墨龍を呼んだ
      effects.push({ kind: 'circle', x: e.x + e.side * 12, r: 48, t: 0, life: 0.8 }, { kind: 'text', text: 'ちび墨龍、しゅつげん！', color: '#d3c6ff', x: e.x, y: GROUND - 190, size: 24, t: 0, life: 1.1 });
      Sound.play('note');
    } else if (e.type === 'heal') {
      effects.push({ kind: 'text', text: '＋', color: '#9df0a8', x: e.x, y: GROUND - 100, size: 26, t: 0, life: 0.6 });
    } else if (e.type === 'special') {
      const text = '★' + e.name;
      if (!effects.some(x => x.text === text && x.t < 0.7)) effects.push({ kind: 'text', text, color: '#ffc7f0', x: e.x, y: GROUND - 148, size: 25, t: 0, life: 1 });
    } else if (e.type === 'revive') {
      effects.push({ kind: 'text', text: '復活！', color: '#fff1a8', x: e.x, y: GROUND - 130, size: 34, t: 0, life: 1.1 }, { kind: 'wave', x: e.x, r: 120, t: 0, life: 0.6 });
      Sound.play('note');
    } else if (e.type === 'item') {
      effects.push({ kind: 'text', fixed: true, text: ITEMS.find(i => i.id === e.id).name + '！', color: '#ffe07a', y: 170, size: Math.min(40, viewW / 15), t: 0, life: 1.3 });
      Sound.play('note');
    } else if (e.type === 'defeat') {
      effects.push({ kind: 'spark', x: e.x, y: GROUND - 34, r: e.boss ? 160 : 42, color: '#fffdf6', t: 0, life: e.boss ? 0.9 : 0.4 });
      if (e.reward && (e.side === -1 || duel && duel.kind === 'local')) effects.push({ kind: 'text', text: '+' + e.reward, x: e.x, y: GROUND - 90, size: 24, t: 0, life: 0.9 });
      if (e.id === 'mofudog') effects.push({ kind: 'text', text: 'いっぱい遊んで、すやすや…', color: '#ffe1c2', x: e.x - 60, y: GROUND - 170, size: 30, t: 0, life: 2.2 });
      Sound.play('defeat');
      if (e.boss && bossOn && !b.fighters.some(f => f.def.boss)) { bossOn = false; shake = 14; Sound.playSong(songNow()); }
    } else if (e.type === 'god') {
      const G = godNow(), box = view.getBoundingClientRect(), p = $('godPic').getBoundingClientRect(), from = camX + (p.left + p.width * 0.85 - box.left) / scale, top = (p.top + p.height * 0.4 - box.top - offY) / scale;
      if (!calm.matches) effects.push({ kind: 'flash', t: 0, life: 0.45 });
      const spots = []; for (const x of e.xs) if (!spots.some(s => Math.abs(s - x) < 34)) spots.push(x);   // 重なっている敵には、いなずまを1本だけ
      for (const x of spots.slice(0, 24)) effects.push({ kind: 'bolt', hue: G.rebel ? ['#b3081a', '#ff8a2e'] : null, from, top, x, y: GROUND - 30, t: 0, life: 0.55 }, { kind: 'spark', x, y: GROUND - 45, r: G.rebel ? 120 : 80, color: G.rebel ? '#ff7a2e' : '#ffe14a', t: 0, life: 0.5 }, { kind: 'wave', x, r: G.rebel ? 170 : 110, color: G.rebel ? '#ff3a2a' : '#b48bff', t: 0, life: 0.6 });
      if (save.godSkin) effects.push({ kind: 'snow', x: camX + viewW / 2, t: 0, life: 1.6 });
      effects.push({ kind: 'text', fixed: true, text: `${G.rebel ? '反逆の雷！' : '粉砕！'} ${e.xs.length > 1 ? `敵${e.xs.length}体に ` : ''}${bigNum(e.damage)}ダメージ！`, color: G.rebel ? '#ffb35c' : '#ffe14a', y: Math.max(200, ($('god').getBoundingClientRect().bottom - box.top - offY) / scale + 48), size: Math.min(46, (viewW - 210) / (G.rebel ? 18.5 : 15)), t: 0, life: 1.5 });
      $('god').classList.remove('cast'); void $('god').offsetWidth; $('god').classList.add('cast');
      shake = 16; Sound.play('boom'); Sound.play('crit');
    } else if (e.type === 'blast' && (unitOf(e.id) || {}).fx === 'tape') {   // テープ台：テープを全部出しきって、いちばん体力の多い敵をぐるぐる巻きに
      const to = e.xs && e.xs.length ? e.xs[0] : e.x, foe = ENEMIES[e.target];
      if (!calm.matches) effects.push({ kind: 'flash', color: '#ffffff', t: 0, life: 0.5 });
      for (const dy of [-56, -28, 0, 28]) effects.push({ kind: 'tape', side: 1, from: e.x, x: to, dy, t: 0, life: 1.1 });
      effects.push({ kind: 'wrap', x: to, size: foe && foe.boss ? 2.2 : 1.4, rings: 7, t: 0, life: 1.6 }, { kind: 'spark', x: to, y: GROUND - 80, r: 170, color: '#ffffff', t: 0, life: 0.8 },
        { kind: 'text', fixed: true, text: `テープ全部出しきり！ ${foe ? foe.name + 'に ' : ''}${bigNum(e.damage)}ダメージ！`, color: '#f2f2f2', y: 170, size: Math.min(44, viewW / 18), t: 0, life: 2 });
      shake = 18; Sound.play('boom'); Sound.play('crit');
    } else if (e.type === 'blast') {                    // デジタル！タブレットの大爆発
      if (!calm.matches) effects.push({ kind: 'flash', color: '#e6fbff', t: 0, life: 0.6 });
      effects.push({ kind: 'wave', x: e.x, r: e.r * 1.25, color: '#5fe8ff', fill: '#ffffff', t: 0, life: 1 }, { kind: 'wave', x: e.x, r: e.r * 0.8, color: '#ffe14a', t: 0, life: 0.8 },
        { kind: 'spark', x: e.x, y: GROUND - 60, r: 190, color: '#bff6ff', t: 0, life: 0.8 }, { kind: 'spark', x: e.x, y: GROUND - 60, r: 120, color: '#ffe14a', t: 0, life: 0.6 },
        { kind: 'pixels', x: e.x, t: 0, life: 1.3 },
        { kind: 'text', fixed: true, text: `${nameOf(unitOf(e.id))}、大爆発！ ${e.n > 1 ? `敵${e.n}体に ` : ''}${bigNum(e.damage)}ダメージ！`, color: '#bff6ff', y: 170, size: Math.min(44, viewW / 18), t: 0, life: 1.8 });
      shake = 22; Sound.play('boom'); Sound.play('crit');
    } else if (e.type === 'snipe') {
      effects.push({ kind: 'beam', side: 1, from: b.baseL - 20, x: e.x, y: GROUND - 60, t: 0, life: 0.25 }, { kind: 'spark', x: e.x, y: GROUND - 45, r: 70, color: '#ff8a70', t: 0, life: 0.35 }, { kind: 'text', text: 'ねらいうち！', color: '#ffd0c2', x: e.x, y: GROUND - 130, size: 24, t: 0, life: 0.8 });
      Sound.play('crit');
    } else if (e.type === 'weight') {
      effects.push({ kind: 'wave', x: e.x, r: RULES.lampRadius * 1.3, t: 0, life: 0.5 });
      shake = 12; Sound.play('weight');
    } else if (e.type === 'rage') {
      effects.push({ kind: 'text', fixed: true, text: ENEMIES[e.id].name + '、本気モード！', color: '#ffb08f', y: 125, size: Math.min(48, viewW / 15), t: 0, life: 2.2 }, ...(e.id === 'mofudog' ? [{ kind: 'text', text: 'もっとあそぶワン！', color: '#ffe07a', x: e.x - 40, y: GROUND - 205, size: 34, t: 0, life: 2 }] : []), { kind: 'wave', x: e.x, r: 320, color: '#ff4a2e', t: 0, life: 0.8 });
      shake = 16; Sound.play(e.id === 'mofudog' ? 'bark' : 'boom'); Sound.play('alarm');
    } else if (e.type === 'called') {
      if (e.boss) {
        effects.push({ kind: 'text', fixed: true, text: e.name + 'があらわれた！', y: 190, size: Math.min(50, viewW / 16), t: 0, life: 2 });
        shake = 10; Sound.play('alarm');
        if (!bossOn) { bossOn = true; if (!paused) Sound.playSong(songNow()); }
      }
    } else if (e.type === 'teacher') {
      if (e.state === 'warn') { effects.push({ kind: 'text', fixed: true, text: '先生が ふりむきそう…', color: '#ffe07a', y: 150, size: Math.min(36, viewW / 16), t: 0, life: 1.8 }); Sound.play('warn'); }
      if (e.state === 'look') { effects.push({ kind: 'text', fixed: true, text: 'しーっ！ うごかないで！', color: '#ffb08f', y: 150, size: Math.min(44, viewW / 14), t: 0, life: RULES.teacherLook }); Sound.play('look'); }
    } else if (e.type === 'shield') {                   // ボスを倒すまで、敵の砦にダメージが入らない
      if (!effects.some(x => x.shield && x.t < 2.2)) effects.push({ kind: 'text', fixed: true, shield: true, text: 'ボスを倒すまで、砦にダメージが入らない！', color: '#bfe6ff', y: 235, size: Math.min(34, viewW / 22), t: 0, life: 2.4 }, { kind: 'wave', x: e.x, r: 150, color: '#7fd0ff', t: 0, life: 0.6 });
    } else if (e.type === 'alarm') {
      effects.push({ kind: 'text', fixed: true, text: e.boss ? 'ボスがあらわれた！' : 'よごれ軍団の反撃！', y: 190, size: Math.min(54, viewW / 13), t: 0, life: 2 });
      shake = 10; Sound.play('alarm');
      if (e.boss) { bossOn = true; Sound.playSong(songNow()); }
    } else if (duel && ['win', 'lose', 'draw'].includes(e.type)) endDuel(e.type);
    else if (e.type === 'win' || e.type === 'lose') endBattle(e.type === 'win');
    else if (e.type === 'summon' && isStar(unitOf(e.id))) {
      const u = unitOf(e.id), far = e.side === -1;
      effects.push({ kind: 'text', fixed: true, text: (duel ? (far ? $('foeLabel') : $('meLabel')).textContent + '：' + u.name : nameOf(u)) + '、参戦！', color: AURA[u.id], y: far ? 195 : 150, size: Math.min(44, viewW / 18), t: 0, life: 2 }, { kind: 'wave', x: far ? b.baseR - 25 : b.baseL + 25, r: 200, color: AURA[u.id], t: 0, life: 0.7 });
      if (u.fx === 'xmas') effects.push({ kind: 'snow', x: far ? b.baseR - 25 : b.baseL + 25, t: 0, life: 2 });
      shake = 10; Sound.play('boom');
    } else if (e.type === 'summon' || e.type === 'note') Sound.play(e.type);
  }
}

/* 1人ぶんの手札・ひらめき・ノート・ぶんちんの表示。s は部品の名前の終わり（2人目は '2'） */
function deckHud(m, list, s) {
  const max = m.ideaMax(), cost = m.noteCost(), over = !!battle.result;
  $('ideaBar' + s).style.width = m.idea / max * 100 + '%';
  $('ideaNum' + s).textContent = `${Math.floor(m.idea)} / ${max}`;
  $('noteLv' + s).textContent = 'Lv' + (m.noteLv + 1);
  $('noteCost' + s).textContent = cost ? `ひらめき ${cost}` : '最大';
  $('btnNote' + s).disabled = !m.canUpgradeNote();
  $('btnNote' + s).classList.toggle('ready', m.canUpgradeNote());
  const ready = m.weight.cd <= 0 && !over && !watched();
  $('weightTxt' + s).textContent = ready ? '落とせる！' : watched() ? 'しーっ！' : `あと ${Math.ceil(m.weight.cd)} 秒`;
  $('btnWeight' + s).disabled = !ready;
  $('btnWeight' + s).classList.toggle('ready', ready);
  for (const c of list) {
    const boom = !duel && !!c.u.blast && !!battle.blaster(c.u);   // 戦場にいる自爆できる文具は、押すと爆発
    c.b.classList.toggle('blast', boom);
    c.b.disabled = !boom && !m.canSummon(c.u);
    c.cool.style.height = Math.min(100, (m.cooldown[c.u.id] || 0) / m.cdOf(c.u) * 100) + '%';
  }
}
function updateHud() {
  const b = battle;
  $('hpMe').style.width = b.playerHp / b.playerMax * 100 + '%';
  $('hpFoe').style.width = b.enemyHp / b.enemyMax * 100 + '%';
  $('hpMeNum').textContent = Math.ceil(b.playerHp);
  $('hpFoeNum').textContent = Math.ceil(b.enemyHp);
  deckHud(me(), cards, '');
  if (duel) { if (duel.kind === 'local') deckHud(b.seats[-1], cards2, '2'); return; }
  for (const x of itemBtns) {
    const n = save.items[x.it.id];
    x.num.textContent = n;
    const robot = x.it.id === 'computer' && b.robot;
    x.b.classList.toggle('on', !!(robot && b.robot.on) || x.it.id === 'sniper' && b.sniper > 0);
    x.b.disabled = !robot && (!n || b.itemCd > 0 || watched()) || !!b.result;
    x.cool.style.height = b.itemCd / RULES.itemCd * 100 + '%';
  }
  $('buffs').textContent = [b.robot && (b.robot.on ? '自動そうさ中' : '自動そうさ 停止中'), b.sniper > 0 && 'スナイパー配置中', b.buff.power > 0 && `攻撃1.5倍 ${Math.ceil(b.buff.power)}秒`, b.buff.cook > 0 && `生産3倍 ${Math.ceil(b.buff.cook)}秒`, b.buff.heal > 0 && `回復中 ${Math.ceil(b.buff.heal)}秒`].filter(Boolean).join('　');
  if (b.time > 7) $('tip').style.opacity = 0;
  if (!$('god').hidden) {
    $('godLeft').textContent = 'のこり' + bigNum(save.stickers) + '枚';
    $('god').classList.toggle('poor', save.stickers < GOD.cost);
    $('god').disabled = !!b.result || watched() || b.godCd > 0;
  }
}

/* ---------- くり返し（1秒に約60回） ----------
   計算は必ず 1/60 秒きざみ。パソコンの速さが違っても結果が同じになる。 */
const TICK = 1 / 60;
let last = 0, stock = 0;
const isOnline = () => !!duel && duel.kind === 'online';
function step(now) {
  // 別の端末との対戦は、こちらの画面が遅れても時間を取り戻す（相手を待たせないため）
  const dt = Math.max(0, Math.min(isOnline() ? 2 : 0.1, (now - last) / 1000));
  last = now;
  if (battle) {
    if (!paused) {
      stock += dt * (duel ? 1 : speed);
      while (stock >= TICK) { battle.update(TICK); stock -= TICK; }
      if (duel) duelTick(dt);
      handleEvents();
      if (!battle) return;
      moveCamera(dt);
    }
    updateHud();
    draw(paused ? 0 : dt);
  }
}
function loop(now) { step(now); requestAnimationFrame(loop); }
// 別のタブを見ている間は画面の更新が止まるので、対戦中だけ時計で進める
setInterval(() => { if (isOnline() && performance.now() - last > 400) step(performance.now()); }, 250);

/* 空き時間に絵を少しずつ作っておき、画面を開いたときに待たせない */
const waiting = [...UNITS.slice(0, 12).map(u => [u.id, 0]), ...Object.keys(ENEMIES).map(id => [id, false])];
(function prepare() {
  const next = waiting.shift();
  if (!next) return;
  sprite(next[0], 0, next[1]);
  setTimeout(prepare, 25);
})();

$('parade').append(...UNITS.slice(0, 7).map(u => icon(u.id)));
requestAnimationFrame(loop);
