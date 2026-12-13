/* =====================================================================
   account.js … パスワードで「だれの記録か」を見分けるファイル
   記録の置き場所は2つ。
     server … start-server.bat で開いたとき。パソコンが全員分を預かる。
              どの端末からでも、同じパスワードで続きができる
     local  … インターネット版（GitHub Pages）か、index.html を直接開いたとき。
              そのブラウザの中だけに残る
   どちらも、パスワードそのものではなく、元に戻せない形（ハッシュ）で残す。
   ===================================================================== */

const PLAYERS_KEY = 'bungu-sensen-players', NOW_KEY = 'bungu-sensen-now', CLAIM_KEY = 'bungu-sensen-v2-owner';
const PASS_MIN = 4, PASS_MAX = 20;
const player = { id: null, token: '', mode: 'local', rev: 0, dirty: false, busy: false, again: false, kicked: '' };
const playerKey = id => 'bungu-sensen-p-' + id;
const drop = key => { try { localStorage.removeItem(key); } catch (e) { /* 使えない環境 */ } };
const tidyPass = text => text.normalize('NFKC').trim();

/* ---------- 記録の置き場所をえらぶ ---------- */
async function findMode() {
  if (location.protocol === 'file:') return 'local';
  const r = await fetch('api/info').catch(() => null);
  if (!r) return 'down';
  return r.ok && (r.headers.get('content-type') || '').includes('json') ? 'server' : 'local';
}
/* 1回ぶんのやりとり。どちらの置き場所でも、同じ形の答えを返す */
async function askAccount(name, pass, data) {
  const mode = await findMode();
  if (mode === 'down') return { error: 'down' };
  if (mode === 'local') return { mode, ...await localAccount(name, pass, data) };
  try {
    const r = await post(name, name === 'new' ? { pass, data } : { pass }), d = await r.json();
    return r.ok ? { mode, ...d } : { error: d.error, wait: d.wait };
  } catch (e) { return { error: 'down' }; }
}

/* ---------- local：このブラウザの中だけの名簿 ---------- */
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
async function localAccount(name, pass, data) {
  if (!window.crypto || !crypto.subtle) return { error: 'unsafe' };
  const book = readSave(PLAYERS_KEY) || { salt: hex(crypto.getRandomValues(new Uint8Array(16))), list: [] };
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
  const hash = hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(book.salt), iterations: 150000 }, key, 256));
  const found = book.list.find(p => p.hash === hash);
  if (name === 'enter') return found ? { id: found.id, rev: 0, data: (readSave(playerKey(found.id)) || {}).data } : { error: 'pass' };
  if (found) return { error: 'taken' };
  const id = hex(crypto.getRandomValues(new Uint8Array(8)));
  book.list.push({ id, hash });
  if (!writeSave(playerKey(id), { at: Date.now(), data }) || !writeSave(PLAYERS_KEY, book)) return { error: 'store' };
  return { id, rev: 0, data };
}

/* ---------- 入る・出る ---------- */
function enterAs(a) {
  // サーバーに届かないまま閉じた記録がこの端末に残っていて、ほかの端末で進めていなければ、そちらを使う
  const kept = a.mode === 'server' && readSave(playerKey(a.id)), use = kept && kept.dirty && kept.rev === a.rev;
  Object.assign(player, { id: a.id, token: a.token || '', mode: a.mode, rev: a.rev || 0, dirty: false, again: false, kicked: '' });
  save = cleanSave(use ? kept.data : a.data);
  tidySave();
  if (kept && !use) drop(playerKey(a.id));
  try { sessionStorage.setItem(NOW_KEY, JSON.stringify({ id: a.id, token: player.token, mode: a.mode })); } catch (e) { /* 開き直すと、もう一度パスワードがいるだけ */ }
  store(); labelStart();
}
function forget() {
  Object.assign(player, { id: null, token: '', rev: 0, dirty: false, again: false, kicked: '' });
  try { sessionStorage.removeItem(NOW_KEY); } catch (e) { /* なくてもよい */ }
  save = newSave(); tidySave();
  isAdmin = false; pickedEvent = null; gachaNo = 0; lobby.picks = [null, null];
  $('pulled').replaceChildren();
  labelStart();
}
async function leavePlayer() {
  const { mode, token } = player;
  if (mode === 'server') {
    if (player.dirty && !await upload() && !confirm('サーバーにつながらず、最後の記録を送れていません。この端末で次に入ったときに送ります。交代しますか？')) return;
    post('leave', { token }).catch(() => {});
  }
  forget();
}
/* ほかの端末で同じ人が入ったとき、サーバーを始め直したとき。戦いの途中なら、終わってから知らせる */
function kick(text) { player.kicked = text; if (!battle) show('title'); }

/* ---------- 記録する（main.js の store から呼ばれる） ---------- */
function savePlayer() {
  if (!player.id) return false;
  if (player.mode === 'local') return writeSave(playerKey(player.id), { at: Date.now(), data: save });
  player.dirty = true;
  writeSave(playerKey(player.id), { at: Date.now(), data: save, rev: player.rev, dirty: true });   // 届くまでの控え
  upload();
  return true;
}
/* サーバーへ送る。送っている間に変わったら、終わってから最新をもう一度送る */
let uploading = null;
function upload() {
  if (uploading) { player.again = true; return uploading; }
  return uploading = (async () => {
    const id = player.id;
    try {
      do {
        player.again = false;
        if (player.kicked || player.id !== id) return false;
        const r = await fetch('api/save', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: player.token, data: save }) });   // keepalive：画面を閉じても送り終える
        if (player.id !== id) return false;
        if (r.status === 401) { kick('同じパスワードで別の端末から入ったか、サーバーを始め直したため、いったん終わりました。もう一度入ってください。'); return false; }
        if (!r.ok) throw new Error('save');
        player.rev = (await r.json()).rev;
      } while (player.again);
      player.dirty = false; drop(playerKey(id));
      return true;
    } catch (e) { setTimeout(() => { if (player.id === id && player.dirty) upload(); }, 5000); return false; }
    finally { uploading = null; if (player.id && player.id !== id && player.dirty) upload(); }   // 送っている間に人が代わったとき
  })();
}

/* ---------- 入る画面 ---------- */
let making = false;                                    // 新しく作る画面なら true
const ENTER_ERROR = { pass: 'そのパスワードの記録は見つかりません。はじめての人は「新しく作る」を押してください。', taken: 'そのパスワードは使えません。別のものに変えてください。', down: 'サーバーにつながりません。パソコンの黒い画面が開いているか、確かめてください。',
  unsafe: 'この開き方では、記録を安全に残せません。start-server.bat から開いてください。', store: '記録を残せませんでした。空き容量や、ブラウザの設定を確かめてください。', full: 'これ以上、新しく作れません。', rule: `パスワードは${PASS_MIN}〜${PASS_MAX}文字にしてください。` };
/* まだだれのものでもない、パスワードができる前の記録 */
const oldRecord = () => { if (readSave(CLAIM_KEY)) return null; const r = readSave(SAVE_KEY) || readSave(OLD_KEY), s = r && cleanSave(r); return s && (s.cleared || s.pulls || s.stickers) ? s : null; };
function openEnter(make, message) {
  making = make;
  const old = make && oldRecord();
  $('enterTitle').textContent = make ? '新しく作る' : 'パスワードで入る';
  $('enterText').textContent = make ? `あなただけのパスワードを決めてください（${PASS_MIN}〜${PASS_MAX}文字）。次からは、これを入れると続きができます。` : '最初に決めたパスワードを入れると、あなたの続きから始まります。';
  $('againBox').hidden = $('enterCare').hidden = !make;
  $('oldBox').hidden = !old;
  $('enterWeb').hidden = location.protocol !== 'https:';
  if (old) $('oldText').textContent = `この端末のいままでの記録を引きつぐ（${summary(old)}）`;
  $('enterGo').textContent = make ? 'このパスワードで始める' : '入る';
  $('enterSwap').textContent = make ? 'パスワードを持っている人はこちら' : 'はじめての人は、新しく作る';
  $('enterPass').autocomplete = make ? 'new-password' : 'current-password';
  $('enterPass').value = $('enterPass2').value = '';
  $('enterMsg').textContent = message || '';
  if (!$('enter').open) $('enter').showModal();
  $('enterPass').focus();
}
$('enterForm').onsubmit = async e => {
  e.preventDefault();
  if ($('enterGo').disabled) return;
  const pass = tidyPass($('enterPass').value), size = [...pass].length, say = t => { $('enterMsg').textContent = t; };
  if (size < PASS_MIN || size > PASS_MAX) return say(ENTER_ERROR.rule);
  if (making && pass === RULES.adminPass) return say('管理者モードと同じパスワードは使えません。');
  if (making && pass !== tidyPass($('enterPass2').value)) return say('2つのパスワードが違います。同じものを入れてください。');
  const old = making && !$('oldBox').hidden && $('oldUse').checked ? oldRecord() : null;
  $('enterGo').disabled = true; say('確かめています…');
  let a;
  try { a = await askAccount(making ? 'new' : 'enter', pass, old || newSave()); } catch (x) { a = { error: 'store' }; }
  $('enterGo').disabled = false;
  if (a.error) return say(a.error === 'wait' ? `間違いが続いたので、あと${a.wait}秒待ってください。` : ENTER_ERROR[a.error] || 'うまくいきませんでした。もう一度試してください。');
  if (old) {
    writeSave(CLAIM_KEY, a.id);
    for (const n of SLOTS) { const s = readSave('bungu-sensen-slot-' + n); if (s) writeSave(`${playerKey(a.id)}-slot-${n}`, s); }
  }
  enterAs(a);
  $('enterPass').value = $('enterPass2').value = '';
  $('enter').close();
  Sound.start(); show('prep');
};
$('enterShow').onchange = () => { for (const id of ['enterPass', 'enterPass2']) $(id).type = $('enterShow').checked ? 'text' : 'password'; };
$('enterSwap').onclick = () => openEnter(!making);
$('enterClose').onclick = () => $('enter').close();
$('btnNew').onclick = () => openEnter(true);
$('btnLeave').onclick = leavePlayer;

/* 画面を開き直しただけなら、もう一度パスワードを聞かない（タブを閉じると聞く） */
(async () => {
  let now = null;
  try { now = JSON.parse(sessionStorage.getItem(NOW_KEY)); } catch (e) { /* 最初から */ }
  if (!now || !now.id) return labelStart();
  if (now.mode === 'local') { const s = readSave(playerKey(now.id)); if (s) enterAs({ id: now.id, mode: 'local', data: s.data }); return; }
  try { const r = await post('load', { token: now.token }); const a = r.ok && await r.json(); if (a && !player.id) { enterAs({ mode: 'server', token: now.token, ...a }); if ($('enter').open) $('enter').close(); } } catch (e) { /* 入り直してもらう */ }
})();
