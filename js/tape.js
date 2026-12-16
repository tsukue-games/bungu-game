/* =====================================================================
   tape.js … 「テープのダンジョン」の5ステージ
   ・図かんの旅のステージ20をクリアすると開く
   ・5ステージすべてクリアすると、伝説レア「巻け！みんなで力をあわせて！」が仲間になる（ガチャには出ない）
     はじめてプレイヤーが作ったキャラ
   ・強さのめやす：中くらい（むずかしさ★5）。全員が第二形態（Lv10・設備Lv6）のチームで、ぎりぎり勝てる（自動そうさで計測）
   ・talk : そのステージの前に見せるお話。初めて挑むときだけ自動で出る
   そのほかの書き方は data.js の STAGES と同じ。
   ===================================================================== */

/* 5ステージの敵の強さ（計算で1つずつ確かめた） */
const TAPE_MAG = [3.4, 3.7, 4, 4.3, 4.6];

/* テープのダンジョンの敵 */
Object.assign(ENEMIES, {
  tapebit:  { id: 'tapebit',  name: 'ちぎれテープ虫',   type: ['paper'],  hp: 150,  atk: 26,  range: 45,  speed: 92,  interval: 1.0, windup: 0.2,  kb: 3, reward: 40,  note: 'テープのダンジョン。ちぎれたテープのはしっこ。すばやく群れで来る。' },
  tapeball: { id: 'tapeball', name: 'からまりテープだま', type: ['rubber', 'paper'], hp: 620, atk: 34, range: 110, speed: 34, interval: 2.0, windup: 0.4, kb: 2, reward: 90, stop: 0.6, note: 'テープのダンジョン。こんがらがったテープのかたまり。ねばねばで、味方を止める。' },
  gumking:  { id: 'gumking',  name: 'ベタベタ大王 ガムテープ', type: ['rubber', 'hard'], hp: 7200, atk: 150, range: 200, speed: 20, interval: 2.6, windup: 0.6, kb: 3, reward: 1600, area: true, slow: 1.5, boss: true,
              rage: { at: 0.5, power: 1.25, haste: 1.25, call: ['tapeball', 'tapebit', 'tapebit'] },
              note: 'テープのダンジョンの主。虹色のテープ台をとじこめて、ダンジョンじゅうをベタベタにした。体力が半分になると本気モード。' }
});

const TAPE_CHAPTERS = [{ name: 'テープのダンジョン', color: '#7a4ab8' }];
const TAPEDG = (() => {
  const w = (e, from, every, max) => ({ e, from, every, max });
  return [
    { name: 'ダンジョンの入り口', sky: ['#2a2238', '#5a4a7a'],
      tip: 'ちぎれテープ虫は、すばやく群れで来る。壁役を先に出そう。',
      talk: [['pencil', '机の引き出しのおくに、こんな地下道があったなんて…。'], ['eraser', 'おくのほうで、虹色の光がちかちかしてる！'], ['scissors', 'なんだかベタベタする…。ここは、テープのダンジョンだ！'], ['pencil', '光のところまで、みんなで行ってみよう！']],
      waves: [w('tapebit', 2, 4), w('dust', 4, 3.5), w('tapeball', 18, 18)], onHalf: ['tapebit', 'tapebit', 'tapebit', 'tapeball'] },
    { name: 'ねばねば回廊', sky: ['#24283a', '#4a5a7a'],
      tip: 'からまりテープだまに止められないように。遠くから撃てる文具で先に倒そう。',
      waves: [w('tapebit', 2, 4), w('tapeball', 10, 12), w('sticky', 20, 16)], onHalf: ['tapeball', 'tapeball', 'tapebit', 'tapebit'] },
    { name: 'からまりの大広間', sky: ['#2e2030', '#7a4a6a'],
      tip: 'テープとわゴムが、からまって来る。「ゴム」にとくいな文具を入れよう。',
      waves: [w('tapebit', 2, 3.6), w('band', 8, 8), w('tapeball', 14, 11), w('receipt', 24, 16)], onHalf: ['tapeball', 'tapeball', 'band', 'band', 'tapebit'] },
    { name: 'はがれた壁の迷路', sky: ['#1e2a2a', '#4a7a6a'],
      tip: '迷路のかべから、敵がつぎつぎはがれて来る。範囲攻撃でまとめて。',
      waves: [w('tapebit', 2, 3.2), w('tapeball', 8, 10), w('sticky', 14, 12), w('screw', 26, 18)], onHalf: ['tapeball', 'tapeball', 'screw', 'sticky', 'tapebit', 'tapebit'] },
    { name: 'ベタベタ大王の玉座', sky: ['#1a1024', '#7a3a9a'], king: { hp: 2, atk: 1.15 },
      tip: 'ベタベタ大王は、体力が半分になると本気モード。仲間を呼んでくる。切り札は最後に。',
      talk: [['gumking', 'ベタァ…。ここまで来るとは、ねばり強い文房具たちだ。'], ['pencil', 'おくに、虹色のテープ台がとじこめられてる！'], ['gumking', 'あれは、わしのたからものだ。ぜったいに、はがしてやらんぞ！'], ['eraser', 'みんなで力をあわせれば、ぜったい助けられる！']],
      waves: [w('tapebit', 2, 3.4), w('tapeball', 10, 11), w('band', 16, 10), w('sticky', 24, 15)], onHalf: ['gumking', 'tapeball', 'tapeball', 'tapebit'] }
  ].map((s, i) => {
    // 強さとごほうび：先へ進むほど上がる。ボスのステージは、まわりの敵を少し弱くしてある
    const boss = !!s.king;
    return { ...s, theme: 'tapecave', width: 2000 + i * 40, baseHp: 12000 + i * 1200, mag: +(TAPE_MAG[i] * (boss ? 0.92 : 1)).toFixed(2), reward: (50 + i * 6) * (boss ? 2 : 1) };
  });
})();
addGuests(TAPEDG, 5);   // ボスのいないステージにも、砦に近づくとベタベタ大王が来る
/* ぜんぶクリアしたときのお話と、仲間になるときのお話 */
const TAPE_END = [
  ['gumking', 'ベタ…ベタベタ…。わしのテープが、ぜんぶほどけてしまった…。'], ['pencil', 'いまだ！ 虹色のテープ台を助けよう！'],
  ['nijitape', 'ありがとう！ やっと出られた！ わたしは、虹色のテープ台。'], ['nijitape', 'わたしはね、はじめてプレイヤーが作ってくれたキャラなんだよ。']
];
const TAPE_BORN = [['nijitape', 'わたしの名前は「巻け！みんなで力をあわせて！」。遠くから、セロハンテープで敵をぐるぐる巻きにするよ！'], ['eraser', 'すてきな名前！ みんなで力をあわせよう！'], ['pencil', 'ようこそ、つくえの文具戦線へ！']];

if (typeof module !== 'undefined') module.exports = { TAPEDG, TAPE_CHAPTERS, TAPE_END, TAPE_BORN };
