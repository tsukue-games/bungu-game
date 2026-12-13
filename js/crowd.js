/* =====================================================================
   crowd.js … レア・激レア・超激レアを、それぞれ200体にするファイル
   「体」25種類 × 「テーマ」8種類（レア度ごと）の組み合わせで作る。
     体     … 何の文房具か。役割（壁役・突撃など）と、基本の絵を決める
     テーマ … いちご・忍者・炎など。名前・色・かざり・属性・特別な力を決める
   data.js に1体ずつ書いた文具と合わせて、ちょうど CROWD_SIZE 体になる数だけ作る。
   id は「レア度の文字＋体の文字＋テーマの番号」。記録に残るので、並び順は変えない。
   ===================================================================== */
const CROWD_SIZE = 200;

/* 役割ごとの強さ。[値段, 体力, 攻撃, 届く距離, 速さ, 攻撃の間隔, 後ずさり, 再び呼べるまで]　2=レア 3=激レア 4=超激レア */
const ROLES = {
  wall:  { say: 'かたい体で、みんなの前に立つ。', 2: [110, 560, 10, 42, 48, 1.2, 1, 5], 3: [260, 1700, 24, 45, 44, 1.3, 1, 10], 4: [620, 5000, 130, 60, 38, 1.8, 1, 22] },
  rush:  { say: '足が速く、まっ先に飛びこむ。', 2: [110, 150, 38, 45, 118, 0.9, 3, 3.2], 3: [330, 430, 108, 60, 122, 1, 3, 9], 4: [850, 1500, 270, 75, 130, 0.8, 3, 23] },
  sword: { say: '近くの敵に、重い一撃。', 2: [160, 260, 52, 50, 72, 1.1, 2, 5], 3: [380, 700, 145, 60, 60, 1.2, 2, 11], 4: [900, 1950, 340, 90, 64, 1.4, 2, 26], area: 4 },
  area:  { say: 'まとめて攻撃するのが得意。', 2: [210, 285, 36, 115, 58, 1.4, 2, 6.5], 3: [440, 600, 92, 140, 52, 1.7, 2, 12], 4: [1050, 1700, 330, 170, 46, 1.9, 2, 29], area: 2 },
  shot:  { say: '遠くから、1体をねらい撃つ。', 2: [240, 220, 62, 210, 44, 2, 2, 8], 3: [520, 430, 185, 270, 38, 2.6, 2, 14], 4: [1050, 900, 540, 380, 36, 3, 2, 30] },
  heavy: { say: '高いけれど、体力も攻撃も大きい。', 2: [330, 700, 72, 80, 46, 2, 1, 11], 3: [720, 1900, 205, 90, 42, 2.3, 1, 22], 4: [1300, 3500, 415, 120, 42, 2.2, 1, 35], area: 2 },
  help:  { say: '攻撃のたびに、近くの味方をいやす。', 2: [230, 330, 22, 150, 48, 1.9, 2, 8], 3: [430, 650, 50, 190, 46, 2, 2, 13], 4: [850, 1400, 110, 230, 46, 2.1, 2, 26], area: 2, heal: { 2: 0.03, 3: 0.05, 4: 0.09 } }
};

/* テーマ。word:名前の頭につく言葉（はじめ・第二形態・第三形態） / type:対応属性 / col:[主な色, 濃い色, うすい色]
   add:特別な力 / hat・item・back:かざり / sp:超激レアの専用効果の名前の頭 */
const THEMES = {
  2: [
    { word: ['いちごの', 'あまあまいちごの', 'いちご王国の'], type: ['fluff'], col: ['#e8475c', '#b5283e', '#ffd9de'], add: {}, hat: 'leaf', say: 'あまい香りで、元気いっぱい。' },
    { word: ['ひまわりの', '満開ひまわりの', '太陽ひまわりの'], type: ['dust'], col: ['#f6b92c', '#b97d0f', '#fff0b8'], add: {}, hat: 'flower', say: 'いつも明るいほうを向いている。' },
    { word: ['ラムネの', 'しゅわしゅわラムネの', '夏まつりラムネの'], type: ['wet'], col: ['#6cc7e8', '#3590b5', '#e1f6fd'], add: { slow: 1 }, hat: 'bubble', say: 'しゅわっとはじけて、敵の足をおそくする。' },
    { word: ['どんぐりの', '大どんぐりの', '森の主どんぐりの'], type: ['hard'], col: ['#a8703c', '#74481f', '#e8c79a'], add: {}, hat: 'acorn', say: '森で拾った、かたい木の実のかぶと。' },
    { word: ['わかばの', 'しんりょくの', '千年樹の'], type: ['paper'], col: ['#6fcfa6', '#3a9673', '#dcf7ea'], add: {}, hat: 'sprout', say: '頭の芽が、毎日すこしずつのびる。' },
    { word: ['みかんの', '完熟みかんの', '黄金みかんの'], type: ['rubber'], col: ['#f28c2e', '#b85f0f', '#ffe2bf'], add: { crit: 0.12 }, hat: 'orange', say: 'すっぱい一撃が、ときどき2倍になる。' },
    { word: ['ぶどうの', '巨峰ぶどうの', '伝説の房ぶどうの'], type: ['wet', 'dust'], col: ['#8d5fc4', '#5f3a94', '#e6d9f6'], add: {}, hat: 'grape', say: '2つの属性に強い、つぶぞろい。' },
    { word: ['ゆきだるまの', '大雪だるまの', '雪まつりの'], type: ['fluff', 'hard'], col: ['#dcebf7', '#8fb3d0', '#ffffff'], add: {}, hat: 'bucket', say: '寒い日ほど、はりきっている。' }
  ],
  3: [
    { word: ['忍者', '上忍', '影の頭領'], type: ['dust'], col: ['#7482c4', '#3a4378', '#dbe1f8'], add: { crit: 0.22 }, hat: 'band', item: 'shuriken', say: '闇にまぎれて、急所をねらう。' },
    { word: ['海賊', '大海賊', '七つの海の'], type: ['wet'], col: ['#b5483c', '#7a2b24', '#f4d9c0'], add: { coin: 1.5 }, hat: 'pirate', item: 'sabre', say: 'お宝のにおいに敏感で、ひらめきを多く持ち帰る。' },
    { word: ['騎士', '聖騎士', '円卓の'], type: ['paper'], guard: ['hard'], col: ['#8fa0b5', '#55657c', '#e6edf5'], add: {}, hat: 'helm', item: 'shield', say: 'どんなときも、盾をおろさない。' },
    { word: ['探偵', '名探偵', '伝説の名探偵'], type: ['paper', 'dust'], col: ['#a07a4a', '#6a4d2a', '#ecdcc0'], add: {}, hat: 'hunter', item: 'lens', say: '証拠をそろえて、敵を追いつめる。' },
    { word: ['シェフ', '三つ星シェフ', '世界一のシェフ'], type: ['wet'], col: ['#f2a03c', '#b86a14', '#fff1d6'], add: { slow: 1.5 }, hat: 'chef', item: 'ladle', say: '敵に熱々のスープをかけて、足をおそくする。' },
    { word: ['消防士', '消防隊長', '炎をしずめる'], type: ['rubber'], col: ['#e2533f', '#a5301f', '#ffdcd2'], add: { push: 0.2 }, hat: 'fire', item: 'hose', say: '勢いのある放水で、敵を押し返す。' },
    { word: ['魔法つかい', '大魔法つかい', '大賢者'], type: ['fluff'], col: ['#7a4fb0', '#4c2d7a', '#e5d7f5'], add: { stop: 0.6 }, hat: 'witch', item: 'wand', say: 'ふしぎな呪文で、敵の動きを止める。' },
    { word: ['宇宙飛行士', '宇宙船長', '銀河艦隊'], type: ['hard'], col: ['#4f8fc9', '#2a5f94', '#dcecf8'], add: { far: 30 }, hat: 'space', item: 'flag', say: '重力のない所できたえた、長い射程。' }
  ],
  4: [
    { word: ['ほのおの', '炎帝', '太陽神'], type: ['paper', 'fluff'], col: ['#f0582b', '#a32a12', '#ffd9a0'], add: { crit: 0.2 }, hat: 'flame', back: 'flame', sp: ['paper', '火炎'], fx: 'boom', say: '体の中で、消えない火が燃えている。' },
    { word: ['こおりの', '氷河王', '絶対零度'], type: ['wet'], col: ['#6db9e6', '#2f76ab', '#e3f5fd'], add: { stop: 0.9 }, hat: 'ice', back: 'ice', sp: ['wet', '氷結'], fx: 'shot', say: 'さわったものを、かちんと凍らせる。' },
    { word: ['いなずまの', '雷神', '天雷王'], type: ['hard'], col: ['#f2c22e', '#9c7208', '#fff6cc'], add: { crit: 0.35 }, hat: 'bolt', back: 'drum', sp: ['hard', '電光'], fx: 'beam', say: '光ったときには、もう当たっている。' },
    { word: ['ひかりの', '大天使', '天上界の'], type: ['fluff'], guard: ['wet'], col: ['#f3e6b8', '#c19f3e', '#fffdf2'], add: { slow: 2 }, hat: 'halo', back: 'wing', sp: ['fluff', '天光'], fx: 'beam', say: '夜の机を、昼のように照らす。' },
    { word: ['やみよの', '暗黒王', '冥界神'], type: ['dust', 'wet'], col: ['#8468bd', '#3a2866', '#dccbf7'], add: { push: 0.35 }, hat: 'horn', back: 'dark', sp: ['dust', '暗夜'], fx: 'boom', say: '消しゴムでも消せない、深い黒。' },
    { word: ['メカ', 'スーパーメカ', 'ギガンティックメカ'], type: ['hard', 'rubber'], col: ['#7f8fa3', '#465366', '#dfe7ef'], add: { boss: 1.4 }, hat: 'gear', back: 'gear', sp: ['rubber', '鋼鉄'], fx: 'shot', say: '歯車とばねで改造された、ボス退治の専門家。' },
    { word: ['りゅうの', '竜王', '神竜'], type: ['rubber', 'paper'], col: ['#2f9c6a', '#16603e', '#d2f2dd'], add: { crit: 0.25 }, hat: 'dragon', back: 'dragon', sp: ['rubber', '竜牙'], fx: 'boom', say: '文房具に宿った、小さな竜のたましい。' },
    { word: ['ほしぞらの', '銀河王', '大宇宙の'], type: ['dust', 'fluff'], col: ['#6478d6', '#2c3b8c', '#dde4fd'], add: { slow: 2 }, hat: 'star', back: 'orbit', sp: ['fluff', '流星'], fx: 'beam', say: 'ふたをあけると、宇宙が広がっている。' }
  ]
};
const SPARKS = [['mega', 1.8, '大撃'], ['stop', 2.5, 'しばり'], ['weak', 5, 'おどし'], ['crack', 5, 'くだき'], ['burn', 0.06, 'けずり'], ['finish', 0.3, 'とどめ'], ['drain', 0.08, 'めぐり'], ['coin', 4, 'たからさがし'], ['push', 1, 'ふきとばし'], ['reflect', 0.8, 'がえし']];

/* 体。head:頭のてっぺん / wide:手を出す位置 / draw の c は [主な色, 濃い色, うすい色] */
const oval = (g, x, y, a, b, fill, turn) => { g.beginPath(); g.ellipse(x, y, a, b, turn || 0, 0, 7); g.fillStyle = fill; g.fill(); };
const PAPER_W = '#fdfdfb', STEEL = '#cfd5dd', GOLD = '#f4c542';
const BODIES = [
  { name: 'ボールペン', role: 'shot', head: [0, -92], wide: 12, draw(g, f, [m, d, l]) { legs(g, f, -8, 6); poly(g, [[-7, -78], [7, -78], [0, -96]], STEEL); box(g, -12, -80, 24, 66, 8, m); box(g, -12, -40, 24, 26, 6, l); line(g, [[15, -76], [15, -50]], d, 4); face(g, 0, -60, 6, 'calm', 1); } },
  { name: 'ふでばこ', role: 'wall', head: [0, -54], wide: 38, draw(g, f, [m, d, l]) { legs(g, f, -8, 20); box(g, -38, -54, 76, 46, 14, m); box(g, -38, -22, 76, 14, 10, d); line(g, [[-32, -43], [32, -43]], l, 4); dot(g, 30, -43, 5, GOLD); face(g, 2, -30, 10, 'calm', 1); } },
  { name: 'ランドセル', role: 'heavy', head: [0, -74], wide: 32, draw(g, f, [m, d, l]) { legs(g, f, -8, 16); box(g, -32, -60, 64, 52, 8, d); box(g, -32, -74, 64, 46, 14, m); line(g, [[-24, -34], [24, -34]], l, 2.5); box(g, -8, -36, 16, 15, 3, GOLD); face(g, 1, -54, 10, 'calm', 1); } },
  { name: 'うわばき', role: 'rush', head: [17, -58], wide: 34, draw(g, f, [m, d]) { legs(g, f, -8, 16); poly(g, [[-36, -8], [-38, -30], [-12, -34], [2, -58], [32, -58], [35, -8]], PAPER_W); poly(g, [[-36, -8], [-38, -30], [-15, -33], [-10, -8]], m); box(g, -40, -14, 78, 10, 5, d); line(g, [[2, -54], [32, -54]], m, 5); face(g, 17, -36, 7, 'calm', 1); } },
  { name: 'リコーダー', role: 'help', head: [0, -94], wide: 11, draw(g, f, [m, d, l]) { legs(g, f, -8, 6); box(g, -10, -90, 20, 82, 7, l); box(g, -11, -94, 22, 24, 6, m); box(g, -11, -30, 22, 9, 2, m); for (const y of [-50, -42]) dot(g, 0, y, 2.6, d); face(g, 0, -62, 5, 'calm', 1); box(g, -11, -14, 22, 8, 3, d); } },
  { name: 'カスタネット', role: 'sword', head: [0, -70], wide: 29, draw(g, f, [m, d]) { legs(g, f, -8, 11); const a = f ? 4 : 0; g.beginPath(); g.arc(0, -32, 28, 0, Math.PI); g.fillStyle = d; g.fill(); g.beginPath(); g.arc(0, -41 - a, 29, Math.PI, 0); g.fillStyle = m; g.fill(); dot(g, 28, -37, 6, GOLD); dot(g, 0, -34, 5, '#e9dcc0'); face(g, 0, -55 - a, 9, 'calm', 1); } },
  { name: '三角じょうぎ', role: 'sword', head: [-28, -84], wide: 22, draw(g, f, [m, d, l]) { legs(g, f, -6, 16); poly(g, [[-36, -6], [40, -6], [-36, -90]], m); poly(g, [[-29, -14], [20, -14], [-29, -68]], l); for (let i = 0; i < 6; i++) line(g, [[-28 + i * 10, -6], [-28 + i * 10, -11]], d, 2); face(g, -12, -30, 7, 'calm', 1); } },
  { name: '分度器', role: 'area', head: [0, -54], wide: 36, draw(g, f, [m, d, l]) { legs(g, f, -6, 18); g.beginPath(); g.arc(0, -10, 44, Math.PI, 0); g.fillStyle = m; g.fill(); g.beginPath(); g.arc(0, -10, 30, Math.PI, 0); g.fillStyle = l; g.fill(); for (let i = 1; i < 9; i++) { const a = Math.PI + i * 0.349; line(g, [[Math.cos(a) * 43, -10 + Math.sin(a) * 43], [Math.cos(a) * 36, -10 + Math.sin(a) * 36]], d, 2); } box(g, -44, -12, 88, 8, 3, d); face(g, 0, -27, 9, 'calm', 1); } },
  { name: 'パレット', role: 'area', head: [0, -70], wide: 36, draw(g, f, [m, d, l]) { legs(g, f, -8, 13); oval(g, 0, -40, 38, 31, '#f3dfbd', -0.1); for (const [x, y, c] of [[-24, -52, m], [-8, -61, d], [11, -60, '#f4c542'], [26, -49, l], [-28, -35, '#3d8fd1']]) dot(g, x, y, 7, c); dot(g, 24, -24, 6, '#8a6238'); face(g, -1, -38, 9, 'calm', 1); } },
  { name: 'えのぐチューブ', role: 'area', head: [0, -74], wide: 19, draw(g, f, [m, d]) { legs(g, f, -6, 8); poly(g, [[-22, -68], [22, -68], [15, -16], [-15, -16]], PAPER_W); poly(g, [[-20, -56], [20, -56], [16, -26], [-16, -26]], m); box(g, -24, -75, 48, 9, 3, STEEL); box(g, -9, -17, 18, 11, 3, d); face(g, 0, -42, 7, 'calm', 1); } },
  { name: '虫めがね', role: 'shot', head: [0, -90], wide: 25, draw(g, f, [m, d]) { legs(g, f, -6, 6); line(g, [[0, -34], [0, -10]], d, 12); dot(g, 0, -62, 29, m); dot(g, 0, -62, 21, '#dff3fb'); line(g, [[-12, -72], [-5, -78]], '#fff', 4); face(g, 0, -62, 8, 'calm', 1); } },
  { name: 'すいとう', role: 'help', head: [0, -86], wide: 20, draw(g, f, [m, d, l]) { legs(g, f, -8, 10); line(g, [[-18, -62], [-34, -40], [-18, -18]], d, 5); box(g, -20, -68, 40, 60, 10, m); box(g, -14, -87, 28, 22, 6, l); box(g, -20, -34, 40, 9, 0, l); face(g, 1, -50, 8, 'calm', 1); } },
  { name: 'スプーン', role: 'rush', head: [0, -92], wide: 18, draw(g, f, [m, d, l]) { legs(g, f, -8, 6); line(g, [[0, -44], [0, -10]], STEEL, 10); oval(g, 0, -66, 21, 27, '#eef2f6'); oval(g, 0, -66, 16, 21, l); box(g, -9, -30, 18, 14, 4, m); line(g, [[0, -30], [0, -16]], d, 2); face(g, 0, -64, 6, 'calm', 1); } },
  { name: 'なわとび', role: 'rush', head: [0, -60], wide: 30, draw(g, f, [m, d, l]) { legs(g, f, -8, 10); for (const [a, b, c] of [[31, 25, m], [22, 17, d]]) { g.strokeStyle = c; g.lineWidth = 8; g.beginPath(); g.ellipse(0, -34, a, b, 0, 0, 7); g.stroke(); } dot(g, 0, -34, 17, l); box(g, -36, -84, 12, 36, 5, l); box(g, 24, -84, 12, 36, 5, l); line(g, [[-30, -50], [-28, -40]], m, 5); line(g, [[30, -50], [28, -40]], m, 5); face(g, 0, -35, 7, 'calm', 1); } },
  { name: '紅白ボール', role: 'rush', head: [0, -68], wide: 29, draw(g, f, [m, d]) { legs(g, f, -8, 12); dot(g, 0, -38, 31, PAPER_W); g.beginPath(); g.arc(0, -38, 31, Math.PI, 0); g.fillStyle = m; g.fill(); line(g, [[-30, -38], [30, -38]], d, 4); for (const x of [-18, 0, 18]) line(g, [[x, -42], [x, -34]], d, 2.5); face(g, 0, -24, 9, 'calm', 1); } },
  { name: 'クリアファイル', role: 'wall', head: [-4, -84], wide: 31, draw(g, f, [m, d, l]) { legs(g, f, -6, 18); box(g, 14, -92, 18, 14, 3, d); box(g, -32, -84, 64, 76, 4, l); box(g, -27, -77, 60, 70, 4, m); for (const y of [-68, -60]) line(g, [[-19, y], [22, y]], l, 3); face(g, 2, -42, 10, 'calm', 1); } },
  { name: 'ダンボール', role: 'wall', head: [0, -66], wide: 37, draw(g, f, [m, d]) { legs(g, f, -8, 20); poly(g, [[-37, -58], [-52, -76], [-12, -70], [0, -58]], '#b07f48'); poly(g, [[37, -58], [52, -76], [12, -70], [0, -58]], '#b07f48'); box(g, -37, -58, 74, 50, 2, '#cd9f68'); box(g, -7, -58, 14, 14, 0, m); box(g, 14, -22, 18, 10, 2, d); box(g, -37, -14, 74, 6, 0, m); face(g, 0, -34, 13, 'calm', 1); } },
  { name: 'トライアングル', role: 'help', head: [0, -86], wide: 24, draw(g, f, [m, d, l]) { legs(g, f, -8, 14); line(g, [[0, -74], [0, -88]], d, 3); line(g, [[-33, -14], [33, -14], [0, -74], [-33, -14]], m, 10); dot(g, 0, -33, 15, l); face(g, 0, -34, 6, 'calm', 1); } },
  { name: '名札', role: 'sword', head: [0, -64], wide: 34, draw(g, f, [m, d]) { legs(g, f, -6, 14); box(g, -11, -66, 22, 14, 4, d); box(g, -35, -56, 70, 48, 6, PAPER_W); box(g, -35, -56, 70, 16, 6, m); for (const x of [-18, 0, 18]) dot(g, x, -48, 3, PAPER_W); face(g, 0, -26, 11, 'calm', 1); } },
  { name: 'てさげ袋', role: 'heavy', head: [0, -74], wide: 33, draw(g, f, [m, d, l]) { legs(g, f, -8, 17); g.strokeStyle = d; g.lineWidth = 7; g.beginPath(); g.arc(0, -56, 17, Math.PI, 0); g.stroke(); box(g, -34, -58, 68, 50, 6, m); for (const x of [-26, 26]) line(g, [[x, -55], [x, -11]], l, 5); box(g, -15, -26, 30, 16, 3, d); face(g, 0, -40, 10, 'calm', 1); } },
  { name: 'ほうき', role: 'area', head: [0, -94], wide: 17, draw(g, f, [m, d]) { legs(g, f, -6, 12); line(g, [[0, -48], [0, -92]], d, 9); poly(g, [[-14, -42], [14, -42], [29, -6], [-29, -6]], '#e6bf70'); for (const x of [-18, -6, 6, 18]) line(g, [[x * 0.6, -34], [x * 1.3, -9]], '#b98b42', 2); box(g, -17, -50, 34, 14, 4, m); face(g, 0, -24, 8, 'calm', 1); } },
  { name: 'タンバリン', role: 'area', head: [0, -72], wide: 31, draw(g, f, [m, d]) { legs(g, f, -6, 12); dot(g, 0, -40, 33, m); for (let i = 0; i < 6; i++) { const a = i * 1.047 + (f ? 0.2 : 0); dot(g, Math.cos(a) * 28, -40 + Math.sin(a) * 28, 6, GOLD); } dot(g, 0, -40, 23, '#fff6df'); g.strokeStyle = d; g.lineWidth = 2.5; g.beginPath(); g.arc(0, -40, 23, 0, 7); g.stroke(); face(g, 0, -40, 9, 'calm', 1); } },
  { name: '給食トレー', role: 'wall', head: [0, -64], wide: 40, draw(g, f, [m, d, l]) { legs(g, f, -8, 22); box(g, -41, -64, 82, 56, 9, d); box(g, -37, -60, 74, 48, 7, m); dot(g, -20, -46, 12, PAPER_W); dot(g, -20, -46, 8, '#f0a04a'); box(g, 2, -57, 30, 19, 5, l); dot(g, 17, -48, 6, '#7fc06a'); face(g, 0, -27, 11, 'calm', 1); } },
  { name: 'けんばんハーモニカ', role: 'heavy', head: [-4, -58], wide: 42, draw(g, f, [m, d, l]) { legs(g, f, -8, 24); line(g, [[40, -46], [54, -50], [58, -66]], l, 7); box(g, -44, -58, 88, 50, 7, m); box(g, -38, -30, 76, 20, 2, PAPER_W); for (let i = 1; i < 8; i++) line(g, [[-38 + i * 9.5, -29], [-38 + i * 9.5, -11]], STEEL, 1.5); for (const i of [1, 2, 4, 5, 6]) box(g, -41 + i * 9.5, -30, 6, 11, 1, INK); face(g, 0, -44, 11, 'calm', 1); line(g, [[-38, -33], [38, -33]], d, 3); } },
  { name: 'ビーカー', role: 'shot', head: [0, -74], wide: 25, draw(g, f, [m, d]) { legs(g, f, -6, 12); poly(g, [[-25, -72], [25, -72], [27, -8], [-27, -8]], '#e4f3f9'); poly(g, [[-26, -46], [26, -46], [27, -8], [-27, -8]], m); line(g, [[-29, -73], [29, -73]], '#b9d5e2', 5); for (const y of [-64, -56]) line(g, [[14, y], [22, y]], d, 2.5); dot(g, -12, -56, 4, m); dot(g, 2, -62 + (f ? 3 : 0), 3, m); face(g, 0, -28, 9, 'calm', 1); } }
];

/* 頭のかざりの高さ。進化のしるしを、その上にのせるために使う */
const HAT_TOP = { leaf: 12, flower: 28, bubble: 28, acorn: 18, sprout: 18, orange: 18, grape: 28, bucket: 20, band: 4, pirate: 24, helm: 20, hunter: 17, chef: 34, fire: 18, witch: 38, space: 17, flame: 30, ice: 30, bolt: 22, halo: 20, horn: 18, gear: 30, dragon: 26, star: 30 };
/* 頭のかざり。(0,0) が頭のてっぺん */
const HATS = {
  leaf(g) { for (const [x, y, a] of [[-12, 0, 0.5], [12, 0, -0.5], [-5, -5, 1], [6, -5, -1]]) oval(g, x, y, 11, 5, '#4ba35a', a); line(g, [[0, 0], [3, -13]], '#3b8549', 5); },
  flower(g) { for (let i = 0; i < 10; i++) { const a = i * 0.628; oval(g, Math.cos(a) * 14, -14 + Math.sin(a) * 14, 8, 5, '#ffd23e', a); } dot(g, 0, -14, 9, '#7a4a20'); },
  bubble(g) { for (const [x, y, r] of [[-10, -8, 8], [8, -12, 10], [-2, -26, 6]]) { dot(g, x, y, r, '#bfe9f7'); dot(g, x - r * 0.3, y - r * 0.3, r * 0.3, '#fff'); } },
  acorn(g) { g.beginPath(); g.ellipse(0, 2, 24, 16, 0, Math.PI, 0); g.fillStyle = '#7a4f28'; g.fill(); for (const x of [-12, 0, 12]) line(g, [[x - 4, -2], [x + 4, -9]], '#a3713f', 2); line(g, [[0, -13], [3, -21]], '#7a4f28', 5); },
  sprout(g) { line(g, [[0, 2], [0, -12]], '#3f8f52', 4); oval(g, -10, -16, 11, 6, '#63bd6e', 0.4); oval(g, 10, -16, 11, 6, '#63bd6e', -0.4); },
  orange(g) { g.beginPath(); g.arc(0, 2, 20, Math.PI, 0); g.fillStyle = '#f28c2e'; g.fill(); g.beginPath(); g.arc(0, 2, 16, Math.PI, 0); g.fillStyle = '#ffd28a'; g.fill(); for (const a of [-0.9, 0, 0.9]) line(g, [[0, 1], [Math.sin(a) * 14, 1 - Math.cos(a) * 14]], '#f28c2e', 2); },
  grape(g) { for (const [x, y] of [[-12, -4], [0, -4], [12, -4], [-6, -14], [6, -14], [0, -23]]) { dot(g, x, y, 7, '#7a4bb5'); dot(g, x - 2, y - 2, 2, '#d8c4f2'); } },
  bucket(g) { poly(g, [[-16, 3], [16, 3], [11, -20], [-11, -20]], '#d8493a'); line(g, [[-18, 3], [18, 3]], '#a5301f', 5); },
  band(g) { line(g, [[-22, 9], [22, 9]], '#2b3159', 9); box(g, -11, 3, 22, 12, 3, STEEL); line(g, [[-22, 9], [-38, 2], [-46, 8]], '#e2533f', 5); line(g, [[-22, 9], [-36, 14]], '#e2533f', 5); },
  pirate(g) { g.beginPath(); g.moveTo(-32, 4); g.quadraticCurveTo(-18, -30, 0, -20); g.quadraticCurveTo(18, -30, 32, 4); g.quadraticCurveTo(0, -8, -32, 4); g.fillStyle = INK; g.fill(); dot(g, 0, -11, 5, '#fff'); line(g, [[-7, -4], [7, -8]], '#fff', 2.5); },
  helm(g) { g.beginPath(); g.arc(0, 6, 21, Math.PI, 0); g.fillStyle = '#b8c4d2'; g.fill(); line(g, [[-22, 6], [22, 6]], '#7d8b9c', 5); line(g, [[0, -14], [-6, -28], [-22, -28]], '#e2533f', 8); },
  hunter(g) { g.beginPath(); g.arc(0, 4, 19, Math.PI, 0); g.fillStyle = '#b08a52'; g.fill(); line(g, [[-30, 5], [30, 5]], '#8a6638', 6); line(g, [[-8, -12], [-8, 2]], '#8a6638', 2); line(g, [[8, -12], [8, 2]], '#8a6638', 2); dot(g, 0, -15, 4, '#8a6638'); },
  chef(g) { for (const [x, y, r] of [[-12, -18, 11], [12, -18, 11], [0, -24, 12]]) dot(g, x, y, r, '#fff'); box(g, -15, -15, 30, 17, 2, '#fff'); line(g, [[-15, 0], [15, 0]], '#d5dbe4', 3); },
  fire(g) { g.beginPath(); g.arc(0, 4, 21, Math.PI, 0); g.fillStyle = '#d8342c'; g.fill(); line(g, [[-29, 5], [27, 5]], '#a5301f', 6); poly(g, [[-6, -2], [6, -2], [7, -11], [0, -16], [-7, -11]], GOLD); },
  witch(g) { oval(g, 0, 2, 32, 6, '#3c2560'); poly(g, [[-18, 0], [18, 0], [8, -28], [16, -42], [-4, -32]], '#4c2d7a'); line(g, [[-16, -4], [15, -4]], GOLD, 5); },
  space(g) { g.beginPath(); g.arc(0, 10, 25, Math.PI, 0); g.fillStyle = '#f4f7fa'; g.fill(); g.beginPath(); g.arc(0, 9, 17, Math.PI, 0); g.fillStyle = '#7fd0f0'; g.fill(); line(g, [[17, -10], [22, -24]], '#8896a5', 3); dot(g, 22, -26, 4, '#e2533f'); },
  flame(g) { for (const [x, h] of [[-13, 20], [0, 34], [13, 20]]) for (const [c, k] of [['#e2432b', 1], ['#ffc23e', 0.55]]) { g.beginPath(); g.moveTo(x - 9 * k, 3); g.quadraticCurveTo(x - 10 * k, -h * k * 0.5, x + 2, -h * k); g.quadraticCurveTo(x + 11 * k, -h * k * 0.4, x + 9 * k, 3); g.fillStyle = c; g.fill(); } },
  ice(g) { for (const [x, h, w] of [[-14, 20, 7], [0, 32, 9], [14, 20, 7]]) { poly(g, [[x - w, 2], [x - w * 0.8, -h * 0.6], [x, -h], [x + w * 0.8, -h * 0.6], [x + w, 2]], '#9fdcf6'); poly(g, [[x, -h], [x + w * 0.8, -h * 0.6], [x + w, 2], [x, 2]], '#5aaede'); } },
  bolt(g) { for (const [x, s] of [[-12, -1], [12, 1]]) poly(g, [[x, 2], [x + s * 12, -14], [x + s * 4, -14], [x + s * 14, -32], [x - s * 6, -11], [x + s * 2, -11]], '#ffe03e'); },
  halo(g) { g.strokeStyle = '#f7cf4a'; g.lineWidth = 6; g.beginPath(); g.ellipse(0, -13, 22, 7, 0, 0, 7); g.stroke(); },
  horn(g) { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 6, 4); g.quadraticCurveTo(s * 14, -14, s * 30, -26); g.quadraticCurveTo(s * 30, -6, s * 20, 6); g.fillStyle = '#2a1d47'; g.fill(); } dot(g, 0, -4, 7, '#d8b8ff'); dot(g, 3, -6, 6, '#2a1d47'); },
  gear(g) { for (let i = 0; i < 8; i++) { const a = i * 0.785; line(g, [[0, -14], [Math.cos(a) * 16, -14 + Math.sin(a) * 16]], '#e09a2c', 6); } dot(g, 0, -14, 11, '#e09a2c'); dot(g, 0, -14, 5, '#465366'); },
  dragon(g) { for (const s of [-1, 1]) line(g, [[s * 8, 2], [s * 15, -14], [s * 12, -26]], '#f1e3b4', 7); for (const x of [-7, 2, 11]) poly(g, [[x - 6, 3], [x + 5, 3], [x - 3, -12]], '#e2533f'); },
  star(g) { g.strokeStyle = '#ffd95a'; g.lineWidth = 3.5; g.beginPath(); g.ellipse(0, -15, 25, 8, -0.3, 0, 7); g.stroke(); const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 15, t = i / 10 * 6.283 - 1.571; p.push([Math.cos(t) * r, -15 + Math.sin(t) * r]); } poly(g, p, '#fff3a8'); }
};
/* 手に持つ物。(0,0) が手の位置 */
const ITEMS_HELD = {
  shuriken(g) { for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.4; poly(g, [[8 + Math.cos(a) * 17, -6 + Math.sin(a) * 17], [8 + Math.cos(a + 0.785) * 6, -6 + Math.sin(a + 0.785) * 6], [8, -6], [8 + Math.cos(a - 0.785) * 6, -6 + Math.sin(a - 0.785) * 6]], '#8794a8'); } dot(g, 8, -6, 3, INK); },
  sabre(g) { g.strokeStyle = '#dfe5ea'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(6, -2); g.quadraticCurveTo(30, -12, 26, -38); g.stroke(); line(g, [[0, -8], [12, 4]], GOLD, 5); },
  shield(g) { poly(g, [[-4, -20], [22, -20], [22, 0], [9, 14], [-4, 0]], '#3d6fb0'); line(g, [[9, -18], [9, 8]], '#fff', 4); line(g, [[-2, -8], [20, -8]], '#fff', 4); },
  lens(g) { line(g, [[2, 2], [10, -8]], '#6a4d2a', 6); dot(g, 17, -16, 13, '#6a4d2a'); dot(g, 17, -16, 9, '#dff3fb'); },
  ladle(g) { line(g, [[2, 2], [12, -26]], STEEL, 5); g.beginPath(); g.arc(19, -26, 11, 0, Math.PI); g.fillStyle = STEEL; g.fill(); dot(g, 19, -28, 5, '#f08a24'); },
  hose(g) { line(g, [[0, 0], [16, -8]], '#e2533f', 8); line(g, [[18, -9], [24, -12]], GOLD, 7); for (const [x, y] of [[33, -18], [38, -10], [42, -22]]) dot(g, x, y, 4, '#7fc9ee'); },
  wand(g) { line(g, [[0, 2], [14, -22]], '#8a5a34', 5); const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 12, t = i / 10 * 6.283 - 1.571; p.push([17 + Math.cos(t) * r, -28 + Math.sin(t) * r]); } poly(g, p, '#ffd84d'); },
  flag(g) { line(g, [[4, 6], [4, -40]], '#8896a5', 4); poly(g, [[6, -40], [30, -33], [6, -24]], '#e2533f'); dot(g, 13, -32, 3, '#fff'); }
};
/* 超激レアの背中。y は体のまん中 */
const BACKS = {
  flame(g, y) { for (let i = 0; i < 9; i++) { const a = Math.PI + i * 0.393, r = 46 + (i % 2) * 20; poly(g, [[Math.cos(a - 0.22) * 30, y + Math.sin(a - 0.22) * 30], [Math.cos(a) * r, y + Math.sin(a) * r], [Math.cos(a + 0.22) * 30, y + Math.sin(a + 0.22) * 30]], i % 2 ? '#f0582b' : '#ffb53e'); } },
  ice(g, y) { for (const [x, h, t] of [[-40, 46, -0.5], [-22, 62, -0.25], [22, 62, 0.25], [40, 46, 0.5]]) { g.save(); g.translate(x, y + 24); g.rotate(t); poly(g, [[-9, 0], [-8, -h * 0.7], [0, -h], [8, -h * 0.7], [9, 0]], '#c5ecfb'); poly(g, [[0, -h], [8, -h * 0.7], [9, 0], [0, 0]], '#7cc4ea'); g.restore(); } },
  drum(g, y) { g.strokeStyle = '#8a6238'; g.lineWidth = 4; g.beginPath(); g.arc(0, y, 50, Math.PI * 0.95, Math.PI * 2.05); g.stroke(); for (let i = 0; i < 5; i++) { const a = Math.PI + i * 0.785; dot(g, Math.cos(a) * 50, y + Math.sin(a) * 50, 12, '#e2533f'); dot(g, Math.cos(a) * 50, y + Math.sin(a) * 50, 8, '#fff3c9'); } },
  wing(g, y) { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) oval(g, s * (40 - i * 3), y - 16 + i * 14, 28 - i * 5, 9, i % 2 ? '#e8eefb' : '#ffffff', s * (-0.6 + i * 0.35)); },
  dark(g, y) { g.globalAlpha = 0.9; for (const s of [-1, 1]) poly(g, [[s * 12, y - 10], [s * 44, y - 44], [s * 62, y - 10], [s * 50, y - 12], [s * 48, y + 10], [s * 36, y], [s * 28, y + 20], [s * 12, y + 14]], '#33245a'); g.globalAlpha = 1; },
  gear(g, y) { for (const [x, dy, r] of [[-38, -18, 20], [40, -4, 17]]) { for (let i = 0; i < 8; i++) { const a = i * 0.785; line(g, [[x, y + dy], [x + Math.cos(a) * r, y + dy + Math.sin(a) * r]], '#8c6a3a', 8); } dot(g, x, y + dy, r * 0.75, '#b98b4a'); dot(g, x, y + dy, r * 0.32, '#465366'); } },
  dragon(g, y) { for (const s of [-1, 1]) { poly(g, [[s * 10, y - 6], [s * 36, y - 46], [s * 66, y - 34], [s * 56, y - 14], [s * 48, y - 18], [s * 42, y + 4], [s * 32, y - 4], [s * 24, y + 16]], '#e2733f'); line(g, [[s * 12, y - 4], [s * 36, y - 46], [s * 66, y - 34]], '#16603e', 5); } },
  orbit(g, y) { g.strokeStyle = '#8fa4f5'; g.lineWidth = 4; for (const t of [-0.45, 0.45]) { g.beginPath(); g.ellipse(0, y, 62, 22, t, 0, 7); g.stroke(); } dot(g, -54, y - 24, 8, '#ffb35c'); dot(g, 52, y - 26, 6, '#8fe3f5'); dot(g, 46, y + 26, 7, '#f39ad0'); }
};

/* ---------- 組み合わせて、UNITS に加える ---------- */
for (const rank of [2, 3, 4]) {
  let left = CROWD_SIZE - UNITS.filter(u => u.drawer === rank).length;
  THEMES[rank].forEach((T, ti) => BODIES.forEach((B, bi) => {
    if (left-- <= 0) return;
    const R = ROLES[B.role], mix = (bi * 7 + ti * 5) % 9 - 4, k = 1 + mix * 0.02;            // mix：同じ役割でも、少しずつ個性をつける
    const [cost, hp, atk, range, speed, interval, kb, cd] = R[rank], id = { 2: 'r', 3: 's', 4: 'u' }[rank] + String.fromCharCode(97 + bi) + (ti + 1);
    const five = v => Math.round(v / 5) * 5, { far, boss, ...add } = T.add;
    const u = { id, crowd: true, name: T.word[0] + B.name, evo: T.word[1] + B.name, cost: five(cost * (1 + (Math.abs(mix) - 2) * 0.01)), hp: five(hp * k), atk: Math.max(1, Math.round(atk * (2 - k))), range: range + (far || 0), speed, interval, windup: Math.round(Math.min(0.5, interval * 0.25) * 100) / 100, kb, cd, drawer: rank,
      note: T.say + R.say, strong: B.role === 'wall' ? [] : [...T.type], guard: B.role === 'wall' ? [...T.type] : [...(T.guard || (B.role === 'heavy' ? T.type.slice(0, 1) : []))], ...add };
    if (R.area && rank >= R.area) u.area = true;
    if (R.heal) u.heal = R.heal[rank];
    if (boss) u.bossKill = boss;
    if (rank === 4) {
      const [kind, value, name] = SPARKS[(bi + ti * 3) % SPARKS.length];
      u.special = { type: T.sp[0], kind, value, name: T.sp[1] + name };
      if (['shot', 'area', 'heavy'].includes(B.role)) u.fx = T.fx;
    }
    // 第三形態：役割に合う力を2つ。もう持っている力なら、もっと強くする
    const up = (key, base, max) => [key, u[key] ? Math.min(max, Math.round(u[key] * 1.6 * 100) / 100) : base], other = ALL.find((t, i) => i >= (bi + ti) % 6 && !u.strong.includes(t) && !u.guard.includes(t)) || ALL.find(t => !u.strong.includes(t) && !u.guard.includes(t));
    const gifts = { wall: [['guard', [other]], up('push', 0.25, 0.8)], rush: [up('crit', 0.25, 0.6), ['run', 1.15]], sword: [up('crit', 0.25, 0.6), ['strong', [other]]], area: [up('slow', 2, 4), ['strong', [other]]], shot: [['reach', 50], up('crit', 0.25, 0.6)], heavy: [up('stop', 0.8, 1.6), up('push', 0.3, 0.8)], help: [up('heal', 0.05, 0.16), up('slow', 2, 4)] }[B.role];
    makeThird(u, [T.word[2] + B.name, Object.fromEntries(gifts)]);
    UNITS.push(u);
    if (typeof DRAW === 'undefined') return;             // ルールの計算だけに使うときは、絵はいらない
    const [hx, hy] = B.head;
    DRAW[id] = (g, f) => {
      if (T.back) BACKS[T.back](g, hy * 0.55);
      if (T.item) { line(g, [[B.wide - 4, -30], [B.wide + 6, -34]], INK, 4); }
      B.draw(g, f, T.col);
      if (T.item) { g.save(); g.translate(B.wide + 6, -34); ITEMS_HELD[T.item](g); g.restore(); }
      g.save(); g.translate(hx, hy); HATS[T.hat](g); g.restore();
    };
    // 進化のしるしは、頭のかざりの上にのせる
    EVO[id] = [hx, hy - HAT_TOP[T.hat], ['crown', 'star', 'plume'][(bi + ti) % 3]];
  }));
}
