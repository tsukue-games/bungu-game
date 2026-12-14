/* =====================================================================
   feedback.js … 遊んだ人の声（フィードバック）を、運営に送る
   ・送る側：「フィードバック」ボタンから、種類と文を選んで送る
   ・読む側：運営の画面（boss.js）の「とどいたフィードバック」に出る
   ・文は、ほかの人には見えない。送った人の番号（No.）だけがいっしょに届く
   ・ボタンはいつも出す。送れないとき（入る前・このブラウザの中だけで遊ぶとき）は、わけを書く
   ===================================================================== */
const FEED_KINDS = { bug: 'こまったこと・動かない', want: 'こうしてほしい', say: '感想' }, FEED_MAX = 300;
const sayF = text => { $('feedMsg').textContent = text; };
$('feedKind').append(...Object.entries(FEED_KINDS).map(([k, name]) => option(k, name)));
$('feedText').maxLength = FEED_MAX;
const countFeed = () => { $('feedCount').textContent = `${$('feedText').value.length} / ${FEED_MAX}文字`; };
$('feedText').oninput = countFeed;

const whyNoFeed = () => !player.id ? '先に「パスワードで入る」か「はじめての人」から入ると、送れます。' : player.mode === 'local' ? 'この遊び方では送れません。インターネット版で送ってください。' : '';
document.querySelectorAll('.feedBtn').forEach(b => b.onclick = () => { const why = whyNoFeed(); sayF(why); $('feedGo').disabled = !!why; countFeed(); $('feedback').showModal(); $('feedText').focus(); });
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

/* ---------- 運営が読む ---------- */
async function readFeedback() {
  const d = await askBoss('reports', {});
  if (!d) return;
  player.mail = d.count; showBoss();
  $('feedNew').textContent = d.count ? `${d.count}通` : '';
  $('feedList').replaceChildren(...d.list.map(m => {
    const row = el('div', 'letter'), text = el('p');
    text.textContent = m.text;                          // 書かれた文を、そのままの文字として出す（HTML としては読まない）
    row.append(el('small', '', `No.${Number(m.no)}・${FEED_KINDS[m.kind] || ''}・${dateText(m.at * 1000)}`), text, button('読んだ（消す）', async () => { if (await askBoss('reportdone', { id: m.id })) readFeedback(); }));
    return row;
  }), ...(d.list.length ? [] : [el('p', 'note', 'まだ届いていません。')]));
}
