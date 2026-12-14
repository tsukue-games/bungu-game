/* =====================================================================
   judge.js … 章の最後のボスの「審査」
   1. はじめてボスを倒すと、戦いの記録（かかった時間・編成など）を審査に出す
   2. 審査する人の画面に届き、「合格」か「やり直し」を選ぶ
   3. 合格すると、ごほうびをもらって次の章が開く。やり直しなら、もう一度ボスに挑む
   審査する人は2人。1〜3章の担当と、4章からの担当。だれなのかは、記録を預かる側が決める。
   自分の担当の章は、自分で倒せばそのまま合格になる。
   このブラウザの中だけで遊ぶとき（local）は、審査する人がいないので審査はない。
   ===================================================================== */

/* 戦いの記録。知らない文具や、おかしな数は捨てる */
function cleanProof(p) {
  if (!p || typeof p !== 'object') return null;
  const n = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v)) || 0));
  return { time: n(p.time, 99999), hp: n(p.hp, 100), items: n(p.items, 999),
    team: (Array.isArray(p.team) ? p.team : []).filter(t => Array.isArray(t) && unitOf(t[0])).slice(0, RULES.teamSize).map(t => [t[0], Math.max(1, n(t[1], RULES.maxLevel)), n(t[2], maxForm(unitOf(t[0])))]) };
}
const bossOf = i => STAGES[i].onHalf.map(e => ENEMIES[e]).find(e => e.boss).name;
const chapterOf = i => CHAPTERS[Math.floor(i / 5)].name.split('　')[0];

/* ---------- 審査に出す側 ---------- */
/* ステージの説明にそえる知らせ */
function checkNote(i) {
  if (!needsCheck(i) || i < save.cleared || player.mode === 'local') return [];
  return [el('p', 'checkNote', save.wait === i + 1 ? '<b>審査中</b>　合格すると、ごほうびをもらって次の章が開きます。待っている間も、ほかのステージで遊べます。' : '<b>審査つきのボス</b>　倒すと審査に出され、合格すると次の章が開きます。<br><small>審査とは：担当の人があなたの戦いの記録を見て、「合格」か「やり直し」を決めること。</small>')];
}
async function sendCheck() {
  const { id, mode, token } = player, stage = save.wait;
  try {
    const r = await tell(mode, 'claim', { token, stage, info: save.proof });
    if (player.id !== id || player.token !== token || save.wait !== stage || !r.ok) return 0;
    return (await r.json()).state === 1 ? 1 : 0;
  } catch (e) { return 0; }                              // 届かなくても、次のお知らせのときに出し直す
}
/* 合格。ごほうびの説明文を返す */
function passCheck() {
  const i = save.wait - 1;
  if (i === save.cleared) return clearMain(i);
  save.wait = 0; save.proof = null; store();
  return '';
}
/* ボスを倒したとき、main.js から呼ばれる */
async function askCheck() {
  const b = battle, home = ['作戦ノートへ', () => show('prep')], title = `${chapterOf(stageNo)}のボスを倒した！`;
  save.wait = stageNo + 1;
  save.proof = cleanProof({ time: b.time, hp: b.playerHp / b.playerMax * 100, items: b.itemsUsed, team: save.team.map(id => [id, levelOf(id), formOf(id)]) });
  store();
  popup(title, '戦いの記録を、審査に出しています…', [home]);
  const ok = await sendCheck(), text = ok ? passCheck() : '';
  if (battle !== b) { if (text) { notice('審査に合格！　' + text.replace(/\n/g, '　')); if (!$('prep').hidden) renderPrep(); } return; }
  if (ok) popup(title, text, [...(save.cleared < STAGES.length ? [['次のステージ', () => startBattle(save.cleared)]] : []), home, ['ガチャへ', () => { show('prep'); openTab('drawer'); }]]);
  else popup(title, '戦いの記録を審査に出しました。\n合格すると、ごほうびのシールをもらって、次の章が開きます。\n待っている間は、ほかのステージやガチャで遊べます。', [home]);
}
/* お知らせといっしょに届いた結果を受け取る（boss.js から呼ばれる）。変わったことがあれば true */
function settleCheck(state) {
  if (!save.wait) return false;
  if (state === 1) { const name = chapterOf(save.wait - 1), text = passCheck(); Sound.play('win'); notice(`${name}のボス、審査に合格！　${text.replace(/\n/g, '　')}`); return true; }
  if (state === 2) { const name = chapterOf(save.wait - 1); save.wait = 0; save.proof = null; store(); notice(`${name}のボスの審査は「やり直し」でした。もう一度挑戦しよう！`); return true; }
  if (state == null) sendCheck();                        // まだ届いていなかったので、出し直す
  return false;
}

/* ---------- 審査する側 ---------- */
const sayJ = text => { $('judgeMsg').textContent = text; };
async function askJudge(name, body) {
  try {
    const r = await tell(player.mode, name, { token: player.token, ...body });
    if (r.ok) return await r.json();
    sayJ(r.status === 403 ? 'このアカウントでは審査できません。' : r.status === 401 ? 'いったん終わりました。もう一度入ってください。' : r.status === 404 ? 'この申請は、もう審査ずみです。' : 'うまくいきませんでした。もう一度試してください。');
  } catch (e) { sayJ('つながりませんでした。少し待って、もう一度試してください。'); }
  return null;
}
async function openJudge() {
  sayJ('読みこんでいます…'); $('judgeList').replaceChildren();
  if (!$('judge').open) $('judge').showModal();
  const d = await askJudge('claims', {});
  if (!d) return;
  player.todo = d.list.length; showBoss();
  sayJ(d.list.length ? '' : 'いま、審査を待っている人はいません。');
  $('judgeRange').textContent = `あなたの担当：${[d.early && '1〜3章', d.late && '4章から先（おふとんの国のボスから）'].filter(Boolean).join('と、')}`;
  $('judgeList').replaceChildren(...d.list.filter(c => STAGES[c.stage - 1]).map(c => {
    const p = cleanProof(c.info) || { time: 0, hp: 0, items: 0, team: [] }, i = c.stage - 1, row = el('div', 'claim'), team = el('div', 'claimTeam'), acts = el('div', 'row');
    for (const [id, lv, form] of p.team) { const t = el('div'); t.append(icon(id, form), el('small', '', 'Lv' + lv)); t.title = formName(unitOf(id), form); team.append(t); }
    const answer = async ok => {
      if (!ok && !confirm(`No.${Number(c.no)} の人に、もう一度ボスへ挑戦してもらいますか？`)) return;
      if (await askJudge('judge', { no: c.no, stage: c.stage, ok })) { await openJudge(); sayJ(`No.${Number(c.no)} の人を「${ok ? '合格' : 'やり直し'}」にしました。1分ほどで届きます。`); }
    };
    acts.append(button('合格', () => answer(true), 'primary'), button('やり直し', () => answer(false)));
    row.append(el('div', '', `<strong>No.${Number(c.no)}　${chapterOf(i)}「${bossOf(i)}」</strong><small>かかった時間 ${Math.floor(p.time / 60)}分${p.time % 60}秒・ペン立ての残り ${p.hp}%・使ったアイテム ${p.items}個<br>${dateText(c.at * 1000)}</small>`), team, acts);
    return row;
  }));
}
$('btnJudge').onclick = openJudge;
$('judgeClose').onclick = () => $('judge').close();
