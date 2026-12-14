/* =====================================================================
   duel.js … 2人対戦の「画面と通信」をまとめるファイル
   ルールは versus.js、1人用の画面は main.js にある。
   遊び方は3つ：cpu コンピューターと練習 / local 同じ画面で2人 / online 別の端末と
   ===================================================================== */

let cards2 = [];
const lobby = { step: 'menu', fair: true, kind: '', who: 0, teams: [null, null], picks: [null, null], link: null, host: false, room: '', urls: [], note: '', sent: false };
const DUEL_KEYS = [['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyA', 'KeyS', 'KeyD', 'KeyF'], ['KeyU', 'KeyI', 'KeyO', 'KeyP', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon']];
const DUEL_LABELS = ['QWERASDF', 'UIOPJKL;'];
const STARTER = ['eraser', 'pencil', 'scissors', 'glue', 'ruler', 'stapler', 'notebook', 'compass'];

/* ---------- 対戦タブ ---------- */
function renderDuel() {
  const box = $('duelBox'), L = lobby, parts = [];
  const back = () => { closeLink(); L.step = 'menu'; L.note = ''; renderDuel(); };
  if (L.step === 'menu') {
    const mode = el('div', 'levels');
    for (const [label, v] of [['公平（全文具が使える・全員Lv' + VERSUS.level + '）', true], ['育てた文具で勝負', false]]) {
      const b = button(label, () => { L.fair = v; L.picks = [null, null]; renderDuel(); });
      b.setAttribute('aria-pressed', L.fair === v); mode.append(b);
    }
    const ways = el('div', 'ways');
    for (const [kind, name, text] of [['online', '別の端末と対戦', 'スマホとパソコン、スマホどうしなど。同じ Wi-Fi で遊びます。'], ['local', '同じ画面で2人', '1台を2人で使います。パソコンは左右のキー、スマホは向かい合わせ。'], ['cpu', 'コンピューターと練習', '1人で対戦の練習ができます。']])
      ways.append(button(`<strong>${name}</strong><span>${text}</span>`, () => { L.kind = kind; L.who = 0; L.sent = false; L.step = kind === 'online' ? 'online' : 'pick'; if (kind === 'online') loadInfo(); renderDuel(); }));
    parts.push(el('h2', '', '2人対戦'), el('p', '', `相手の拠点を先に倒した方の勝ち。${VERSUS.time / 60}分たったら、拠点の体力が多く残っている方の勝ちです。`), el('h3', '', '文具の強さ'), mode, el('h3', '', '遊び方'), ways,
      el('p', 'note', '対戦では、アイテム・属性・専用効果・設備の強化は使いません。倒した文具の値段の2割が、ひらめきとしてもらえます。'));
  } else if (L.step === 'online') {
    parts.push(el('h2', '', '別の端末と対戦'));
    if (player.mode !== 'server') {                      // サーバーがない開き方（インターネット版・index.html を直接）
      parts.push(onWeb ? el('div', 'guide', '<p>「別の端末と対戦」は、インターネット版では使えません。ゲームを配っている人の家で、同じ Wi-Fi につないで遊んでください。</p><p>インターネット版では、「同じ画面で2人」と「コンピューターと練習」で対戦できます。</p>') : el('div', 'guide', '<p>この遊び方には、ゲームを配る小さなサーバーが必要です。</p><ol><li>パソコンで <b>html</b> フォルダの中の <b>start-server.bat</b> をダブルクリックします。</li><li>ブラウザでゲームが開きます。黒い画面に、スマホ用の住所（http:// で始まるもの）が出ます。</li><li>スマホを同じ Wi-Fi につなぎ、その住所を開きます。</li><li>片方が「部屋を作る」、もう片方が番号を入れて「入る」を押します。</li></ol>'));
    } else {
      const form = el('form', 'joinForm', '<label for="roomNo">部屋の番号（4けた）</label><input id="roomNo" inputmode="numeric" maxlength="4" autocomplete="off"><button>入る</button>');
      form.onsubmit = e => { e.preventDefault(); joinRoom($('roomNo').value.normalize('NFKC').trim()); };
      parts.push(el('div', 'two', ''), el('p', 'duelNote', L.note));
      const left = el('div'), right = el('div');
      left.append(el('h3', '', '部屋を作る人'), el('p', 'note', '番号が出るので、相手に伝えてください。文具の強さは、作った人の選び方になります。'), button('部屋を作る', createRoom, 'primary'));
      right.append(el('h3', '', '部屋に入る人'), form);
      parts[1].append(left, right);
      parts.push(addressBox());
    }
  } else if (L.step === 'room') {
    parts.push(el('h2', '', '相手を待っています'), el('p', 'roomNo', L.room), el('p', '', 'この番号を相手に伝えてください。相手が入ると、文具えらびに進みます。'), addressBox(), el('p', 'duelNote', L.note));
  } else if (L.step === 'pick') parts.push(...pickView());
  else if (L.step === 'wait') parts.push(el('h2', '', '準備OK！'), el('p', '', '相手が文具を選び終わるのを待っています。'), el('p', 'duelNote', L.note));
  if (L.step !== 'menu') parts.push(button('対戦のメニューへ戻る', back, 'quiet'));
  box.replaceChildren(...parts);
}
function addressBox() {
  const urls = lobby.urls.length ? lobby.urls : [location.origin];
  return el('div', 'guide', `<p>スマホで開く住所（同じ Wi-Fi）</p>${urls.map(u => `<p class="addr">${u}</p>`).join('')}`);
}
async function loadInfo() {
  if (player.mode !== 'server') return;
  try { lobby.urls = (await (await fetch('api/info')).json()).urls; if (['online', 'room'].includes(lobby.step) && !document.activeElement.closest('.joinForm')) renderDuel(); } catch (e) { /* 住所が出ないだけ */ }
}

/* 文具を8つまで選ぶ画面 */
function pickView() {
  const L = lobby, who = L.who, list = UNITS.filter(u => L.fair || save.owned.includes(u.id));
  if (!L.picks[who]) { const first = who ? STARTER : save.team; L.picks[who] = first.filter(id => list.some(u => u.id === id)); if (!L.picks[who].length) L.picks[who] = list.slice(0, 3).map(u => u.id); }
  const mine = L.picks[who], name = L.kind === 'local' ? (who ? '右（赤）の人' : '左（青）の人') : 'あなた';
  const grid = el('div', 'pickGrid');
  const chosen = el('div', 'pickGrid chosen'), ranks = el('div', 'levels ranks'), shown = list.filter(u => !L.rank || rankOf(u) === L.rank).sort((a, b) => a.cost - b.cost), max = L.max || 60;
  for (const r of [0, 8, 7, 4, 3, 2, 6, 5, 1]) { const b = button(r ? RANK[r] : 'ぜんぶ', () => { L.rank = r; L.max = 60; renderDuel(); }); b.setAttribute('aria-pressed', (L.rank || 0) === r); ranks.append(b); }
  const card = u => {
    const b = button('', () => {
      const i = mine.indexOf(u.id);
      if (i >= 0) mine.splice(i, 1); else if (mine.length < RULES.teamSize) mine.push(u.id);
      renderDuel();
    }, 'pickUnit');
    b.setAttribute('aria-pressed', mine.includes(u.id));
    b.append(icon(u.id, L.fair ? VERSUS.level >= RULES.evoLevel : formOf(u.id)));
    b.insertAdjacentHTML('beforeend', `<span>${L.fair ? u.name : formName(u, formOf(u.id))}</span><strong>${duelCost(u)}</strong>`);
    b.title = u.note;
    return b;
  };
  chosen.append(...mine.map(id => card(unitOf(id)))); grid.append(...shown.slice(0, max).map(card));
  const more = shown.length > max ? [button(`もっと見る（あと${shown.length - max}体）`, () => { L.max = max + 60; renderDuel(); }, 'more')] : [];
  const ok = button(L.kind === 'local' && !who ? '決定（次は右の人）' : L.kind === 'online' ? '準備OK' : '対戦を始める', () => donePick(), 'primary');
  ok.disabled = !mine.length;
  const bar = el('div', 'pickBar'); bar.append(el('span', '', `<b>${name}</b>の文具　${mine.length} / ${RULES.teamSize}`), ok);
  return [el('h2', '', '出撃する文具を選ぶ'), el('p', 'note', `下の数字は呼ぶ値段です。安い文具と高い文具をまぜるのがこつ。対戦で呼ぶ値段は、どんなに高い文具でも${RULES.ideaMax[RULES.ideaMax.length - 1]}までです（ノートを最大まで育てると呼べます）。${L.fair ? '' : '育てたLvと姿のまま戦います。'}`), bar, chosen, el('h3', '', 'この中から選ぶ'), ranks, grid, ...more, el('p', 'duelNote', L.note)];
}
function donePick() {
  const L = lobby, levels = Object.fromEntries(L.picks[L.who].map(id => [id, levelOf(id)])), team = cleanTeam({ ids: L.picks[L.who], levels, third: save.third, forms: save.forms }, L.fair);
  if (L.kind === 'online') {
    L.teams[0] = team; L.sent = true; L.step = 'wait'; renderDuel();
    if (L.host) tryStart(); else L.link.send({ t: 'team', ids: team.ids, levels, third: team.third, forms: team.forms });
    return;
  }
  L.teams[L.who] = team;
  if (L.kind === 'local' && !L.who) { L.who = 1; renderDuel(); scrollTo(0, 0); return; }
  if (L.kind === 'cpu') L.teams[1] = cpuTeam();
  startDuel(new Versus(L.teams, randomTheme()), L.kind);
}
const randomTheme = () => { const t = Object.keys(VERSUS_SKY); return t[Math.floor(Math.random() * t.length)]; };
/* コンピューターの編成：壁2つ・安い文具2つ・中くらい2つ・切り札2つ
   あなたが伝説レアや秘伝レアを使うときは、コンピューターも同じ数だけ使う（2体まで） */
function cpuTeam() {
  const ids = ['eraser', 'notebook'], pick = (n, ok) => { const list = UNITS.filter(u => ok(u) && !ids.includes(u.id)); while (n-- && list.length) ids.push(list.splice(Math.floor(Math.random() * list.length), 1)[0].id); };
  const strong = Math.min(2, lobby.teams[0].ids.filter(id => unitOf(id).drawer >= 7).length);
  pick(strong, u => u.drawer >= 7); pick(2, u => u.cost <= 220); pick(2, u => u.cost > 220 && u.cost <= 600); pick(2 - strong, u => u.cost > 600 && u.cost <= 1300);
  const mine = Object.values(lobby.teams[0].levels), lv = Math.round(mine.reduce((a, b) => a + b, 0) / mine.length);
  return cleanTeam({ ids, levels: Object.fromEntries(ids.map(id => [id, lv])), third: ids.slice(0, lobby.teams[0].third.length) }, lobby.fair);   // 第三形態の数も、あなたに合わせる
}

/* ---------- 対戦の開始と終了 ---------- */
function startDuel(war, kind) {
  show('battle');
  duel = { kind, out: [], no: 0, wait: 0, think: 0, over: false, told: false };
  battle = war; eventNow = null;
  paused = false; effects = []; shake = 0; bossOn = false; stock = 0; camX = 0; setFollow(true);
  $('pop').hidden = true; $('btnPause').disabled = false;
  $('battle').classList.add('duel'); $('battle').classList.toggle('local', kind === 'local');
  $('deck2').hidden = kind !== 'local';
  $('btnPause').textContent = kind === 'online' ? 'メニュー' : '一時停止';
  [$('meLabel').textContent, $('foeLabel').textContent] = kind === 'local' ? ['左（青）', '右（赤）'] : ['あなた', kind === 'cpu' ? 'コンピューター' : '相手'];
  cards = dealCards('cards', war.seats[1], kind === 'local' ? DUEL_LABELS[0] : '12345678');
  cards2 = kind === 'local' ? dealCards('cards2', war.seats[-1], DUEL_LABELS[1]) : [];
  document.querySelectorAll('#battle .side kbd').forEach((k, i) => { k.textContent = kind === 'local' ? ['Z', 'X', 'M', '，'][i] : ['Q', 'Space', '', ''][i]; });
  $('tip').textContent = ''; $('tip').style.opacity = 0;
  Sound.start(); Sound.playSong('battle');
  effects.push({ kind: 'text', fixed: true, text: '勝負、はじめ！', color: '#fff1a8', y: 180, size: 48, t: 0, life: 1.6 });
  resize();
}
function dealCards(boxId, seat, labels) {
  const list = seat.ids.map((id, i) => {
    const u = unitOf(id), b = button('', () => battle && !paused && seat.summon(u), 'card' + (isStar(u) ? ' lim' : ''));
    b.append(icon(id, seat.formFor(id))); b.title = u.name;
    b.insertAdjacentHTML('beforeend', `<span>${isLimited(u) ? u.name.split(' ')[1] : u.name}</span><strong>${duelCost(u)}</strong><kbd>${labels[i]}</kbd><div class="cool"></div>`);
    return { u, b, cool: b.querySelector('.cool') };
  });
  $(boxId).replaceChildren(...list.map(c => c.b));
  return list;
}
/* main.js の画面更新のたびに呼ばれる */
function duelTick(dt) {
  const D = duel, w = battle;
  $('duelClock').textContent = `${Math.floor(w.left() / 60)}:${String(Math.floor(w.left() % 60)).padStart(2, '0')}`;
  if (D.kind === 'cpu' && !w.result && (D.think -= dt) <= 0) { D.think = 0.35; autoPlay(w, w.seats[-1], w.seats[-1].ids.map(unitOf), -1); }
  // 同じ画面の2人対戦では、ライトは自動で前線を照らす
  if (D.kind === 'local') for (const s of [1, -1]) { const xs = w.fighters.filter(f => f.side === s).map(f => f.x); w.seats[s].moveLamp(xs.length ? (s === 1 ? Math.max(...xs) : Math.min(...xs)) : s === 1 ? 300 : w.width - 300); }
  if (D.kind !== 'online') return;
  if (lobby.host) {
    D.out.push(...w.events.map(e => ({ ...e }))); D.wait -= dt;
    if ((D.wait <= 0 || w.result) && !D.over) {
      D.wait = 0.08; D.over = !!w.result;
      lobby.link.send(packWar(w, D.out.splice(0), ++D.no));
    }
  } else if (w.quiet > 2 && !D.told && !w.result) { D.told = true; $('tip').textContent = '相手の様子が届くのを待っています…'; $('tip').style.opacity = 1; }
  else if (w.quiet < 1 && D.told) { D.told = false; $('tip').style.opacity = 0; }
}
function endDuel(result) {
  const D = duel;
  Sound.stopMusic(); Sound.play(result === 'lose' && D.kind !== 'local' ? 'lose' : 'win');
  $('btnPause').disabled = true;
  const title = result === 'draw' ? '引き分け！' : D.kind === 'local' ? (result === 'win' ? '左（青）の人の勝ち！' : '右（赤）の人の勝ち！') : result === 'win' ? 'あなたの勝ち！' : '相手の勝ち…';
  let text = `残りの体力　${$('meLabel').textContent} ${Math.ceil(battle.playerHp)}　${$('foeLabel').textContent} ${Math.ceil(battle.enemyHp)}`;
  if (D.kind !== 'local') { const got = result === 'win' ? 10 : 5; save.stickers += got; store(); text += `\nシールを${got}枚もらった！`; }
  popup(title, text, [['もう一度', again], ['文具を選び直す', repick], ['終わる', () => show('prep')]]);
}
function again() {
  if (duel.kind !== 'online') return startDuel(new Versus(lobby.teams, randomTheme()), duel.kind);
  if (lobby.host) hostStart(); else { lobby.link.send({ t: 'again' }); $('popText').textContent = '相手の返事を待っています…'; }
}
function repick() {
  const kind = duel.kind;
  if (kind === 'online') lobby.link.send({ t: 'repick' });
  toPick(kind);
}
function toPick(kind) {
  duel.keep = true; show('prep');
  lobby.kind = kind; lobby.step = 'pick'; lobby.who = 0; lobby.sent = false; lobby.note = '';
  if (kind === 'online') lobby.teams = [null, null];
  openTab('duel');
}
/* 一時停止ボタン。別の端末との対戦では、時間は止められない */
function duelPause() {
  const quit = ['対戦をやめる', () => show('prep')];
  if (duel.kind === 'online') {
    if (!$('pop').hidden) { $('pop').hidden = true; return; }
    return popup('メニュー', '対戦の時間は止まりません。', [['対戦にもどる', () => { $('pop').hidden = true; }], quit]);
  }
  paused = !paused;
  if (!paused) { $('pop').hidden = true; Sound.playSong('battle'); return; }
  Sound.stopMusic();
  popup('一時停止中', duel.kind === 'local' ? '左の人：Q W E R A S D F で呼ぶ、Z ノート、X ぶんちん\n右の人：U I O P J K L ; で呼ぶ、M ノート、, ぶんちん' : '1〜8：文具を呼ぶ　Q：ノート　Space：ぶんちん\n←→：ライト',
    [['つづける', duelPause], ['最初から', again], quit]);
}
/* 対戦の画面を片づける。main.js の show() から呼ばれる */
function leaveDuel() {
  const keep = duel.keep;
  duel = null; cards2 = [];
  $('battle').classList.remove('duel', 'local'); $('deck2').hidden = true;
  $('btnPause').textContent = '一時停止'; $('meLabel').textContent = 'ペン立て'; $('tip').style.opacity = 0;
  document.querySelectorAll('#battle .side kbd').forEach((k, i) => { k.textContent = ['Q', 'Space', '', ''][i]; });
  if (!keep) { closeLink(); lobby.step = 'menu'; }
}
function duelKey(e) {
  if (e.code === 'Escape') { if (!e.repeat) duelPause(); return true; }
  if (duel.kind !== 'local') return false;
  if (paused || battle.result || e.repeat) return true;
  for (const [i, s] of [[0, 1], [1, -1]]) {
    const n = DUEL_KEYS[i].indexOf(e.code), seat = battle.seats[s];
    if (n >= 0) { const u = unitOf(seat.ids[n]); if (u) seat.summon(u); }
    if (e.code === ['KeyZ', 'KeyM'][i]) seat.upgradeNote();
    if (e.code === ['KeyX', 'Comma'][i]) seat.dropWeight();
  }
  return true;
}
$('btnNote2').onclick = () => duel && !paused && battle.seats[-1].upgradeNote();
$('btnWeight2').onclick = () => duel && !paused && battle.seats[-1].dropWeight();

/* ---------- 通信 ----------
   送る：順番が入れかわらないよう、1つ送り終えてから次を送る
   受け取る：サーバーとの線をつないだままにして、届いたらすぐ読む（EventSource） */
const post = (name, body) => fetch('api/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
function openLink(room, key) {
  const q = `room=${room}&key=${key}`, line = new EventSource('api/listen?' + q), link = { queue: [], busy: false, closed: false };
  link.send = async m => {
    // 様子の知らせは最新だけあればよい。たまっていたら1つにまとめる
    const old = m.t === 'war' && link.queue.find(x => x.t === 'war');
    if (old) { m.ev = [...old.ev, ...m.ev]; link.queue.splice(link.queue.indexOf(old), 1); }
    link.queue.push(m);
    if (link.busy) return;
    link.busy = true;
    while (link.queue.length && !link.closed) {
      const list = link.queue.splice(0);
      try { const r = await post('send?' + q, list); if (r.status === 404) { lost(); break; } }
      catch (e) { link.queue.unshift(...list); await new Promise(r => setTimeout(r, 400)); }
    }
    link.busy = false;
  };
  line.onmessage = e => { let list; try { list = JSON.parse(e.data); } catch (x) { return; } for (const m of list) if (!link.closed && m && typeof m === 'object') hear(m); };
  // 画面を閉じるとき。ブラウザが通信を残すことがあるので、こちらから知らせて切る
  link.leave = () => { navigator.sendBeacon('api/send?' + q, new Blob(['[{"t":"bye"}]'], { type: 'application/json' })); lost(); };
  link.close = () => { link.closed = true; line.close(); };
  lobby.link = link;
}
addEventListener('pagehide', () => { if (lobby.link) lobby.link.leave(); });
function closeLink() {
  const l = lobby.link;
  if (!l) return;
  lobby.link = null;
  l.send({ t: 'bye' }).finally(() => l.close());
}
function lost() {
  if (!lobby.link) return;
  lobby.link.close(); lobby.link = null;
  if (duel && duel.kind === 'online') { paused = true; Sound.stopMusic(); popup('対戦が終わりました', '相手との接続が切れました。', [['作戦ノートへ', () => show('prep')]]); }
  else { lobby.step = 'online'; lobby.note = '相手との接続が切れました。もう一度、部屋を作ってください。'; if (tab === 'duel' && !battle) renderDuel(); }
}
async function createRoom() {
  try {
    const r = await post('room', {}), d = await r.json();
    if (!r.ok) throw 0;
    Object.assign(lobby, { host: true, room: d.room, step: 'room', note: '' }); openLink(d.room, d.key);
  } catch (e) { lobby.note = '部屋を作れませんでした。サーバーが動いているか確かめてください。'; }
  renderDuel();
}
async function joinRoom(no) {
  try {
    if (!/^\d{4}$/.test(no)) { lobby.note = '4けたの番号を入れてください。'; return renderDuel(); }
    const r = await post('join', { room: no }), d = await r.json();
    if (!r.ok) { lobby.note = r.status === 409 ? 'その部屋は、もう2人います。' : 'その番号の部屋が見つかりません。'; return renderDuel(); }
    Object.assign(lobby, { host: false, room: d.room, step: 'wait', note: '部屋に入りました。' }); openLink(d.room, d.key);
  } catch (e) { lobby.note = 'サーバーにつながりませんでした。'; }
  renderDuel();
}
/* 相手から届いた知らせ */
function hear(m) {
  const L = lobby, playing = duel && duel.kind === 'online' && battle;
  if (m.t === 'gone' || m.t === 'bye') return lost();
  if (L.host) {
    if (m.t === 'peer') { L.link.send({ t: 'rule', fair: L.fair }); L.teams = [null, null]; L.picks[0] = null; L.step = 'pick'; L.who = 0; L.note = '相手が入りました！'; Sound.play('note'); if (tab === 'duel') renderDuel(); }
    if (m.t === 'team') { L.teams[1] = cleanTeam(m, L.fair); L.note = '相手は準備OKです。'; if (!battle && tab === 'duel') renderDuel(); tryStart(); }
    if (m.t === 'do' && playing && battle.seats) obey(battle, m);
    if (m.t === 'again' && playing && battle.result) hostStart();
  } else {
    if (m.t === 'rule') { L.fair = !!m.fair; L.picks[0] = null; L.step = 'pick'; L.who = 0; L.note = ''; if (tab === 'duel') renderDuel(); }
    if (m.t === 'start' && VERSUS_SKY[m.theme]) startDuel(new RemoteWar(cleanTeam(m.team, false), m.theme, Number(m.width) || VERSUS.width, x => L.link && L.link.send(x)), 'online');
    if (m.t === 'war' && playing && battle.apply) battle.apply(m);
  }
  if (m.t === 'repick' && playing) toPick('online');
}
function tryStart() { if (lobby.teams[0] && lobby.teams[1] && lobby.sent) hostStart(); }
function hostStart() {
  const war = new Versus(lobby.teams, randomTheme());
  lobby.link.send({ t: 'start', team: lobby.teams[1], theme: war.theme, width: war.width });
  startDuel(war, 'online');
}
