/* =====================================================================
   evolve.js … 「進化」の画面
   第二形態は Lv5 で自動。第三形態は、Lv10 と進化メダルがそろったときに、
   この画面の「進化」ボタンで進化する。必要な数は data.js の THIRD_COST。
   第四形態より先がある文具（data.js の MORE_FORMS）は、シールも使って1つずつ進む。
   ===================================================================== */
let evoPick = null, evoMax = 60;                       // いま見ている文具と、一覧に出す数

/* 'done' 進化ずみ / 'ready' 進化できる / 'yet' まだ足りない */
function evoState(u) {
  if (formOf(u.id) >= maxForm(u)) return 'done';
  const c = formCost(u, nextForm(u));
  return levelOf(u.id) >= RULES.thirdLevel && save.medals >= c.medal && save.gold >= c.gold && save.stickers >= c.sticker ? 'ready' : 'yet';
}
const nextForm = u => Math.min(maxForm(u), Math.max(2, formOf(u.id) + 1));   // 「進化」ボタンで、次になる姿
const medalHtml = () => `はなまるメダル <b>${save.medals}</b>　金のメダル <b>${save.gold}</b>`;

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
    b.insertAdjacentHTML('beforeend', `<small>${st === 'ready' ? '進化OK！' : formOf(u.id) >= 2 ? formLabel(formOf(u.id)) : 'Lv' + levelOf(u.id)}</small>`);
    b.title = nameOf(u); b.setAttribute('aria-label', nameOf(u)); b.setAttribute('aria-pressed', u.id === evoPick);
    return b;
  }), ...(list.length > evoMax ? [button(`もっと見る（あと${list.length - evoMax}体）`, () => { evoMax += 60; renderEvolve(); }, 'more')] : []));
  const u = unitOf(evoPick), lv = levelOf(u.id), st = evoState(u), now = formOf(u.id), top = maxForm(u), next = nextForm(u), cost = formCost(u, next), main = $('evoMain');
  const forms = el('div', 'forms');
  // 大きく見せるのは3つ。姿が多い文具は「いま・次・最後」にする
  const big = [...new Set([now, Math.min(now + 1, top), top])];
  for (let i = top; big.length < 3; i--) if (!big.includes(i)) big.push(i);
  big.sort((a, b) => a - b).forEach(i => {
    const name = formName(u, i), d = formDef(u, i), label = formLabel(i);
    const shown = i === 0 ? Math.min(lv, RULES.evoLevel - 1) : Math.max(lv, i === 1 ? RULES.evoLevel : RULES.thirdLevel), p = powerOf(shown, i >= 2);
    const c = el('div', 'form' + (i === now ? ' now' : ''));
    c.append(icon(u.id, i), el('div', '', `<small>${label}${i === now ? '（いまの姿）' : ''}</small><strong>${name}</strong><p>Lv${shown}のとき<br>体力 ${bigNum(d.hp * p)}<br>攻撃 ${bigNum(d.atk * p)}</p>`));
    forms.append(c);
  });
  const steps = el('div', 'steps');                     // 第一形態からの道のり
  if (top > 2) for (let i = 0; i <= top; i++) { const s = el('div', i === now ? 'now' : i < now ? 'past' : ''); s.append(icon(u.id, i), el('small', '', i + 1)); s.title = formName(u, i); steps.append(s); }
  const ok = (yes, text) => `<li class="${yes ? 'ok' : ''}">${yes ? '✓' : '・'} ${text}</li>`;
  main.replaceChildren(forms, ...(top > 2 ? [steps] : []),
    el('div', 'gains', `<h3>${formLabel(next)}で強くなるところ</h3><ul>${next === 2 && !u.third.bigHp ? `<li>体力と攻撃が${RULES.thirdBonus}倍</li>` : ''}${formDef(u, next).gains.map(x => `<li>${x}</li>`).join('')}</ul>`),
    el('div', 'needs', st === 'done' ? `<h3>${formLabel(top)}に進化ずみ！</h3><p>いちばん強い姿です。戦いにも、この姿で出ます。</p>` : `<h3>進化に必要なもの</h3><ul>${ok(lv >= RULES.thirdLevel, `Lv${RULES.thirdLevel}（いま Lv${lv}）`)}${ok(save.medals >= cost.medal, `はなまるメダル ${cost.medal}枚（いま ${save.medals}枚）`)}${cost.gold ? ok(save.gold >= cost.gold, `金のメダル ${cost.gold}枚（いま ${save.gold}枚）`) : ''}${cost.sticker ? ok(save.stickers >= cost.sticker, `シール ${cost.sticker}枚（いま ${save.stickers}枚）`) : ''}</ul>`));
  if (st !== 'done') {
    const b = button('進化', () => doEvolve(u), 'primary evoGo');
    b.disabled = st !== 'ready';
    main.append(b);
    if (st !== 'ready') main.append(el('p', 'note', 'Lvは「編成・強化」でシールを使って上げます。メダルは「ステージ」の「授業中ストーリー」でもらえます。'));
  }
}
function doEvolve(u) {
  if (evoState(u) !== 'ready') return;
  const f = nextForm(u), c = formCost(u, f);
  save.medals -= c.medal; save.gold -= c.gold; save.stickers -= c.sticker;
  if (f === 2) save.third.push(u.id); else save.forms[u.id] = f;
  store(); Sound.play('boom'); Sound.play('win');
  renderPrep(); renderEvolve();
  const now = document.querySelector('#evolve .form.now');
  now.classList.add('flash'); now.scrollIntoView({ block: 'nearest' });
}
$('evoClose').onclick = () => $('evolve').close();
$('btnEvolve').onclick = () => openEvolve();
