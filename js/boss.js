/* =====================================================================
   boss.js … みんなへのお知らせ（シールの贈り物・全員イベント）と、運営の画面
   ・だれが運営かは、記録を預かる側（server.js / cloud/worker.js）が決めて確かめる。
     このファイルを書きかえても、運営にはなれない
   ・贈り物は番号つき。受け取った番号（save.giftNo）を記録に残し、二重に受け取らない
   ・全員イベントは1分ごとに確かめる
   ===================================================================== */

let world = { gacha: '', season: '', double: false, until: 0 };     // いま全員に開いているイベント
const worldOn = () => world.until > Date.now();
const worldGacha = () => worldOn() && GACHA_EVENTS.find(e => e.id === world.gacha);
const worldSeason = ev => worldOn() && (world.season === 'all' || world.season === ev.id);
const stickerBonus = () => worldOn() && world.double ? 2 : 1;
const leftText = () => { const m = Math.ceil((world.until - Date.now()) / 60000); return m >= 1440 ? `あと${Math.floor(m / 1440)}日` : m >= 60 ? `あと${Math.floor(m / 60)}時間` : `あと${m}分`; };
function worldNames() {
  const g = worldGacha(), s = EVENTS.find(e => e.id === world.season);
  return [g && `ガチャ「${g.name}」`, world.season === 'all' ? '季節のイベントぜんぶ' : s && `「${s.name}」`, world.double && 'もらえるシール2倍'].filter(Boolean);
}
/* ステージの画面に出す知らせ */
const worldBanner = () => worldOn() && worldNames().length ? [el('p', 'worldNote', `<b>みんなのイベント開催中！</b>　${worldNames().join('・')}（${leftText()}）`)] : [];

/* ---------- お知らせを受け取る ---------- */
let noticeTimer = 0;
function notice(text) {
  $('notice').textContent = text; $('notice').hidden = false;
  clearTimeout(noticeTimer); noticeTimer = setTimeout(() => { $('notice').hidden = true; }, 7000);
}
async function readNews() {
  const { id, mode, token } = player;
  if (!id || mode === 'local' || player.kicked) return;
  let d;
  try {
    const r = await tell(mode, 'news', { token, seen: save.giftNo, kinds: 2 });   // kinds:2 … 虹色チケットも受け取れる版
    if (player.id !== id || player.token !== token) return;      // 待っている間に人が代わった
    if (r.status === 401) return kickOut();
    if (!r.ok) return;
    d = await r.json();
  } catch (e) { return; }                                        // つながらないときは、次の回にまた聞く
  if (player.id !== id || player.token !== token) return;
  const mailBefore = player.mail, replyBefore = player.reply;
  player.no = d.no; player.boss = !!d.boss; player.mail = player.boss && Number(d.mail) || 0; player.reply = Number(d.reply) || 0;
  const reset = !player.boss && dropAdmin();                    // 管理者モードは、運営だけのもの
  if (reset) store();
  const gifts = d.gifts.filter(g => g.id > save.giftNo), total = rb => gifts.filter(g => !!g.rainbow === rb).reduce((a, g) => a + g.n, 0), sum = total(false), rain = total(true);
  if (gifts.length) {
    save.giftNo = Math.max(...gifts.map(g => g.id));
    save.stickers = Math.min(9999999, save.stickers + sum); save.rainbow = Math.min(99999, save.rainbow + rain);
    store(); Sound.play('note');
    notice([sum && `シールが${sum}枚`, rain && `虹色チケットが${rain}枚`].filter(Boolean).join('、') + 'とどいた！');
  }
  const before = JSON.stringify([world.gacha, world.season, world.double, worldOn()]);
  world = { ...d.world, until: Date.now() + d.world.left * 1000 };
  const changed = before !== JSON.stringify([world.gacha, world.season, world.double, worldOn()]);
  if (changed && worldOn() && !gifts.length) notice(`みんなのイベント開催中！　${worldNames().join('・')}`);
  const opened = openWaiting();
  showBoss();
  if (player.mail > mailBefore) {                                // 新しいフィードバックが届いた
    Sound.play('note'); notice(`フィードバックが${player.mail}通とどいています！`);
    if ($('boss').open && !writing()) readFeedback();     // 返信を書いている途中なら、書いた文が消えないように待つ
  }
  if (player.reply > replyBefore) {                              // 自分のフィードバックに、運営から返信が来た
    Sound.play('note'); notice('フィードバックに、運営から返信がとどきました！');
    if ($('feedback').open) readReplies();
  }
  if ((changed || gifts.length || opened || reset) && !$('prep').hidden && !pulling && tab !== 'duel') renderPrep();
}
/* 前の版では、章のボスを倒すと「審査」を待っていた。待ったままの人には、ごほうびを渡して次の章を開く */
function openWaiting() {
  const i = save.wait - 1;
  if (i < 0) return false;
  save.wait = 0;
  if (i !== save.cleared) return false;
  notice('次の章が開いた！　' + clearMain(i).replace(/\n/g, '　')); Sound.play('win');
  return true;
}
function showBoss() {
  $('btnBoss').hidden = !player.boss; $('btnBoss').textContent = player.mail ? `運営（${player.mail}）` : '運営'; $('btnBoss').classList.toggle('todo', player.mail > 0);
  document.querySelectorAll('.mailBtn').forEach(b => { b.hidden = !player.mail; b.textContent = `フィードバックが${player.mail}通とどいています（読む）`; });
  document.querySelectorAll('.replyBtn').forEach(b => { b.hidden = !player.reply; b.textContent = '運営から返信がとどいています（読む）'; });
  document.querySelectorAll('.adminBtn').forEach(b => { b.hidden = !player.boss; });
  if (!player.boss && $('admin').open) $('admin').close();
  $('myNo').textContent = player.id && player.no ? `あなたの番号：No.${player.no}` : '';
}
setInterval(() => { if (!document.hidden) readNews(); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) readNews(); });

/* ---------- 新しい版が出たら、ボタンで知らせる ----------
   ブラウザは古いファイルをしばらく使い続ける。index.html の「?v=番号」を見くらべて、ちがっていたら知らせる */
const VERSION = /boss\.js\?v=(\w+)/, myVersion = (document.querySelector('script[src*="boss.js"]').src.match(VERSION) || [])[1];
async function checkVersion() {
  if (!location.protocol.startsWith('http')) return;
  try {
    const r = await fetch(location.pathname, { cache: 'no-cache' }), m = r.ok && (await r.text()).match(VERSION);
    if (m) document.querySelectorAll('.newVer').forEach(b => { b.hidden = m[1] === myVersion; });
  } catch (e) {}                                                  // つながらないときは、次の回にまた見る
}
document.querySelectorAll('.newVer').forEach(b => b.onclick = () => location.reload());
setInterval(() => { if (!document.hidden) checkVersion(); }, 600000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkVersion(); });
checkVersion();

/* ---------- 運営の画面 ---------- */
document.querySelectorAll('.mailBtn').forEach(b => b.onclick = () => openBoss());
const sayB = text => { $('bossMsg').textContent = text; };
async function askBoss(name, body) {
  try {
    const r = await tell(player.mode, name, { token: player.token, ...body }), d = await r.json();
    if (r.ok) return d;
    sayB(d.error === 'pass' ? 'そのパスワードの人は見つかりません。何も送っていません。' : d.error === 'wait' ? `間違いが続いたので、あと${d.wait}秒待ってください。` : d.error === 'gone' ? 'そのフィードバックは、もう消されています。' : r.status === 403 ? 'このアカウントでは使えません。' : r.status === 401 ? 'いったん終わりました。もう一度入ってください。' : 'うまくいきませんでした。数や選び方を確かめてください。');
  } catch (e) { sayB('つながりませんでした。少し待って、もう一度試してください。'); }
  return null;
}
async function openBoss() {
  sayB('読みこんでいます…'); markWorld();
  if (!$('boss').open) $('boss').showModal();
  const d = await askBoss('people', {});
  if (!d) return;
  sayB('');
  readFeedback();
  $('peopleCount').textContent = `${d.count}人`;
  $('people').replaceChildren(...d.list.map(p => {
    const row = el('div', 'person');
    row.append(el('div', '', `<strong>No.${Number(p.no)}${p.me ? '（あなた）' : ''}</strong><small>ステージ${Number(p.cleared) || 0}・授業中${Number(p.story) || 0}・シール${Number(p.stickers) || 0}枚・虹色チケット${Number(p.rainbow) || 0}枚<br>最後に遊んだ日：${p.at ? dateText(p.at * 1000) : 'まだ記録なし'}</small>`), button('送る', () => sendGift(p.no)));
    return row;
  }));
}
const giftRainbow = () => $('giftRainbow').checked, giftName = () => giftRainbow() ? '虹色チケット' : 'シール';
const giftCount = () => { const n = Math.floor(Number($('giftN').value.normalize('NFKC'))), max = giftRainbow() ? 1000 : 100000; if (n >= 1 && n <= max) return n; sayB(`${giftName()}の数は、1〜${max}で入れてください。`); return 0; };
async function sendGift(to) {
  const n = giftCount();
  if (!n) return;
  const name = giftName(), rainbow = giftRainbow();
  if (!confirm(to ? `No.${to} の人に、${name}を${n}枚送りますか？` : `全員に、${name}を${n}枚ずつ送りますか？`)) return;
  const d = await askBoss('gift', { to, n, rainbow });
  if (!d) return;
  sayB(to ? `No.${to} の人に、${name}${n}枚を送りました。` : `全員（${d.count}人）に、${name}${n}枚ずつを送りました。`);
  readNews();
}
/* 相手のパスワードで送る。インターネット版では、入るときと同じく、計算した形だけを送る */
let giving = false;
async function sendByPass() {
  const n = giftCount(), pass = tidyPass($('giftPass').value), size = [...pass].length;
  if (!n || giving) return;
  if (size < PASS_MIN || size > PASS_MAX) return sayB(`相手のパスワードを入れてください（${PASS_MIN}〜${PASS_MAX}文字）。`);
  const name = giftName(), rainbow = giftRainbow();
  if (!confirm(`このパスワードの人に、${name}を${n}枚送りますか？`)) return;
  giving = true; sayB('送っています…');
  const d = await askBoss('gift', { n, rainbow, ...(player.mode === 'cloud' ? { key: await cloudKey(pass) } : { pass }) });
  giving = false;
  if (!d) return;
  $('giftPass').value = '';
  sayB(`No.${d.no} の人に、${name}${n}枚を送りました。`);
  readNews();
}
function markWorld() {
  $('worldNow').textContent = worldOn() && worldNames().length ? `いま開催中：${worldNames().join('・')}（${leftText()}）` : 'いまは開催していません。';
  $('worldEnd').disabled = !worldOn();
}
async function sendWorld(w) {
  const d = await askBoss('world', w);
  if (!d) return;
  await readNews(); markWorld();
  sayB(w.hours ? '全員にイベントを始めました。ほかの人には、1分ほどで届きます。' : 'イベントを終わらせました。ほかの人の画面からも、1分ほどで消えます。');
}
const option = (value, name) => { const o = el('option', '', name); o.value = value; return o; };
$('worldGacha').append(option('', 'なし（日付どおり）'), ...GACHA_EVENTS.map(e => option(e.id, e.name)));
$('worldSeason').append(option('', 'なし（今月のものだけ）'), option('all', 'ぜんぶ開く'), ...EVENTS.map(e => option(e.id, e.name)));
$('worldHours').append(option(1, '1時間'), option(24, '1日'), option(72, '3日'), option(168, '1週間'));
document.querySelectorAll('[data-send]').forEach(b => b.onclick = () => { $('giftN').value = b.dataset.send; });
$('giftAll').onclick = () => sendGift(0);
$('giftForm').onsubmit = e => { e.preventDefault(); sendByPass(); };
$('giftShow').onchange = () => { $('giftPass').type = $('giftShow').checked ? 'text' : 'password'; };
$('worldGo').onclick = () => {
  const w = { gacha: $('worldGacha').value, season: $('worldSeason').value, double: $('worldDouble').checked, hours: Number($('worldHours').value) };
  if (!w.gacha && !w.season && !w.double) return sayB('始めるイベントを、1つ以上選んでください。');
  sendWorld(w);
};
$('worldEnd').onclick = () => sendWorld({ gacha: '', season: '', double: false, hours: 0 });
$('btnBoss').onclick = openBoss;
$('bossClose').onclick = () => $('boss').close();
$('boss').onclose = () => { $('giftPass').value = ''; $('giftPass').type = 'password'; $('giftShow').checked = false; };
