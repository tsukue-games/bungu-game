/* =====================================================================
   story.js … 「授業中ストーリー」のステージと、お話の文章
   50ステージの旅とは別に、1から順番に進む。クリアすると進化メダルがもらえる。

   teacher : 何秒ごとに先生がふりむくか。見られている3秒間は、敵も味方も動けない
   board   : 黒板に書かれる文字
   talk    : 戦いの前のお話。[話す人, せりふ]　'teacher' は先生
   そのほかの書き方は data.js の STAGES と同じ。
   ===================================================================== */
const STORY_CHAPTERS = [
  { name: '1時間目　国語',   color: '#b5483c' },
  { name: '2時間目　算数',   color: '#2c5a9c' },
  { name: '3時間目　理科',   color: '#2f7a52' },
  { name: '給食と昼休み',     color: '#c07a1e' },
  { name: '5時間目　図工',   color: '#7a4a9a' },
  { name: '帰りの会',         color: '#34486e' }
];
const STORY = (() => {
  const w = (e, from, every, max) => ({ e, from, every, max }), day = ['#fff4d6', '#f7e2b4'], noon = ['#dff1fa', '#f7efcf'], dusk = ['#f9c99a', '#e79a7c'];
  return [
  { name: '教科書の表紙', sky: day, width: 1300, baseHp: 500, mag: 1.0, reward: 8, teacher: 30, board: ['国語', 'はじまりの章'],
    tip: '先生がふりむくと、みんな3秒だけ固まる。そのあいだも、ひらめきはたまるよ。',
    talk: [['pencil', '1時間目が始まったぞ。みんな、ふでばこの中でおとなしく…'], ['chalk', 'こなこなこな〜！ 授業中なら、だれも止められないこな！'], ['eraser', 'たいへんだ！ よごれ軍団が、教科書の上に出てきた！'], ['pencil', '先生に見つからないように戦おう。ふりむいたら、ただの文房具のふりだ！']],
    waves: [w('chalk', 3, 7), w('dust', 14, 10)], onHalf: ['chalk', 'chalk', 'dust'] },
  { name: '漢字ドリルの林', sky: day, width: 1400, baseHp: 900, mag: 1.1, reward: 8, teacher: 28, board: ['漢字テスト', '森 林 木'],
    tip: '「ペケまる」は、たまに2倍の大当たりを出す。壁役を2体ならべよう。',
    talk: [['batsu', 'ペケ、ペケ、ペケ！ ぜんぶ まちがいにしてやるペケ！'], ['scissors', '紙の敵なら、はさみ騎士におまかせを。'], ['pencil', 'ところで、さっき光るものを拾ったんだ。「はなまるメダル」って書いてある…。']],
    waves: [w('chalk', 2, 6), w('batsu', 12, 14), w('crumb', 22, 6)], onHalf: ['batsu', 'batsu', 'chalk'] },
  { name: '音読の大通り', sky: day, width: 1500, baseHp: 1500, mag: 1.1, reward: 14, teacher: 26, board: ['音読', 'あいうえお'],
    tip: '先生のコーヒーから大将が登場！ ひらめきをためて待ちかまえよう。',
    talk: [['teacher', 'では、教科書を音読しましょう。…あら、コーヒーの跡がついてる。'], ['ring', 'わっはっは！ 先生のコップから生まれた、わたしが相手だ！'], ['eraser', 'メダルが光ってる…。たくさん集めれば、もっと強い姿になれるかもしれない！']],
    waves: [w('chalk', 2, 6), w('stain', 12, 11), w('batsu', 24, 18)], onHalf: ['ring', 'chalk', 'chalk'] },

  { name: 'ひっ算のだんだん畑', sky: day, width: 1600, baseHp: 2200, mag: 1.35, reward: 12, teacher: 28, board: ['算数', '48 × 7 = ?'],
    tip: '「らくがき怪人」は、まとめて攻撃してくる。しみに強い文具を。',
    talk: [['rakugaki', 'ぐるぐる〜！ ノートのすみは、おれさまのなわばりだ！'], ['pencil', '計算のとちゅうに、らくがきが走りまわってる！'], ['scissors', '48かける7は…えーと、戦いながら考えよう！']],
    waves: [w('chalk', 2, 5), w('rakugaki', 14, 18), w('batsu', 22, 15)], onHalf: ['rakugaki', 'batsu', 'batsu'] },
  { name: '三角じょうぎの谷', sky: day, width: 1700, baseHp: 2800, mag: 1.45, reward: 12, teacher: 27, board: ['図形', '△ □ ○'],
    tip: 'するどい角の谷。遠くから撃つ敵は、ぶんちんでねらおう。',
    talk: [['ruler', 'ここは三角じょうぎの谷。まっすぐ進むのが、いちばんの近道じゃ。'], ['sticky', '答えは、ぜんぶはがして持っていくよ〜。'], ['eraser', 'テスト前に、それはこまる！']],
    waves: [w('crumb', 2, 4), w('batsu', 10, 12), w('sticky', 22, 18), w('band', 30, 13)], onHalf: ['sticky', 'batsu', 'band', 'band'] },
  { name: '文章題の門', sky: day, width: 1800, baseHp: 3600, mag: 1.4, reward: 18, teacher: 25, board: ['文章題', 'のこりは何人？'],
    tip: '「こくばんけし番長」は味方をはね返す。「かたもの」「ほこり」に強い文具を。',
    talk: [['kokuban', 'おうおう！ 黒板の字も、おまえらも、まとめて消してやらあ！'], ['pencil', '出たな、こくばんけし番長！ この門は通してもらうぞ！'], ['teacher', 'ここは大事ですよ。よーく見てくださいね。'], ['eraser', 'せ、先生、こっちは見ないで〜！']],
    waves: [w('chalk', 2, 4), w('batsu', 12, 13), w('rakugaki', 26, 22)], onHalf: ['kokuban', 'chalk', 'chalk', 'chalk'] },

  { name: 'ビーカーの湖', sky: noon, width: 1700, baseHp: 4400, mag: 1.65, reward: 14, teacher: 27, board: ['理科', '水のすがた'],
    tip: '「しみ」の敵がいっぱい。しみがとくいな文具を集めよう。',
    talk: [['teacher', '今日は実験です。ビーカーをたおさないようにね。'], ['soy', 'もう、たおしちゃったもんね〜！'], ['scissors', '机の上が湖になってる！ ぬれる前に片づけよう！']],
    waves: [w('soy', 2, 8), w('stain', 8, 9), w('rakugaki', 20, 17), w('gum', 32, 22)], onHalf: ['rakugaki', 'rakugaki', 'soy', 'soy'] },
  { name: 'じしゃくの実験台', sky: noon, width: 1800, baseHp: 5200, mag: 1.75, reward: 14, teacher: 26, board: ['じしゃく', 'N  ←→  S'],
    tip: '「かたもの」の敵が集まる。遠くから撃つ敵には、足の速い文具を。',
    talk: [['screw', 'じしゃくに引っぱられて、いっぱい集まってきたぜ。'], ['pencil', 'こっちのメダルは引っぱられない。きっと、とくべつなメダルなんだ。'], ['eraser', '「進化」ボタンで使えるんだって！']],
    waves: [w('chalk', 2, 4), w('screw', 10, 14), w('battery', 24, 27), w('lead', 34, 25)], onHalf: ['battery', 'screw', 'screw', 'lead'] },
  { name: '理科室の暗幕', sky: ['#5b5a86', '#37375c'], width: 1900, baseHp: 6200, mag: 1.6, reward: 22, teacher: 24, board: ['光の実験', 'しずかに'],
    tip: '暗幕のおくに、すみつぼの主。長い腕がとどかない所から攻撃しよう。',
    talk: [['teacher', '光の実験をします。カーテンを閉めてください。'], ['inkdako', 'ふふふ…暗いところは、わたしの海だよ。'], ['scissors', '真っ暗だ…。デスクライトだけが頼りだね。']],
    waves: [w('crumb', 2, 4), w('stain', 8, 9), w('nemuke', 20, 22), w('rakugaki', 32, 24)], onHalf: ['inkdako', 'stain', 'stain'] },

  { name: 'こんだて表の丘', sky: noon, width: 1800, baseHp: 7200, mag: 2, reward: 16, teacher: 28, board: ['今日の給食', 'カレーライス'],
    tip: '食べこぼしが転がってくる。範囲攻撃でまとめて片づけよう。',
    talk: [['teacher', '手を洗って、いただきますをしましょう。'], ['matcha', 'ふっ。給食のお茶から参上つかまつった。'], ['pencil', 'おなかがすいて力が出ない…。でも、机はきれいにしなくちゃ！']],
    waves: [w('crumb', 2, 2.6), w('soy', 9, 9), w('matcha', 20, 16), w('mold', 30, 22)], onHalf: ['matcha', 'matcha', 'mold', 'crumb', 'crumb'] },
  { name: '牛乳パックの町', sky: noon, width: 1900, baseHp: 8200, mag: 2.15, reward: 16, teacher: 27, board: ['お昼休み', '13:20まで'],
    tip: '「ねむけオバケ」の攻撃に当たると、ウトウトして止まってしまう。',
    talk: [['nemuke', 'おなかいっぱい…ねむ〜くなぁれ〜。'], ['eraser', 'ふわぁ…あれ、まぶたが…。'], ['scissors', 'ねちゃダメだ！ 午後の授業が残ってるよ！']],
    waves: [w('yarn', 2, 7), w('nemuke', 12, 17), w('plane', 20, 13), w('receipt', 32, 18)], onHalf: ['nemuke', 'nemuke', 'plane', 'plane'] },
  { name: 'どろんこ校庭', sky: ['#bfe3f7', '#f5e6bd'], width: 2000, baseHp: 9200, mag: 1.85, reward: 28, teacher: 25, board: ['ドッジボール', '3年2組'],
    tip: 'どろんこドッジ王は、遠くから投げてくる。「ゴム」「しみ」がとくいな文具を。',
    talk: [['dodge', 'くらえ、どろんこボール！ 校庭はオレのコートだ！'], ['pencil', '机の上が、どろだらけ！ ボールを持ってきちゃダメだよ！'], ['dodge', '勝負しようぜ！ 負けたら、ちゃんと手を洗ってやる！']],
    waves: [w('band', 2, 7), w('soy', 8, 9), w('gum', 20, 20), w('rakugaki', 28, 18)], onHalf: ['dodge', 'band', 'band', 'soy'] },

  { name: '絵の具のパレット', sky: noon, width: 1900, baseHp: 10400, mag: 2.3, reward: 20, teacher: 27, board: ['図工', '好きな色で'],
    tip: 'らくがき怪人の大行進。一気に倒せる切り札をためよう。',
    talk: [['rakugaki', '赤、青、黄色！ 今日はぬりほうだいだ〜！'], ['brush', '色とは、心でぬるもの。みだりに散らかすでない。'], ['pencil', 'ふで仙人がおこってる…。よし、手伝おう！']],
    waves: [w('rakugaki', 3, 12), w('crumb', 6, 4), w('slime', 18, 15), w('matcha', 30, 16)], onHalf: ['rakugaki', 'rakugaki', 'rakugaki', 'slime'] },
  { name: 'ダンボールの城', sky: noon, width: 2000, baseHp: 11600, mag: 2.5, reward: 20, teacher: 26, board: ['工作', 'きる・はる'],
    tip: '「かみ」の敵が守る城。はさみやホッチキスで切りひらこう。',
    talk: [['crumple', 'ダンボールのお城にようこそ。入場料は、えんぴつ1本です。'], ['scissors', 'はらわないよ！ 紙の城なら、切って入り口を作るだけ！'], ['eraser', 'ごみは、あとでちゃんと分別しようね。']],
    waves: [w('crumple', 2, 12), w('batsu', 8, 10), w('plane', 18, 12), w('receipt', 28, 16)], onHalf: ['crumple', 'crumple', 'batsu', 'batsu', 'receipt'] },
  { name: 'ねんど板の決戦', sky: dusk, width: 2100, baseHp: 12800, mag: 1.9, reward: 36, teacher: 24, board: ['ねんど', '恐竜をつくろう'],
    tip: 'ねんどザウルスは、体力がへると本気モード。切り札は最後まで残しておこう。',
    talk: [['teacher', 'わあ、りっぱな恐竜ができましたね。'], ['rex', 'ガオーッ！ ほめられたから、動いちゃうぞ！'], ['pencil', '動いちゃダメー！ でも、ちょっとかっこいい…。']],
    waves: [w('crumb', 2, 3), w('slime', 10, 16), w('bone', 22, 22), w('batsu', 30, 14)], onHalf: ['rex', 'crumb', 'crumb', 'batsu'] },

  { name: 'ねむけの廊下', sky: dusk, width: 2000, baseHp: 14200, mag: 2.3, reward: 24, teacher: 27, board: ['そうじの時間', '3班：ろうか'],
    tip: '「もふもふ」がとくいな文具なら、ねむけも怖くない。',
    talk: [['nemuke', 'もう夕方だよ〜。宿題なんて、わすれてねちゃおうよ〜。'], ['eraser', '「宿題」…？ いま、宿題って言った？'], ['nemuke', 'しまった！ 帰りの会まで、ないしょだったのに〜！']],
    waves: [w('nemuke', 2, 12), w('yarn', 6, 7), w('sheep', 18, 18), w('slipper', 28, 17)], onHalf: ['nemuke', 'nemuke', 'nemuke', 'sheep'] },
  { name: '連絡帳の橋', sky: dusk, width: 2100, baseHp: 15600, mag: 2.8, reward: 24, teacher: 26, board: ['連絡帳', '宿題 あり'],
    tip: 'すべての属性が混ざって来る。編成を見直してから出発しよう。',
    talk: [['teacher', '連絡帳に、宿題を書いてくださいね。'], ['batsu', '宿題の塔へは行かせないペケ！ ここで止めるペケ！'], ['scissors', 'みんなで集めたメダルの力、見せてあげよう！']],
    waves: [w('chalk', 2, 3), w('batsu', 8, 9), w('ember', 16, 14), w('nemuke', 24, 18), w('screw', 32, 18)], onHalf: ['batsu', 'batsu', 'batsu', 'nemuke', 'ember', 'ember'] },
  { name: 'しゅくだいの塔', sky: ['#4b4674', '#c06a5c'], width: 2200, baseHp: 17500, mag: 2.3, reward: 60, teacher: 23, board: ['帰りの会', 'わすれものは？'],
    tip: '最後の相手は、しゅくだい大魔神。半分けずると、本気モードになる！',
    talk: [['homework', '…わすれられた宿題が、つもりつもって…わたしになった…。'], ['pencil', '大きい…！ でも、なんだかさみしそうな顔をしてる。'], ['homework', 'だれも、やってくれない…。だから、ぜんぶ白紙にしてやるー！'], ['eraser', 'ちがうよ！ いっしょにやれば、すぐ終わる！ いこう、みんな！']],
    waves: [w('chalk', 2, 4), w('batsu', 9, 13), w('nemuke', 20, 22), w('rakugaki', 32, 22)], onHalf: ['homework', 'batsu', 'batsu'] }
  ].map((s, i) => {
    // もらえる進化メダル：先の時間ほど多い。3つめはボスで、金のメダルも出る
    const c = Math.floor(i / 3), boss = i % 3 === 2;
    return { ...s, ...(boss ? { king: { hp: 1.5, atk: 1.15 } } : {}), medal: 3 + Math.floor(c / 2) + (boss ? 2 : 0), gold: boss ? 1 : 0 };
  });
})();
addGuests(STORY, 3, '000040160600020020');  // ボスのいないステージにも、砦に近づくとその時間割のボスが来る
const STORY_END = [
  ['homework', '…あれ？ 体が、かるくなっていく…。'], ['pencil', '1問目、できた！ 2問目も！'], ['scissors', 'ほら、ぜんぶ終わったよ。はなまるだ！'],
  ['homework', 'はなまる…。わたし、ずっとこれがほしかったんだ。ありがとう…！'], ['teacher', 'みなさん、さようなら。…あら？ この机、ぴかぴかね。だれがそうじしたのかしら。'], ['eraser', '（しーっ！ ただの文房具のふり、ふり！）']
];

/* ---------- お話の画面 ---------- */
const speakerName = id => id === 'teacher' ? '先生' : id === GOD.rebel.id ? GOD.rebel.name : id.startsWith('hakai') ? GOD.name : (UNITS.find(u => u.id === id) || ENEMIES[id]).name;
/* lines を1つずつ見せて、終わったら done を呼ぶ */
function openTalk(lines, done) {
  let n = 0;
  const box = $('talk'), finish = () => { box.onclose = null; if (box.open) box.close(); done(); };
  const next = () => {
    if (n >= lines.length) return finish();
    const [who, text] = lines[n++];
    $('talkFace').replaceChildren(icon(who, unitOf(who) ? formOf(who) : 0));
    box.classList.toggle('bad', !!ENEMIES[who]);
    $('talkName').textContent = speakerName(who); $('talkText').textContent = text;
    $('talkNo').textContent = `${n} / ${lines.length}`;
    $('talkNext').textContent = n < lines.length ? 'つぎへ' : 'OK';
  };
  $('talkNext').onclick = next; $('talkSkip').onclick = finish;
  box.onclose = () => { box.onclose = null; };          // Esc キーで閉じたときは、何も始めない
  next();
  if (!box.open) box.showModal();
  $('talkNext').focus();
}

if (typeof module !== 'undefined') module.exports = { STORY, STORY_CHAPTERS, STORY_END };
