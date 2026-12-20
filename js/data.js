/* =====================================================================
   data.js … ゲームの「数字」と「名前」だけを集めたファイル
   強さ・値段・ステージを変えたいときは、ここだけ書きかえればOK。
   ===================================================================== */

/* 属性。敵は1つか2つの属性を持つ。味方の対応属性は、下の AFFINITY にまとめてある */
const TYPES = {
  dust:  { name: 'ほこり', color: '#8d8a94' },
  wet:   { name: 'しみ',   color: '#4a3a8c' },
  paper: { name: 'かみ',   color: '#94752a' },
  rubber:{ name: 'ゴム',   color: '#b8502b' },
  hard:  { name: 'かたもの', color: '#3f5f7d' },
  fluff: { name: 'もふもふ', color: '#b8487f' }
};

/* 味方（文具）
   cost:呼ぶのに必要なひらめき / hp:体力 / atk:攻撃力 / range:攻撃が届く距離
   speed:1秒に進む距離 / interval:攻撃の間隔(秒) / windup:ふりかぶる時間(秒)
   kb:たおれるまでに後ずさりする回数 / cd:次に呼べるまでの秒数
   area:true なら届く範囲の敵すべてに当たる
   slow:敵をおそくする秒数 / stop:敵を止める秒数 / push:敵を押し返す確率
   heal:攻撃のたびに味方の体力を回復する割合 / revive:一度だけ復活する
   bossKill:ボスへのダメージ倍率
   fx:攻撃の見た目（shot=弾 beam=光線 boom=爆発）
   crit:大当たり(2倍)の確率 / coin:倒したときのひらめきの倍率
   unlock:このステージ数をクリアすると仲間になる（0 は最初から）
   drawer:ひきだしから出る文具。2=レア 3=激レア 4=超激レア 6=限定 7=伝説レア 8=秘伝レア（ガチャには出ない）
   lastCut:章の最後のボスを、この回数の攻撃で倒す
   stretch:{ reach, every, rate } 進みながら every 秒ごとに刃をのばし、reach までの敵全員を、攻撃力の rate 倍で切る
   summon:{ id, every, max, hp, atk } every 秒ごとに手下（MINIONS[id]）を呼ぶ。同時に max 体まで。手下の体力と攻撃は、呼んだ文具の hp 倍・atk 倍
   near:この距離より近い敵には、攻撃の見た目がちがう（スミリュウ：近くは紫のほのお、遠くは紫の魔法陣）
   months:限定キャラが、ガチャに出る月
   evo:Lv5で進化した、第二形態の名前（第三形態は、下の THIRD にある） */
const UNITS = [
  { id: 'pencil',   name: 'えんぴつ兵',       evo: 'えんぴつ隊長',     cost: 60,  hp: 115,   atk: 20,  range: 45,  speed: 70,  interval: 0.9, windup: 0.22, kb: 3, cd: 2,   unlock: 0, note: '安くてすぐ出せる。数で押す基本の兵。' },
  { id: 'eraser',   name: 'けしごむ番',       evo: 'けしごむ城壁',     cost: 90,  hp: 400,  atk: 6,   range: 40,  speed: 48,  interval: 1.2, windup: 0.3,  kb: 1, cd: 4,   unlock: 0, note: '攻撃は弱いが、とにかくかたい壁役。' },
  { id: 'scissors', name: 'はさみ騎士',       evo: 'はさみ聖騎士',     cost: 180, hp: 215,  atk: 60,  range: 50,  speed: 105, interval: 1.1, windup: 0.25, kb: 3, cd: 5,   unlock: 0, note: '足が速く一撃が重い。紙を切るのが得意。' },
  { id: 'glue',     name: 'のりっぺ',         evo: 'のりっぺ女王',     cost: 220, hp: 250,  atk: 23,  range: 150, speed: 50,  interval: 1.8, windup: 0.35, kb: 2, cd: 7,   unlock: 1, area: true, slow: 2, note: '範囲攻撃で、敵の足をおそくする。' },
  { id: 'ruler',    name: 'ものさし長老',     evo: 'ものさし大仙人',   cost: 320, hp: 325,  atk: 69,  range: 190, speed: 42,  interval: 2.4, windup: 0.5,  kb: 2, cd: 9,   unlock: 2, area: true, note: '長いリーチで、まとめてなぎはらう。' },
  { id: 'stapler',  name: 'ホッチキス砲',     evo: 'ホッチキス重砲',   cost: 480, hp: 375,  atk: 165, range: 260, speed: 34,  interval: 3.0, windup: 0.45, kb: 2, cd: 13,  unlock: 3, note: '遠くから大ダメージ。壁役とセットで。' },
  { id: 'compass',  name: 'コンパス博士',     evo: 'コンパス大博士',   cost: 750, hp: 1150,  atk: 200, range: 110, speed: 55,  interval: 2.2, windup: 0.5,  kb: 2, cd: 22,  unlock: 4, area: true, note: '高いけれど頼れる切り札。' },
  { id: 'brush',    name: 'ふで仙人',         evo: 'ふで竜王',         cost: 420, hp: 425,  atk: 100,  range: 170, speed: 46,  interval: 2.0, windup: 0.4,  kb: 2, cd: 11,  unlock: 6, area: true, note: 'しみを吸い取る達人。' },
  { id: 'punch',    name: 'あなあけ隊長',     evo: 'あなあけ元帥',     cost: 560, hp: 975,  atk: 115,  range: 60,  speed: 50,  interval: 1.6, windup: 0.35, kb: 1, cd: 15,  unlock: 9, push: 0.35, note: 'かたい上に、敵を押し返すことがある。' },
  { id: 'sharpen',  name: 'けずり丸',         evo: 'けずり大旋風',     cost: 150, hp: 265,  atk: 33,  range: 45,  speed: 75,  interval: 0.5, windup: 0.12, kb: 2, cd: 5,   unlock: 5, note: 'くるくる回って、休まず攻撃する。' },
  { id: 'notebook', name: 'だいがくノート',   evo: '鉄壁ノート',       cost: 240, hp: 1450, atk: 11,   range: 42,  speed: 44,  interval: 1.4, windup: 0.3,  kb: 1, cd: 9,   unlock: 11, note: 'けしごむ番より、ずっとかたい壁役。' },

  { id: 'clip',     name: 'クリップきょうだい', evo: 'クリップ大家族', cost: 45,  hp: 75,   atk: 14,  range: 40,  speed: 130, interval: 0.6, windup: 0.12, kb: 2, cd: 1.2, drawer: 2, note: '最安・最速。ほこりをかき集める。' },
  { id: 'tape',     name: 'セロテープ車',     evo: 'ガムテープ戦車',   cost: 300, hp: 525,  atk: 38,  range: 130, speed: 60,  interval: 2.2, windup: 0.4,  kb: 2, cd: 9,   drawer: 2, area: true, stop: 1.2, note: '当たった敵の動きを、ぴたりと止める。' },
  { id: 'calc',     name: 'でんたく商人',     evo: 'でんたく大富豪',   cost: 260, hp: 300,  atk: 53,  range: 120, speed: 58,  interval: 1.4, windup: 0.3,  kb: 2, cd: 8,   drawer: 2, coin: 2, note: '倒した敵から、2倍のひらめきをもらう。' },
  { id: 'marker',   name: 'けいこうペン忍者', evo: 'けいこうペン頭領', cost: 380, hp: 325,  atk: 105,  range: 80,  speed: 125, interval: 1.2, windup: 0.18, kb: 4, cd: 10,  drawer: 3, crit: 0.3, note: '3回に1回ほど、2倍の大当たり。' },
  { id: 'globe',    name: 'ちきゅうぎ将軍',   evo: 'ちきゅうぎ皇帝',   cost: 900, hp: 2750, atk: 240, range: 90,  speed: 40,  interval: 2.4, windup: 0.55, kb: 1, cd: 28,  drawer: 3, area: true, note: '圧倒的な体力で、前線を動かす。' },
  { id: 'pin',      name: 'がびょう突撃隊',   evo: 'がびょう特攻団',   cost: 130, hp: 140,  atk: 43,  range: 45,  speed: 115, interval: 0.9, windup: 0.15, kb: 3, cd: 3.5, drawer: 2, crit: 0.2, note: '先のとがった突進役。たまに大当たり。' },
  { id: 'magnet',   name: 'じしゃく番長',     evo: 'じしゃく総長',     cost: 340, hp: 600,  atk: 58,  range: 140, speed: 48,  interval: 2.0, windup: 0.4,  kb: 2, cd: 10,  drawer: 2, stop: 1.5, push: 0.2, note: '1体をしびれさせ、はね返す。' },
  { id: 'crayon',   name: 'クレヨン楽団',     evo: 'クレヨン大楽団',   cost: 210, hp: 290,  atk: 38,  range: 110, speed: 62,  interval: 1.3, windup: 0.3,  kb: 2, cd: 6,   drawer: 2, area: true, note: '手ごろな値段の範囲攻撃。' },
  { id: 'stamp',    name: 'はんこ親方',       evo: 'はんこ大親方',     cost: 520, hp: 900,  atk: 265, range: 60,  speed: 46,  interval: 2.6, windup: 0.5,  kb: 1, cd: 14,  drawer: 3, area: true, note: '紙の敵に、重い一撃を押す。' },
  { id: 'abacus',   name: 'そろばん師範',     evo: 'そろばん総帥',     cost: 440, hp: 525,  atk: 88,  range: 150, speed: 52,  interval: 1.6, windup: 0.35, kb: 2, cd: 12,  drawer: 3, area: true, coin: 1.5, note: 'まとめて攻撃しながら、ひらめきをかせぐ。' },
  { id: 'fountain', name: 'まんねんひつ伯爵', evo: 'まんねんひつ公爵', cost: 620, hp: 475,  atk: 220, range: 290, speed: 38,  interval: 2.8, windup: 0.45, kb: 2, cd: 16,  drawer: 3, crit: 0.2, note: 'はるか遠くから、しみを射抜く。' },
  { id: 'bombpen',  name: '爆弾シャーペン',   evo: '大爆発シャーペン', cost: 1200, hp: 1200, atk: 540, range: 230, speed: 46,  interval: 3.6, windup: 0.7,  kb: 2, cd: 32,  drawer: 4, area: true, push: 0.5, fx: 'boom', note: '芯のかわりに爆弾を発射。あたり一面を吹き飛ばす。' },
  { id: 'cleaner',  name: '卓上そうじき王',   evo: '卓上そうじき帝',   cost: 1100, hp: 3000, atk: 290, range: 160, speed: 42, interval: 1.9, windup: 0.45, kb: 1, cd: 30,  drawer: 4, area: true, slow: 2, note: 'ほこりの天敵。吸いこんで足も止める。' },

  /* 超激レアの20体 */
  { id: 'goldpen', name: '黄金えんぴつ王', evo: '黄金えんぴつ神', cost: 1000, hp: 1750, atk: 365, range: 120, speed: 60, interval: 1.8, windup: 0.4, kb: 2, cd: 28, drawer: 4, area: true, note: 'どの属性の敵にも強い、えんぴつ界の王。' },
  { id: 'laser', name: 'レーザーポインター卿', evo: 'レーザーポインター公', cost: 950, hp: 750, atk: 500, range: 420, speed: 40, interval: 3.2, windup: 0.5, kb: 2, cd: 28, drawer: 4, fx: 'beam', note: '赤い光で、はるか遠くの1体を射抜く。' },
  { id: 'binder', name: 'ダブルクリップ竜', evo: 'ダブルクリップ天竜', cost: 1150, hp: 1900, atk: 340, range: 180, speed: 70, interval: 1.9, windup: 0.4, kb: 2, cd: 30, drawer: 4, area: true, crit: 0.3, note: '金具のつばさを持つ竜。大当たりが多い。' },
  { id: 'inkship', name: 'インク砲艦', evo: 'インク大戦艦', cost: 1250, hp: 1650, atk: 425, range: 340, speed: 30, interval: 3.4, windup: 0.6, kb: 1, cd: 34, drawer: 4, area: true, fx: 'boom', note: '長い射程の砲撃で、しみをまとめて沈める。' },
  { id: 'cutter', name: 'カッター侍', evo: 'カッター剣聖', cost: 900, hp: 1650, atk: 290, range: 75, speed: 135, interval: 0.7, windup: 0.14, kb: 3, cd: 24, drawer: 4, crit: 0.25, note: '目にも止まらぬ連続斬り。' },
  { id: 'projector', name: 'プロジェクター魔人', evo: 'プロジェクター大魔神', cost: 1050, hp: 1500, atk: 190, range: 220, speed: 38, interval: 2.6, windup: 0.5, kb: 2, cd: 32, drawer: 4, area: true, stop: 2, note: 'まぶしい光で、敵をまとめて立ちすくませる。' },
  { id: 'safe', name: '金庫ゴーレム', evo: '大金庫ゴーレム', cost: 1300, hp: 8150, atk: 240, range: 75, speed: 28, interval: 2.4, windup: 0.6, kb: 0, cd: 38, drawer: 4, area: true, note: '絶対に後ずさりしない、最強の壁。' },
  { id: 'clock', name: 'めざまし時計長官', evo: 'めざまし時計元帥', cost: 850, hp: 1400, atk: 165, range: 260, speed: 45, interval: 2.2, windup: 0.4, kb: 2, cd: 26, drawer: 4, area: true, slow: 4, note: '大きなベルの音で、敵を長い時間おそくする。' },
  { id: 'lampking', name: 'スタンドライト大帝', evo: 'スタンドライト天帝', cost: 1200, hp: 2000, atk: 415, range: 200, speed: 42, interval: 2.4, windup: 0.5, kb: 2, cd: 32, drawer: 4, area: true, fx: 'beam', note: '熱い光で、ほこりを焼きはらう。' },
  { id: 'trophy', name: 'トロフィー英雄', evo: 'トロフィー大英雄', cost: 1100, hp: 2400, atk: 465, range: 95, speed: 62, interval: 1.9, windup: 0.4, kb: 2, cd: 30, drawer: 4, area: true, revive: true, note: '倒れても一度だけ、体力半分で立ち上がる。' },
  { id: 'firstaid', name: 'きゅうきゅう箱先生', evo: 'きゅうきゅう箱院長', cost: 800, hp: 1250, atk: 75, range: 240, speed: 46, interval: 2.4, windup: 0.4, kb: 2, cd: 26, drawer: 4, area: true, heal: 0.12, note: '攻撃のたびに、まわりの味方を手当てする。' },
  { id: 'musicbox', name: 'オルゴール姫', evo: 'オルゴール女王', cost: 950, hp: 1400, atk: 190, range: 210, speed: 44, interval: 2, windup: 0.4, kb: 2, cd: 28, drawer: 4, area: true, heal: 0.06, slow: 2, note: '音色で味方をいやし、敵の足をおそくする。' },
  { id: 'typewriter', name: 'タイプライター機関砲', evo: 'タイプライター重機関砲', cost: 1100, hp: 1250, atk: 90, range: 240, speed: 36, interval: 0.35, windup: 0.08, kb: 2, cd: 30, drawer: 4, fx: 'shot', note: 'カタカタと、文字の弾を撃ちつづける。' },
  { id: 'robot', name: '工作ロボ零号', evo: '工作ロボ零号・改', cost: 1400, hp: 3000, atk: 450, range: 150, speed: 48, interval: 2.2, windup: 0.5, kb: 1, cd: 36, drawer: 4, area: true, push: 0.4, bossKill: 1.5, note: '力自慢。ボスにはさらに強い。' },
  { id: 'telescope', name: '天体望遠鏡提督', evo: '天体望遠鏡大提督', cost: 1500, hp: 875, atk: 875, range: 520, speed: 30, interval: 4.5, windup: 0.8, kb: 2, cd: 40, drawer: 4, bossKill: 2, fx: 'beam', note: '戦場でいちばん長い射程。ボスを狙い撃つ。' },
  { id: 'piggy', name: 'ちょきんばこ大臣', evo: 'ちょきんばこ総理', cost: 900, hp: 2150, atk: 265, range: 130, speed: 52, interval: 1.7, windup: 0.35, kb: 2, cd: 26, drawer: 4, area: true, coin: 3, note: '倒した敵から、3倍のひらめきをかせぐ。' },
  { id: 'dictionary', name: '百科事典の賢者', evo: '百科事典の大賢者', cost: 1250, hp: 4150, atk: 350, range: 105, speed: 36, interval: 2.3, windup: 0.5, kb: 1, cd: 34, drawer: 4, area: true, note: '分厚い知識と体で、紙の敵を圧倒する。' },
  { id: 'rocket', name: 'ペットボトルロケット', evo: '超ペットボトルロケット', cost: 700, hp: 1150, atk: 900, range: 65, speed: 220, interval: 5, windup: 0.3, kb: 2, cd: 16, drawer: 4, area: true, push: 0.8, fx: 'boom', note: '最速で飛びこみ、着地と同時に大爆発。' },
  { id: 'kaleid', name: '万華鏡の魔女', evo: '万華鏡の大魔女', cost: 1200, hp: 1150, atk: 265, range: 300, speed: 42, interval: 2.1, windup: 0.45, kb: 2, cd: 32, drawer: 4, area: true, crit: 0.4, note: '光の魔法は、大当たりの確率がいちばん高い。' },
  { id: 'keysnake', name: 'キーボード大蛇', evo: 'キーボード八岐大蛇', cost: 1350, hp: 2400, atk: 250, range: 170, speed: 66, interval: 1, windup: 0.22, kb: 2, cd: 34, drawer: 4, area: true, slow: 1, note: 'つながったキーの体で、休まずなぎはらう。' },

  /* 限定キャラ：とても強いかわりに、呼ぶ値段がとても高い。決まった月だけガチャに出る */
  { id: 'yotobari', name: '漆黒の墨つぼ ヨトバリ', evo: '漆黒の大墨つぼ ヨトバリ', cost: 2600, hp: 5250, atk: 1900, range: 380, speed: 34, interval: 3.8, windup: 0.8, kb: 2, cd: 75, drawer: 6, months: [3, 6, 9, 12], area: true, slow: 3, fx: 'magic', shout: '夜のとばり', note: '夜そのものを墨にした、黒い墨つぼ。三日月の杖をふると、敵の足もとに紫の魔法陣が開き、広い範囲をまとめて倒す。どの属性にも大ダメージ。' },
  { id: 'yukishiro', name: '白銀の彫刻刀 ユキシロ', evo: '白銀の大彫刻刀 ユキシロ', cost: 2400, hp: 6500, atk: 650, range: 120, speed: 120, interval: 0.8, windup: 0.15, kb: 2, cd: 65, drawer: 6, months: [1, 4, 7, 10], area: true, crit: 0.35, revive: true, fx: 'slash', note: '雪のように白い刃。目にも止まらぬ速さで彫りつづけ、倒れても一度だけよみがえる。' },
  { id: 'hoshiochi', name: '流星の文鎮 ホシオチ', evo: '流星の大文鎮 ホシオチ', cost: 2500, hp: 15000, atk: 1200, range: 170, speed: 30, interval: 3, windup: 0.6, kb: 0, cd: 80, drawer: 6, months: [2, 5, 8, 11], area: true, push: 0.6, bossKill: 1.5, fx: 'boom', shout: '星おとし', note: '空から落ちてきた石の文鎮。一歩も引かず、すべての属性の攻撃を半分に受ける。' },

  /* コースのごほうびの限定キャラ：ガチャには出ない。course のコース（digital.js）を全部クリアすると仲間になる。
     戦場にいるときに、もう一度カードを押すと自爆する（blast：周りの敵へのダメージ、blastR：とどく広さ。engine.js の detonate）
     blastOne：そのとき、いちばん体力の多い敵1体だけに当てる / blastLabel・blastText：カードに出す字と説明
     stepHeal・stepEvery：足ぶみ（歩いている）あいだ、stepEvery 秒の一歩ごとに、ほかの仲間の体力を stepHeal 回復する（engine.js の stepHeal） */
  { id: 'tablet', name: 'デジタル！タブレット', evo: '超デジタル！タブレット', cost: 2200, hp: 3200, atk: 1800, range: 350, speed: 50, interval: 2.6, windup: 0.4, kb: 2, cd: 60, drawer: 6, course: 'digi', area: true, fx: 'flash', shout: 'フラッシュライト', blast: 6e6, blastR: 320,
    note: 'デジタルの世界から来たタブレット。カメラのフラッシュライトで、遠くの敵をまとめて照らす。戦場にいるときに、もう一度カードを押すと大爆発！ 周りの敵に600万ダメージ。そのかわり、自分はやられてしまう。' },
  /* プレイヤーが考えた伝説レア。「色がない世界の文房具の世界へ」（tape.js）を5ステージともクリアすると仲間になる。ガチャには出ない。
     ランドセルカッターより少し強い（どの姿でも、体力と攻撃がおよそ1.1倍）。遠くからだけ攻撃する */
  { id: 'nijitape', name: '巻け！みんなで力をあわせて！', evo: '超巻け！みんなで力をあわせて！', cost: 2500, hp: 1925, atk: 3300, range: 960, speed: 0, interval: 2, windup: 0.35, kb: 2, cd: 60, drawer: 7, course: 'tapedg', area: true, stop: 1, lastCut: 5, fx: 'tape', shout: 'セロハンテープ・ぐるぐる巻き',
    stepHeal: 10, stepEvery: 0.25, blast: 1e7, blastR: 99999, blastOne: true, blastLabel: '出しきり！', blastText: 'もう一度押すと、テープを全部出しきる（いちばん体力の多い敵1体に1000万ダメージ。テープ台はいなくなる）',
    note: 'はじめてプレイヤーが作ったキャラ。色がない世界から来た、にこにこ顔のテープ台。基地から動かずに、セロハンテープを戦場のずっと先までのばして、敵をぐるぐる巻きにしてやっつける。基地で足ぶみしているあいだは、一歩ごとに仲間の体力を10回復する（自分は回復しない）。戦場にいるときに、もう一度カードを押すと、テープを全部出しきって、いちばん体力の多い敵に1000万ダメージ！ そのかわり、テープ台はいなくなる。' },
  /* range 960：基地からでも戦場のほとんどにとどくが、相手の砦にはとどかない（いちばんせまい戦場や2人対戦でも、第三形態の +40 まで足して、砦の手前で止まる） */

  /* 秘伝：ガチャからは出ない。超スーパー激ムズコースを7つともクリアすると仲間になる、いちばん強い文具 */
  { id: 'sumiryu', name: '秘伝の巻物 スミリュウ', evo: '秘伝奥義の巻物 スミリュウ', cost: 5000, hp: 1e9, atk: 100000, range: 420, speed: 60, interval: 2.5, windup: 0.6, kb: 0, cd: 150, drawer: 8, area: true, crit: 0.3, revive: true, lastCut: 1, fx: 'ryu', near: 170, summon: { id: 'miniryu', every: 10, max: 6, hp: 0.02, atk: 0.06 }, shout: '秘伝・墨龍破', note: '古い巻物に封じられていた、墨の龍。遠くの敵は紫の魔法陣で、近くの敵は紫のほのおで消し飛ばす。10秒ごとに、ちっちゃい竜の手下を呼ぶ。' },
  /* 季節限定の伝説レア：months の月（と、season の季節イベントを全員に開いている間）だけ、ほかの伝説レアと同じ確率で出る */
  { id: 'santafude', name: '聖夜爆走！サンタふでばこ！', evo: '超聖夜爆走！サンタふでばこ！', cost: 3000, hp: 1e6, atk: 5000, range: 320, speed: 95, interval: 2.4, windup: 0.5, kb: 1, cd: 80, drawer: 7, months: [12], season: 'xmas', area: true, stop: 1.5, heal: 0.2, coin: 3, lastCut: 5, fx: 'xmas', shout: 'メリークリスマス', note: 'えんぴつトナカイが引く、ものさしのそりで夜空をかける。星と雪をまいて敵をまとめて止め、味方には元気のプレゼントを配る。' },
  /* 伝説レア：銀と金のひきだしから、1体ごとに10万回に1回だけ出る（銅からは出ない）。
     randcut は攻撃が、monokeshi は体力が、けたちがい。monokeshi の攻撃は「けしごむ番」と同じ */
  { id: 'monokeshi', name: '絶対防壁！モノ消しゴム！', evo: '超絶対防壁！モノ消しゴム！', cost: 3500, hp: 5e8, atk: 6, range: 60, speed: 42, interval: 1.2, windup: 0.3, kb: 0, cd: 90, drawer: 7, note: 'けたちがいの体力で、すべてのよごれをせき止める伝説の壁。一歩も後ずさりしない。攻撃は「けしごむ番」と同じ。' },
  { id: 'randcut', name: '特攻！ランドセルカッター！', evo: '大特攻！ランドセルカッター！', cost: 2400, hp: 1750, atk: 3000, range: 150, speed: 150, interval: 2, windup: 0.3, kb: 2, cd: 60, drawer: 7, area: true, lastCut: 5, fx: 'cutter', stretch: { reach: 420, every: 3, rate: 0.6 }, shout: 'ランドセルカッター', note: '背中のランドセルから、光る刃を広げて飛びこむ伝説の文具。進みながら、カッターの刃をぐーんとのばして、遠くの敵もまとめて切る。はじめの体力は黄金えんぴつ王と同じ。進化を重ねて、第十形態まで強くなる。' },

  /* イベントのごほうびキャラ（ガチャからは出ない） */
  { id: 'sakura', name: 'さくらスタンプ姫', evo: 'さくらスタンプ女王', cost: 420, hp: 775, atk: 100, range: 180, speed: 50, interval: 1.9, windup: 0.4, kb: 2, cd: 12, event: true, area: true, heal: 0.05, note: '花びらで敵を包み、味方をいやす。' },
  { id: 'kabuto', name: 'おりがみ兜丸', evo: 'おりがみ兜大将', cost: 480, hp: 1650, atk: 120, range: 60, speed: 60, interval: 1.6, windup: 0.35, kb: 1, cd: 14, event: true, area: true, note: '折り目正しい若武者。かたくて頼れる。' },
  { id: 'uchiwa', name: 'うちわ下じき親分', evo: 'うちわ下じき大親分', cost: 440, hp: 950, atk: 105, range: 170, speed: 48, interval: 2, windup: 0.4, kb: 2, cd: 13, event: true, area: true, push: 0.4, note: '大きくあおいで、敵を吹き返す。' },
  { id: 'shiori', name: 'いちょうしおり仙女', evo: 'いちょうしおり天女', cost: 460, hp: 700, atk: 150, range: 240, speed: 44, interval: 2.2, windup: 0.4, kb: 2, cd: 13, event: true, area: true, note: '読書の秋の使者。遠くまで葉を飛ばす。' },
  { id: 'pumpkin', name: 'かぼちゃけしごむ', evo: 'かぼちゃけしごむ王', cost: 400, hp: 1900, atk: 75, range: 70, speed: 46, interval: 1.7, windup: 0.35, kb: 1, cd: 12, event: true, area: true, slow: 1.5, note: 'ほんのり光る、おばけ好きの壁役。' },
  { id: 'tree', name: 'ツリーえんぴつ', evo: '聖夜のツリーえんぴつ', cost: 520, hp: 1050, atk: 165, range: 190, speed: 46, interval: 2, windup: 0.4, kb: 2, cd: 14, event: true, area: true, crit: 0.2, note: 'かざりをきらめかせて攻撃する、冬の主役。' },
  { id: 'daruma', name: 'だるまぶんちん', evo: '大だるまぶんちん', cost: 500, hp: 1750, atk: 140, range: 65, speed: 50, interval: 1.8, windup: 0.4, kb: 1, cd: 15, event: true, area: true, revive: true, note: '七転び八起き。倒れても一度だけ起き上がる。' },
  { id: 'choco', name: 'チョコ板でんたく', evo: 'チョコ板でんたく公爵', cost: 420, hp: 875, atk: 115, range: 140, speed: 55, interval: 1.6, windup: 0.35, kb: 2, cd: 12, event: true, area: true, coin: 2, note: '甘い計算で、ひらめきを2倍にする。' }
];

/* 味方の対応属性。ここを書きかえれば相性を変えられる
   strong:とくい（その属性の敵へのダメージが増える）
   guard :ガード（その属性の敵から受けるダメージが減る） */
const ALL = Object.keys(TYPES);
const AFFINITY = {
  pencil:   { strong: ['paper'] },            eraser:   { guard: ['dust', 'wet'] },
  scissors: { strong: ['paper', 'rubber'] },  glue:     { strong: ['dust'] },
  ruler:    { strong: ['rubber'] },           stapler:  { strong: ['paper'] },
  compass:  { strong: ['hard'] },             brush:    { strong: ['wet'], guard: ['wet'] },
  punch:    { strong: ['paper'], guard: ['hard'] },
  sharpen:  { strong: ['hard'] },             notebook: { guard: ['wet', 'paper', 'rubber'] },
  clip:     { strong: ['dust'] },             tape:     { strong: ['dust', 'fluff'] },
  calc:     { strong: ['paper'] },            marker:   { strong: ['wet'] },
  globe:    { strong: ['dust'], guard: ['dust'] },
  pin:      { strong: ['rubber'] },           magnet:   { strong: ['hard'], guard: ['hard'] },
  crayon:   { strong: ['wet'] },              stamp:    { strong: ['paper'] },
  abacus:   { strong: ['hard'] },             fountain: { strong: ['wet'] },
  bombpen:  { strong: ['hard', 'rubber'] },   cleaner:  { strong: ['dust', 'fluff'], guard: ['dust'] },
  goldpen:  { strong: ALL },                  laser:    { strong: ['fluff'] },
  binder:   { strong: ['paper', 'rubber'] },  inkship:  { strong: ['wet'], guard: ['wet'] },
  cutter:   { strong: ['paper', 'rubber'] },  projector:{ strong: ['wet'] },
  safe:     { guard: ALL },                   clock:    { strong: ['fluff'] },
  lampking: { strong: ['dust', 'wet'] },      trophy:   { strong: ['hard'], guard: ['rubber'] },
  firstaid: { strong: ['wet'], guard: ['wet'] }, musicbox: { strong: ['fluff'], guard: ['fluff'] },
  typewriter:{ strong: ['paper'] },           robot:    { strong: ['hard'], guard: ['hard'] },
  telescope:{ strong: ['hard', 'fluff'] },    piggy:    { strong: ['fluff'], guard: ['hard'] },
  dictionary:{ strong: ['paper'], guard: ['paper'] },
  rocket:   { strong: ['rubber', 'fluff'] },  kaleid:   { strong: ['dust', 'hard'] },
  keysnake: { strong: ['dust', 'rubber'] },
  yotobari: { strong: ALL },
  yukishiro:{ strong: ['dust', 'paper', 'fluff'] },
  hoshiochi:{ strong: ['rubber', 'hard'], guard: ALL },
  tablet:   { strong: ALL },
  santafude: { strong: ALL }, randcut: { strong: ALL }, nijitape: { strong: ALL }, monokeshi: { guard: ALL }, sumiryu: { strong: ALL, guard: ALL },
  sakura: { strong: ['fluff'] },
  kabuto: { strong: ['paper'], guard: ['hard'] },
  uchiwa: { strong: ['wet', 'dust'] },
  shiori: { strong: ['paper'] },
  pumpkin: { strong: ['dust'], guard: ['dust', 'fluff'] },
  tree: { strong: ['fluff', 'hard'] },
  daruma: { strong: ['rubber'], guard: ['rubber'] },
  choco: { strong: ['dust'] }
};
/* 専用効果：超激レア・限定・イベントキャラだけが持つ、決まった属性の敵「だけ」に効く力
   [属性, 種類, 強さ, 名前]　種類の説明は、すぐ下の SPECIAL_TEXT を見る */
const SPECIAL = {
  bombpen: ['hard', 'crack', 6, '装甲はかい弾'],
  cleaner: ['dust', 'finish', 0.3, 'まるごと吸引'],
  goldpen: ['paper', 'mega', 2, '王のサイン'],
  laser: ['fluff', 'stop', 3, '夢中の赤い点'],
  binder: ['paper', 'stop', 2, 'がっちりクリップ'],
  inkship: ['wet', 'mega', 1.8, '大インクうず'],
  cutter: ['rubber', 'finish', 0.35, '一刀両断'],
  projector: ['wet', 'weak', 5, 'まっしろ照射'],
  safe: ['hard', 'reflect', 1, 'はねかえす扉'],
  clock: ['fluff', 'weak', 6, 'おはようベル'],
  lampking: ['wet', 'burn', 0.08, 'からから乾燥'],
  trophy: ['hard', 'drain', 0.12, '勝利のかがやき'],
  firstaid: ['wet', 'burn', 0.06, 'しみぬき消毒'],
  musicbox: ['fluff', 'stop', 3.5, 'おやすみの調べ'],
  typewriter: ['paper', 'crack', 4, 'びっしり印字'],
  robot: ['hard', 'mega', 2, '分解アーム'],
  telescope: ['fluff', 'mega', 2.5, '星空ロックオン'],
  piggy: ['fluff', 'coin', 6, 'おやつ貯金'],
  dictionary: ['paper', 'drain', 0.08, '知識の吸収'],
  rocket: ['rubber', 'push', 1, 'ふっとび着地'],
  kaleid: ['dust', 'mega', 2, '七色のきらめき'],
  keysnake: ['rubber', 'crack', 5, '連打の牙'],
  yotobari: ['wet', 'mega', 2, '底なしの闇'],
  yukishiro: ['paper', 'finish', 0.5, '一刻一彫'],
  hoshiochi: ['fluff', 'stop', 4, '重力のへや'],
  tablet: ['hard', 'crack', 5, 'バグ発見スキャン'],
  sakura: ['fluff', 'weak', 4, '花ふぶき'],
  kabuto: ['hard', 'reflect', 0.8, '折り目返し'],
  uchiwa: ['wet', 'burn', 0.05, '夏のかわき風'],
  shiori: ['paper', 'stop', 1.5, '読みかけの一枚'],
  pumpkin: ['dust', 'weak', 4, 'おどろかし'],
  tree: ['fluff', 'stop', 2, '聖夜のかがやき'],
  daruma: ['rubber', 'drain', 0.1, '起き上がり'],
  choco: ['dust', 'coin', 4, '甘いおつり']
};
const SPECIAL_TEXT = {
  mega:    v => `ダメージがさらに${v}倍`,
  stop:    v => `${v}秒間、動きを止める`,
  weak:    v => `${v}秒間、攻撃力を半分にする`,
  crack:   v => `${v}秒間、受けるダメージを1.5倍にする`,
  burn:    v => `体力の${Math.round(v * 100)}%を追加でけずる`,
  finish:  v => `体力が${Math.round(v * 100)}%以下なら一撃で倒す`,
  drain:   v => `当てるたびに、自分の体力を${Math.round(v * 100)}%回復`,
  coin:    v => `倒すと、ひらめきが${v}倍`,
  push:    () => '必ず押し返す',
  reflect: v => `受けた攻撃の${Math.round(v * 100)}%をはね返す`
};
for (const u of UNITS) {
  Object.assign(u, { strong: [], guard: [] }, AFFINITY[u.id]);
  if (SPECIAL[u.id]) { const [type, kind, value, name] = SPECIAL[u.id]; u.special = { type, kind, value, name }; }
}
/* 第三形態。[名前, 強くなるところ]　体力と攻撃は、全員が RULES.thirdBonus 倍になる
   reach:射程がのびる長さ / quick:攻撃の速さの倍率 / run:足の速さの倍率 / strong・guard:増える属性
   そのほかは UNITS と同じ意味で、ここに書いた値に置きかわる */
const THIRD = {
  pencil: ['伝説のえんぴつ大将軍', { crit: 0.2, quick: 1.2 }],
  eraser: ['難攻不落のけしごむ城', { guard: ['paper', 'rubber'] }],
  scissors: ['双刃のはさみ覇王', { crit: 0.25, strong: ['fluff'] }],
  glue: ['のりっぺ銀河女帝', { slow: 3, stop: 0.8 }],
  ruler: ['天をはかるものさし神', { reach: 60, strong: ['hard'] }],
  stapler: ['超電磁ホッチキス砲', { area: true }],
  compass: ['真円の賢者コンパス', { slow: 2, crit: 0.2 }],
  brush: ['墨流しのふで神竜', { slow: 2, reach: 40 }],
  punch: ['風穴のあなあけ大王', { push: 0.6, area: true }],
  sharpen: ['天空のけずり竜巻', { area: true }],
  notebook: ['黄金の自由帳', { guard: ['dust', 'hard'] }],
  clip: ['クリップ無限軍団', { crit: 0.25, run: 1.2 }],
  tape: ['ガムテープ超重戦車', { stop: 1.8 }],
  calc: ['でんたく銀河銀行', { coin: 3, area: true }],
  marker: ['虹色けいこうペン影', { crit: 0.5, strong: ['paper'] }],
  globe: ['ちきゅうぎ創世神', { push: 0.4, guard: ['wet'] }],
  pin: ['がびょう流星団', { crit: 0.4, strong: ['fluff'] }],
  magnet: ['超磁力じしゃく大王', { area: true }],
  crayon: ['七色クレヨン交響団', { heal: 0.04, strong: ['dust'] }],
  stamp: ['天下のはんこ将軍', { stop: 1 }],
  abacus: ['神速そろばん名人', { quick: 1.4, coin: 2 }],
  fountain: ['真夜中のまんねんひつ大公', { crit: 0.4, reach: 50 }],
  bombpen: ['超新星シャーペン', { stop: 1, push: 0.8 }],
  cleaner: ['暗黒星雲そうじき', { slow: 3, strong: ['paper'] }],
  goldpen: ['太陽の黄金えんぴつ', { crit: 0.3, reach: 40 }],
  laser: ['銀河レーザー大公', { area: true }],
  binder: ['双頭のクリップ竜神', { crit: 0.45, strong: ['hard'] }],
  inkship: ['深海インク要塞', { slow: 2, strong: ['dust'] }],
  cutter: ['無双のカッター剣神', { crit: 0.45, area: true }],
  projector: ['プロジェクター幻影神', { stop: 2.8 }],
  safe: ['不滅の大金庫巨神', { push: 0.5, heal: 0.03 }],
  clock: ['時をとめる大時計', { stop: 1.5 }],
  lampking: ['真昼のスタンドライト神', { slow: 2, strong: ['fluff'] }],
  trophy: ['世界一のトロフィー勇者', { bossKill: 1.5, crit: 0.2 }],
  firstaid: ['奇跡のきゅうきゅう箱', { heal: 0.2 }],
  musicbox: ['天上のオルゴール女神', { heal: 0.1, slow: 3 }],
  typewriter: ['嵐のタイプライター要塞', { crit: 0.25, strong: ['hard'] }],
  robot: ['工作ロボ零号・極', { bossKill: 2, push: 0.6 }],
  telescope: ['銀河望遠鏡元帥', { bossKill: 2.5, stop: 1 }],
  piggy: ['ちょきんばこ大統領', { coin: 4, guard: ['fluff'] }],
  dictionary: ['全知の百科事典', { slow: 2, strong: ['wet'] }],
  rocket: ['月面着陸ロケット', { stop: 1.2, revive: true }],
  kaleid: ['万華鏡の星天女王', { crit: 0.55, strong: ['wet'] }],
  keysnake: ['キーボード龍神', { crit: 0.25, reach: 30 }],
  yotobari: ['永遠の夜 ヨトバリ・極', { slow: 4, reach: 40 }],   // 敵を止めない（おそくするだけ）
  yukishiro: ['絶対零度 ユキシロ・極', { crit: 0.5, slow: 2 }],
  hoshiochi: ['銀河の核 ホシオチ・極', { stop: 1, bossKill: 2 }],
  tablet: ['神デジタル！タブレット', { reach: 60, stop: 0.6 }],
  randcut: ['伝説神！ランドセルカッター！', { crit: 0.3, reach: 40, lastCut: 4 }],   // 第四形態から先は、下の MORE_FORMS
  nijitape: ['白黒神！巻け！みんなで力をあわせて！', { crit: 0.3, reach: 40, lastCut: 4 }],
  santafude: ['聖夜神！サンタふでばこ！', { stop: 2.5, heal: 0.3, coin: 4, lastCut: 3, reach: 60 }],
  sumiryu: ['天翔ける墨龍神 スミリュウ', { crit: 0.5, stop: 2, reach: 80, cd: 6 }],   // 攻撃は、下の THIRD_ATK。cd はもう一度呼べるまでの秒数。敵を止めるのは、この神の姿だけ
  monokeshi: ['神域絶対防壁！モノ消しゴム！', {}],        // 体力は、下の THIRD_HP
  sakura: ['千年ざくらのスタンプ姫神', { heal: 0.09, slow: 1.5 }],
  kabuto: ['無敵のおりがみ兜', { push: 0.4, guard: ['rubber'] }],
  uchiwa: ['台風うちわ大明神', { push: 0.7, strong: ['rubber'] }],
  shiori: ['金色いちょう月天女', { crit: 0.3, reach: 50 }],
  pumpkin: ['かぼちゃ城のけしごむ魔王', { slow: 3, push: 0.3 }],
  tree: ['星ふる世界樹えんぴつ', { crit: 0.35, heal: 0.04 }],
  daruma: ['七福だるまぶんちん', { push: 0.4, crit: 0.2 }],
  choco: ['三つ星ショコラ皇帝', { coin: 3.5, stop: 0.8 }]
};
/* 第三形態に必要な進化メダルの数（レア度ごと。1=ふつう 2=レア 3=激レア 4=超激レア 5=イベント 6=限定 7=伝説レア） */
const THIRD_COST = { 8: { medal: 30, gold: 8 }, 7: { medal: 15, gold: 4 }, 1: { medal: 3, gold: 0 }, 2: { medal: 4, gold: 0 }, 3: { medal: 6, gold: 0 }, 5: { medal: 6, gold: 0 }, 4: { medal: 8, gold: 1 }, 6: { medal: 12, gold: 3 } };
const thirdCost = u => THIRD_COST[u.event ? 5 : u.drawer || 1];
/* 第三形態の能力を、元の文具から組み立てる。u.third で取り出せる */
function makeThird(u, [name, up]) {
  const { reach, quick, run, strong = [], guard = [], ...rest } = up, gains = [], rate = v => Math.round(v * 100) + '%';
  const d = { ...u, ...rest, name, form: 2, strong: [...new Set([...u.strong, ...strong])], guard: [...new Set([...u.guard, ...guard])] };
  if (reach) { d.range += reach; gains.push('攻撃がもっと遠くまで届く'); }
  if (quick) { d.interval /= quick; d.windup /= quick; gains.push('攻撃が速くなる'); }
  if (run) { d.speed *= run; gains.push('足が速くなる'); }
  if (strong.length) gains.push(strong.map(t => TYPES[t].name).join('・') + 'も「とくい」になる');
  if (guard.length) gains.push(guard.map(t => TYPES[t].name).join('・') + 'も「ガード」できる');
  const say = { area: () => '範囲攻撃になる', slow: v => `敵を${v}秒おそくする`, stop: v => `敵を${v}秒止める`, push: v => `${rate(v)}の確率で押し返す`, crit: v => `${rate(v)}の確率で2倍の大当たり`,
    coin: v => `倒すと、ひらめき${v}倍`, heal: v => `攻撃のたびに味方を${rate(v)}回復`, revive: () => '一度だけ復活する', bossKill: v => `ボスにダメージ${v}倍`, lastCut: v => `最後のボスを${v}発で倒す`, cd: v => `もう一度呼べるまでが${v}秒になる（元は${u.cd}秒）` };
  for (const k in rest) gains.push(say[k](rest[k]));
  d.gains = gains; u.third = d;
}
for (const u of UNITS) makeThird(u, THIRD[u.id]);
/* 2つの属性リストに、同じものがあるか */
const matches = (a, b) => !!a && !!b && a.some(t => b.includes(t));

/* 敵（よごれ軍団）  reward:たおすともらえるひらめき
   rage:本気モード。体力が at の割合を下回ると、攻撃が power 倍、速さが haste 倍になり、call の仲間を呼ぶ */
const ENEMIES = {
  dust:    { id: 'dust',    name: 'ほこりん',       type: ['dust'],  hp: 60,   atk: 10,  range: 40,  speed: 45,  interval: 1.1, windup: 0.25, kb: 2, reward: 20,  note: '弱いけれど、たくさん来る。' },
  stain:   { id: 'stain',   name: 'しみまる',       type: ['wet'],   hp: 160,  atk: 22,  range: 45,  speed: 38,  interval: 1.3, windup: 0.3,  kb: 2, reward: 40,  note: 'インクのしみ。標準的な強さ。' },
  band:    { id: 'band',    name: 'わゴムへび', type: ['rubber'],                    hp: 110,  atk: 28,  range: 45,  speed: 120, interval: 0.9, windup: 0.2,  kb: 3, reward: 45,  note: 'とても速い。壁役で止めよう。' },
  crumple: { id: 'crumple', name: 'くしゃがみ',     type: ['paper'], hp: 520,  atk: 18,  range: 45,  speed: 28,  interval: 1.5, windup: 0.35, kb: 1, reward: 80,  note: '丸めた紙。体力が多い。' },
  sticky:  { id: 'sticky',  name: 'はがれふせん',   type: ['paper'], hp: 200,  atk: 40,  range: 200, speed: 35,  interval: 2.4, windup: 0.4,  kb: 3, reward: 90,  note: '遠くから攻撃してくる。' },
  crumb:   { id: 'crumb',   name: 'けしカスっこ',   type: ['dust'],  hp: 35,   atk: 8,   range: 35,  speed: 85,  interval: 0.7, windup: 0.15, kb: 1, reward: 12,  note: '小さくて速い。群れで押してくる。' },
  gum:     { id: 'gum',     name: 'ガムべえ',       type: ['wet','rubber'],   hp: 380,  atk: 26,  range: 90,  speed: 30,  interval: 1.9, windup: 0.4,  kb: 2, reward: 95,  area: true, slow: 1.5, note: '踏んだ味方の足をおそくする。' },
  plane:   { id: 'plane',   name: 'かみひこうき',   type: ['paper'], hp: 150,  atk: 60,  range: 120, speed: 95,  interval: 2.0, windup: 0.3,  kb: 3, reward: 80,  note: '素早く近づき、中距離から突く。' },
  battery: { id: 'battery', name: 'えきもれ電池',   type: ['wet','hard'],   hp: 900,  atk: 55,  range: 70,  speed: 24,  interval: 1.8, windup: 0.4,  kb: 1, reward: 170, push: 0.3, note: 'かたい。ときどき味方をはね返す。' },
  lead:    { id: 'lead',    name: 'おれしん狙撃手', type: ['hard'],                hp: 170,  atk: 95,  range: 300, speed: 32,  interval: 3.2, windup: 0.5,  kb: 3, reward: 130, note: 'いちばん遠くから撃ってくる。' },
  soy:     { id: 'soy',     name: 'しょうゆ小僧',   type: ['wet'],   hp: 130,  atk: 30,  range: 50,  speed: 90,  interval: 1.0, windup: 0.2,  kb: 3, reward: 50,  slow: 1, note: 'すばしこく走り、足もとをぬらす。' },
  mold:    { id: 'mold',    name: 'カビもこ',       type: ['dust'],  hp: 600,  atk: 35,  range: 100, speed: 26,  interval: 1.7, windup: 0.35, kb: 2, reward: 120, area: true, note: '胞子をまいて、まとめて攻撃する。' },
  receipt: { id: 'receipt', name: 'レシートおばけ', type: ['paper'], hp: 320,  atk: 48,  range: 160, speed: 50,  interval: 1.8, windup: 0.3,  kb: 4, reward: 100, note: 'ひらひら後ずさりして、倒しにくい。' },
  yarn:    { id: 'yarn',    name: 'けだまころ', type: ['fluff'],     hp: 260,  atk: 26,  range: 45,  speed: 70,  interval: 1.2, windup: 0.25, kb: 3, reward: 70,  note: 'ころころ転がってくる毛糸の玉。' },
  slipper: { id: 'slipper', name: 'もこもこスリッパ', type: ['fluff'], hp: 480,  atk: 50,  range: 60,  speed: 48,  interval: 1.6, windup: 0.3,  kb: 2, reward: 110, push: 0.2, note: 'ぺたんと踏んで、味方をはね返す。' },
  screw:   { id: 'screw',   name: 'さびネジ兵', type: ['hard'],      hp: 420,  atk: 38,  range: 50,  speed: 40,  interval: 1.3, windup: 0.3,  kb: 1, reward: 90,  note: 'さびて重くなったネジ。なかなか下がらない。' },
  matcha:  { id: 'matcha',  name: 'まっちゃ侍',     type: ['wet'],   hp: 560,  atk: 52,  range: 60,  speed: 55,  interval: 1.3, windup: 0.3,  kb: 2, reward: 130, note: '日本編。茶わんからこぼれた、しぶい剣士。' },
  bug:     { id: 'bug',     name: 'バグむし',       type: ['hard'],  hp: 190,  atk: 28,  range: 45,  speed: 110, interval: 0.8, windup: 0.18, kb: 2, reward: 55,  stop: 0.3, note: '未来編。かみつかれた味方は、一瞬かたまる。' },
  ember:   { id: 'ember',   name: 'こげカス鬼',     type: ['dust'],  hp: 460,  atk: 60,  range: 55,  speed: 62,  interval: 1.1, windup: 0.25, kb: 2, reward: 125, note: '地獄編。なべ底で生まれた、力じまんの小鬼。' },
  sheep:   { id: 'sheep',   name: 'わたぐもひつじ', type: ['fluff'], hp: 620,  atk: 38,  range: 130, speed: 34,  interval: 1.9, windup: 0.4,  kb: 2, reward: 140, area: true, heal: 0.04, note: '天国編。鳴くたびに、仲間の体力を回復する。' },
  slime:   { id: 'slime',   name: 'スライムせいじん', type: ['wet', 'rubber'], hp: 480, atk: 48, range: 165, speed: 44, interval: 1.7, windup: 0.35, kb: 3, reward: 135, slow: 1, note: '宇宙編。のびる腕で、遠くからべたべたにする。' },
  bone:    { id: 'bone',    name: 'かせきボーン',   type: ['hard'],  hp: 820,  atk: 52,  range: 60,  speed: 36,  interval: 1.5, windup: 0.35, kb: 0, reward: 155, note: '過去編。1億年ねむっていたので、がんとして下がらない。' },
  shogun:  { id: 'shogun',  name: 'やぶれしょうじ将軍', type: ['paper'], hp: 8000, atk: 170, range: 170, speed: 24, interval: 2.4, windup: 0.6, kb: 3, reward: 1400, area: true, push: 0.4, boss: true, note: '日本編のボス。破れたところから、つめたい風が吹く。' },
  mecha:   { id: 'mecha',   name: 'さびさびロボ大帝', type: ['hard'], hp: 8800, atk: 180, range: 210, speed: 20, interval: 2.8, windup: 0.7, kb: 2, reward: 1500, area: true, stop: 0.9, boss: true, note: '未来編のボス。ビームに当たると、動きが止まる。' },
  kettle:  { id: 'kettle',  name: 'こげつき大魔王', type: ['dust', 'hard'], hp: 9400, atk: 200, range: 165, speed: 23, interval: 2.4, windup: 0.6, kb: 2, reward: 1600, area: true, slow: 2, boss: true, note: '地獄編のボス。こすってもこすっても落ちない、こげの王。' },
  seraph:  { id: 'seraph',  name: 'ぞうきん大天使', type: ['wet', 'fluff'], hp: 8800, atk: 170, range: 240, speed: 22, interval: 2.5, windup: 0.6, kb: 3, reward: 1700, area: true, heal: 0.025, boss: true, note: '天国編のボス。ふくほどに汚れが広がり、仲間は元気になる。' },
  hole:    { id: 'hole',    name: 'ブラックホール袋', type: ['dust', 'rubber'], hp: 10500, atk: 220, range: 200, speed: 20, interval: 2.6, windup: 0.6, kb: 2, reward: 1800, area: true, push: 0.5, boss: true, note: '宇宙編のボス。星もえんぴつも、ぜんぶ吸いこむゴミ袋。' },
  rex:     { id: 'rex',     name: 'ねんどザウルス', type: ['rubber'], hp: 11500, atk: 230, range: 190, speed: 26, interval: 2.3, windup: 0.5, kb: 3, reward: 2200, area: true, push: 0.4, boss: true,
             rage: { at: 0.4, power: 1.3, haste: 1.3, call: ['bone', 'bone'] }, note: '過去編のボス。さいごの大決戦。かわくほどにかたく、はげしくなる。' },
  chalk:   { id: 'chalk',   name: 'チョークん',     type: ['dust'],  hp: 80,   atk: 13,  range: 40,  speed: 72,  interval: 0.9, windup: 0.2,  kb: 2, reward: 24,  note: '授業中。黒板からこぼれた粉の子。' },
  batsu:   { id: 'batsu',   name: 'ペケまる',       type: ['paper'], hp: 230,  atk: 40,  range: 50,  speed: 62,  interval: 1.3, windup: 0.28, kb: 2, reward: 75,  crit: 0.25, note: '授業中。まちがいの印。たまに2倍の大当たりを出す。' },
  rakugaki:{ id: 'rakugaki', name: 'らくがき怪人',  type: ['wet'],   hp: 520,  atk: 42,  range: 110, speed: 44,  interval: 1.6, windup: 0.35, kb: 2, reward: 125, area: true, note: '授業中。ノートのすみから広がって、まとめて攻撃する。' },
  nemuke:  { id: 'nemuke',  name: 'ねむけオバケ',   type: ['fluff'], hp: 420,  atk: 26,  range: 170, speed: 36,  interval: 2.4, windup: 0.45, kb: 2, reward: 120, stop: 0.7, note: '授業中。当たった味方は、ウトウトして止まる。' },
  kokuban: { id: 'kokuban', name: 'こくばんけし番長', type: ['dust', 'hard'], hp: 4000, atk: 120, range: 130, speed: 24, interval: 2.5, windup: 0.6, kb: 3, reward: 700, area: true, push: 0.4, boss: true, note: '2時間目のボス。なんでも消そうとする、こわい番長。' },
  dodge:   { id: 'dodge',   name: 'どろんこドッジ王', type: ['rubber', 'wet'], hp: 6200, atk: 150, range: 230, speed: 26, interval: 2.4, windup: 0.5, kb: 3, reward: 1100, area: true, push: 0.4, boss: true, note: '昼休みのボス。どろのついたボールを、遠くから投げてくる。' },
  homework:{ id: 'homework', name: 'しゅくだい大魔神', type: ['paper', 'fluff'], hp: 11500, atk: 210, range: 200, speed: 20, interval: 2.6, windup: 0.6, kb: 3, reward: 2400, area: true, stop: 0.5, boss: true,
             rage: { at: 0.5, power: 1.3, haste: 1.25, call: ['nemuke', 'batsu', 'batsu'] }, note: '帰りの会のボス。わすれられた宿題が、つもってできた。ほんとうは、はなまるがほしい。' },
  mazekoze:{ id: 'mazekoze', name: 'よごれ魔神マゼコゼ', type: ['wet', 'hard'], hp: 15000, atk: 240, range: 260, speed: 18, interval: 2.4, windup: 0.6, kb: 2, reward: 3000, area: true, push: 0.5, slow: 1.5, boss: true,
             rage: { at: 0.5, power: 1.3, haste: 1.3, call: ['ember', 'slime', 'bone'] }, note: '超スーパー激ムズコースの主。インクも、ほこりも、こげも、ぜんぶまざって生まれた魔神。' },
  feather: { id: 'feather', name: 'てんしぼこり',   type: ['dust', 'fluff'], hp: 300, atk: 42, range: 50,  speed: 84,  interval: 1.1, windup: 0.22, kb: 3, reward: 85,  note: '神への反逆編。神々のつかい。羽ばたいて、すばやく近づいてくる。' },
  judgepin:{ id: 'judgepin', name: 'さばきの画びょう', type: ['hard'], hp: 430,  atk: 92,  range: 250, speed: 34,  interval: 2.8, windup: 0.5,  kb: 2, reward: 150, note: '神への反逆編。てんびんを持った画びょう。遠くから、ちくりとさばく。' },
  raijin:  { id: 'raijin',  name: 'もくもく雷神', type: ['wet', 'fluff'], hp: 9600, atk: 180, range: 215, speed: 22, interval: 2.5, windup: 0.6, kb: 3, reward: 1900, area: true, stop: 0.8, boss: true, note: '神への反逆編・第一幕のボス。えんぴつのばちで、雷のたいこを打ち鳴らす。' },
  clockgod:{ id: 'clockgod', name: 'サビ時計の神', type: ['hard'], hp: 11500, atk: 210, range: 175, speed: 18, interval: 2.8, windup: 0.7, kb: 1, reward: 2100, area: true, slow: 3, boss: true, note: '神への反逆編・第二幕のボス。古いものの時間を、止めようとする神。' },
  kamisabaki: { id: 'kamisabaki', name: 'さばきの紙神', type: ['paper'], hp: 11000, atk: 220, range: 230, speed: 21, interval: 2.6, windup: 0.6, kb: 3, reward: 2300, area: true, push: 0.5, boss: true,
             rage: { at: 0.5, power: 1.25, haste: 1.2, call: ['judgepin', 'batsu', 'batsu'] }, note: '神への反逆編・第三幕のボス。なんでもハンコひとつで決めてしまう。' },
  kamisama:{ id: 'kamisama', name: 'よごれ大神', type: ['dust', 'wet'], hp: 14500, atk: 235, range: 245, speed: 18, interval: 2.4, windup: 0.6, kb: 2, reward: 3000, area: true, push: 0.4, slow: 1.5, boss: true,
             rage: { at: 0.5, power: 1.3, haste: 1.25, call: ['feather', 'feather', 'judgepin'] }, note: '神への反逆編・最後のボス。「いらない」と言われたものの悲しみを、ひとりですいこんだ神。' },
  yukidama:{ id: 'yukidama', name: 'ころがる雪玉',  type: ['wet', 'fluff'], hp: 230, atk: 28, range: 45, speed: 78, interval: 1.2, windup: 0.22, kb: 3, reward: 65, slow: 0.6, note: 'クリスマス。ころがるほど大きくなり、当たると足がこごえる。' },
  kurosanta: { id: 'kurosanta', name: 'くろサンタ袋大王', type: ['rubber', 'fluff'], hp: 7600, atk: 165, range: 180, speed: 24, interval: 2.4, windup: 0.6, kb: 3, reward: 1600, area: true, slow: 1.5, push: 0.3, boss: true,
             rage: { at: 0.4, power: 1.25, haste: 1.25, call: ['yukidama', 'yukidama', 'yukidama'] }, note: 'クリスマスのボス。プレゼントをぜんぶ吸いこんだ、まっ黒なゴミ袋。' },
  ring:    { id: 'ring',    name: 'コーヒーわ大将', type: ['wet'],   hp: 2600, atk: 110, range: 110, speed: 24,  interval: 2.6, windup: 0.6,  kb: 3, reward: 400, area: true, boss: true, note: '第1章のボス。カップの跡から生まれた。' },
  dustking:{ id: 'dustking',name: 'わたぼこり大王', type: ['dust','fluff'],  hp: 4200, atk: 120, range: 140, speed: 20,  interval: 2.8, windup: 0.6,  kb: 3, reward: 600, area: true, push: 0.5, boss: true, note: '第2章のボス。味方をまとめて吹き飛ばす。' },
  inkdako: { id: 'inkdako', name: 'すみつぼの主',   type: ['wet'],   hp: 5200, atk: 140, range: 200, speed: 18,  interval: 3.0, windup: 0.7,  kb: 4, reward: 900, area: true, slow: 1.5, boss: true, note: '第3章のボス。長い墨の腕でなぎはらう。' },
  mofudog: { id: 'mofudog', name: 'もふわん大王', type: ['fluff'],                  hp: 9800, atk: 200, range: 190, speed: 28,  interval: 2.2, windup: 0.5,  kb: 3, reward: 2000, area: true, push: 0.5, boss: true,
             rage: { at: 0.5, power: 1.3, haste: 1.35, call: ['yarn', 'yarn', 'slipper'] }, note: '第4章の、いちばん強いボス。遊んでほしいだけの、いたずらわんこ。体力が半分になると本気モードになり、おもちゃの仲間を呼ぶ。' }
};

/* 章。theme は背景の種類（sprites ではなく main.js が描く） */
/* 限定キャラ「破壊の神」。編成には入らず、戦闘中の空にいる。ガチャには出ない。
   stage: このステージをクリアすると仲間になる / cost: 1回に払うシール / damage: 画面の中の敵に入るダメージ / cd: 次に押せるまでの秒数 */
const GOD = { id: 'hakaishin', name: '破壊の神', stage: 10, cost: 50, damage: 200000, cd: 1.5, key: 'H', note: '要らない紙も、よごれも、すべて粉みじんにするシュレッダーの神さま。雲に乗って、空から戦いを見ている。',
  /* 「神への反逆編」をすべてクリアすると進化できる姿（rebel.js） */
  rebel: { id: 'hanran', name: '反乱した破壊神', damage: 10000000, note: '文房具を守るために、神々にそむいた破壊の神。背中の黒い翼は、やぶり捨てられた神々の決まりでできている。' },
  skin: 'クリスマスの衣装' };

const CHAPTERS = [
  { name: '第1章　机の上',     theme: 'desk',  color: '#1f6b5a' },
  { name: '第2章　床の大平原', theme: 'floor', color: '#9a6238' },
  { name: '第3章　本棚の塔',   theme: 'shelf', color: '#3f4778' },
  { name: '第4章　おふとんの国', theme: 'bed', color: '#b8602f' },
  { name: '第5章　日本編', theme: 'japan', color: '#b5483c' },
  { name: '第6章　未来編', theme: 'future', color: '#2c5a9c' },
  { name: '第7章　地獄編', theme: 'hell', color: '#8c2a1f' },
  { name: '第8章　天国編', theme: 'heaven', color: '#6a7fc0' },
  { name: '第9章　宇宙編', theme: 'space', color: '#3a2f72' },
  { name: '第10章　過去編', theme: 'past', color: '#8a6a2c' }
];

/* ステージ（5つで1章）
   width:戦場の広さ / baseHp:砦の体力 / mag:敵の体力と攻撃の倍率 / reward:初回のシール
   waves: from秒に最初の1体、その後 every秒ごとに出る。max は出る数の上限。
   onHalf: 敵の拠点の体力が半分を切るか、味方が拠点の近く（RULES.bossNear）まで来たときに出る敵。 */
const w = (e, from, every, max) => ({ e, from, every, max });
/* ボスのいないステージにも、味方が砦に近づいたらボスを出す。出るのは、その章（per ステージずつ）の最後のボス。
   章にボスがいなければ、いちばん近いステージのボス。s.guest にボスの名前を入れる。
   そのボスは章の最後より弱い：GUEST_POW の [体力, 攻撃] の倍率。どの段にするかは pow（ステージごとに1文字、0〜8）で決める。
   ボスのいなかったころにぎりぎり勝てたチームが、ボスが来ても勝てる段を、計算で1つずつ選んである */
const GUEST_POW = [[0.4, 0.7], [0.25, 0.55], [0.15, 0.45], [0.1, 0.35], [0.06, 0.3], [0.04, 0.25], [0.025, 0.2], [0.015, 0.14], [0.01, 0.09]];
function addGuests(list, per, pow = '') {
  const bossOf = s => s.onHalf.find(e => ENEMIES[e] && ENEMIES[e].boss);
  list.forEach((s, i) => {
    if (bossOf(s)) return;
    const c = Math.floor(i / per), mine = list.slice(c * per, c * per + per).map(bossOf).filter(Boolean);
    let id = mine[mine.length - 1];
    for (let d = 1; !id && d < list.length; d++) id = (list[i - d] && bossOf(list[i - d])) || (list[i + d] && bossOf(list[i + d]));
    if (id) { s.guest = id; s.guestPow = GUEST_POW[+pow[i] || 0]; }
  });
  return list;
}
const STAGES = [
  { name: 'ゆうがたの落書き帳', sky: ['#f7d9b0', '#f2b98c'], width: 1300, baseHp: 500, mag: 1.0, reward: 10,
    tip: '壁役の「けしごむ番」を先に、うしろから「えんぴつ兵」を。',
    waves: [w('dust', 3, 6), w('stain', 25, 18)], onHalf: ['dust', 'dust', 'stain'] },
  { name: '宿題の山', sky: ['#e9c7c0', '#c99aa8'], width: 1400, baseHp: 800, mag: 1.1, reward: 10,
    tip: '速い「わゴムへび」が来る。壁役を切らさないように。',
    waves: [w('dust', 2, 5), w('stain', 14, 14), w('band', 24, 15)], onHalf: ['band', 'band', 'stain'] },
  { name: '消し忘れたデスクライト', sky: ['#a9b4cf', '#7d86ad'], width: 1500, baseHp: 1200, mag: 1.2, reward: 12,
    tip: 'ライトを味方の最前線に当てると、攻撃が速くなる。',
    waves: [w('dust', 2, 5), w('stain', 12, 11), w('crumple', 28, 26), w('band', 35, 17)], onHalf: ['crumple', 'stain', 'stain'] },
  { name: 'しめきり前夜', sky: ['#6d78a5', '#4a5280'], width: 1600, baseHp: 1700, mag: 1.3, reward: 12,
    tip: '遠くから撃つ「はがれふせん」には、ぶんちんを落とそう。',
    waves: [w('dust', 2, 5), w('stain', 10, 10), w('band', 22, 14), w('crumple', 30, 25), w('sticky', 40, 22)], onHalf: ['sticky', 'crumple', 'band'] },
  { name: '午前二時のコーヒー', sky: ['#3c4270', '#262a4d'], width: 1700, baseHp: 2200, mag: 1.3, reward: 20,
    tip: '砦に近づくか、砦を半分けずると大将が登場。ひらめきをためておこう。',
    waves: [w('dust', 2, 5), w('stain', 9, 10), w('band', 20, 14), w('crumple', 26, 22), w('sticky', 36, 20)], onHalf: ['ring', 'stain', 'stain'] },

  { name: 'いすの足の森', sky: ['#f3e3c3', '#e0bd8e'], width: 1600, baseHp: 2600, mag: 1.5, reward: 14,
    tip: '「けしカスっこ」の群れには、範囲攻撃がよく効く。',
    waves: [w('crumb', 2, 2.6), w('dust', 8, 7), w('stain', 15, 12), w('crumple', 30, 24)], onHalf: ['crumb', 'crumb', 'crumb', 'crumb', 'crumple'] },
  { name: 'ガムの沼', sky: ['#d9d3b8', '#b5a77c'], width: 1700, baseHp: 3000, mag: 1.65, reward: 14,
    tip: '「しみ」の敵が多い。「ふで仙人」の出番だ。',
    waves: [w('crumb', 3, 4), w('stain', 7, 9), w('gum', 22, 20), w('soy', 30, 14)], onHalf: ['gum', 'soy', 'soy'] },
  { name: 'かみひこうき発着場', sky: ['#bfd6e4', '#8fb0c9'], width: 1800, baseHp: 3500, mag: 1.8, reward: 16,
    tip: '紙の敵には「はさみ騎士」と「ホッチキス砲」。',
    waves: [w('dust', 2, 5), w('plane', 14, 12), w('crumple', 22, 20), w('sticky', 36, 18)], onHalf: ['plane', 'plane', 'plane', 'sticky'] },
  { name: 'ベッドの下の闇', sky: ['#5b5568', '#37323f'], width: 1900, baseHp: 4200, mag: 2.0, reward: 16,
    tip: '「えきもれ電池」は味方をはね返す。遠くから削ろう。',
    waves: [w('crumb', 2, 3), w('stain', 10, 9), w('battery', 26, 28), w('band', 30, 12), w('sticky', 42, 20)], onHalf: ['battery', 'gum', 'gum'] },
  { name: 'わたぼこりの玉座', sky: ['#7d6a78', '#4b3e4d'], width: 2000, baseHp: 5000, mag: 2.1, reward: 30,
    tip: '大王は味方を吹き飛ばす。後ろに第2陣を用意しておこう。',
    waves: [w('crumb', 2, 3), w('dust', 6, 5), w('mold', 20, 20), w('yarn', 28, 14), w('crumple', 35, 20)], onHalf: ['dustking', 'crumb', 'crumb', 'crumb'] },

  { name: '一段目・古い辞書', sky: ['#c9b8d8', '#9383b5'], width: 1800, baseHp: 5200, mag: 1.75, reward: 26,
    tip: '「おれしん狙撃手」は足の速い文具で一気に倒そう。',
    waves: [w('dust', 2, 5), w('stain', 8, 9), w('lead', 26, 30), w('receipt', 34, 20)], onHalf: ['lead', 'receipt', 'battery'] },
  { name: '二段目・まんがの谷', sky: ['#8f9bd0', '#626daa'], width: 1900, baseHp: 6400, mag: 2.15, reward: 26,
    tip: '進化した文具（Lv5）がいると心強い。',
    waves: [w('crumb', 2, 2.5), w('plane', 12, 11), w('mold', 20, 18), w('receipt', 32, 16)], onHalf: ['plane', 'plane', 'gum', 'battery'] },
  { name: '三段目・図かんの密林', sky: ['#5d73a8', '#3c4b80'], width: 2000, baseHp: 7000, mag: 2.15, reward: 28,
    tip: '敵の属性を見て、編成を入れかえよう。',
    waves: [w('dust', 2, 4), w('soy', 10, 10), w('battery', 22, 24), w('lead', 34, 24), w('screw', 40, 18)], onHalf: ['battery', 'battery', 'lead'] },
  { name: '四段目・日記の封印', sky: ['#434a85', '#2b2f5e'], width: 2100, baseHp: 7600, mag: 2.2, reward: 32,
    tip: 'ノートのレベルを早めに上げて、切り札を並べよう。',
    waves: [w('crumb', 2, 2.6), w('stain', 8, 7), w('plane', 18, 12), w('battery', 28, 24), w('sticky', 36, 16), w('lead', 48, 22)], onHalf: ['ring', 'lead', 'plane'] },
  { name: '最上段・すみつぼの夜', sky: ['#272a55', '#14152e'], width: 2200, baseHp: 8500, mag: 2.0, reward: 60,
    tip: '本棚の頂上決戦。ひらめきをため、総力戦で挑もう。',
    waves: [w('crumb', 2, 3.5), w('stain', 8, 10), w('gum', 20, 24), w('crumple', 28, 24), w('battery', 40, 36), w('lead', 50, 34)], onHalf: ['inkdako', 'stain', 'stain', 'stain'] },

  { name: 'まくらの峠', sky: ['#fde7d3', '#f6c9a8'], width: 1900, baseHp: 7800, mag: 2.1, reward: 30,
    tip: '朝のおふとんに、ほこりが集まってきた。範囲攻撃でまとめて掃除しよう。',
    waves: [w('crumb', 2, 2.6), w('dust', 6, 5), w('mold', 20, 20), w('yarn', 30, 13)], onHalf: ['mold', 'mold', 'crumb', 'crumb'] },
  { name: 'しましま毛布の丘', sky: ['#f9d9c0', '#eeb08a'], width: 2000, baseHp: 8200, mag: 2.15, reward: 32,
    tip: '速い敵が多い。壁役を2種類入れると安心だ。',
    waves: [w('yarn', 3, 8), w('band', 8, 9), w('plane', 20, 14), w('gum', 30, 22)], onHalf: ['soy', 'soy', 'plane', 'plane'] },
  { name: 'タオルケットの海', sky: ['#cfe4ee', '#9fc3d6'], width: 2000, baseHp: 8600, mag: 2.2, reward: 34,
    tip: '「しみ」と「かみ」が混ざって来る。得意な文具を両方連れていこう。',
    waves: [w('stain', 2, 7), w('receipt', 14, 14), w('crumple', 24, 20), w('battery', 36, 32)], onHalf: ['battery', 'receipt', 'receipt'] },
  { name: 'よふかしの谷', sky: ['#6b6a9c', '#45446f'], width: 2100, baseHp: 9000, mag: 2.25, reward: 36,
    tip: '遠くから撃つ敵が多い。足の速い文具と、ぶんちんが頼り。',
    waves: [w('dust', 2, 4), w('sticky', 14, 16), w('screw', 26, 22), w('slipper', 34, 22)], onHalf: ['lead', 'lead', 'sticky', 'mold'] },
  { name: 'もふわん大王のねどこ', sky: ['#ffd9b8', '#f0a678'], width: 2200, baseHp: 9500, mag: 2.1, reward: 80,
    tip: '大王は体力が半分になると本気モードに！ 切り札は、そのときのために残しておこう。',
    waves: [w('crumb', 2, 3), w('yarn', 9, 10), w('dust', 12, 7), w('mold', 26, 26), w('slipper', 36, 24)], onHalf: ['mofudog', 'crumb', 'crumb', 'crumb'] },

  { name: 'さくら並木の茶屋', sky: ['#fbe3e6', '#f3b9c6'], width: 2000, baseHp: 9800, mag: 2.20, reward: 36,
    tip: '図かんを開いたら、日本のページに吸いこまれた。まっちゃのしみが道をふさぐ。',
    waves: [w('crumb', 2, 2.8), w('matcha', 8, 13), w('plane', 22, 14), w('receipt', 32, 20)], onHalf: ['matcha', 'matcha', 'plane'] },
  { name: 'たたみの大広間', sky: ['#f2e7c4', '#d9c188'], width: 2100, baseHp: 10180, mag: 2.24, reward: 37,
    tip: '「かみ」の敵が多い。はさみやはんこの出番だ。',
    waves: [w('dust', 2, 4.5), w('receipt', 10, 12), w('crumple', 20, 18), w('matcha', 30, 15)], onHalf: ['receipt', 'receipt', 'crumple', 'matcha'] },
  { name: 'お祭りの夜店', sky: ['#3b3f78', '#7a4a7c'], width: 2200, baseHp: 10560, mag: 2.28, reward: 38,
    tip: 'ガムとわゴムが転がる夜店通り。ゴムがとくいな文具を連れていこう。',
    waves: [w('band', 2, 6), w('gum', 12, 20), w('matcha', 20, 14), w('soy', 30, 11)], onHalf: ['gum', 'gum', 'band', 'band', 'matcha'] },
  { name: 'からくり屋敷のふすま', sky: ['#8a7a5c', '#5d4d3a'], width: 2000, baseHp: 10940, mag: 2.33, reward: 39,
    tip: '遠くから撃つ敵がかくれている。ぶんちんでねらおう。',
    waves: [w('crumb', 2, 2.6), w('sticky', 10, 16), w('matcha', 18, 13), w('lead', 30, 24)], onHalf: ['lead', 'sticky', 'matcha', 'matcha'] },
  { name: '夕ぐれの天守閣', sky: ['#f6b27a', '#c9605a'], width: 2100, baseHp: 11320, mag: 2.17, reward: 90,
    tip: '城の主は、やぶれしょうじ将軍。「かみ」がとくいな文具を集めよう。',
    waves: [w('dust', 2, 4.5), w('matcha', 9, 13), w('receipt', 20, 18), w('crumple', 32, 24)], onHalf: ['shogun', 'matcha', 'matcha'] },

  { name: 'ネオンの発着場', sky: ['#2c2f6b', '#5a4aa0'], width: 2000, baseHp: 11700, mag: 2.41, reward: 41,
    tip: 'ここは100年後の町。速いバグむしに止められないよう、壁を切らさないで。',
    waves: [w('bug', 3, 5), w('dust', 8, 6), w('plane', 16, 12), w('battery', 30, 28)], onHalf: ['bug', 'bug', 'bug', 'battery'] },
  { name: '自動そうじ工場', sky: ['#54708f', '#324a68'], width: 2100, baseHp: 12080, mag: 2.45, reward: 42,
    tip: '「かたもの」がずらり。コンパスやじしゃくがよく効く。',
    waves: [w('bug', 2, 4.5), w('screw', 10, 14), w('battery', 22, 26), w('lead', 34, 24)], onHalf: ['screw', 'screw', 'battery', 'bug'] },
  { name: '空飛ぶ通学路', sky: ['#6fc3e8', '#b7a5ee'], width: 2200, baseHp: 12460, mag: 2.49, reward: 43,
    tip: '空からの敵はとても速い。安い文具で足止めしよう。',
    waves: [w('plane', 2, 9), w('bug', 10, 6), w('band', 20, 9), w('receipt', 30, 17)], onHalf: ['plane', 'plane', 'bug', 'bug', 'bug'] },
  { name: 'データの迷路', sky: ['#12343f', '#1e6a6a'], width: 2000, baseHp: 12840, mag: 2.54, reward: 44,
    tip: 'バグむしの大群。範囲攻撃でまとめて片づけよう。',
    waves: [w('bug', 3, 4.2), w('sticky', 14, 17), w('screw', 22, 16), w('slipper', 34, 22)], onHalf: ['bug', 'bug', 'bug', 'bug', 'screw'] },
  { name: '中央コンピューター室', sky: ['#1c2148', '#3c2f78'], width: 2100, baseHp: 13220, mag: 2.38, reward: 100,
    tip: 'さびさびロボ大帝の攻撃は、味方の動きを止める。射程の長い文具で戦おう。',
    waves: [w('bug', 2, 4.5), w('screw', 10, 16), w('battery', 24, 32), w('plane', 32, 18)], onHalf: ['mecha', 'bug', 'bug', 'bug'] },

  { name: '赤い石の坂', sky: ['#7a2a24', '#c2532c'], width: 2000, baseHp: 13600, mag: 2.62, reward: 46,
    tip: '台所の奥は、こげつきの国。こげカス鬼は足も力も強い。',
    waves: [w('ember', 2, 9), w('crumb', 6, 3), w('mold', 20, 20), w('screw', 30, 20)], onHalf: ['ember', 'ember', 'ember', 'mold'] },
  { name: 'ぐつぐつ温泉', sky: ['#8a3b2e', '#e07a3c'], width: 2100, baseHp: 13980, mag: 2.66, reward: 47,
    tip: 'しみの敵がわいて出る。ふで仙人たちに任せよう。',
    waves: [w('stain', 2, 6), w('ember', 10, 11), w('gum', 20, 19), w('matcha', 28, 14)], onHalf: ['gum', 'ember', 'ember', 'matcha'] },
  { name: '針山の裁ほう箱', sky: ['#4a1f2e', '#93394a'], width: 2200, baseHp: 14360, mag: 2.70, reward: 48,
    tip: '後ろから撃つ敵が多い。足の速い文具でふところに飛びこめ。',
    waves: [w('ember', 2, 9), w('lead', 14, 20), w('band', 20, 9), w('sticky', 30, 18)], onHalf: ['lead', 'lead', 'ember', 'ember'] },
  { name: 'トマトの池', sky: ['#5c1414', '#b3261e'], width: 2000, baseHp: 14740, mag: 2.75, reward: 49,
    tip: '大群が来る。ノートを早めに上げて、切り札を並べよう。',
    waves: [w('crumb', 2, 2.2), w('ember', 8, 9), w('soy', 18, 9), w('mold', 28, 18)], onHalf: ['ember', 'ember', 'ember', 'soy', 'soy'] },
  { name: '大魔王の台所', sky: ['#2e0f14', '#7a1f1a'], width: 2100, baseHp: 15120, mag: 2.59, reward: 110,
    tip: 'こげつき大魔王のかたい体には、「かたもの」「ほこり」がとくいな文具を。',
    waves: [w('crumb', 2, 3), w('ember', 8, 11), w('screw', 20, 18), w('gum', 32, 26)], onHalf: ['kettle', 'ember', 'ember'] },

  { name: '雲の階段', sky: ['#cfe8ff', '#fdf3ff'], width: 2000, baseHp: 15500, mag: 2.83, reward: 51,
    tip: 'ふわふわの国。わたぐもひつじは、仲間の体力を回復する。先にねらおう。',
    waves: [w('sheep', 3, 14), w('dust', 5, 5), w('yarn', 14, 10), w('plane', 26, 14)], onHalf: ['sheep', 'sheep', 'yarn', 'yarn'] },
  { name: 'ひつじの牧場', sky: ['#d5f0d0', '#fffbe0'], width: 2100, baseHp: 15880, mag: 2.87, reward: 52,
    tip: '「もふもふ」だらけ。めざまし時計やオルゴールで眠らせない作戦を。',
    waves: [w('yarn', 2, 7), w('sheep', 10, 13), w('slipper', 22, 17), w('crumb', 8, 4)], onHalf: ['sheep', 'sheep', 'slipper', 'slipper'] },
  { name: 'にじのすべり台', sky: ['#bfe0ff', '#ffd9ec'], width: 2200, baseHp: 16260, mag: 2.91, reward: 53,
    tip: '速い敵がすべり降りてくる。壁役は2種類あると安心。',
    waves: [w('soy', 2, 6), w('band', 9, 8), w('sheep', 18, 15), w('bug', 26, 7)], onHalf: ['soy', 'soy', 'band', 'band', 'sheep'] },
  { name: '天使の洗たく場', sky: ['#e2ecff', '#c3d0f5'], width: 2000, baseHp: 16640, mag: 2.96, reward: 54,
    tip: '回復される前に、一気にけずり切ろう。',
    waves: [w('stain', 2, 5), w('sheep', 10, 12), w('matcha', 18, 12), w('slipper', 30, 18)], onHalf: ['sheep', 'sheep', 'matcha', 'matcha'] },
  { name: '光の門', sky: ['#fff3c9', '#f7cfe0'], width: 2100, baseHp: 17020, mag: 2.80, reward: 120,
    tip: 'ぞうきん大天使は、遠くから回復しながら攻撃する。射程の長い文具が頼り。',
    waves: [w('crumb', 2, 3), w('sheep', 10, 16), w('yarn', 16, 11), w('matcha', 28, 18)], onHalf: ['seraph', 'sheep', 'sheep'] },

  { name: '月のクレーター', sky: ['#0d1030', '#2c2c5c'], width: 2000, baseHp: 17400, mag: 3.04, reward: 56,
    tip: 'ロケットえんぴつで月へ。スライムせいじんは中距離から攻撃してくる。',
    waves: [w('slime', 3, 13), w('bug', 5, 5), w('screw', 18, 16), w('plane', 28, 13)], onHalf: ['slime', 'slime', 'slime', 'bug'] },
  { name: '流れ星の通り道', sky: ['#141a46', '#4b3a86'], width: 2100, baseHp: 17780, mag: 3.08, reward: 57,
    tip: '星くずのように速い敵が降ってくる。',
    waves: [w('plane', 2, 8), w('bug', 8, 4.5), w('slime', 16, 13), w('lead', 30, 20)], onHalf: ['plane', 'plane', 'plane', 'slime', 'slime'] },
  { name: '土星の輪のコース', sky: ['#2a1d4a', '#a0683c'], width: 2200, baseHp: 18160, mag: 3.12, reward: 58,
    tip: '「ゴム」と「しみ」が混ざって来る。両方に効く文具を選ぼう。',
    waves: [w('slime', 2, 10), w('gum', 12, 17), w('band', 18, 8), w('battery', 30, 26)], onHalf: ['gum', 'gum', 'slime', 'slime', 'battery'] },
  { name: '宇宙ゴミの海', sky: ['#10142c', '#2f4a63'], width: 2000, baseHp: 18540, mag: 3.17, reward: 59,
    tip: 'かたいゴミが流れてくる。ボスに強い文具は、次までとっておこう。',
    waves: [w('screw', 2, 9), w('battery', 12, 22), w('slime', 18, 12), w('ember', 28, 12)], onHalf: ['battery', 'battery', 'screw', 'screw', 'slime'] },
  { name: 'ブラックホールのふち', sky: ['#05060f', '#33185a'], width: 2100, baseHp: 18920, mag: 3.01, reward: 130,
    tip: 'ブラックホール袋に吸いこまれるな。ぶんちんとライトも全部使おう。',
    waves: [w('bug', 2, 4), w('slime', 8, 13), w('screw', 20, 17), w('ember', 30, 18)], onHalf: ['hole', 'slime', 'slime', 'bug', 'bug'] },

  { name: '恐竜の足あと', sky: ['#f4d9a0', '#d8a35c'], width: 2000, baseHp: 19300, mag: 3.25, reward: 61,
    tip: '1億年前へ。かせきボーンは、まったく後ずさりしない。',
    waves: [w('bone', 3, 15), w('crumb', 4, 3), w('band', 14, 9), w('mold', 26, 18)], onHalf: ['bone', 'bone', 'band', 'band'] },
  { name: '火山のふもと', sky: ['#d98a5a', '#8c3f2e'], width: 2100, baseHp: 19680, mag: 3.29, reward: 62,
    tip: '熱い風が吹く。「かたもの」がとくいな文具をそろえよう。',
    waves: [w('ember', 2, 8), w('bone', 10, 15), w('screw', 22, 15), w('lead', 32, 20)], onHalf: ['bone', 'bone', 'ember', 'ember', 'ember'] },
  { name: 'こおった教室', sky: ['#d7eef7', '#9cc4da'], width: 2200, baseHp: 20060, mag: 3.33, reward: 63,
    tip: '寒さでみんな丸まっている。「もふもふ」に注意。',
    waves: [w('yarn', 2, 6), w('sheep', 10, 14), w('bone', 18, 16), w('slipper', 28, 15)], onHalf: ['bone', 'sheep', 'sheep', 'slipper', 'slipper'] },
  { name: '砂にうもれた神殿', sky: ['#f5e2a8', '#cda04c'], width: 2000, baseHp: 20440, mag: 3.38, reward: 64,
    tip: '最後の関門の手前。すべての属性が混ざって来る。',
    waves: [w('crumb', 2, 2.5), w('bone', 9, 14), w('matcha', 16, 12), w('slime', 24, 14), w('bug', 34, 6)], onHalf: ['bone', 'bone', 'slime', 'matcha', 'bug', 'bug'] },
  { name: 'はじまりの大ねんど場', sky: ['#7a4a6a', '#e08a5a'], width: 2100, baseHp: 20820, mag: 3.22, reward: 140,
    tip: 'ねんどザウルスは、体力がへると本気モードになる。切り札は最後まで残しておこう。',
    waves: [w('crumb', 2, 3), w('bone', 9, 17), w('ember', 18, 14), w('slime', 30, 20)], onHalf: ['rex', 'bone', 'crumb', 'crumb', 'crumb'] }
];
/* ---------- 地上編・地中編（ステージ51〜70）----------
   図かんの最後のページをめくると、机の外の世界へ。地上編（町と公園）と地中編（土の中と地底）が10ステージずつ。
   mag には、ここではじめから LATE ぶんまで入れてある（late は付けない）。GROUND_MAG はステージ51から順の敵の強さ */
const GROUND_MAG = [9.2, 9.4, 9.6, 9.8, 9.4, 10, 10.2, 10.4, 7.6, 10, 23, 24, 25.5, 26.5, 20.5, 20, 20.5, 22, 11, 26];
Object.assign(ENEMIES, {
  leaf:    { id: 'leaf',    name: 'かれはっぱ兵',     type: ['paper', 'dust'], hp: 520, atk: 60, range: 50, speed: 82, interval: 1.0, windup: 0.2, kb: 3, reward: 90, note: '地上編。風にのって、すばやく群れで来る。' },
  can:     { id: 'can',     name: 'ころがり空きかん', type: ['hard'], hp: 900, atk: 72, range: 60, speed: 66, interval: 1.4, windup: 0.3, kb: 2, reward: 120, push: 0.3, note: '地上編。ポイすてされた空きかん。ころがって体当たりし、味方をはね返す。' },
  mud:     { id: 'mud',     name: 'どろだんご',       type: ['wet'], hp: 620, atk: 86, range: 200, speed: 36, interval: 2.2, windup: 0.4, kb: 2, reward: 130, area: true, slow: 1, note: '地上編。遠くから、どろをまとめて投げてくる。' },
  tire:    { id: 'tire',    name: 'パンクタイヤ大将', type: ['rubber'], hp: 12000, atk: 240, range: 200, speed: 26, interval: 2.4, windup: 0.55, kb: 3, reward: 2400, area: true, push: 0.5, boss: true, note: '第11章のボス。空き地にすてられた、空気のぬけたタイヤ。はずんで、まとめて吹き飛ばす。' },
  signal:  { id: 'signal',  name: 'こわれ信号機将軍', type: ['hard', 'paper'], hp: 13000, atk: 250, range: 260, speed: 20, interval: 2.6, windup: 0.6, kb: 2, reward: 2600, area: true, stop: 0.8, boss: true,
             rage: { at: 0.5, power: 1.3, haste: 1.25, call: ['can', 'can', 'mud'] }, note: '第12章のボス。赤も青もいっぺんに光らせて、町じゅうを止めてしまう。体力が半分になると本気モード。' },
  pebble:  { id: 'pebble',  name: 'じゃりいし兵',     type: ['hard'], hp: 1100, atk: 62, range: 45, speed: 40, interval: 1.2, windup: 0.3, kb: 0, reward: 130, note: '地中編。小さくても、とてもかたい。一歩も下がらない。' },
  root:    { id: 'root',    name: 'からみ根っこ',     type: ['fluff', 'rubber'], hp: 860, atk: 70, range: 140, speed: 30, interval: 2.0, windup: 0.4, kb: 2, reward: 140, area: true, stop: 0.6, note: '地中編。のびる根っこで、味方をまとめてからめとる。' },
  magma:   { id: 'magma',   name: 'マグマぷよ',       type: ['dust', 'wet'], hp: 760, atk: 98, range: 60, speed: 62, interval: 1.1, windup: 0.25, kb: 2, reward: 150, note: '地中編。地底からわいてくる、熱いどろどろ。力が強い。' },
  mogura:  { id: 'mogura',  name: 'どろもぐら大将',   type: ['dust', 'rubber'], hp: 13500, atk: 255, range: 190, speed: 24, interval: 2.3, windup: 0.55, kb: 3, reward: 2800, area: true, push: 0.4, slow: 1.5, boss: true, note: '第13章のボス。トンネルをほりすぎて、地面をどろだらけにした大将。' },
  coreking:{ id: 'coreking', name: '地底の主 マグマ大魔神', type: ['dust', 'hard'], hp: 16000, atk: 270, range: 250, speed: 18, interval: 2.4, windup: 0.6, kb: 2, reward: 3400, area: true, slow: 1.5, push: 0.4, boss: true,
             rage: { at: 0.5, power: 1.35, haste: 1.3, call: ['magma', 'magma', 'pebble'] }, note: '第14章、図かんの旅の最後のボス。地球のまん中でねむっていた、マグマの大魔神。体力が半分になると本気モード。' }
});
CHAPTERS.push(
  { name: '第11章　地上編・町の通り', theme: 'surface', color: '#3f8a4a' },
  { name: '第12章　地上編・大きな公園', theme: 'surface', color: '#2f7a8a' },
  { name: '第13章　地中編・土の中', theme: 'under', color: '#7a5232' },
  { name: '第14章　地中編・地底の国', theme: 'under', color: '#8a2f1f' }
);
STAGES.push(...[
  { name: '図かんの外へ', sky: ['#bfe6ff', '#e8f6ff'],
    tip: '机の外の世界。かれはっぱ兵が、風にのって群れで来る。範囲攻撃でまとめよう。',
    talk: [['pencil', '図かんの最後のページをめくったら…外の世界の地図だ！'], ['eraser', 'ここから先は、地上編と地中編。机の外にも、よごれがいっぱい！'], ['scissors', 'よーし、町も公園も、土の中まで、ぜんぶきれいにしよう！']],
    waves: [w('leaf', 2, 4), w('crumb', 4, 3), w('can', 14, 16)], onHalf: ['leaf', 'leaf', 'leaf', 'can'] },
  { name: '通学路の水たまり', sky: ['#a8c4dc', '#dfe9f2'],
    tip: 'どろだんごは遠くから投げてくる。足の速い文具で近づこう。',
    waves: [w('leaf', 2, 5), w('mud', 10, 14), w('soy', 16, 9)], onHalf: ['mud', 'mud', 'leaf', 'leaf'] },
  { name: '電柱の並木道', sky: ['#ffd9a8', '#ffeed2'],
    tip: '空きかんは、ころがって味方をはね返す。壁役を2種類入れよう。',
    waves: [w('can', 3, 11), w('leaf', 6, 5), w('mud', 18, 16)], onHalf: ['can', 'can', 'mud', 'leaf'] },
  { name: 'ポイすての商店街', sky: ['#f4c08a', '#ffe3c2'],
    tip: '「かみ」と「かたもの」がまざって来る。両方に強い文具をそろえよう。',
    waves: [w('leaf', 2, 4), w('can', 10, 12), w('receipt', 16, 14), w('mud', 26, 18)], onHalf: ['can', 'can', 'receipt', 'receipt', 'mud'] },
  { name: 'タイヤの空き地', sky: ['#d9b38a', '#f2dcc0'],
    tip: 'パンクタイヤ大将は、はずんで味方をまとめて吹き飛ばす。後ろに第2陣を。',
    waves: [w('leaf', 2, 4), w('can', 10, 13), w('mud', 20, 18)], onHalf: ['tire', 'can', 'can'] },

  { name: 'ブランコの広場', sky: ['#bfe8c8', '#effbe8'],
    tip: '大きな公園に着いた。かれはっぱとどろだんごが、ブランコみたいに行ったり来たり。',
    waves: [w('leaf', 2, 3.6), w('mud', 10, 13), w('yarn', 16, 10)], onHalf: ['mud', 'mud', 'leaf', 'leaf', 'leaf'] },
  { name: 'すべり台の山', sky: ['#a8d8f0', '#f0fbff'],
    tip: 'すべり台から、速い敵がつぎつぎすべってくる。安い文具で足止めしよう。',
    waves: [w('leaf', 2, 3.4), w('band', 8, 7), w('can', 16, 12), w('soy', 22, 9)], onHalf: ['can', 'can', 'band', 'band', 'leaf'] },
  { name: '砂場の大さばく', sky: ['#f5e0a8', '#fff3d2'],
    tip: '砂場には、かたい敵がうまっている。「かたもの」がとくいな文具を。',
    waves: [w('can', 3, 10), w('mud', 10, 14), w('screw', 18, 14), w('leaf', 5, 5)], onHalf: ['can', 'can', 'can', 'mud'] },
  { name: '夕立ちのふん水', sky: ['#7a8aa8', '#c2cfe0'],
    tip: 'どしゃぶりで、どろだんごがどんどんふえる。範囲攻撃で一気に。',
    waves: [w('mud', 2, 9), w('leaf', 5, 4), w('slime', 16, 15), w('can', 24, 14)], onHalf: ['mud', 'mud', 'mud', 'slime', 'can'] },
  { name: '公園の大通り', sky: ['#3a3f6a', '#e08a5a'],
    tip: 'こわれ信号機将軍の光で、味方が止まる。体力が半分になると本気モード。切り札は最後に。',
    waves: [w('leaf', 2, 3.6), w('can', 10, 12), w('mud', 18, 15), w('receipt', 26, 16)], onHalf: ['signal', 'can', 'mud', 'mud'] },

  { name: 'もぐらのトンネル', sky: ['#5a4030', '#8a6a4c'],
    tip: 'ここからは地中編。じゃりいし兵はかたくて、まったく下がらない。',
    talk: [['eraser', '地面に、大きなあなが開いてる…。'], ['pencil', '土の中にも、よごれがいるんだ。行ってみよう！'], ['scissors', 'まっくらだね。デスクライト、しっかり照らしてね！']],
    waves: [w('pebble', 3, 12), w('crumb', 4, 3), w('root', 14, 16)], onHalf: ['pebble', 'pebble', 'root', 'root'] },
  { name: '根っこの迷路', sky: ['#4a3a28', '#7a6040'],
    tip: 'からみ根っこに、まとめて止められないように。遠くから撃てる文具で先に倒そう。',
    waves: [w('root', 2, 10), w('pebble', 8, 13), w('mold', 16, 14)], onHalf: ['root', 'root', 'root', 'pebble'] },
  { name: 'ミミズのひみつ基地', sky: ['#6a4a3a', '#a07a5a'],
    tip: 'まがりくねった道に、敵がかくれている。ぶんちんでねらおう。',
    waves: [w('pebble', 2, 10), w('root', 10, 13), w('bone', 18, 16), w('crumb', 4, 2.8)], onHalf: ['bone', 'bone', 'pebble', 'root'] },
  { name: '化石の地層', sky: ['#8a6a44', '#c9a46c'],
    tip: '大昔の化石もいっしょに来る。「かたもの」に強い文具が大活やく。',
    waves: [w('bone', 2, 12), w('pebble', 8, 11), w('root', 16, 14), w('lead', 26, 20)], onHalf: ['bone', 'bone', 'pebble', 'pebble', 'root'] },
  { name: 'どろもぐらの巣', sky: ['#3a2818', '#7a5030'],
    tip: 'どろもぐら大将は、まとめて吹き飛ばして足をおそくする。壁役を切らさないで。',
    waves: [w('pebble', 2, 10), w('root', 10, 14), w('mold', 18, 16), w('crumb', 4, 3)], onHalf: ['mogura', 'pebble', 'pebble', 'root'] },

  { name: '水晶の洞くつ', sky: ['#2a2048', '#5a4a8a'],
    tip: '地底の国へ。きらきら光る洞くつに、マグマぷよがわいてくる。',
    talk: [['pencil', 'うわあ、水晶がいっぱい…！ でも、なんだか熱い…。'], ['eraser', '奥のほうが、まっ赤に光ってる。マグマだ！'], ['scissors', '図かんの旅の、本当の最後だね。みんなで行こう！']],
    waves: [w('magma', 3, 9), w('pebble', 6, 11), w('root', 16, 15)], onHalf: ['magma', 'magma', 'pebble', 'pebble'] },
  { name: '地下水の川', sky: ['#14304a', '#2a6a8a'],
    tip: '「しみ」と「ほこり」の両方が来る。とくいな文具を両方つれていこう。',
    waves: [w('magma', 2, 8), w('stain', 5, 5), w('slime', 14, 13), w('root', 22, 15)], onHalf: ['magma', 'magma', 'slime', 'slime'] },
  { name: 'あつあつ岩の谷', sky: ['#5a1a14', '#b0482a'],
    tip: 'こげカス鬼も、地底の熱で元気いっぱい。足の速い敵に気をつけて。',
    waves: [w('magma', 2, 7), w('ember', 6, 8), w('pebble', 14, 11), w('bone', 24, 16)], onHalf: ['magma', 'magma', 'ember', 'ember', 'pebble'] },
  { name: 'マントルの大階段', sky: ['#3a0a0a', '#c2401c'],
    tip: '地底の主は、もうすぐそこ。すべての属性が混ざって来る。',
    waves: [w('magma', 2, 6.5), w('root', 8, 12), w('pebble', 14, 10), w('mud', 22, 14), w('leaf', 4, 4)], onHalf: ['magma', 'magma', 'root', 'pebble', 'pebble'] },
  { name: '地球のまん中', sky: ['#1a0404', '#e06a1c'],
    tip: 'マグマ大魔神は、体力が半分になるとマグマぷよを呼ぶ。文具も、ぶんちんも、ぜんぶつぎこもう。',
    talk: [['coreking', 'ゴゴゴゴ…。地球のまん中まで、なにをしに来た、小さな文房具たちよ。'], ['pencil', '地上も地中も、きれいにしに来たんだ！'], ['coreking', 'おもしろい。ならば、この熱さにたえてみよ！']],
    waves: [w('magma', 2, 7), w('pebble', 8, 11), w('root', 16, 14), w('bone', 26, 18)], onHalf: ['coreking', 'magma', 'magma', 'pebble'] }
].map((s, i) => {
  // 強さとごほうび：ステージ50（強さ3.22×3）の続きから、少しずつ上がる。ボスのステージは、まわりの敵を少し弱くしてある
  const boss = i % 5 === 4;
  return { ...s, width: 2100 + (i % 5) * 40, baseHp: 22000 + i * 1000, mag: +((GROUND_MAG[i]) * (boss ? 0.94 : 1)).toFixed(2), reward: (70 + i * 3) * (boss ? 2.2 : 1) | 0 };
}));
/* 未来編（ステージ26）から先の、敵をさらに強くする倍率（ステージ番号: 倍率）。「むずかしい」の2倍に、さらに掛ける。
   全員が第二形態（Lv10・設備Lv6）のチームで、ぎりぎり勝てる強さに合わせてある（計算で1つずつ確かめた）。
   ステージ50だけは、第三形態がないと勝てない。40と45は、もともとボスが強すぎたので、ぎりぎり勝てる所まで下げた */
const LATE = { 26: 2, 27: 2.5, 28: 2, 29: 2, 30: 2, 31: 2.5, 32: 3, 33: 2, 34: 2.5, 35: 2.5, 36: 1.5, 37: 1.25, 38: 2, 39: 1.25, 40: 0.4,
  41: 1.75, 42: 1.5, 43: 3, 44: 2, 45: 1, 46: 2, 47: 1.25, 48: 1.25, 49: 2.5, 50: 3 };
for (const n in LATE) STAGES[n - 1].late = LATE[n];
/* 第1章・第2章（ステージ1〜10）は、敵を弱くする倍率（ステージ番号: 倍率）。敵の体力・攻撃と、砦の体力に掛ける。
   はじめからいる3体（えんぴつ兵・けしごむ番・はさみ騎士）だけ、Lv1・設備なしでも、
   ペン立てをけずられずに2分くらいで楽に勝てるように、計算で1つずつ選んである（自動そうさで計測） */
const EASY = { 1: 0.45, 2: 0.4, 3: 0.35, 4: 0.35, 5: 0.15, 6: 0.2, 7: 0.18, 8: 0.18, 9: 0.12, 10: 0.08 };
for (const n in EASY) STAGES[n - 1].easy = EASY[n];

/* 章の最後のボスは、ほかの場所に出るときよりも強い。後ろの章ほど、倍率も大きくなる */
STAGES.forEach((s, i) => { if (i % 5 === 4) { const c = Math.floor(i / 5); s.king = { hp: 1.5 + c * 0.12, atk: 1.15 + c * 0.03 }; } });
addGuests(STAGES, 5, '0001000000' + '6040042280' + '0000000000' + '0000020210' + '1052020440' + '0000001020' + '2330000010');   // ボスの強さの段（ステージ1から10こずつ）

/* 机の設備：シールで強くでき、どの戦闘でもずっと効く。step は1Lvごとの伸び
   ball：設備ボールのガチャから出る、その設備専用の丸いボールの名前と色（明るい色, こい色）。
   ボール1つで、その設備のLvが1上がる。シールで上げられるのは RULES.maxUpgrade まで、ボールなら RULES.ballMax まで */
const UPGRADES = {
  rate:   { name: 'ひらめきの速さ', step: 0.08, note: 'お金にあたる「ひらめき」が、たまる速さ', ball: 'ひらめきボール', color: ['#fff1a8', '#e0a400'] },
  cook:   { name: '生産の速さ',     step: 0.05, note: '文具をもう一度呼べるまでの待ち時間', ball: '生産ボール', color: ['#c4f2cc', '#2f9a52'] },
  note:   { name: 'ノート',         step: 0.15, sub: 0.04, note: 'ひらめきの上限と、戦闘中のノートの値段', ball: 'ノートボール', color: ['#cfe3ff', '#2f66c4'] },
  weight: { name: 'ぶんちん',       step: 0.25, sub: 0.04, note: 'ぶんちんの威力と、使えるまでの待ち時間', ball: 'ぶんちんボール', color: ['#e6d4ff', '#7342c0'] }
};
const upgradeCost = lv => 5 * (lv + 1);
/* 設備の効き目に使うLv。シールで上げられる最大（Lv10）より上の、ボールで上げたぶんは、1Lvにつき RULES.ballStep だけ効く
  （そのままだと、生産の速さLv20で待ち時間が0になってしまうため） */
const upPower = lv => Math.min(lv, RULES.maxUpgrade) + Math.max(0, lv - RULES.maxUpgrade) * RULES.ballStep;

/* 戦闘用アイテム：シールで買い、戦闘中に使うと1つ減る */
const ITEMS = [
  { id: 'candy',   name: 'ひらめきキャンディ', price: 5,  key: 'Z', note: 'ひらめきが、上限の半分だけ一気にたまる。' },
  { id: 'ticket',  name: 'とっきゅう券',       price: 6,  key: 'X', note: '待ち時間がすべて0になり、15秒間は生産が3倍速い。' },
  { id: 'bandage', name: 'ばんそうこう',       price: 6,  key: 'C', note: '味方全員の体力を半分、ペン立てを3割回復する。そのあと15秒間も、1秒ごとに少しずつ回復しつづける（だれもけがをしていなくても使える）。' },
  { id: 'fixtape', name: 'しゅうせいテープ',   price: 8,  key: 'V', note: 'すべての敵を5秒止める（ボスは2秒）。' },
  { id: 'horn',    name: 'おうえんメガホン',   price: 8,  key: 'B', note: '15秒間、味方の攻撃力が1.5倍になる。' },
  { id: 'computer', name: '文房具そうさコンピューター', price: 12, key: 'N', note: 'この戦いのあいだ、文具を呼ぶのもノートもぶんちんも、自動でやってくれる。もう一度押すと、止めたり動かしたりできる（減らない）。' },
  { id: 'sniper',   name: 'ねらいうちスナイパー', price: 10, key: 'M', note: 'この戦いのあいだ、7秒ごとに、ペン立てにいちばん近い敵を撃って押し返す（ボスはダメージだけ）。' },
  { id: 'fullnote', name: 'まんたんノート',       price: 15, key: 'G', note: 'ノートが一気に最大Lvになる。ひらめきの上限も、たまる速さも最大に。' }
];

/* 管理者モードで選べる敵の強さ。ごほうびのシールも同じ倍率で増える */
const FOE_MODES = [
  { mag: 1, name: 'ふつう' }, { mag: 2, name: 'つよい' }, { mag: 5, name: 'おに' },
  { mag: 10, name: 'じごく' }, { mag: 20, name: 'あくむ' }
];

/* ゲーム全体のルール */
const RULES = {
  baseL: 95,                                 // 自分の拠点の位置（敵の拠点は右端から同じだけ内側）
  playerHp: 800, playerHpPerStage: 150,      // 自分の拠点の体力と、ステージごとの増え方
  startIdea: 120,                            // 開始時のひらめき
  ideaRate: [24, 34, 46, 60, 76, 94],        // ひらめきが1秒に増える量（ノートのLvごと）
  ideaMax:  [300, 500, 800, 1200, 1800, 2600], // ひらめきの上限（ノートのLvごと）
  noteCost: [120, 240, 420, 680, 1000],      // ノートをLvアップする値段
  lampRadius: 135, lampSpeed: 900,           // ライトの広さと動く速さ
  lampHaste: 1.4, lampSlow: 0.75,            // 光の中：味方の攻撃が速く／敵の足がおそく
  weightCd: 28, weightAtk: 130, weightFall: 0.55, // ぶんちん：再使用秒数・威力・落ちる時間
  typeBonus: 1.8,                            // とくい：ダメージの倍率
  guardRate: 0.5,                            // ガード：受けるダメージの倍率
  maxUnits: 40,                              // 同時に出せる味方の数
  teamSize: 8,                               // 編成できる文具の種類
  levelUp: 0.2, maxLevel: 10,                // 1Lvごとに体力と攻撃が20%アップ
  evoLevel: 5, evoBonus: 1.25,               // 進化するLvと、進化の強さ
  thirdLevel: 10, thirdBonus: 1.4,           // 第三形態になれるLvと、体力・攻撃の倍率
  goldAgain: 0.5,                            // ストーリーのボスをもう一度倒したとき、金のメダルが出る確率
  teacherWarn: 2.5, teacherLook: 3,          // 先生：ふりむく何秒前に知らせるか・何秒見ているか
  drawerCostL: 1000,                         // 限定確定ガチャのシールの数
  stickerCut: 5,                             // 図かんの旅と授業中ストーリーでもらえるシールを、この数で割る（端数は切り上げ。2回目からは、さらに3で割る）
  firstGift: 10,                             // はじめての勝負が終わったとき（勝っても負けても）、1回だけもらえるシール
  maxUpgrade: 10,                            // 設備をシールで上げられる最大Lv
  ballMax: 20, ballStep: 0.5,                // 設備ボールで上げられる最大Lv。Lv11から先は、1Lvにつきこの割合だけ効く
  ballCost: 20, ballCost10: 180,             // 設備ボールのガチャ：1回と10連のシール
  sniperEvery: 7, sniperAtk: 0.9,            // スナイパーが撃つ間隔(秒)と、ぶんちんとくらべた威力
  itemCd: 6, itemTime: 15, itemMax: 99,      // アイテムの再使用秒数・効く秒数・持てる数
  bandageTick: 0.04, bandageBase: 0.01,      // ばんそうこうを使ったあと、1秒ごとに回復する割合（味方の体力・ペン立て）
  speeds: [1, 2, 3, 4],                      // 戦闘の速さボタンで選べる倍速（押すたびに次へ。2人対戦はいつも1倍）
  pickRate: 0.7,                             // 属性ピックアップ中、超激レアがその属性の文具になる確率
  hardFoe: 2,                                // 敵の強さ「むずかしい」。全員の敵の体力・攻撃・砦の体力の倍率（2人対戦は別）
  bossHp: 2,                                 // ボスの体力は、さらにこの倍率
  bossNear: 300,                             // 味方が敵の砦にここまで近づくと、ボス（待ち伏せの敵）が出てくる
  adminPass: '4444'                          // 管理者モードのパスワード
};

/* 季節のイベント。months の月だけ開く。クリアすると unit が仲間になる
   foes:出る敵3種 / boss:「むずかしい」で出るボス / ease:強いボスの回だけ、敵を少し弱める倍率 */
const EVENTS = [
  { id: 'spring',  name: 'さくらの入学式',     months: [3, 4],  unit: 'sakura',  theme: 'desk',  color: '#d9729a', sky: ['#ffe3ee', '#f9bdd3'], foes: ['dust', 'yarn', 'plane'],     boss: 'dustking', story: '新しい机に、春のほこりが舞いこんだ。' },
  { id: 'may',     name: 'おりがみ兜まつり',   months: [5, 6],  unit: 'kabuto',  theme: 'floor', color: '#3c7a4c', sky: ['#d8efdc', '#a5d3b0'], foes: ['crumb', 'receipt', 'screw'],  boss: 'ring',     story: 'かざった兜をねらって、敵が攻めてくる。' },
  { id: 'summer',  name: '夏休みの大そうじ',   months: [7, 8],  unit: 'uchiwa',  theme: 'floor', color: '#2b83b8', sky: ['#bfe6fb', '#7fc3e8'], foes: ['soy', 'stain', 'gum'],        boss: 'ring',     story: 'とけたアイスのしみが広がる前に。' },
  { id: 'autumn',  name: '読書の秋',           months: [9, 11], unit: 'shiori',  theme: 'shelf', color: '#a8741d', sky: ['#f5dfae', '#dca860'], foes: ['dust', 'receipt', 'crumple'], boss: 'inkdako',  story: '読みかけの本を、紙の敵から守ろう。' },
  { id: 'october', name: 'かぼちゃの夜ふかし', months: [10],    unit: 'pumpkin', theme: 'shelf', color: '#6a3f86', sky: ['#5c3f7d', '#2f2148'], foes: ['crumb', 'yarn', 'mold'],   boss: 'dustking', story: '夜の本棚に、おばけのようなカビがもこもこ。' },
  { id: 'xmas',    name: '聖夜のラッピング',   months: [12],    unit: 'tree',    theme: 'bed',   color: '#a52f35', sky: ['#34507a', '#1d2c4d'], foes: ['yarn', 'screw', 'slipper'],   boss: 'mofudog',  ease: 0.75, story: 'プレゼントを包み終えるまで、敵を近づけるな。' },
  { id: 'newyear', name: '書きぞめ合戦',       months: [1],     unit: 'daruma',  theme: 'desk',  color: '#b8342c', sky: ['#fff0dc', '#f3c9a0'], foes: ['stain', 'band', 'crumple'],   boss: 'inkdako',  story: '今年の目標を書く紙が、しみにねらわれている。' },
  { id: 'feb',     name: 'チョコのひみつ便',   months: [2],     unit: 'choco',   theme: 'desk',  color: '#7a4a35', sky: ['#f8d9dc', '#e6a6ad'], foes: ['crumb', 'dust', 'gum'],       boss: 'ring',     story: 'かくしておいたチョコに、敵が集まってきた。' }
];
/* イベントの難しさ。up は、すでに仲間のときに上がるLv */
const EVENT_LEVELS = [
  { name: 'やさしい',   mag: 1,   baseHp: 700,  width: 1300, stickers: 8,  up: 0, hpStage: 0 },
  { name: 'ふつう',     mag: 1.7, baseHp: 3400, width: 1700, stickers: 20, up: 1, hpStage: 8 },
  { name: 'むずかしい', mag: 2.1, baseHp: 8000, width: 2000, stickers: 40, up: 2, hpStage: 16 }
];
function eventStage(ev, d) {
  const L = EVENT_LEVELS[d], [a, b, c] = ev.foes;
  return { name: ev.name, sky: ev.sky, width: L.width, baseHp: L.baseHp, mag: d === 2 ? L.mag * (ev.ease || 1) : L.mag, tip: ev.story,
    waves: [w(a, 2, 5.5 - d * 0.5), w(b, 12, 16 - d * 1.5), ...(d ? [w(c, 24, 24 - d * 2)] : [])],
    onHalf: [[a, a], [b, c, c], [ev.boss, a, a]][d], guest: d < 2 ? ev.boss : undefined };
}

/* ガチャのランク。上のランクほど値段が高く、良い文具が出やすい
   cost:1回のシール / cost10:10連のシール / sure:10連で必ず1つ出るレア度
   rate:出やすさ(%) 1=ふつう 2=レア 3=激レア 4=超激レア 6=限定 7=伝説レア（合計は100。0.002% は、2体それぞれが10万回に1回。秘伝レアはガチャには出ない） */
const GACHAS = [
  { id: 'copper', name: '銅のひきだし', cost: 10,  cost10: 90,  sure: 2, rate: { 1: 80, 2: 20 }, note: 'ふつうとレアだけが出る。シールが少なくても引ける。今いる文具のレベル上げにも。' },   // 銅は、ふつうとレアだけ（激レア・超激レア・限定・伝説レアは出ない）
  { id: 'silver', name: '銀のひきだし', cost: 30,  cost10: 270, sure: 3, rate: { 2: 70.998, 3: 25, 4: 3, 6: 1, 7: 0.002 }, note: 'レア以上しか出ない。仲間を増やしたいときに。' },
  { id: 'gold',   name: '金のひきだし', cost: 100, cost10: 900, sure: 4, rate: { 3: 86.998, 4: 10, 6: 3, 7: 0.002 }, note: '激レア以上しか出ない。超激レアや限定をねらうなら、ここ。' },
  // 虹色チケットで引く。限定と伝説レアだけ（季節に関係なく全員）。秘伝レアは出ない。イベントの割引や確率アップはない
  { id: 'rainbow', name: '虹色のひきだし', rainbow: true, cost: 1, cost10: 10, sure: 6, rate: { 6: 90, 7: 10 }, note: '虹色チケットだけで引ける（シールでは引けない）。限定か伝説レアだけが出る。' }
];
/* ガチャのイベント。上から順に見て、今日の日付に合う最初の1つが開かれる
   month:その月だけ（無ければ毎月） / from〜to:日 / up:確率の倍率 / allLimited:限定キャラが全員出る
   pick:その月の属性の超激レアが出やすい / off:10連の割引 / extra:10連のおまけ */
const GACHA_EVENTS = [
  { id: 'newyear', name: 'お正月 限定まつり', month: 1,  from: 1,  to: 7,  up: { 4: 2, 6: 2 }, allLimited: true, color: '#b8342c', text: '超激レアと限定の確率が2倍。しかも限定キャラが3体とも出る！' },
  { id: 'holy',    name: '聖夜の限定まつり',  month: 12, from: 20, to: 26, up: { 4: 2, 6: 2 }, allLimited: true, color: '#1f6b4a', text: '超激レアと限定の確率が2倍。しかも限定キャラが3体とも出る！' },
  { id: 'ultra',   name: '超激レアまつり',    from: 1,  to: 7,  up: { 4: 2 }, color: '#c2452f', text: '超激レアの確率が2倍！' },
  { id: 'pick',    name: '属性ピックアップ',  from: 8,  to: 14, pick: true,   color: '#8a3f86', text: '超激レアが出たとき、今月の属性がとくいな文具になりやすい。' },
  { id: 'sale',    name: '10連セール',        from: 15, to: 21, off: 0.3,     color: '#2b6fa8', text: '10連が、どのランクも3割引き！' },
  { id: 'extra',   name: '月末おまけデー',    from: 22, to: 31, extra: 2,     color: '#9a6a12', text: '10連を引くと、2回おまけで12回引ける！' }
];
const gachaEventOn = date => GACHA_EVENTS.find(e => (!e.month || e.month === date.getMonth() + 1) && date.getDate() >= e.from && date.getDate() <= e.to);
const pickTypeOn = date => ALL[date.getMonth() % ALL.length];         // 属性ピックアップの、その月の属性
/* 伝説レア1体ぶんの確率(%)。10万回に1回 */
const LEGEND = 0.001;
/* イベントをふくめた確率。増えたぶんは、いちばん下のランクから引く。
   legends：いま出る伝説レアの数。季節限定が加わっても、1体ごとの確率は変わらない */
function gachaRates(gacha, event, legends = UNITS.filter(u => u.drawer === 7 && !u.months && !u.course).length) {
  if (gacha.rainbow) return { ...gacha.rate };              // 虹色のひきだしは、いつも同じ確率
  const rate = { ...gacha.rate }, low = Math.min(...Object.keys(rate));
  for (const k in (event && event.up) || {}) if (rate[k]) { const add = rate[k] * (event.up[k] - 1); rate[k] += add; rate[low] -= add; }
  if (rate[7]) { const more = LEGEND * legends - rate[7]; rate[7] += more; rate[low] -= more; }   // 伝説レアが出ないひきだし（銅）には足さない
  return rate;
}

const RANK = { 8: '秘伝レア', 7: '伝説レア', 6: '限定', 5: 'イベント', 1: 'ふつう', 2: 'レア', 3: '激レア', 4: '超激レア' };

/* レベルと進化を合わせた強さの倍率 */
const powerOf = (lv, third) => (1 + RULES.levelUp * (lv - 1)) * (lv >= RULES.evoLevel ? RULES.evoBonus : 1) * (third ? RULES.thirdBonus : 1);
const levelCost = lv => lv * 2;

/* 第四形態から先。[名前, Lv10のときの体力, Lv10のときの攻撃, はなまるメダル, 金のメダル, そのほかの能力]
   ここに書いた文具は、第三形態より先の進化に、メダルのほか FORM_STICKERS 枚のシールもいる */
const FORM_STICKERS = 300;
const MORE_FORMS = {
  randcut: [
    ['超伝説神！ランドセルカッター！', 15e4, 15000, 15, 1],
    ['爆炎神！ランドセルカッター！', 300e4, 15400, 15, 1],
    ['雷鳴神！ランドセルカッター！', 5000e4, 15800, 15, 1],
    ['銀河神！ランドセルカッター！', 10e8, 16300, 15, 1],
    ['時空神！ランドセルカッター！', 200e8, 16800, 15, 1],
    ['創世神！ランドセルカッター！', 5000e8, 17300, 15, 1],
    ['究極無限神！ランドセルカッター！', 10e12, 18000, 30, 5, { lastCut: 3 }]
  ]
};
/* 「巻け！みんなで力をあわせて！」は、ランドセルカッターの同じ姿の、体力も攻撃も1.1倍 */
MORE_FORMS.nijitape = MORE_FORMS.randcut.map(([, hp, atk, medal, gold, more], i) =>
  [['超白黒神', 'ながれ星', '大銀河', '時空', '創世', 'みんなの夢', '究極無限'][i] + '！巻け！みんなで力をあわせて！', hp * 1.1, Math.round(atk * 1.1), medal, gold, ...(more ? [more] : [])]);
for (const id in MORE_FORMS) {
  const u = UNITS.find(x => x.id === id), top = powerOf(RULES.maxLevel, true);
  u.forms = [u, u, u.third];
  for (const [name, hp, atk, medal, gold, more = {}] of MORE_FORMS[id]) {
    const before = u.forms[u.forms.length - 1];
    u.forms.push({ ...u.third, ...more, name, hp: hp / top, atk: atk / top, form: u.forms.length, cost2: { medal, gold, sticker: FORM_STICKERS },
      gains: [`体力が${bigNum(before.hp * top)} → ${bigNum(hp)}`, `攻撃が${bigNum(before.atk * top)} → ${bigNum(atk)}`, ...(more.lastCut ? [`最後のボスを${more.lastCut}発で倒す`] : [])] });
  }
}
/* 第三形態の体力を、1.4倍ではなく、決まった値（Lv10のとき）にする文具。モノ消しゴムは、ランドセルカッターの最終形態の10倍 */
const THIRD_HP = { monokeshi: MORE_FORMS.randcut[MORE_FORMS.randcut.length - 1][1] * 10 };
for (const id in THIRD_HP) {
  const u = UNITS.find(x => x.id === id), top = powerOf(RULES.maxLevel, true);
  u.third.hp = THIRD_HP[id] / top; u.third.bigHp = true;
  u.third.gains.unshift(`体力が${bigNum(THIRD_HP[id])}になる`, `攻撃が${RULES.thirdBonus}倍`);
}
/* 第三形態の攻撃を、決まった値（Lv10のとき）にする文具 */
const THIRD_ATK = { sumiryu: 1e7 };
for (const id in THIRD_ATK) {
  const u = UNITS.find(x => x.id === id), top = powerOf(RULES.maxLevel, true);
  u.third.atk = THIRD_ATK[id] / top; u.third.bigHp = true;
  u.third.gains.unshift(`攻撃が${bigNum(THIRD_ATK[id])}になる`, `体力が${RULES.thirdBonus}倍`);
}
/* ヨトバリ・極：体力をうんと少なく（Lv10で YOTO_HP）、攻撃をランドセルカッターの同じ姿（第三形態「伝説神」）と同じにする。
   遠く（射程420）からの範囲攻撃はそのまま。近づかれたら、すぐやられる */
const YOTO_HP = 100;
{
  const u = UNITS.find(x => x.id === 'yotobari'), cut = UNITS.find(x => x.id === 'randcut').third, top = powerOf(RULES.maxLevel, true);
  u.third.hp = YOTO_HP / top; u.third.atk = cut.atk; u.third.bigHp = true;
  u.third.gains.unshift(`攻撃が${bigNum(cut.atk * top)}になる（ランドセルカッターの「${cut.name}」と同じ）`, `体力は${YOTO_HP}しかない（近づかれたら、すぐやられる）`);
}
/* 手下：文具が戦場で呼ぶ仲間（summon）。ガチャにも、ずかんにも、編成にも出ない。
   体力と攻撃は、呼んだ文具の今の値から決まる（summon.hp・summon.atk の倍率） */
const MINIONS = {
  miniryu: { id: 'miniryu', name: 'ちび墨龍', cost: 0, hp: 1, atk: 1, range: 150, speed: 80, interval: 1.4, windup: 0.3, kb: 1, area: true, fx: 'flame', minion: true, strong: ALL, guard: [], note: 'スミリュウが呼ぶ、ちっちゃい竜の手下。紫のほのおをはく。' }
};

/* 姿の番号：0=はじめの姿 1=第二形態 2=第三形態 3=第四形態 … 9=第十形態 */
const maxForm = u => u.forms ? u.forms.length - 1 : 2;
const formDef = (u, f) => f < 2 ? u : u.forms ? u.forms[f] : u.third;
const formName = (u, f) => f === 0 ? u.name : f === 1 ? u.evo : formDef(u, f).name;
const formLabel = f => f ? `第${'一二三四五六七八九十'[f]}形態` : 'はじめの姿';
/* その姿（第三形態から）へ進化するのに必要なもの */
const formCost = (u, f) => f > 2 ? u.forms[f].cost2 : { ...thirdCost(u), sticker: u.forms ? FORM_STICKERS : 0 };
/* 大きな数を、万・億・兆で読みやすくする */
function bigNum(n) {
  n = Math.round(n);
  if (n < 1e5) return String(n);
  let text = '';
  for (const [size, word] of [[1e12, '兆'], [1e8, '億'], [1e4, '万'], [1, '']]) { const k = Math.floor(n / size); if (k) text += k + word; n -= k * size; }
  return text;
}

if (typeof module !== 'undefined') module.exports = { addGuests, GUEST_POW, ALL, makeThird, THIRD, THIRD_COST, thirdCost, GACHAS, GACHA_EVENTS, gachaEventOn, pickTypeOn, gachaRates, SPECIAL, SPECIAL_TEXT, EVENTS, EVENT_LEVELS, eventStage, TYPES, matches, UNITS, ENEMIES, CHAPTERS, STAGES, RULES, RANK, UPGRADES, upgradeCost, upPower, ITEMS, FOE_MODES, powerOf, levelCost, MORE_FORMS, FORM_STICKERS, maxForm, formDef, formName, formLabel, formCost, bigNum, THIRD_HP, THIRD_ATK, MINIONS };
