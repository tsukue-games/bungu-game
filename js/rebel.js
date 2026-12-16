/* =====================================================================
   rebel.js … 「神への反逆編」20ステージと、クリスマスの「聖夜の破壊神」5ステージ
   ・どちらも、破壊の神が主役。反逆編は、破壊の神を仲間にした人だけが遊べる
   ・反逆編をすべてクリアすると、破壊の神を「反乱した破壊神」に進化できる
   ・聖夜のコースは12月だけ（または運営が季節のイベントを開いたとき）。
     すべてクリアすると、破壊の神のクリスマス衣装がもらえる
   ・talk : そのステージの前に見せるお話。初めて挑むときだけ自動で出る
   そのほかの書き方は data.js の STAGES と同じ。
   ===================================================================== */
const REBEL_CHAPTERS = [
  { name: '第一幕　雲の門', color: '#5c78b8' },
  { name: '第二幕　止まった時計', color: '#8a5a34' },
  { name: '第三幕　さばきの間', color: '#8c2f45' },
  { name: '第四幕　神々の頂', color: '#3a1f5c' }
];
const REBEL = (() => {
  const w = (e, from, every, max) => ({ e, from, every, max });
  return [
    { name: '雲の門の見張り', theme: 'heaven', sky: ['#9fc3f0', '#f6ecff'], width: 2000,
      tip: 'てんしぼこりは足が速い。壁役を切らさないように。',
      talk: [['hakaishin', '…空がさわがしい。天の神々が、とんでもないことを決めおった。'], ['pencil', 'とんでもないことって？'], ['hakaishin', '「古い文房具は、よごれといっしょに、すべて捨ててしまえ」とな。'], ['eraser', 'ええっ！ わたしたちも！？'], ['hakaishin', 'わしは破壊の神。だが、まだ使えるものをこわしたことは、一度もない。…わしは、神々にそむくぞ。'], ['pencil', 'ぼくたちも行く！ 雲の上まで、いっしょに戦おう！']],
      waves: [w('feather', 2, 7), w('crumb', 6, 3.5), w('sheep', 18, 20)], onHalf: ['feather', 'feather', 'feather'] },
    { name: '羽根ペンの工場', theme: 'heaven', sky: ['#b7d6f5', '#fff4e0'], width: 2000,
      tip: '「かみ」と「もふもふ」が混ざって来る。両方に効く文具を連れていこう。',
      waves: [w('feather', 2, 7), w('plane', 12, 12), w('receipt', 22, 16)], onHalf: ['plane', 'plane', 'feather', 'receipt'] },
    { name: '雨つぶの回ろう', theme: 'heaven', sky: ['#6d86b5', '#b9c9e6'], width: 2100,
      tip: '「しみ」の敵が多い。足をおそくされる前に倒そう。',
      waves: [w('stain', 2, 6), w('soy', 10, 10), w('gum', 22, 20), w('feather', 28, 10)], onHalf: ['gum', 'soy', 'soy', 'feather'] },
    { name: 'いなずまの階段', theme: 'heaven', sky: ['#3f4a80', '#8f7fc0'], width: 2100,
      tip: 'さばきの画びょうは、遠くから落ちてくる。ぶんちんでねらおう。',
      waves: [w('bug', 3, 5), w('feather', 8, 8), w('judgepin', 22, 22)], onHalf: ['judgepin', 'judgepin', 'feather', 'bug'] },
    { name: '雷神のたいこ広場', theme: 'heaven', sky: ['#2c3160', '#7a5aa8'], width: 2100, king: { hp: 1.2, atk: 1.1 },
      tip: 'もくもく雷神の雷に当たると、動きが止まる。攻撃が届く前に押しこもう。',
      talk: [['raijin', '裏切り者め！ ゴロゴロゴロ…！ 雷を落としてやる！'], ['hakaishin', '雷なら、わしも得意でな。']],
      waves: [w('crumb', 2, 3), w('feather', 9, 9), w('judgepin', 26, 26)], onHalf: ['raijin', 'feather', 'feather'] },

    { name: '止まったからくり時計', theme: 'temple', sky: ['#c9a878', '#f0dcb0'], width: 2100,
      tip: '「かたもの」がずらり。コンパスやじしゃくの出番だ。',
      talk: [['scissors', '見て、時計がぜんぶ止まってる…。'], ['hakaishin', 'サビ時計の神のしわざだ。古いものの時間を、止めてしまうつもりらしい。'], ['eraser', '止まってなんかいられないよ！ 進もう！']],
      waves: [w('bug', 2, 4.5), w('screw', 9, 14), w('judgepin', 24, 20)], onHalf: ['screw', 'screw', 'judgepin', 'bug'] },
    { name: '砂時計の砂漠', theme: 'past', sky: ['#e8c68a', '#b98a4c'], width: 2100,
      tip: 'かせきボーンは後ずさりしない。攻撃力の高い文具を並べよう。',
      waves: [w('crumb', 2, 2.8), w('bone', 8, 16), w('mold', 20, 19)], onHalf: ['bone', 'bone', 'mold'] },
    { name: 'サビついた歯車の橋', theme: 'temple', sky: ['#8a5a3c', '#d09a5c'], width: 2200,
      tip: 'えきもれ電池に、はね返されても大丈夫なように、第2陣を用意しよう。',
      waves: [w('screw', 2, 10), w('battery', 14, 24), w('feather', 20, 9)], onHalf: ['battery', 'battery', 'feather', 'feather'] },
    { name: 'まよなかの十二時', theme: 'temple', sky: ['#1c2148', '#4a3f7c'], width: 2200,
      tip: 'ねむけオバケと、遠くから撃つ敵。射程の長い文具で先に倒そう。',
      waves: [w('nemuke', 3, 14), w('crumb', 5, 3), w('judgepin', 16, 18), w('lead', 30, 24)], onHalf: ['judgepin', 'judgepin', 'nemuke', 'lead'] },
    { name: 'サビ時計の神殿', theme: 'temple', sky: ['#4a2a1c', '#a0622f'], width: 2200, king: { hp: 1.3, atk: 1.1 },
      tip: 'サビ時計の神は、味方の時間をおそくする。「かたもの」がとくいな文具を集めよう。',
      talk: [['clockgod', 'もう、おまえたちの時間は、おわりだ。カチ…コチ…。'], ['pencil', 'おわってないよ！ まだ、こんなに芯が残ってる！']],
      waves: [w('bug', 2, 5), w('screw', 10, 15), w('judgepin', 26, 24)], onHalf: ['clockgod', 'screw', 'screw'] },

    { name: 'さばきの門', theme: 'temple', sky: ['#7a2a3c', '#d98a7a'], width: 2100,
      tip: 'ペケまるは、たまに2倍の大当たりを出す。壁役は2種類あると安心。',
      talk: [['hakaishin', 'ここは、さばきの間。何を捨てるかを、神々が決める場所だ。'], ['scissors', '使ってもいないのに、勝手に決めないで！']],
      waves: [w('batsu', 2, 6), w('judgepin', 12, 17), w('feather', 22, 9)], onHalf: ['judgepin', 'judgepin', 'batsu', 'batsu'] },
    { name: '書類の大ろうか', theme: 'temple', sky: ['#a8934c', '#f0e2b0'], width: 2200,
      tip: '「かみ」の大行進。はさみと、ホッチキスの力を見せよう。',
      waves: [w('receipt', 2, 9), w('plane', 10, 9), w('crumple', 20, 15), w('batsu', 28, 10)], onHalf: ['plane', 'plane', 'crumple', 'crumple', 'receipt'] },
    { name: '赤ペンの池', theme: 'temple', sky: ['#5c1420', '#c23c48'], width: 2200,
      tip: '「しみ」と「かみ」が両方来る。範囲攻撃でまとめて片づけよう。',
      waves: [w('batsu', 2, 6), w('rakugaki', 10, 14), w('matcha', 20, 13)], onHalf: ['rakugaki', 'rakugaki', 'matcha', 'batsu'] },
    { name: 'ハンコの塔', theme: 'temple', sky: ['#3a1430', '#9c3c5c'], width: 2100,
      tip: '遠くから撃つ敵だらけ。足の速い文具で、ふところに飛びこめ。',
      waves: [w('judgepin', 3, 12), w('feather', 8, 8), w('lead', 18, 18), w('battery', 30, 28)], onHalf: ['judgepin', 'judgepin', 'lead', 'lead'] },
    { name: 'さばきの大広間', theme: 'temple', sky: ['#2a0a1c', '#8c2438'], width: 2200, king: { hp: 1.4, atk: 1.1 },
      tip: 'さばきの紙神は、体力が半分になると本気モードになる。切り札を残しておこう。',
      talk: [['kamisabaki', '判決！ 古い文房具は、ぜんぶゴミ箱行き！'], ['eraser', 'その判決文、だれが書いてくれたと思ってるの！ えんぴつだよ！'], ['kamisabaki', 'む…むむ。さ、さばきは変わらぬ！']],
      waves: [w('crumb', 2, 2.8), w('batsu', 8, 9), w('receipt', 18, 15), w('judgepin', 30, 24)], onHalf: ['kamisabaki', 'batsu', 'batsu'] },

    { name: '星くずの参道', theme: 'space', sky: ['#080a20', '#3c2a78'], width: 2200,
      tip: 'ここからは、全部の属性が混ざって来る。育てた文具を総動員しよう。',
      talk: [['hakaishin', 'この先が、神々の頂。待っているのは、よごれ大神。むかしは、心のきれいな神だった。'], ['pencil', 'どうして、変わっちゃったの？'], ['hakaishin', '「もういらない」と言われたものの悲しみを、ひとりで全部すいこんだからだ。'], ['eraser', '…止めてあげなくちゃ。']],
      waves: [w('feather', 2, 7), w('slime', 9, 12), w('bug', 16, 5), w('bone', 28, 17)], onHalf: ['slime', 'slime', 'bone', 'feather', 'feather'] },
    { name: '神々の物置き', theme: 'temple', sky: ['#2c2450', '#6a4a8c'], width: 2200,
      tip: 'わたぐもひつじが、仲間を回復する。一気にけずり切ろう。',
      waves: [w('ember', 2, 8), w('sheep', 10, 14), w('bone', 18, 16), w('judgepin', 28, 18)], onHalf: ['bone', 'bone', 'sheep', 'ember', 'ember'] },
    { name: 'ひびわれた空', theme: 'space', sky: ['#1a0a2c', '#8c2a5c'], width: 2200,
      tip: '倒したはずの雷神が、もう一度立ちはだかる。',
      waves: [w('crumb', 2, 2.6), w('feather', 8, 8), w('slime', 18, 14), w('judgepin', 28, 20)], onHalf: ['raijin', 'feather', 'feather', 'judgepin'] },
    { name: '最後の門番', theme: 'temple', sky: ['#14081c', '#5c2a3c'], width: 2200,
      tip: 'サビ時計の神が、さいごの力で門を守っている。大神はこの先だ。',
      waves: [w('bug', 2, 4.5), w('ember', 9, 11), w('bone', 18, 17), w('matcha', 28, 15)], onHalf: ['clockgod', 'judgepin', 'judgepin'] },
    { name: 'よごれ大神の玉座', theme: 'temple', sky: ['#0a0412', '#6a1230'], width: 2300, king: { hp: 1.5, atk: 1.1 },
      tip: 'よごれ大神は、遠くまでなぎはらう。壁役を切らさず、切り札とアイテムを全部つぎこもう。',
      talk: [['kamisama', '破壊の神よ。なぜ、わたしにさからう。'], ['hakaishin', 'わしは、要らないものをこわす神。…要らないのは、文房具ではない。おまえの、その決まりだ！'], ['pencil', 'みんな、これが最後の戦いだ！ いこう！']],
      waves: [w('crumb', 2, 3), w('feather', 8, 10), w('ember', 16, 14), w('judgepin', 26, 22), w('slime', 34, 22)], onHalf: ['kamisama', 'feather', 'feather', 'feather'] }
  ].map((s, i) => {
    // 強さとごほうび：先へ進むほど上がる。ボスのいるステージは、まわりの敵を少し弱くしてある
    const boss = !!s.king;
    return { ...s, baseHp: 10000 + i * 850, mag: +((2.2 + i * 0.105) * (boss ? 0.94 : 1)).toFixed(2), reward: (40 + i * 4) * (boss ? 2 : 1) };
  });
})();
addGuests(REBEL, 5, '0620002100' + '0000001000');  // ボスのいないステージにも、砦に近づくとその章のボスが来る
const REBEL_END = [
  ['kamisama', '…そうか。使いつづけてくれる人が、まだいたのだな。'], ['eraser', 'うん。短くなっても、ちゃんと最後まで使ってくれるよ！'],
  ['kamisama', 'ならば、もう捨てさせはしない。…行け、小さな文房具たちよ。'], ['hakaishin', '…む？ 体のおくから、力がわいてくる。これは…！'], ['pencil', '破壊の神さまが、赤く光ってる！']
];
const REBEL_BORN = [['hanran', 'わが名は、反乱した破壊神。神々にそむいた、ただひとりの神だ。'], ['pencil', 'か、かっこいい…！'], ['hanran', 'おまえたちの机は、これからもわしが守る。空を見あげて、いつでも呼ぶがよい。']];

const HOLY_CHAPTERS = [{ name: '聖夜の破壊神', color: '#1d3f6b' }];
const HOLY = (() => {
  const w = (e, from, every, max) => ({ e, from, every, max });
  return [
    { name: '雪のふる通学路', sky: ['#22406b', '#8fb4d9'], width: 1600, baseHp: 2600, mag: 1.45, reward: 30,
      tip: 'ころがる雪玉は、群れで来る。範囲攻撃がよく効く。',
      talk: [['eraser', '今夜はクリスマス！ …あれ？ プレゼントが、ひとつもない！'], ['hakaixmas', 'くろサンタ袋大王が、ぜんぶ吸いこんで逃げおった。'], ['pencil', '破壊の神さま、その赤いぼうしは…？'], ['hakaixmas', '…に、にあうか。さあ、取りかえしに行くぞ。']],
      waves: [w('yukidama', 2, 6), w('crumb', 8, 4)], onHalf: ['yukidama', 'yukidama', 'yukidama'] },
    { name: 'もみの木の森', sky: ['#1c3a5c', '#5f8fb0'], width: 1700, baseHp: 3600, mag: 1.6, reward: 35,
      tip: '「もふもふ」がいっぱい。毛糸の玉に巻きこまれないように。',
      waves: [w('yukidama', 2, 6), w('yarn', 10, 10), w('slipper', 24, 22)], onHalf: ['yarn', 'yarn', 'slipper'] },
    { name: 'リボンのこおり橋', sky: ['#2c4f86', '#b5d3ee'], width: 1800, baseHp: 4800, mag: 1.75, reward: 40,
      tip: '橋の上は見通しがいい。遠くから撃つ敵を、ぶんちんでねらおう。',
      waves: [w('yukidama', 2, 6), w('band', 10, 11), w('sticky', 20, 20), w('receipt', 30, 18)], onHalf: ['sticky', 'band', 'band', 'yukidama'] },
    { name: 'えんとつの屋根', sky: ['#141f42', '#4c5c94'], width: 1900, baseHp: 6000, mag: 1.9, reward: 50,
      tip: 'えんとつから、すすとこげが飛び出してくる。大王はもうすぐそこだ。',
      waves: [w('crumb', 2, 3), w('ember', 10, 16), w('yukidama', 16, 8), w('mold', 28, 24)], onHalf: ['ember', 'ember', 'yukidama', 'yukidama'] },
    { name: 'くろサンタ袋大王', sky: ['#0c1330', '#3c3f7c'], width: 2000, baseHp: 7200, mag: 1.9, reward: 120, king: { hp: 1.2, atk: 1 },
      tip: '大王は体力がへると、雪玉をばらまく。「もふもふ」か「ゴム」がとくいな文具を。',
      talk: [['kurosanta', 'ふくろの中は、あったかいぞ〜。おまえたちも、はいれ〜。'], ['hakaixmas', '子どもたちが、朝を待っておる。プレゼントは、返してもらうぞ！']],
      waves: [w('yukidama', 2, 6), w('crumb', 6, 4), w('yarn', 16, 14), w('slipper', 30, 26)], onHalf: ['kurosanta', 'yukidama', 'yukidama'] }
  ].map(s => ({ ...s, theme: 'snow' }));
})();
addGuests(HOLY, 5, '40200');   // ボスのいないステージにも、砦に近づくとその章のボスが来る
const HOLY_END = [
  ['pencil', 'プレゼント、ぜんぶ取りかえした！'], ['eraser', 'まだ夜だよ。朝に、まにあったね！'], ['hakaixmas', 'この衣装、気に入った。いつでも着られるように、おまえたちにあずけておこう。'], ['hakaixmas', '…メリークリスマス。']
];

if (typeof module !== 'undefined') module.exports = { REBEL, REBEL_CHAPTERS, REBEL_END, REBEL_BORN, HOLY, HOLY_CHAPTERS, HOLY_END };
