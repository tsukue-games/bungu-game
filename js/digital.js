/* =====================================================================
   digital.js … 「文房具はもういらない！？挑めデジタルの世界」の20ステージ
   ・図かんの旅のステージ50をクリアすると開く
   ・20ステージすべてクリアすると、限定キャラ「デジタル！タブレット」が仲間になる（ガチャには出ない）
   ・強さのめやす：超スーパー激ムズコースより上。後のステージほど、育てきった第三形態の
     チームでもアイテムを使わないと勝てない（自動そうさで計測）
   ・ボスは king.tough。ランドセルカッターの「最後のボスを数発で倒す」力は効かない
   ・talk : そのステージの前に見せるお話。初めて挑むときだけ自動で出る
   そのほかの書き方は data.js の STAGES と同じ。
   ===================================================================== */

/* デジタルの世界の敵。ボスでない敵は、ふつうのステージの敵よりずっと強い */
Object.assign(ENEMIES, {
  pixel:   { id: 'pixel',   name: 'ドットむし',       type: ['dust'],   hp: 300,  atk: 40,  range: 45,  speed: 96,  interval: 0.9, windup: 0.18, kb: 2, reward: 70,  note: 'デジタルの世界。四角い点が集まってできた虫。すばやく群れで来る。' },
  popup:   { id: 'popup',   name: 'ポップアップ広告', type: ['paper'],  hp: 520,  atk: 72,  range: 190, speed: 46,  interval: 2.0, windup: 0.35, kb: 3, reward: 120, note: 'デジタルの世界。いきなり目の前に開いて、遠くから「いまだけ！」とぶつけてくる。' },
  virus:   { id: 'virus',   name: 'ウイルスぐも',     type: ['wet', 'fluff'], hp: 760, atk: 58, range: 120, speed: 40, interval: 1.8, windup: 0.35, kb: 2, reward: 140, area: true, slow: 1.2, note: 'デジタルの世界。べたべたの雲。まとめて攻撃し、足をおそくする。' },
  cable:   { id: 'cable',   name: 'からまりケーブル', type: ['rubber'], hp: 1100, atk: 76,  range: 140, speed: 38,  interval: 1.9, windup: 0.4,  kb: 2, reward: 160, stop: 0.5, note: 'デジタルの世界。こんがらがったコード。巻きついて、味方を止める。' },
  drone:   { id: 'drone',   name: 'さぼりドローン',   type: ['hard'],   hp: 520,  atk: 125, range: 290, speed: 40,  interval: 3.0, windup: 0.5,  kb: 3, reward: 170, note: 'デジタルの世界。空から、とても遠くまで撃ってくる。' },
  glitch:  { id: 'glitch',  name: 'バグノイズ',       type: ['hard', 'wet'], hp: 2000, atk: 72, range: 70, speed: 30, interval: 1.6, windup: 0.4, kb: 0, reward: 230, push: 0.3, note: 'デジタルの世界。画面のみだれが固まったもの。とてもかたく、一歩も下がらない。' },
  mousebig:{ id: 'mousebig', name: 'ワイヤレスマウス大将', type: ['rubber', 'hard'], hp: 13000, atk: 230, range: 210, speed: 24, interval: 2.4, windup: 0.55, kb: 3, reward: 2600, area: true, push: 0.4, boss: true,
             note: 'デジタルの世界・第一章のボス。しっぽのコードを切って、自由に走り回る。クリックの一撃で、まとめてはじき飛ばす。' },
  datakumo:{ id: 'datakumo', name: 'データぐも大王', type: ['wet', 'fluff'], hp: 14000, atk: 235, range: 250, speed: 20, interval: 2.5, windup: 0.6, kb: 2, reward: 2800, area: true, slow: 2, heal: 0.02, boss: true,
             note: 'デジタルの世界・第二章のボス。なんでも雲の上にしまいこむ大王。仲間の体力を回復する。' },
  sumaou:  { id: 'sumaou', name: 'スマホ魔王', type: ['paper', 'hard'], hp: 15000, atk: 245, range: 260, speed: 22, interval: 2.4, windup: 0.55, kb: 2, reward: 3000, area: true, stop: 0.8, boss: true,
             rage: { at: 0.5, power: 1.3, haste: 1.25, call: ['popup', 'popup', 'drone'] }, note: 'デジタルの世界・第三章のボス。通知の音で、味方を動けなくする。体力が半分になると本気モード。' },
  zeroichi:{ id: 'zeroichi', name: 'デジタル帝王 ゼロイチ', type: ['hard', 'wet'], hp: 17000, atk: 265, range: 280, speed: 18, interval: 2.3, windup: 0.6, kb: 2, reward: 3600, area: true, push: 0.5, slow: 1.5, boss: true,
             rage: { at: 0.5, power: 1.35, haste: 1.3, call: ['glitch', 'drone', 'drone'] }, note: 'デジタルの世界・最後のボス。0と1だけでできた帝王。「紙はもういらない」と決めつけている。' }
});

const DIGI_CHAPTERS = [
  { name: '第一章　ログインの門', color: '#1f4f8a' },
  { name: '第二章　ネットの大海原', color: '#0f6a7a' },
  { name: '第三章　アプリの迷宮', color: '#5a2f9c' },
  { name: '第四章　ゼロイチ帝国', color: '#14123a' }
];
const DIGI = (() => {
  const w = (e, from, every, max) => ({ e, from, every, max });
  return [
    { name: 'ログイン画面の門', sky: ['#0b1e46', '#2a6fc4'],
      tip: 'デジタルの世界の敵は、どれも強い。壁役を切らさず、遠くから撃てる文具を後ろに。',
      talk: [['zeroichi', 'ピピッ。机の上の文房具たちに、お知らせです。'], ['zeroichi', '「文房具は、もういらない」。これからは、ぜんぶデジタルでやります。'], ['pencil', 'えっ！？ ぼくたち、まだまだ書けるよ！'], ['eraser', 'まちがえたら、わたしが消すんだから！'], ['zeroichi', 'まちがいは、ボタンひとつで消せます。…いらないものは、さようなら。'], ['pencil', 'それなら、ぼくたちの力を見せてやる！ デジタルの世界へ、いざ出発だ！']],
      waves: [w('pixel', 2, 4), w('popup', 10, 12), w('virus', 24, 22)], onHalf: ['virus', 'virus', 'popup', 'popup', 'pixel', 'pixel'] },
    { name: 'パスワードの森', sky: ['#06263a', '#1f8a8a'],
      tip: 'からまりケーブルに巻きつかれると止まる。範囲攻撃で、まとめてほどこう。',
      waves: [w('pixel', 2, 4), w('cable', 10, 14), w('popup', 18, 13)], onHalf: ['cable', 'cable', 'virus', 'popup', 'popup'] },
    { name: '迷子メールの谷', sky: ['#1a1446', '#6a4fc4'],
      tip: 'さぼりドローンは、とても遠くから撃ってくる。足の速い文具で、ふところに飛びこもう。',
      waves: [w('popup', 3, 9), w('drone', 12, 15), w('pixel', 6, 4.5)], onHalf: ['drone', 'drone', 'drone', 'popup', 'popup'] },
    { name: '通知の嵐', sky: ['#2a0f3a', '#c44f8a'],
      tip: 'バグノイズは、とてもかたくて下がらない。とくいな属性で、一気にけずろう。',
      waves: [w('popup', 2, 7), w('virus', 10, 13), w('glitch', 26, 30), w('pixel', 5, 4)], onHalf: ['glitch', 'glitch', 'popup', 'popup', 'virus'] },
    { name: 'ワイヤレスマウス大将', sky: ['#081430', '#2b4f9c'], king: { hp: 2.6, atk: 1.2 },
      tip: 'マウス大将は、クリックの一撃で味方をはじき飛ばす。壁役を2種類用意しよう。',
      talk: [['mousebig', 'カチッ、カチカチッ！ コードなんか、とっくに切ったぜ！ おれは自由だ！'], ['scissors', 'コードを切ったのは、ぼくじゃないからね…？'], ['mousebig', 'えんぴつなんか、ダブルクリックで、ゴミ箱行きだ！']],
      waves: [w('pixel', 2, 4), w('cable', 10, 13), w('drone', 20, 18), w('mousebig', 70, 120, 1)], onHalf: ['mousebig', 'cable', 'cable', 'popup'] },

    { name: 'ネットの大海原', sky: ['#04233f', '#1b7fb0'],
      tip: 'ウイルスぐもの群れが、波のように来る。足がおそくなる前に倒そう。',
      talk: [['eraser', '見て、どこまでも続く光の海…。'], ['datakumo', 'ようこそ、ネットの海へ。ここでは、なんでも雲の上にしまっておけるのですよ。'], ['pencil', '雲の上？ じゃあ、ぼくたちのノートは？'], ['datakumo', 'ノート？ そんな重たいもの、もういりませんよ。ふわふわ〜。']],
      waves: [w('virus', 2, 8), w('pixel', 4, 3.8), w('cable', 16, 14)], onHalf: ['virus', 'virus', 'virus', 'cable', 'cable'] },
    { name: 'ダウンロードの滝', sky: ['#062a2a', '#2aa07a'],
      tip: '落ちてくる敵が、どんどん増える。ノートを早めに育てて、生産を止めないように。',
      waves: [w('pixel', 2, 3.2), w('popup', 8, 9), w('virus', 16, 14), w('glitch', 34, 34)], onHalf: ['glitch', 'virus', 'virus', 'pixel', 'pixel', 'pixel'] },
    { name: 'あやしいリンクの入り江', sky: ['#1a0a30', '#7a2f8a'],
      tip: '「いまだけ！」にだまされないで。ポップアップ広告をまとめて片づけよう。',
      waves: [w('popup', 2, 6), w('drone', 12, 14), w('cable', 20, 15)], onHalf: ['popup', 'popup', 'popup', 'drone', 'drone'] },
    { name: 'クラウドの雲海', sky: ['#3f6fa8', '#d4e6f7'],
      tip: '雲の上は、足もとがふわふわ。かたい敵とやわらかい敵が、まざって来る。',
      waves: [w('virus', 2, 9), w('glitch', 14, 24), w('drone', 22, 18), w('pixel', 5, 4)], onHalf: ['glitch', 'glitch', 'virus', 'drone'] },
    { name: 'データぐも大王', sky: ['#28507f', '#a8c6e6'], king: { hp: 2.7, atk: 1.22 },
      tip: 'データぐも大王は、仲間の体力を回復する。とくいな文具で、一気に削りきろう。',
      talk: [['datakumo', 'ふわふわ〜。わたしの雲の中には、写真も、宿題も、ぜんぶ入っているのですよ。'], ['eraser', 'でも、手で書いた字のあったかさは、雲には入らないよ！'], ['datakumo', 'あったかさ…？ データにない言葉ですねえ。']],
      waves: [w('virus', 2, 8), w('pixel', 5, 4), w('popup', 14, 12), w('datakumo', 80, 120, 1)], onHalf: ['datakumo', 'virus', 'virus', 'glitch'] },

    { name: 'アプリの迷宮', sky: ['#200f46', '#6a3fc4'],
      tip: 'ここからは、全部の敵がまざって来る。育てた文具を総動員しよう。',
      talk: [['pencil', 'なんだか、四角い部屋がいっぱい…。'], ['sumaou', 'ピロン♪ ようこそ、わたしの迷宮へ。ここでは、だれもが画面から目をはなせない。'], ['scissors', '目がチカチカする…。でも、負けないよ！']],
      waves: [w('pixel', 2, 3.5), w('popup', 8, 9), w('cable', 14, 14), w('drone', 24, 18)], onHalf: ['cable', 'cable', 'drone', 'drone', 'popup'] },
    { name: 'ゲーム機の城', sky: ['#3a0f1f', '#c4483f'],
      tip: 'バグノイズが列になって進んでくる。ぶんちんとアイテムで、列をくずそう。',
      waves: [w('glitch', 4, 18), w('pixel', 2, 3.2), w('virus', 14, 13)], onHalf: ['glitch', 'glitch', 'glitch', 'virus'] },
    { name: 'スマホの塔', sky: ['#0a0a24', '#3f3f9c'],
      tip: '塔の上から、ドローンとポップアップが撃ってくる。遠くまで届く文具で先に倒そう。',
      waves: [w('drone', 4, 11), w('popup', 8, 8), w('pixel', 3, 3.5), w('glitch', 30, 30)], onHalf: ['drone', 'drone', 'drone', 'popup', 'popup', 'glitch'] },
    { name: '自動アップデートの嵐', sky: ['#1f2a3a', '#6f8aa8'],
      tip: 'とまらないアップデートの嵐。敵がどんどん強く、どんどん多くなる。',
      waves: [w('pixel', 2, 3), w('virus', 8, 10), w('cable', 14, 12), w('drone', 22, 16), w('glitch', 36, 30)], onHalf: ['virus', 'virus', 'cable', 'drone', 'glitch'] },
    { name: 'スマホ魔王', sky: ['#14051f', '#6a1f8a'], king: { hp: 2.8, atk: 1.25 },
      tip: 'スマホ魔王の通知の音で、味方が止まる。体力が半分になると、広告を呼んで本気モードになる。',
      talk: [['sumaou', 'ピロン♪ ピロン♪ 通知が100件です。さあ、ぜんぶ見なさい！'], ['pencil', 'うう…止まっちゃう…！'], ['eraser', 'えんぴつくん、通知なんか消しちゃえばいいんだよ！'], ['sumaou', 'な、なんですって！？']],
      waves: [w('popup', 2, 6), w('pixel', 4, 3.5), w('drone', 16, 15), w('sumaou', 85, 120, 1)], onHalf: ['sumaou', 'popup', 'popup', 'drone'] },

    { name: 'ゼロイチ帝国の城門', sky: ['#05050f', '#1f2f6a'],
      tip: '帝国の門番は、かたい敵ばかり。とくいな属性をそろえよう。',
      talk: [['zeroichi', 'ここまで来るとは…。しかし、0と1の帝国に、紙の入る場所はありません。'], ['pencil', '紙がなくなったら、だれが絵を描くの？'], ['zeroichi', '絵も、画面で描けます。'], ['eraser', 'でも、ノートのすみのらくがきは、画面じゃ描けないもん！']],
      waves: [w('glitch', 3, 14), w('drone', 10, 13), w('pixel', 2, 3.2)], onHalf: ['glitch', 'glitch', 'drone', 'drone', 'cable'] },
    { name: 'ファイアウォールの壁', sky: ['#2a0505', '#c44a1f'],
      tip: '燃える壁の向こうから、いくらでも敵が来る。切り札とアイテムを使うときだ。',
      waves: [w('pixel', 2, 2.8), w('glitch', 8, 16), w('popup', 14, 9), w('virus', 22, 14)], onHalf: ['glitch', 'glitch', 'virus', 'virus', 'popup', 'popup'] },
    { name: 'グリッチの荒野', sky: ['#0f0f14', '#5a5a6a'],
      tip: '画面が、ずっとみだれている。たおれた大将たちが、また立ちはだかる。',
      waves: [w('glitch', 4, 15), w('cable', 10, 12), w('drone', 18, 14), w('pixel', 2, 3)], onHalf: ['mousebig', 'datakumo', 'glitch'] },
    { name: '最後のサーバー室', sky: ['#020814', '#0f3f5a'],
      tip: '帝王はもうすぐそこ。スマホ魔王が、さいごの力で門を守っている。',
      waves: [w('pixel', 2, 2.8), w('popup', 8, 8), w('drone', 14, 12), w('glitch', 24, 20), w('virus', 30, 16)], onHalf: ['sumaou', 'glitch', 'drone', 'drone'] },
    { name: 'デジタル帝王 ゼロイチ', sky: ['#000000', '#2a0f5a'], king: { hp: 3, atk: 1.3 },
      tip: '0と1でできた、最強の帝王。体力が半分になると本気モード。文具も、アイテムも、すべてつぎこもう。',
      talk: [['zeroichi', 'ようこそ、帝国の中心へ。最後にもう一度、お知らせします。'], ['zeroichi', '「文房具は、もういらない」。'], ['pencil', 'いるよ！ 書いて、消して、また書いて…。ぼくたちは、ずっといっしょにがんばってきたんだ！'], ['eraser', 'デジタルも、べんりだと思う。でも、どっちかだけなんて、決めないで！'], ['zeroichi', '…エラー。エラー。その答えは、データにありません。…ならば、力で確かめましょう！']],
      waves: [w('pixel', 2, 2.6), w('glitch', 8, 14), w('drone', 14, 12), w('popup', 20, 9), w('cable', 26, 13)], onHalf: ['zeroichi', 'sumaou', 'glitch'] }
  ].map((s, i) => {
    // 強さとごほうび：先へ進むほど上がる。ボスのステージは、まわりの敵を少し弱くしてある
    const boss = !!s.king;
    return { ...s, theme: 'digital', width: 2100 + Math.floor(i / 5) * 60, baseHp: 600000 + i * 50000, mag: +((130 + i * 2.9) * (boss ? 0.92 : 1)).toFixed(1),
      king: s.king && { ...s.king, tough: true }, reward: (80 + i * 6) * (boss ? 2 : 1) };
  });
})();
addGuests(DIGI, 5);   // ボスのいないステージにも、砦に近づくとその章のボスが来る
/* ぜんぶクリアしたときのお話と、仲間になるときのお話 */
const DIGI_END = [
  ['zeroichi', '…わたしの負けです。紙と、えんぴつと、消しゴム…。データにない力でした。'], ['pencil', 'デジタルも、すごいと思うよ。調べものも、写真も、あっというまだもん。'],
  ['eraser', 'だから、どっちもいっしょに使えばいいんだよ！'], ['zeroichi', '…どっちも。その答えを、データに書き加えます。'],
  ['tablet', 'ピコン！ はじめまして。ゼロイチ帝国から来た、デジタル！タブレットです。'], ['tablet', 'わたしも、机の上の仲間に入れてください。ペンで書くのも、とくいなんですよ！']
];
const DIGI_BORN = [['tablet', 'よろしくおねがいします！ わたしのフラッシュライトで、遠くの敵もまとめて照らします！'], ['tablet', 'いざというときは、戦場でもう一度わたしのカードを押してください。…最後の手段ですけどね！'], ['pencil', 'ようこそ、つくえの文具戦線へ！']];

if (typeof module !== 'undefined') module.exports = { DIGI, DIGI_CHAPTERS, DIGI_END, DIGI_BORN };
