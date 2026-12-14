/* =====================================================================
   super.js … 「超スーパー激ムズコース」の7コース
   ・1から順番に開く。審査はなし。クリアしたコースは、もう一度できない
   ・ごほうびのシールは、1コース目が77枚。1コースごとに20枚ずつ増える
   ・king : 反撃で出るボスの強さ（体力と攻撃の倍率）。tough の付いたボスには、
            ランドセルカッターの「最後のボスを数発で倒す」力が効かない
   強さのめやす：全員を第三形態まで育てても、アイテムなしでは勝つのがむずかしい（後のコースほど）。
                 アイテムを全部使って、やっと勝てる（自動そうさで計測）
   そのほかの書き方は data.js の STAGES と同じ。
   ===================================================================== */
const SUPER_CHAPTERS = [{ name: '超スーパー激ムズコース', color: '#3a0f3f' }];
const SUPER_FIRST = 77, SUPER_STEP = 20;
const SUPER = (() => {
  const w = (e, from, every, max) => ({ e, from, every, max });
  return [
    { name: '怒りのコーヒー台風', theme: 'desk', sky: ['#5a2f2a', '#23121c'], width: 2000, baseHp: 500000, mag: 95,
      tip: 'ここからは、いままでの敵とは別もの。壁役を切らさず、切り札は2種類以上そろえよう。',
      waves: [w('soy', 2, 5), w('matcha', 8, 11), w('ring', 30, 45), w('gum', 20, 18)], onHalf: ['inkdako', 'ring', 'ring'], king: { hp: 3, atk: 1.2 } },
    { name: 'もふもふ大あらし', theme: 'bed', sky: ['#7a3f5c', '#2c1838'], width: 2100, baseHp: 600000, mag: 98,
      tip: 'わんこ大王が、わたぼこり大王をつれてきた。遠くから攻撃できる文具を後ろに。',
      waves: [w('yarn', 2, 5), w('sheep', 10, 15), w('slipper', 18, 13), w('dustking', 40, 55)], onHalf: ['mofudog', 'dustking'], king: { hp: 2.6, atk: 1.2 } },
    { name: 'ふすまと鉄の城', theme: 'japan', sky: ['#40203a', '#b0483c'], width: 2000, baseHp: 700000, mag: 92,
      tip: '将軍とロボ大帝が同時に来る。「かみ」と「かたもの」の両方がとくいな文具を。',
      waves: [w('bug', 8, 5), w('matcha', 14, 11), w('battery', 22, 20), w('lead', 30, 18)], onHalf: ['shogun', 'mecha'], king: { hp: 2.8, atk: 1.2 } },
    { name: '業火の大そうじ', theme: 'hell', sky: ['#3a0a0a', '#d8481c'], width: 2100, baseHp: 800000, mag: 108,
      tip: 'こげカス鬼が走ってくる。生産の速さと、ノートを最大まで育ててから来よう。',
      waves: [w('ember', 2, 5), w('crumb', 4, 2.2), w('kokuban', 35, 50), w('screw', 18, 13)], onHalf: ['kettle', 'kokuban', 'ember', 'ember'], king: { hp: 2.8, atk: 1.25 } },
    { name: '天使と悪夢の雲海', theme: 'heaven', sky: ['#4a5ca8', '#e7c9f0'], width: 2200, baseHp: 900000, mag: 100,
      tip: 'ぞうきん大天使が、なかまの体力を回復する。一気に倒しきる力がいる。',
      waves: [w('sheep', 2, 10), w('nemuke', 10, 13), w('plane', 18, 8), w('seraph', 50, 80, 2)], onHalf: ['seraph', 'homework'], king: { hp: 2.6, atk: 1.25 } },
    { name: '銀河ゴミ袋の渦', theme: 'space', sky: ['#05060f', '#4a1c6a'], width: 2200, baseHp: 1000000, mag: 100,
      tip: 'ブラックホール袋が2つ。アイテムも、ぜんぶ使うつもりで。',
      waves: [w('bug', 8, 4.5), w('slime', 13, 10), w('screw', 16, 11), w('hole', 55, 90, 2)], onHalf: ['hole', 'hole', 'slime', 'slime'], king: { hp: 2.5, atk: 1.3 } },
    { name: 'よごれ魔神 マゼコゼ', theme: 'class', sky: ['#16081f', '#6a1230'], width: 2300, baseHp: 1100000, mag: 112, board: ['さいごの', 'しれん'],
      tip: 'すべてのよごれがまざって生まれた、最強の魔神。「特攻！ランドセルカッター！」でも、かんたんには倒せない。',
      waves: [w('batsu', 2, 5), w('ember', 8, 8), w('bone', 16, 12), w('rex', 55, 90, 2), w('lead', 24, 16)], onHalf: ['mazekoze', 'rex'], king: { hp: 2.6, atk: 1.3 } }
  ].map((s, i) => ({ ...s, king: { ...s.king, tough: true }, reward: SUPER_FIRST + SUPER_STEP * i }));
})();

if (typeof module !== 'undefined') module.exports = { SUPER, SUPER_CHAPTERS };
