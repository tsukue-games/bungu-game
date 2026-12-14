/* =====================================================================
   feedback.js … 遊んだ人の声（フィードバック）を、運営に送る
   ・送る側：「フィードバック」ボタンから、種類と文を選んで送る
   ・読む側：運営の画面（boss.js）の「とどいたフィードバック」に出る
   ・文は、ほかの人には見えない。送った人の番号（No.）だけがいっしょに届く
   ・運営は返信できる。返信は、送った本人の「フィードバック」の画面だけに出る
   ・ボタンはいつも出す。送れないとき（入る前・このブラウザの中だけで遊ぶとき）は、わけを書く
   ===================================================================== */
const FEED_KINDS = { bug: 'こまったこと・動かない', want: 'こうしてほしい', say: '感想' }, FEED_MAX = 300;
const sayF = text => { $('feedMsg').textContent = text; };
$('feedKind').append(...Object.entries(FEED_KINDS).map(([k, name]) => option(k, name)));
$('feedText').maxLength = FEED_MAX;
const countFeed = () => { $('feedCount').textContent = `${$('feedText').value.length} / ${FEED_MAX}文字`; };
$('feedText').oninput = countFeed;

const whyNoFeed = () => !player.id ? '先に「パスワードで入る」か「はじめての人」から入ると、送れます。' : player.mode === 'local' ? 'この遊び方では送れません。インターネット版で送ってください。' : '';
function openFeed(toReply) {
  const why = whyNoFeed(); sayF(why); $('feedGo').disabled = !!why; countFeed(); $('replyBox').hidden = true;
  $('feedback').showModal();
  if (!why) readReplies(toReply);
  if (!toReply) $('feedText').focus();
}
document.querySelectorAll('.feedBtn').forEach(b => b.onclick = () => openFeed(false));
document.querySelectorAll('.replyBtn').forEach(b => b.onclick = () => openFeed(true));
$('feedClose').onclick = () => $('feedback').close();

let feeding = false;
$('feedForm').onsubmit = async e => {
  e.preventDefault();
  const text = $('feedText').value.trim();
  if (feeding) return;
  if (!text) return sayF('文を書いてから送ってください。');
  feeding = true; $('feedGo').disabled = true; sayF('送っています…');
  try {
    const r = await tell(player.mode, 'report', { token: player.token, kind: $('feedKind').value, text });
    if (r.ok) { $('feedText').value = ''; countFeed(); sayF(`運営に届きました。ありがとう！\n送った文：「${text}」`); Sound.play('note'); }
    else sayF(r.status === 429 ? '1日に送れるのは10通までです。また明日送ってください。' : r.status === 401 ? 'いったん終わりました。もう一度入ってください。' : 'うまく送れませんでした。少し待って、もう一度試してください。');
  } catch (x) { sayF('つながりませんでした。書いた文は残っています。少し待って、もう一度試してください。'); }
  feeding = false; $('feedGo').disabled = false;
};

/* ---------- 運営からの返信を読む（自分あてのものだけが届く） ---------- */
const words = (cls, text) => { const p = el('p', cls); p.textContent = text; return p; };   // 書かれた文を、そのままの文字として出す（HTML としては読まない）
async function readReplies(show) {
  const { id, token } = player;
  let d;
  try { const r = await tell(player.mode, 'replies', { token }); if (!r.ok) return; d = await r.json(); } catch (e) { return; }
  if (player.id !== id || player.token !== token) return;         // 待っている間に人が代わった
  player.reply = 0; showBoss();
  $('replyBox').hidden = !d.list.length;
  $('replyList').replaceChildren(...d.list.map(m => {
    const row = el('div', 'letter');
    row.append(el('small', '', `${m.seen ? '' : '<b class="newMark">新しい</b>'}${dateText(m.at * 1000)}`), words('asked', 'あなたの文：' + m.ask), words('answer', m.text),
      button('消す', async () => { try { const r = await tell(player.mode, 'replydel', { token: player.token, id: m.id }); if (r.ok) { row.remove(); $('replyBox').hidden = !$('replyList').childNodes.length; } } catch (e) { sayF('つながりませんでした。少し待って、もう一度試してください。'); } }));
    return row;
  }));
  if (show) $('replyBox').scrollIntoView({ block: 'start' });
}

/* ---------- 運営が読む・返信する ---------- */
const REPLY_MAX = 500;
const writing = () => [...document.querySelectorAll('#feedList textarea')].some(t => t.value.trim());
async function readFeedback() {
  const d = await askBoss('reports', {});
  if (!d) return;
  player.mail = d.count; showBoss();
  $('feedNew').textContent = d.count ? `${d.count}通` : '';
  $('feedList').replaceChildren(...d.list.map(m => {
    const row = el('div', 'letter' + (m.answer ? ' done' : '')), acts = el('div', 'row'), form = el('form'), area = el('textarea'), go = el('button', 'primary', '返信を送る');
    row.append(el('div', '', `<span class="from">No.${Number(m.no)} の人から</span><small>${FEED_KINDS[m.kind] || ''}・${dateText(m.at * 1000)}</small>`), words('', m.text));
    if (m.answer) row.append(words('answer', 'あなたの返信：' + m.answer));
    form.hidden = true; area.rows = 3; area.maxLength = REPLY_MAX; area.placeholder = `No.${Number(m.no)} の人への返信（${REPLY_MAX}文字まで）`; area.setAttribute('aria-label', area.placeholder);
    form.append(area, go);
    form.onsubmit = async e => {
      e.preventDefault();
      const text = area.value.trim();
      if (!text || go.disabled) return;
      go.disabled = true;
      const ok = await askBoss('reply', { id: m.id, text });
      go.disabled = false;
      if (!ok) return;                                  // 書いた文は残る。わけは上に出る
      area.value = ''; sayB(`No.${Number(m.no)} の人に返信しました。`); Sound.play('note'); readFeedback();
    };
    acts.append(button(m.answer ? 'もう一度返信する' : '返信する', () => { form.hidden = !form.hidden; if (!form.hidden) area.focus(); }), button('読んだ（消す）', async () => { if (await askBoss('reportdone', { id: m.id })) readFeedback(); }));
    row.append(acts, form);
    return row;
  }), ...(d.list.length ? [] : [el('p', 'note', 'まだ届いていません。')]));
}
