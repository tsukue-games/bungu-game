/* =====================================================================
   evolve.js … 「進化」の画面
   第二形態は Lv5 で自動。第三形態は、Lv10 と進化メダルがそろったときに、
   この画面の「進化」ボタンで進化する。必要な数は data.js の THIRD_COST。
   ===================================================================== */
let evoPick = null, evoMax = 60;                       // いま見ている文具と、一覧に出す数

/* 'done' 進化ずみ / 'ready' 進化できる / 'yet' まだ足りない */
function evoState(u) {
  if (save.third.includes(u.id)) return 'done';
  const c = thirdCost(u);
  return levelOf(u.id) >= RULES.thirdLevel && save.medals >= c.medal && save.gold >= c.gold ? 'ready' : 'yet';
}
const medalHtml = () => `はなまるメダル <b>${save.medals}</b>　金のメダル <b>${save.gold}</b>`;
const costHtml = c => `はなまるメダル${c.medal}${c.gold ? `・金のメダル${c.gold}` : ''}`;

function openEvolve(id) {
  evoPick = id || (evoPick && save.owned.includes(evoPick) ? evoPick : save.owned.find(x => evoState(unitOf(x)) === 'ready') || save.team[0]);
  renderEvolve();
  if (!$('evolve').open) { $('evolve').showModal(); $('evolve').scrollTop = 0; }
}
function renderEvolve() {
  const order = { ready: 0, yet: 1, done: 2 };
  $('evoMedals').innerHTML = medalHtml();
  const list = save.owned.map(unitOf).sort((a, b) => order[evoState(a)] - order[evoState(b)] || levelOf(b.id) - levelOf(a.id));
  $('evoList').replaceChildren(...list.slice(0, evoMax).map(u => {
    const st = evoState(u), b = button('', () => { evoPick = u.id; renderEvolve(); }, st);
    b.append(icon(u.id, formOf(u.id)));
    b.insertAdjacentHTML('beforeend', `<small>${st === 'ready' ? '進化OK！' : st === 'done' ? '第三形態' : 'Lv' + levelOf(u.id)}</small>`);
    b.title = nameOf(u); b.setAttribute('aria-label', nameOf(u)); b.setAttribute('aria-pressed', u.id === evoPick);
    return b;
  }), ...(list.length > evoMax ? [button(`もっと見る（あと${list.length - evoMax}体）`, () => { evoMax += 60; renderEvolve(); }, 'more')] : []));
  const u = unitOf(evoPick), lv = levelOf(u.id), st = evoState(u), cost = thirdCost(u), now = formOf(u.id), main = $('evoMain');
  const forms = el('div', 'forms');
  [[u.name, u, 'はじめの姿', 1], [u.evo, u, '第二形態', Math.max(lv, RULES.evoLevel)], [u.third.name, u.third, '第三形態', Math.max(lv, RULES.thirdLevel)]].forEach(([name, d, label, at], i) => {
    const p = i === 0 ? powerOf(Math.min(lv, RULES.evoLevel - 1)) : powerOf(at, i === 2), shown = i === 0 ? Math.min(lv, RULES.evoLevel - 1) : at;
    const c = el('div', 'form' + (i === now ? ' now' : ''));
    c.append(icon(u.id, i), el('div', '', `<small>${label}${i === now ? '（いまの姿）' : ''}</small><strong>${name}</strong><p>Lv${shown}のとき<br>体力 ${Math.round(d.hp * p)}<br>攻撃 ${Math.round(d.atk * p)}</p>`));
    forms.append(c);
  });
  const ok = (yes, text) => `<li class="${yes ? 'ok' : ''}">${yes ? '✓' : '・'} ${text}</li>`;
  main.replaceChildren(forms,
    el('div', 'gains', `<h3>第三形態で強くなるところ</h3><ul><li>体力と攻撃が${RULES.thirdBonus}倍</li>${u.third.gains.map(x => `<li>${x}</li>`).join('')}</ul>`),
    el('div', 'needs', st === 'done' ? '<h3>第三形態に進化ずみ！</h3><p>いちばん強い姿です。戦いにも、この姿で出ます。</p>' : `<h3>進化に必要なもの</h3><ul>${ok(lv >= RULES.thirdLevel, `Lv${RULES.thirdLevel}（いま Lv${lv}）`)}${ok(save.medals >= cost.medal, `はなまるメダル ${cost.medal}枚（いま ${save.medals}枚）`)}${cost.gold ? ok(save.gold >= cost.gold, `金のメダル ${cost.gold}枚（いま ${save.gold}枚）`) : ''}</ul>`));
  if (st !== 'done') {
    const b = button('進化', () => doEvolve(u), 'primary evoGo');
    b.disabled = st !== 'ready';
    main.append(b);
    if (st !== 'ready') main.append(el('p', 'note', 'Lvは「編成・強化」でシールを使って上げます。メダルは「ステージ」の「授業中ストーリー」でもらえます。'));
  }
}
function doEvolve(u) {
  if (evoState(u) !== 'ready') return;
  const c = thirdCost(u);
  save.medals -= c.medal; save.gold -= c.gold; save.third.push(u.id);
  store(); Sound.play('boom'); Sound.play('win');
  renderPrep(); renderEvolve();
  const now = document.querySelector('#evolve .form.now');
  now.classList.add('flash'); now.scrollIntoView({ block: 'nearest' });
}
$('evoClose').onclick = () => $('evolve').close();
$('btnEvolve').onclick = () => openEvolve();
