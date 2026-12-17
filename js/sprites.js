/* =====================================================================
   sprites.js … キャラクターの絵
   画像ファイルは使わず、図形を組み合わせてプログラムで描いている。
   足もとの中心が (0,0)、上がマイナス。f は足の動き（0 か 1）。
   最後に白いふちを付けて「シール」のような見た目にする。
   ===================================================================== */

const INK = '#2c2a3a';

function poly(g, pts, fill) {
  g.beginPath();
  pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
  g.closePath(); g.fillStyle = fill; g.fill();
}
function box(g, x, y, w, h, r, fill) {
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill();
}
function dot(g, x, y, r, fill) {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill();
}
function line(g, pts, color, w) {
  g.beginPath();
  pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
  g.strokeStyle = color; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke();
}
/* 2つの姿のあいだ。f が 0 なら a、1 なら b、0.5 ならちょうど真ん中（浮いているキャラを、なめらかに動かすため） */
const mix = (f, a, b) => a + (b - a) * f;
/* もともと浮いているキャラと、戦場で地面から上げる高さ。ゆっくり上下にただよい、2コマの切りかえではなく、少しずつ形が変わる。
   神（雷神・大神・さばきの神）は入れない */
const FLOAT = { yotobari: 16, sumiryu: 14, miniryu: 34, drone: 8, feather: 16, seraph: 14, receipt: 16, nemuke: 14, virus: 16, datakumo: 12, plane: 18 };
const FLOAT_STEPS = 6;                                // 形の変わり方の細かさ（コマの数）
function legs(g, f, y, spread) {
  const a = f ? 5 : -5;
  line(g, [[-spread, y], [-spread - a, 0], [-spread - a + 6, 0]], INK, 4);
  line(g, [[spread, y], [spread + a, 0], [spread + a + 6, 0]], INK, 4);
}
/* 顔。mood: 'calm' ふつう / 'angry' おこり */
function face(g, x, y, gap, mood, dir) {
  dot(g, x - gap, y, 3, INK); dot(g, x + gap, y, 3, INK);
  if (mood === 'angry') {
    line(g, [[x - gap - 5, y - 8], [x - gap + 4, y - 5]], INK, 2.5);
    line(g, [[x + gap + 5, y - 8], [x + gap - 4, y - 5]], INK, 2.5);
    line(g, [[x - 4, y + 8], [x, y + 6], [x + 4, y + 8]], INK, 2.5);
  } else {
    line(g, [[x - 3 + dir, y + 6], [x + dir, y + 8], [x + 3 + dir, y + 6]], INK, 2.5);
  }
}

/* ---------- 破壊の神の絵 ----------
   look：'god' ふつう / 'rebel' 反乱した破壊神。xmas を付けると、クリスマスの衣装になる */
const GOD_LOOK = {
  god: { halo: ['#f4c542', '#fff3c4'], cloud: ['#4a4468', '#6a6390'], body: ['#2a2140', '#4b3a78', '#6a55a3'], trim: '#f4c542', eye: '#ff4a3a', bolt: '#ffe14a', beard: ['#fffdf6', '#ffd9d2', '#d6ecff', '#fff1a8', '#d8f3df'] },
  rebel: { halo: ['#ff4a2a', '#2a0610'], cloud: ['#2a0c18', '#5c1526'], body: ['#14060e', '#3a0d1c', '#7a1a30'], trim: '#ff7a2e', eye: '#ffe14a', bolt: '#ff3a2a', beard: ['#fff4e0', '#ffb08a', '#ff7a5a', '#ffe0a0', '#e8d6ff'] },
  godX: { halo: ['#ffd84d', '#fffbe0'], cloud: ['#a9c6e4', '#f4faff'], body: ['#7d1420', '#c9303c', '#ea6670'], trim: '#fffdf6', eye: '#ffe14a', bolt: '#ffe14a', beard: ['#ffffff', '#f2f7ff', '#e3eefb', '#ffffff', '#f2f7ff'] },
  rebelX: { halo: ['#39c27a', '#0c2a1c'], cloud: ['#7c9cc4', '#dcebfb'], body: ['#22060c', '#7a1222', '#b3263a'], trim: '#fffdf6', eye: '#ffe14a', bolt: '#7dffb0', beard: ['#ffffff', '#ffe3dc', '#e3f7ea', '#ffffff', '#fff1c4'] }
};
function drawGod(g, f, look, xmas) {
  const a = f ? 3 : -3, L = GOD_LOOK[look + (xmas ? 'X' : '')], rebel = look === 'rebel'; g.save(); g.translate(0, -21); g.scale(0.87, 0.87);
  if (rebel) for (const d of [-1, 1]) {                // 破りすてた決まりの紙でできた、黒い翼
    [[118, -176, 92, -112], [124, -138, 90, -84], [120, -98, 82, -60]].forEach(([x, y, x2, y2], i) => { poly(g, [[d * 34, -116 + i * 14], [d * 62, y + 18], [d * x, y - a * d], [d * (x2 + 10), y + 26], [d * x2, y2], [d * 40, -82 + i * 10]], xmas ? ['#0f3d26', '#17603b', '#0f3d26'][i] : ['#1a0a14', '#42101f', '#1a0a14'][i]); line(g, [[d * 44, -104 + i * 12], [d * (x - 8), y + 6 - a * d]], xmas ? '#39c27a' : '#ff4a2a', 2.5); });
    if (xmas) for (const [x, y, c] of [[70, -150, '#ffe14a'], [96, -150, '#ff6a5a'], [104, -112, '#7fd0ff'], [84, -116, '#ffe14a']]) dot(g, d * x, y, 5, c);
  }
  if (rebel) {                                         // 割れた後光
    for (let i = 0; i < 16; i++) { if (i === 10 || i === 13) continue; const t = i / 16 * 6.283 + 0.06, r = i % 2 ? 54 : 68; poly(g, [[Math.cos(t - 0.13) * 42, -122 + Math.sin(t - 0.13) * 42], [Math.cos(t) * r, -122 + Math.sin(t) * r], [Math.cos(t + 0.13) * 42, -122 + Math.sin(t + 0.13) * 42]], L.halo[0]); }
    dot(g, 0, -122, 45, L.halo[0]); dot(g, 0, -122, 38, L.halo[1]);
  } else {
    for (let i = 0; i < 16; i++) { const t = i / 16 * 6.283, r = i % 2 ? 50 : 62; poly(g, [[Math.cos(t - 0.16) * 40, -122 + Math.sin(t - 0.16) * 40], [Math.cos(t) * r, -122 + Math.sin(t) * r], [Math.cos(t + 0.16) * 40, -122 + Math.sin(t + 0.16) * 40]], L.halo[0]); }   // 後光
    dot(g, 0, -122, 44, L.halo[0]); dot(g, 0, -122, 37, L.halo[1]);
  }
  if (rebel && !xmas) for (const [x, h] of [[-78, 40], [-54, 56], [-26, 46], [28, 46], [54, 58], [80, 40]]) { poly(g, [[x - 15, -18], [x + a * 1.5, -18 - h], [x + 15, -18]], '#ff5a1f'); poly(g, [[x - 8, -18], [x + a, -18 - h * 0.6], [x + 8, -18]], '#ffc93d'); }   // 足もとの炎
  for (const [x, y, r, c] of [[-62, -30, 24, 0], [60, -30, 24, 0], [-34, -20, 26, 0], [34, -20, 26, 0], [0, -16, 26, 0], [-66, -38, 18, 1], [64, -38, 18, 1], [-36, -30, 20, 1], [34, -30, 20, 1]]) dot(g, x, y, r, L.cloud[c]);   // 雷雲（クリスマスは雪の雲）
  for (const [x, y] of [[-46, -8], [40, -10]]) poly(g, [[x, y], [x + 10, y], [x + 4, y + 12], [x + 12, y + 12], [x - 4, y + 32], [x + 1, y + 17], [x - 7, y + 17]], L.bolt);
  if (!xmas) { poly(g, [[-26, -126], [-20, -170 + a], [22, -174 + a], [26, -126]], '#fffdf6'); line(g, [[-12, -158 + a], [14, -160 + a]], '#b9c3d6', 3); line(g, [[-14, -146 + a], [16, -148 + a]], '#b9c3d6', 3); if (rebel) { line(g, [[-14, -166 + a], [16, -138 + a]], '#d8263a', 5); line(g, [[15, -168 + a], [-15, -138 + a]], '#d8263a', 5); } else poly(g, [[-8, -140 + a], [0, -134 + a], [12, -144 + a]], '#e2533f'); }   // 投入口に入っていく紙
  box(g, -52, -128, 104, 82, 14, L.body[0]); box(g, -52, -128, 104, 74, 14, L.body[1]); box(g, -52, -128, 18, 74, 12, L.body[2]); box(g, -58, -134, 116, 18, 8, L.body[0]); box(g, -58, -136, 116, 16, 8, L.trim); box(g, -32, -131, 64, 6, 3, INK);   // 本体と投入口
  for (const d of [-1, 1]) {                           // つのと、つり上がった光る目
    if (rebel) poly(g, [[d * 40, -134], [d * 58, -134], [d * 90, -158], [d * 88, -186], [d * 74, -150], [d * 60, -122]], xmas ? '#ffd84d' : L.trim); else poly(g, [[d * 40, -134], [d * 56, -134], [d * 72, -166], [d * 66, -138], [d * 58, -122]], '#f4c542');
    poly(g, [[d * 8, -94], [d * 36, -108], [d * 34, -92], [d * 14, -86]], L.eye); dot(g, d * 22, -95, 4, rebel ? '#b3261e' : '#fff6c9'); line(g, [[d * 6, -100], [d * 38, -114]], INK, 5);
  }
  if (rebel) { poly(g, [[0, -118], [7, -108], [0, -97], [-7, -108]], '#ff5a3a'); dot(g, 0, -108, 3, '#fff6c9'); line(g, [[40, -84], [47, -70], [42, -60]], L.trim, 3); line(g, [[-46, -112], [-40, -100], [-45, -90]], L.trim, 3); }   // ひたいの第三の目と、体のひび
  box(g, -38, -80, 76, 20, 6, '#14101f'); for (let x = -34; x < 34; x += 12) { poly(g, [[x, -80], [x + 10, -80], [x + 5, -71]], '#e8edf6'); poly(g, [[x + 2, -60], [x + 12, -60], [x + 7, -68]], '#aeb8cc'); }   // 刃の口
  [0, 1, 0, 2, 0, 3, 0, 4, 0].forEach((c, i) => { const x = -34 + i * 8.4, h = 26 + (4 - Math.abs(i - 4)) * 7, w = i % 2 ? a : -a; poly(g, [[x, -64], [x + 6, -64], [x + 6 + w, -64 + h * 0.55], [x + 5 - w, -64 + h], [x - 1 - w, -64 + h], [x + w, -64 + h * 0.55]], L.beard[c]); });   // 紙くずのひげ
  for (const d of [-1, 1]) { line(g, [[d * 50, -84], [d * 74, -78], [d * 84, -98 + a * d]], L.body[0], 13); line(g, [[d * 50, -84], [d * 74, -78], [d * 84, -98 + a * d]], L.body[2], 8); if (xmas) line(g, [[d * 78, -90 + a * d], [d * 88, -88 + a * d]], '#fffdf6', 8); dot(g, d * 84, -100 + a * d, 10, xmas ? '#2f9d62' : L.trim); if (rebel) { g.strokeStyle = '#aeb8cc'; g.lineWidth = 3; for (const k of [0, 1]) { g.beginPath(); g.ellipse(d * (80 + k * 4), -80 + k * 9 + a * d, 4, 6, 0, 0, 7); g.stroke(); } } }
  const bolt = (x, y) => poly(g, [[x - 7, y - 50], [x + 9, y - 50], [x, y - 26], [x + 12, y - 26], [x - 13, y + 16], [x - 6, y - 14], [x - 18, y - 14]], L.bolt);
  bolt(91, -100 - a); if (rebel) bolt(-84, -100 + a);   // 手に持ついなずま
  if (xmas) {                                          // サンタ帽と、つえのあめ
    g.fillStyle = L.body[1]; g.beginPath(); g.moveTo(-42, -136); g.quadraticCurveTo(-30, -186, 18, -190); g.quadraticCurveTo(52, -186, 64, -156 + a); g.quadraticCurveTo(46, -168, 36, -160); g.lineTo(42, -136); g.closePath(); g.fill(); line(g, [[-26, -150], [-12, -174]], L.body[2], 6); box(g, -50, -146, 100, 17, 8, '#fffdf6'); dot(g, 66, -150 + a, 11, '#fffdf6');
    if (!rebel) { const cane = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(-84, -74 - a); g.lineTo(-84, -132 - a); g.arc(-94, -132 - a, 10, 0, Math.PI, true); g.stroke(); }; cane('#fffdf6', 9); g.setLineDash([7, 10]); cane('#d8263a', 8); g.setLineDash([]); }
    for (const [x, y] of [[-104, -60], [104, -66], [-70, -150], [98, -36]]) { for (let k = 0; k < 3; k++) { const t = k * 1.047; line(g, [[x - Math.cos(t) * 6, y - Math.sin(t) * 6 + a], [x + Math.cos(t) * 6, y + Math.sin(t) * 6 + a]], '#eaf6ff', 2.5); } }
  } else for (const [x, y, t] of [[-94, -134, 0.4], [-80, -156, -0.5], [-100, -62, 0.9], [100, -60, -0.3]]) { if (rebel && y < -100) continue; g.save(); g.translate(x, y + a); g.rotate(t); box(g, -7, -4, 14, 8, 1, x === -80 ? '#ffd27a' : x === 100 ? '#9fd0ff' : '#ffb3a8'); g.restore(); }
  g.restore();
}

/* ヨトバリの三日月の杖。手もと（YOTO_HAND）を中心に turn だけ回す。glow（0〜1）で先が紫に光る。
   戦場では絵から杖をはずし（bare）、毎回ここで描いて、ふったり上げたりする。edge は白いふち（シールの見た目） */
const YOTO_HAND = [38, -42];
function yotoWand(g, turn, glow, edge) {
  g.save(); g.rotate(turn);
  const moon = (r, cut, c) => { g.save(); g.beginPath(); g.rect(-200, -300, 400, 400); g.moveTo(28 + cut, -48); g.arc(28, -48, cut, 0, Math.PI * 2); g.clip('evenodd'); dot(g, 20, -42, r, c); g.restore(); };   // 三日月（丸から、少しずらした丸をくりぬく）
  if (glow > 0) {                                     // 杖の先の、紫の光と小さな魔法陣
    g.globalAlpha = 0.35 * glow; dot(g, 20, -42, 30 + glow * 8, '#a08bff'); g.globalAlpha = 0.9 * glow;
    g.strokeStyle = '#d6c8ff'; g.lineWidth = 2.5; g.beginPath(); g.arc(20, -42, 26, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 5; i++) { const t = i / 5 * 6.283 - 1.571 + glow * 2; line(g, [[20 + Math.cos(t) * 26, -42 + Math.sin(t) * 26], [20 + Math.cos(t + 2.513) * 26, -42 + Math.sin(t + 2.513) * 26]], '#c9b8ff', 2); }
    g.globalAlpha = 1;
  }
  if (edge) { line(g, [[0, 0], [16, -24]], '#fffdf6', 12); moon(20.5, 10.5, '#fffdf6'); }
  line(g, [[0, 0], [16, -24]], '#d9a93a', 5); moon(17, 14, glow > 0.5 ? '#fff6c9' : '#ffe9a0');
  g.restore();
}

const DRAW = {
  /* ---------- 味方 ---------- */
  pencil(g, f) {
    legs(g, f, -12, 6);
    box(g, -13, -64, 26, 54, 3, '#e2533f');
    box(g, -13, -64, 8, 54, 3, '#c43f30');
    poly(g, [[-13, -63], [13, -63], [0, -90]], '#f0cf9b');
    poly(g, [[-5, -80], [5, -80], [0, -91]], INK);
    box(g, -13, -20, 26, 7, 1, '#f4c542');
    face(g, 2, -46, 6, 'calm', 1);
    line(g, [[12, -32], [23, -38]], INK, 4);
  },
  eraser(g, f) {
    legs(g, f, -10, 14);
    box(g, -29, -58, 58, 50, 9, '#fbfaf5');
    box(g, -29, -38, 58, 30, 4, '#2f6fb3');
    box(g, -29, -30, 58, 5, 0, '#f4c542');
    face(g, 4, -48, 10, 'calm', 2);
    dot(g, -22, -54, 4, '#d9d5c7');
  },
  scissors(g, f) {
    const a = f ? 3 : -3;
    g.lineWidth = 7; g.strokeStyle = '#1f9d8b';
    g.beginPath(); g.ellipse(-12 - a, -15, 10, 12, 0.3, 0, 7); g.stroke();
    g.beginPath(); g.ellipse(13 + a, -15, 10, 12, -0.3, 0, 7); g.stroke();
    poly(g, [[-8, -34], [4, -30], [30, -92], [20, -88]], '#c9d2da');
    poly(g, [[8, -34], [-4, -30], [-6, -96], [4, -90]], '#e8edf1');
    dot(g, 0, -38, 15, '#1f9d8b');
    face(g, 2, -40, 5, 'calm', 1);
  },
  glue(g, f) {
    legs(g, f, -10, 10);
    box(g, -21, -56, 42, 48, 12, '#fff3d1');
    box(g, -21, -30, 42, 14, 0, '#f08a24');
    poly(g, [[-14, -54], [14, -54], [7, -76], [-7, -76]], '#f08a24');
    box(g, -5, -88, 10, 14, 4, '#fff3d1');
    dot(g, 8, -84, 5, '#fffdf2');
    face(g, 2, -44, 8, 'calm', 1);
  },
  ruler(g, f) {
    legs(g, f, -10, 7);
    box(g, -15, -112, 30, 104, 3, '#bfe08a');
    for (let i = 0; i < 12; i++) line(g, [[-14, -106 + i * 8], [i % 2 ? -8 : -3, -106 + i * 8]], '#4f7a2a', 2);
    face(g, 5, -86, 5, 'none', 1);
    line(g, [[4, -77], [-3, -70]], '#fff', 5); line(g, [[6, -77], [13, -70]], '#fff', 5);
    line(g, [[-2, -94], [2, -96]], '#fff', 3); line(g, [[8, -96], [13, -94]], '#fff', 3);
    line(g, [[14, -46], [26, -56], [26, 0]], INK, 3.5);
  },
  stapler(g, f) {
    const a = f ? 2 : 0;
    dot(g, -22, -8, 8, INK); dot(g, 18, -8, 8, INK);
    dot(g, -22, -8, 3, '#aab'); dot(g, 18, -8, 3, '#aab');
    box(g, -38, -22, 76, 10, 4, '#5b5f77');
    poly(g, [[-38, -30], [-34, -56], [10, -58], [44, -44 - a], [44, -32 - a]], '#7a4fb0');
    box(g, 28, -36 - a, 14, 9, 1, '#cfd5dd');
    dot(g, -32, -32, 7, '#f4c542');
    face(g, 2, -46, 8, 'calm', 2);
  },
  compass(g, f) {
    const a = f ? 4 : 0;
    line(g, [[-4, -78], [-24 - a, -2]], '#8b96a5', 9);
    line(g, [[4, -78], [22 + a, -16]], '#aeb8c4', 9);
    line(g, [[22 + a, -18], [25 + a, -2]], '#e2533f', 7);
    line(g, [[-17, -40], [14, -40]], '#f4c542', 5);
    dot(g, 0, -84, 20, '#31456e');
    dot(g, -7, -84, 8, '#fff'); dot(g, 9, -84, 8, '#fff');
    face(g, 1, -84, 8, 'none', 1);
    line(g, [[-3, -71], [5, -71]], '#fff', 2.5);
    box(g, -4, -116, 8, 14, 3, '#8b96a5');
  },

  brush(g, f) {
    legs(g, f, -10, 7);
    box(g, -10, -70, 20, 62, 5, '#c9a25a');
    line(g, [[-9, -24], [9, -24]], '#93703a', 2.5); line(g, [[-9, -62], [9, -62]], '#93703a', 2.5);
    g.fillStyle = INK; g.beginPath(); g.moveTo(-15, -70); g.quadraticCurveTo(-22, -96, 8, -122); g.quadraticCurveTo(22, -92, 15, -70); g.fill();
    box(g, -15, -74, 30, 9, 2, '#e2533f');
    face(g, 2, -50, 5, 'none', 1);
    poly(g, [[-6, -42], [11, -42], [5, -16], [0, -26]], '#fffdf6');
  },
  punch(g, f) {
    const a = f ? 3 : 0;
    box(g, -38, -14, 76, 14, 4, '#3b3f55');
    box(g, -30, -44, 52, 32, 6, '#8b96a5');
    poly(g, [[-40, -50 - a], [-30, -68 - a], [36, -58], [40, -44], [-34, -40]], '#e2533f');
    face(g, 0, -32, 9, 'calm', 2);
    dot(g, 30, -20, 4, '#fffdf6'); dot(g, 38, -28 - a, 4, '#f7a1b5'); dot(g, 34, -10, 4, '#bfe08a');
  },
  clip(g, f) {
    [[-22, '#2f6fb3'], [2, '#e2533f'], [25, '#1f9d8b']].forEach(([x, c], i) => {
      const b = (f + i) % 2 ? -5 : 0;
      g.strokeStyle = c; g.lineWidth = 4.5;
      g.beginPath(); g.roundRect(x - 9, -44 + b, 18, 42, 9); g.stroke();
      g.beginPath(); g.roundRect(x - 4, -34 + b, 8, 24, 4); g.stroke();
      dot(g, x, -42 + b, 9, c); dot(g, x - 2, -43 + b, 2.2, '#fff'); dot(g, x + 5, -43 + b, 2.2, '#fff');
    });
  },
  tape(g, f) {
    const a = f ? 0.4 : 0;
    poly(g, [[-40, -8], [-34, -34], [20, -30], [44, -46], [48, -8]], '#2f6fb3');
    dot(g, -8, -44, 31, '#e6cf95'); dot(g, -8, -44, 25, '#d2b56d'); dot(g, -8, -44, 17, '#fffdf6');
    for (let i = 0; i < 4; i++) line(g, [[-8 + Math.cos(a + i * 1.57) * 18, -44 + Math.sin(a + i * 1.57) * 18], [-8 + Math.cos(a + i * 1.57) * 24, -44 + Math.sin(a + i * 1.57) * 24]], '#93703a', 2);
    line(g, [[18, -60], [44, -48]], '#e6cf95', 5);
    poly(g, [[40, -46], [52, -50], [48, -42], [54, -38], [46, -36]], '#cfd5dd');
    face(g, -6, -46, 7, 'calm', 2);
    dot(g, -24, -6, 7, INK); dot(g, 28, -6, 7, INK);
  },
  calc(g, f) {
    legs(g, f, -10, 11);
    box(g, -25, -82, 50, 74, 7, '#4c5168');
    box(g, -19, -76, 38, 26, 4, '#cfe8c8');
    face(g, 2, -65, 8, 'calm', 1);
    for (let i = 0; i < 9; i++) box(g, -18 + (i % 3) * 13, -44 + Math.floor(i / 3) * 11, 10, 8, 2, i === 8 ? '#f08a24' : '#e8edf1');
    dot(g, 34, -40, 11, '#f4c542'); dot(g, 34, -40, 6, '#d99f1f');
  },
  marker(g, f) {
    const a = f ? 5 : -3;
    legs(g, f, -10, 8);
    box(g, -14, -68, 28, 60, 5, '#d7ee3f');
    box(g, -14, -26, 28, 18, 3, '#8fb312');
    poly(g, [[-9, -68], [9, -68], [9, -84], [-6, -76]], '#f3ff9c');
    box(g, -15, -60, 30, 20, 2, INK);
    box(g, -9, -55, 22, 9, 3, '#ffe9d1'); dot(g, -1, -50, 2.6, INK); dot(g, 8, -50, 2.6, INK);
    line(g, [[-14, -54], [-30, -60 + a], [-38, -52 + a]], '#e2533f', 5);
    line(g, [[16, -30], [34, -46]], '#cfd5dd', 4);
  },
  globe(g, f) {
    const a = f ? 5 : -5;
    box(g, -32, -12, 64, 12, 5, '#93703a'); box(g, -6, -26, 12, 16, 2, '#93703a');
    g.strokeStyle = '#d99f1f'; g.lineWidth = 7; g.beginPath(); g.arc(0, -72, 49, -1.3, 1.75); g.stroke();
    dot(g, 0, -72, 42, '#3d8fd1');
    g.save(); g.beginPath(); g.arc(0, -72, 42, 0, 7); g.clip(); g.fillStyle = '#5cb56a';
    for (const [x, y, rx, ry] of [[-30, -92, 18, 14], [18, -104, 22, 9], [30, -56, 16, 18], [-22, -46, 17, 11]]) { g.beginPath(); g.ellipse(x + a, y, rx, ry, 0.4, 0, 7); g.fill(); }
    g.restore();
    dot(g, -9, -76, 9, '#fff'); dot(g, 15, -76, 9, '#fff');
    face(g, 4, -76, 12, 'angry', 1);
  },

  sharpen(g, f) {
    legs(g, f, -10, 12);
    poly(g, [[-30, -8], [-24, -50], [24, -50], [30, -8]], '#e0559a');
    dot(g, 0, -50, 21, '#f7a1c9'); dot(g, 0, -50, 8, INK);
    const a = f ? 0.8 : 0;
    for (let i = 0; i < 4; i++) line(g, [[Math.cos(a + i * 1.57) * 10, -50 + Math.sin(a + i * 1.57) * 10], [Math.cos(a + i * 1.57) * 18, -50 + Math.sin(a + i * 1.57) * 18]], '#cfd5dd', 4);
    line(g, [[26, -34], [38, -44], [44, -36], [38, -30]], '#f0cf9b', 4);
    face(g, 2, -24, 9, 'calm', 1);
  },
  notebook(g, f) {
    legs(g, f, -8, 18);
    box(g, -30, -88, 64, 80, 3, '#fffdf6');
    box(g, -34, -90, 62, 80, 4, '#3f7fb8'); box(g, -34, -90, 12, 80, 3, '#2b3f66');
    box(g, -14, -82, 34, 18, 2, '#fffdf6'); line(g, [[-9, -76], [15, -76]], '#8b96a5', 2); line(g, [[-9, -70], [8, -70]], '#8b96a5', 2);
    face(g, 4, -42, 12, 'calm', 2);
  },
  pin(g, f) {
    [[-20, '#f4c542'], [8, '#3d8fd1']].forEach(([x, c], i) => {
      const b = (f + i) % 2 ? -6 : 0;
      line(g, [[x + 8, -22 + b], [x + 34, -14 + b]], '#cfd5dd', 4);
      box(g, x - 6, -32 + b, 16, 20, 4, c); g.beginPath(); g.ellipse(x - 8, -22 + b, 8, 19, -0.1, 0, 7); g.fillStyle = c; g.fill();
      dot(g, x, -25 + b, 2.4, INK); dot(g, x + 7, -25 + b, 2.4, INK);
      line(g, [[x - 4, -8 + b], [x - 7, 0]], INK, 3.5); line(g, [[x + 4, -10 + b], [x + 8, 0]], INK, 3.5);
    });
  },
  magnet(g, f) {
    const a = f ? 4 : 0;
    legs(g, f, -10, 10);
    g.strokeStyle = '#d63d3d'; g.lineWidth = 20; g.lineCap = 'butt';
    g.beginPath(); g.moveTo(-24, -76); g.lineTo(-24, -44); g.arc(0, -40, 24, Math.PI, 0, true); g.lineTo(24, -76); g.stroke();
    box(g, -34, -92, 20, 18, 1, '#dfe5ea'); box(g, 14, -92, 20, 18, 1, '#dfe5ea');
    line(g, [[-8, -96 - a], [-2, -86 - a], [-6, -84 - a], [2, -74 - a]], '#f4c542', 4);
    face(g, 2, -24, 9, 'angry', 1);
  },
  crayon(g, f) {
    [[-24, '#e2533f', -58], [0, '#f4c542', -72], [24, '#3fae6a', -54]].forEach(([x, c, h], i) => {
      const b = (f + i) % 2 ? -4 : 0;
      poly(g, [[x - 6, h + b], [x + 6, h + b], [x + 3, h - 14 + b], [x - 3, h - 14 + b]], c);
      box(g, x - 10, h + b, 20, -h - 4, 3, c); box(g, x - 10, h + 10 + b, 20, 5, 0, INK);
      dot(g, x - 3, h + 25 + b, 2.4, INK); dot(g, x + 5, h + 25 + b, 2.4, INK);
      line(g, [[x - 2, h + 32 + b], [x + 1, h + 34 + b], [x + 4, h + 32 + b]], INK, 2);
      line(g, [[x - 5, -4], [x - 6, 0]], INK, 4); line(g, [[x + 5, -4], [x + 7, 0]], INK, 4);
    });
  },
  stamp(g, f) {
    const a = f ? -4 : 0;
    box(g, -34, -14, 68, 14, 3, '#b3261e');
    poly(g, [[-30, -14], [-22, -36], [22, -36], [30, -14]], '#7a4a2c');
    box(g, -15, -78 + a, 30, 46 - a, 8, '#a8693f'); dot(g, 0, -84 + a, 21, '#a8693f');
    line(g, [[-19, -92 + a], [19, -92 + a]], '#fffdf6', 7); dot(g, 2, -93 + a, 4, '#d63d3d');
    face(g, 3, -78 + a, 8, 'angry', 1);
  },
  abacus(g, f) {
    const a = f ? 5 : 0;
    legs(g, f, -10, 20);
    box(g, -42, -70, 84, 62, 5, '#7a4a2c'); box(g, -35, -63, 70, 48, 2, '#f5e3bd');
    for (let i = 0; i < 5; i++) {
      const x = -27 + i * 13.5; line(g, [[x, -62], [x, -16]], '#a8693f', 2);
      for (let k = 0; k < 2; k++) { g.beginPath(); g.ellipse(x, -21 - k * 8 - (i % 2 ? a : 0), 6, 4, 0, 0, 7); g.fillStyle = i % 2 ? '#d63d3d' : '#3f5f7d'; g.fill(); }
    }
    face(g, 3, -50, 10, 'angry', 1);
  },
  fountain(g, f) {
    legs(g, f, -10, 7);
    box(g, -14, -66, 28, 58, 8, '#22305c'); box(g, -14, -30, 28, 6, 0, '#d9a93a'); box(g, -14, -68, 28, 6, 0, '#d9a93a');
    poly(g, [[-11, -68], [11, -68], [0, -104]], '#f0cb62'); line(g, [[0, -100], [0, -80]], INK, 2.5); dot(g, 0, -78, 3, INK);
    dot(g, -4, -49, 4.5, '#fff'); dot(g, 8, -49, 6.5, '#d9a93a'); dot(g, 8, -49, 4.5, '#fff'); dot(g, -3, -49, 2.4, INK); dot(g, 9, -49, 2.4, INK);
    line(g, [[-5, -39], [2, -41], [9, -39]], '#fff', 3); line(g, [[14, -24], [40, -54]], '#cfd5dd', 4);
  },
  bombpen(g, f) {
    const a = f ? 3 : 0;
    legs(g, f, -14, 16);
    g.save(); g.translate(-2, -42); g.rotate(1.2);
    box(g, -15, -34, 30, 74, 7, '#30343f'); box(g, -15, 6, 30, 20, 2, '#e2533f');
    for (let i = 0; i < 3; i++) line(g, [[-11, 10 + i * 6], [11, 10 + i * 6]], '#a5301f', 2.5);
    poly(g, [[-13, -33], [13, -33], [7, -50], [-7, -50]], '#cfd5dd'); box(g, -6, 40, 12, 14, 3, '#f4c542'); box(g, 13, 8, 6, 34, 2, '#cfd5dd');
    g.restore();
    dot(g, 62, -64, 18, '#1f2230'); dot(g, 56, -70, 5, '#6d7390'); box(g, 57, -87, 10, 8, 2, '#6d7390');
    line(g, [[62, -87], [68, -97], [76, -97]], '#c9a25a', 3.5);
    dot(g, 78, -97, 7 + a, '#f08a24'); dot(g, 78, -97, 3.5 + a / 2, '#fff1a8');
    dot(g, -8, -46, 7, '#fff'); dot(g, 10, -52, 7, '#fff'); dot(g, -6, -46, 3.4, INK); dot(g, 12, -52, 3.4, INK);
    line(g, [[-18, -54], [-4, -55]], '#e2533f', 4); line(g, [[2, -62], [17, -59]], '#e2533f', 4);
  },
  cleaner(g, f) {
    const a = f ? 5 : 0;
    g.strokeStyle = '#6d7390'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(14, -78); g.bezierCurveTo(48, -118, 62, -66, 56, -26); g.stroke();
    poly(g, [[44, -24], [68, -24], [78, -4], [36, -4]], '#34384b'); dot(g, 84 - a, -10, 4, '#a3a0aa'); dot(g, 92 - a, -20, 3, '#a3a0aa');
    dot(g, -12, -48, 42, '#2fa3a0'); box(g, -54, -42, 84, 14, 3, '#f4c542'); box(g, -46, -14, 68, 12, 5, '#1d6b6a');
    dot(g, -34, -5, 8, INK); dot(g, 10, -5, 8, INK);
    dot(g, -16, -60, 9, '#fff'); dot(g, 10, -60, 9, '#fff'); face(g, -2, -60, 12, 'calm', 2);
  },

  /* ---------- 超激レア ---------- */
  goldpen(g, f) {
    poly(g, [[-12, -62], [-52, -8 + f * 4], [-34, -12], [-14, -12]], '#b3261e');
    legs(g, f, -10, 8);
    box(g, -16, -74, 32, 64, 3, '#f4c542'); box(g, -16, -74, 10, 64, 3, '#d99f1f'); box(g, 9, -74, 4, 64, 0, '#fff1a8');
    poly(g, [[-16, -73], [16, -73], [0, -104]], '#f0cf9b'); poly(g, [[-6, -92], [6, -92], [0, -105]], INK);
    poly(g, [[2, -27], [9, -20], [2, -13], [-5, -20]], '#3d8fd1');
    face(g, 2, -50, 7, 'calm', 1); line(g, [[15, -36], [34, -52]], INK, 4); dot(g, 37, -55, 7, '#e2533f');
  },
  laser(g, f) {
    legs(g, f, -18, 18);
    box(g, -46, -54, 76, 34, 12, '#2b2f45'); box(g, -46, -54, 14, 34, 8, '#d9a93a'); box(g, 28, -48, 16, 22, 3, '#cfd5dd');
    dot(g, 48, -37, 6 + f * 2, '#ff3b30'); dot(g, 48, -37, 3, '#fff'); box(g, -14, -60, 18, 8, 3, '#ff3b30');
    dot(g, -6, -38, 7, '#fff'); dot(g, 13, -38, 9, '#d9a93a'); dot(g, 13, -38, 7, '#fff'); dot(g, -4, -38, 3, INK); dot(g, 15, -38, 3, INK);
    line(g, [[13, -29], [8, -14]], '#d9a93a', 2);
  },
  binder(g, f) {
    const a = f ? -10 : 4;
    g.strokeStyle = '#d9a93a'; g.lineWidth = 6; g.lineCap = 'round';
    for (const x of [-34, -14]) { g.beginPath(); g.moveTo(-6, -50); g.bezierCurveTo(x - 10, -70, x - 30, -116 + a, x, -108 + a); g.bezierCurveTo(x + 18, -104 + a, x + 10, -70, -2, -50); g.stroke(); }
    line(g, [[-26, -16], [-48, -10], [-60, -24]], '#2b2f45', 9);
    legs(g, f, -12, 16);
    poly(g, [[-34, -10], [-18, -54], [20, -54], [34, -10]], '#2b2f45'); box(g, -36, -15, 72, 8, 3, '#4c5168');
    line(g, [[14, -46], [30, -66], [34, -78]], '#2b2f45', 17);
    poly(g, [[20, -92], [48, -92], [66, -76], [60, -68], [26, -66]], '#2b2f45');
    poly(g, [[22, -90], [10, -108], [32, -94]], '#d9a93a'); poly(g, [[34, -92], [28, -110], [44, -94]], '#d9a93a');
    dot(g, 42, -82, 5, '#ffd84d'); dot(g, 43, -82, 2.4, INK); line(g, [[44, -70], [62, -72]], '#e2533f', 3);
  },
  inkship(g, f) {
    const a = f ? 2 : 0;
    poly(g, [[-58, -32 + a], [60, -32 + a], [42, -4], [-44, -4]], '#22305c'); box(g, -56, -36 + a, 114, 8, 3, '#d9a93a');
    box(g, -40, -78 + a, 38, 44, 5, '#e8edf1'); box(g, -44, -84 + a, 46, 9, 3, '#22305c');
    box(g, 0, -64 + a, 62, 24, 9, '#8fc3ea'); box(g, 0, -54 + a, 50, 14, 5, '#22305c'); box(g, 56, -62 + a, 12, 20, 2, '#4c5168');
    line(g, [[-22, -84 + a], [-22, -110 + a]], INK, 3); poly(g, [[-22, -110 + a], [2, -102 + a], [-22, -94 + a]], '#3d8fd1');
    face(g, -19, -58 + a, 8, 'angry', 1);
    for (const x of [-26, 0, 26]) dot(g, x, -18, 4, '#8fc3ea');
  },
  cutter(g, f) {
    legs(g, f, -10, 8);
    poly(g, [[-11, -66], [11, -66], [11, -112], [-11, -98]], '#dfe5ea'); for (const y of [-76, -87, -97]) line(g, [[-10, y + 4], [10, y - 4]], '#9aa5b1', 2);
    box(g, -15, -68, 30, 58, 5, '#f08a24'); box(g, -3, -34, 6, 18, 2, INK);
    box(g, -17, -62, 34, 7, 1, '#fffdf6'); line(g, [[-16, -58], [-32, -64 - f * 5], [-42, -56 - f * 5]], '#fffdf6', 5); dot(g, 2, -58, 3.5, '#d63d3d');
    face(g, 2, -46, 6, 'angry', 1);
    line(g, [[14, -28], [24, -34]], INK, 5); line(g, [[20, -24], [60, -72]], '#dfe5ea', 5); line(g, [[18, -38], [30, -28]], '#d9a93a', 4);
  },
  projector(g, f) {
    g.globalAlpha = 0.55; poly(g, [[34, -46], [78, -84 - f * 4], [78, -4 + f * 4], [34, -30]], '#cfe9ff'); g.globalAlpha = 1;
    legs(g, f, -12, 18);
    box(g, -42, -66, 76, 54, 9, '#5f4b8b'); box(g, -42, -66, 76, 12, 6, '#7d66ad');
    for (let i = 0; i < 4; i++) line(g, [[-36, -24 + i * 3.5 - 8], [-22, -24 + i * 3.5 - 8]], '#3d2f60', 2);
    dot(g, 24, -38, 18, '#34384b'); dot(g, 26, -38, 13, '#8fd0ff'); dot(g, 29, -42, 5, '#fff');
    dot(g, -18, -46, 8, '#fff'); dot(g, -16, -46, 3.6, INK); line(g, [[-30, -60], [-8, -54]], INK, 4);
    poly(g, [[-38, -66], [-46, -90], [-24, -68]], '#f4c542');
  },
  safe(g, f) {
    const a = f ? 4 : 0;
    box(g, -36 - a, -14, 26, 14, 4, '#34384b'); box(g, 12 + a, -14, 26, 14, 4, '#34384b');
    line(g, [[-44, -60], [-62, -30 + a]], '#4c5168', 15); line(g, [[44, -60], [62, -30 - a]], '#4c5168', 15);
    box(g, -46, -100, 92, 90, 8, '#6d7390'); box(g, -37, -91, 74, 72, 5, '#8c93b0');
    dot(g, 0, -42, 15, '#34384b'); dot(g, 0, -42, 10, '#d9a93a'); for (let i = 0; i < 3; i++) { const t = i * 2.09 + a * 0.2; line(g, [[0, -42], [Math.cos(t) * 18, -42 + Math.sin(t) * 18]], '#d9a93a', 4); }
    for (const [x, y] of [[-40, -94], [40, -94], [-40, -16], [40, -16]]) dot(g, x, y, 3, '#34384b');
    dot(g, -15, -74, 7, '#ffd84d'); dot(g, 17, -74, 7, '#ffd84d'); dot(g, -13, -74, 3, INK); dot(g, 19, -74, 3, INK);
    line(g, [[-26, -86], [-6, -80]], INK, 5); line(g, [[28, -86], [8, -80]], INK, 5);
  },
  clock(g, f) {
    const a = f ? 5 : -5;
    legs(g, f, -14, 18);
    dot(g, -23, -86, 14, '#d9a93a'); dot(g, 23, -86, 14, '#d9a93a'); line(g, [[0, -80], [a, -100]], INK, 4); dot(g, a, -102, 6, '#e2533f');
    dot(g, 0, -48, 40, '#e2533f'); dot(g, 0, -48, 31, '#fffdf6');
    for (let i = 0; i < 12; i++) { const t = i * 0.5236; line(g, [[Math.cos(t) * 25, -48 + Math.sin(t) * 25], [Math.cos(t) * 28, -48 + Math.sin(t) * 28]], INK, 2); }
    line(g, [[0, -48], [0, -70]], INK, 3.5); line(g, [[0, -48], [15, -55]], '#e2533f', 3.5);
    dot(g, -9, -42, 3.4, INK); dot(g, 11, -42, 3.4, INK); line(g, [[-8, -32], [1, -29], [10, -32]], INK, 3);
  },
  lampking(g, f) {
    const a = f ? 3 : 0;
    poly(g, [[-10, -60], [-48, -6 + a], [-16, -8]], '#5f3b9c');
    g.globalAlpha = 0.6; poly(g, [[26, -64 + a], [52, -80 + a], [88, -16], [40, -6]], '#fff1a8'); g.globalAlpha = 1;
    box(g, -32, -12, 60, 12, 5, '#34384b'); line(g, [[-2, -12], [-20, -50], [8, -84 + a]], '#d9a93a', 8); dot(g, -20, -50, 7, '#34384b');
    poly(g, [[-8, -96 + a], [18, -112 + a], [62, -82 + a], [20, -54 + a]], '#f4c542'); dot(g, 40, -66 + a, 10, '#fffbe0');
    dot(g, 12, -88 + a, 6, '#fff'); dot(g, 28, -92 + a, 6, '#fff'); dot(g, 14, -87 + a, 3, INK); dot(g, 30, -91 + a, 3, INK);
    line(g, [[4, -97 + a], [16, -97 + a]], INK, 3.5); line(g, [[22, -103 + a], [34, -99 + a]], INK, 3.5);
  },
  trophy(g, f) {
    const a = f ? 3 : 0;
    poly(g, [[-18, -80], [-54, -22 + a], [-22, -34]], '#3d8fd1');
    legs(g, f, -10, 14);
    g.strokeStyle = '#d99f1f'; g.lineWidth = 7; g.beginPath(); g.ellipse(-32, -78, 13, 17, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(32, -78, 13, 17, 0, 0, 7); g.stroke();
    box(g, -24, -24, 48, 15, 3, '#7a4a2c'); box(g, -6, -46, 12, 24, 2, '#d99f1f');
    poly(g, [[-32, -104], [32, -104], [26, -62], [12, -44], [-12, -44], [-26, -62]], '#f4c542'); box(g, -35, -109, 70, 9, 4, '#ffe07a');
    face(g, 2, -78, 10, 'calm', 1); line(g, [[-20, -96], [-16, -66]], '#fff1a8', 5);
    line(g, [[22, -40], [52, -88]], '#dfe5ea', 5); line(g, [[20, -52], [34, -42]], '#7a4a2c', 4);
  },
  firstaid(g, f) {
    legs(g, f, -10, 18);
    g.strokeStyle = '#8b96a5'; g.lineWidth = 7; g.beginPath(); g.roundRect(-16, -82, 32, 24, 7); g.stroke();
    box(g, -40, -70, 80, 60, 9, '#fffdf6'); box(g, -40, -30, 80, 8, 0, '#3fae6a');
    box(g, 17, -66, 8, 22, 2, '#3fae6a'); box(g, 10, -59, 22, 8, 2, '#3fae6a');
    face(g, -8, -50, 10, 'calm', 1); dot(g, -24, -42, 4, '#f7a1b5'); dot(g, 9, -42, 3.5, '#f7a1b5');
    line(g, [[38, -34], [54, -50 - f * 4]], INK, 4); box(g, 48, -66 - f * 4, 14, 18, 3, '#f7a1b5');
  },
  musicbox(g, f) {
    const a = f ? 5 : -5;
    poly(g, [[-38, -42], [-30, -84], [38, -84], [38, -42]], '#8a4b74'); poly(g, [[-30, -46], [-24, -78], [32, -78], [32, -46]], '#f7c9d9');
    poly(g, [[4, -82], [-18 + a, -46], [26 + a, -46]], '#fffdf6'); dot(g, 4, -92, 11, '#ffe1c9'); dot(g, 4, -101, 8, '#7a4a2c'); dot(g, 1, -91, 1.8, INK); dot(g, 8, -91, 1.8, INK);
    line(g, [[-2, -74], [-16, -86 + a]], '#ffe1c9', 3.5); line(g, [[10, -74], [24, -86 - a]], '#ffe1c9', 3.5);
    box(g, -42, -46, 84, 42, 6, '#b5658f'); box(g, -42, -46, 84, 7, 3, '#d9a93a'); face(g, 2, -26, 10, 'calm', 1);
    line(g, [[42, -24], [56, -24], [56, -34 - a]], '#d9a93a', 4);
    dot(g, -52, -70 + a, 5, '#f4c542'); line(g, [[-48, -70 + a], [-48, -88 + a], [-40, -84 + a]], '#f4c542', 3);
  },
  typewriter(g, f) {
    const a = f ? 5 : 0;
    box(g, -26, -104, 44, 48, 2, '#fffdf6'); for (const y of [-96, -88, -80]) line(g, [[-20, y], [10, y]], '#aaa49a', 2);
    box(g, -42, -68, 76, 13, 6, INK); dot(g, -44, -62, 8, '#6d7390'); dot(g, 36, -62, 8, '#6d7390');
    poly(g, [[-38, -58], [32, -58], [44, -8], [-50, -8]], '#2f7d6b');
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) dot(g, -34 + i * 11 + r * 4, -25 + r * 10, 4, '#fffdf6');
    for (const y of [-48, -38, -28]) box(g, 34 + (y === -38 ? a : 0), y, 34, 7, 2, '#8b96a5');
    face(g, -4, -46, 10, 'angry', 1); box(g, -46, -8, 20, 8, 3, INK); box(g, 20, -8, 20, 8, 3, INK);
  },
  robot(g, f) {
    const a = f ? 5 : 0;
    box(g, -26 - a, -22, 20, 22, 4, '#4c5168'); box(g, 6 + a, -22, 20, 22, 4, '#4c5168');
    line(g, [[-30, -56], [-50, -38 + a], [-46, -22 + a]], '#8b96a5', 10); line(g, [[30, -56], [52, -54], [62, -66 + a]], '#8b96a5', 10);
    poly(g, [[54, -68 + a], [58, -84 + a], [64, -74 + a], [74, -80 + a], [72, -62 + a]], '#f08a24');
    box(g, -31, -66, 62, 48, 7, '#2fa3a0'); dot(g, 0, -42, 11, '#f08a24'); dot(g, 0, -42, 6, '#fff1a8');
    line(g, [[0, -102], [0, -114]], '#4c5168', 4); dot(g, 0, -116, 5, '#e2533f');
    box(g, -27, -104, 54, 36, 8, '#e8edf1'); box(g, -20, -96, 42, 19, 5, '#20253a'); dot(g, -7, -86, 4.5, '#7dffea'); dot(g, 11, -86, 4.5, '#7dffea');
  },
  telescope(g, f) {
    line(g, [[0, -46], [-26, 0]], '#7a4a2c', 6); line(g, [[0, -46], [26, 0]], '#7a4a2c', 6); line(g, [[0, -46], [2, -2]], '#93603a', 6);
    g.save(); g.translate(0, -62); g.rotate(-0.42);
    box(g, -44, -13, 44, 26, 4, '#22305c'); box(g, -4, -18, 60, 36, 5, '#31456e'); box(g, 50, -22, 12, 44, 3, '#d9a93a'); box(g, -54, -8, 12, 16, 2, '#d9a93a'); box(g, -6, -18, 7, 36, 0, '#d9a93a');
    g.beginPath(); g.ellipse(63, 0, 5, 19, 0, 0, 7); g.fillStyle = '#8fd0ff'; g.fill();
    dot(g, 16, -3, 7, '#fff'); dot(g, 35, -3, 7, '#fff'); dot(g, 18, -2, 3.2, INK); dot(g, 37, -2, 3.2, INK); line(g, [[20, 10], [27, 13], [34, 10]], '#fff', 3);
    g.restore();
    const a = f ? 3 : 0; dot(g, -38, -98 - a, 4, '#f4c542'); dot(g, 64, -118 + a, 4, '#f4c542');
  },
  piggy(g, f) {
    const a = f ? 4 : 0;
    for (const [x, d] of [[-28, a], [-12, -a], [14, a], [28, -a]]) line(g, [[x, -18], [x + d, -2]], '#d9708a', 11);
    g.fillStyle = '#f7a1b5'; g.beginPath(); g.ellipse(-2, -44, 46, 34, 0, 0, 7); g.fill();
    line(g, [[-46, -50], [-56, -58], [-50, -66]], '#d9708a', 4);
    poly(g, [[8, -72], [14, -94], [30, -70]], '#d9708a'); g.beginPath(); g.ellipse(45, -42, 10, 13, 0, 0, 7); g.fillStyle = '#d9708a'; g.fill(); dot(g, 43, -42, 2.5, INK); dot(g, 49, -42, 2.5, INK);
    line(g, [[-22, -74], [-2, -77]], INK, 4); dot(g, -12, -92 - a, 12, '#f4c542'); dot(g, -12, -92 - a, 7, '#d99f1f');
    dot(g, 16, -54, 3.6, INK); dot(g, 34, -54, 3.6, INK); line(g, [[22, -28], [30, -25], [37, -29]], INK, 3);
    poly(g, [[2, -18], [14, -24], [26, -18], [14, -13]], '#b3261e');
  },
  dictionary(g, f) {
    legs(g, f, -8, 20);
    box(g, -32, -102, 72, 94, 3, '#f3ead2'); for (const y of [-92, -78, -64, -50, -36, -22]) line(g, [[36, y], [39, y]], '#b3aa92', 2);
    box(g, -40, -106, 72, 98, 5, '#7a1f2b'); box(g, -40, -106, 13, 98, 4, '#57131d');
    for (const [x, y, sx, sy] of [[32, -106, -1, 1], [32, -8, -1, -1]]) poly(g, [[x, y], [x + 16 * sx, y], [x, y + 16 * sy]], '#d9a93a');
    box(g, -16, -98, 36, 8, 2, '#d9a93a');
    g.strokeStyle = '#d9a93a'; g.lineWidth = 3; for (const x of [-9, 13]) { dot(g, x, -70, 9, '#fff'); g.beginPath(); g.arc(x, -70, 10, 0, 7); g.stroke(); dot(g, x + 1, -70, 3.4, INK); }
    poly(g, [[-18, -56], [22, -56], [12, -24], [2, -14], [-8, -24]], '#fffdf6'); line(g, [[-6, -52], [2, -49], [10, -52]], INK, 3);
  },
  rocket(g, f) {
    const a = f ? 6 : 0;
    g.save(); g.translate(0, -48); g.rotate(1.05);
    poly(g, [[-12, 42], [12, 42], [5, 66 + a], [0, 54], [-6, 72 + a]], '#8fd0ff'); dot(g, -11, 62 + a, 4, '#8fd0ff'); dot(g, 12, 68 - a, 4, '#8fd0ff');
    poly(g, [[-19, 14], [-38, 42], [-17, 36]], '#e2533f'); poly(g, [[19, 14], [38, 42], [17, 36]], '#e2533f');
    box(g, -20, -30, 40, 70, 12, '#bfe4f7'); box(g, -20, 10, 40, 28, 8, '#5fb2e6'); box(g, -20, -16, 40, 24, 0, '#f4c542');
    poly(g, [[-20, -26], [20, -26], [0, -64]], '#e2533f');
    g.restore();
    dot(g, 0, -58, 5.5, '#fff'); dot(g, 12, -46, 5.5, '#fff'); dot(g, 2, -57, 2.8, INK); dot(g, 14, -45, 2.8, INK); line(g, [[-6, -66], [4, -67]], INK, 3); line(g, [[14, -56], [21, -48]], INK, 3);
  },
  kaleid(g, f) {
    legs(g, f, -10, 9);
    const C = ['#e2533f', '#f4c542', '#3fae6a', '#3d8fd1', '#b05fc9', '#f08a24'];
    box(g, -20, -74, 40, 64, 6, '#5f3b9c');
    for (let i = 0; i < 6; i++) { const t = (i + f * 0.5) * 1.047, u = t + 1.047; poly(g, [[0, -26], [Math.cos(t) * 14, -26 + Math.sin(t) * 14], [Math.cos(u) * 14, -26 + Math.sin(u) * 14]], C[i]); }
    g.beginPath(); g.ellipse(0, -74, 36, 8, 0, 0, 7); g.fillStyle = '#2b2144'; g.fill(); poly(g, [[-21, -76], [21, -76], [6, -108], [-16, -124]], '#2b2144'); poly(g, [[-20, -78], [20, -78], [17, -86], [-19, -86]], '#f4c542');
    face(g, 2, -56, 8, 'calm', 1);
    line(g, [[19, -40], [40, -66]], '#7a4a2c', 4); poly(g, [[42, -84], [50, -70], [42, -58], [34, -70]], C[(f ? 3 : 0)]);
  },
  keysnake(g, f) {
    const a = f ? 5 : -5, C = ['#4c5168', '#e8edf1', '#4c5168', '#e8edf1', '#f08a24'];
    const key = (x, y, s, c) => { box(g, x - s, y - s, s * 2, s * 2, 5, c === '#e8edf1' ? '#a9b4c0' : c === '#f08a24' ? '#b8620f' : '#2b2f45'); box(g, x - s + 3, y - s + 1, s * 2 - 6, s * 2 - 8, 4, c); };
    [[-58, -12], [-38, -20 + a], [-16, -16 - a], [6, -26 + a], [20, -48]].forEach(([x, y], i) => key(x, y, 13, C[i]));
    key(36, -76, 23, '#2fa3a0'); dot(g, 30, -82, 7, '#ffd84d'); dot(g, 48, -82, 7, '#ffd84d'); dot(g, 32, -82, 3, INK); dot(g, 50, -82, 3, INK);
    line(g, [[20, -94], [34, -90]], INK, 4); line(g, [[56, -94], [44, -90]], INK, 4);
    line(g, [[40, -62], [64, -60], [72, -66 + a]], '#e2533f', 3.5); line(g, [[64, -60], [72, -54 + a]], '#e2533f', 3.5);
  },

  /* ---------- 限定 ---------- */
  yotobari(g, f) {                                     // 夜空をまとった墨つぼ。三日月の杖は、戦場では別に描いて動かす（yotoWand）
    const a = mix(f, -4, 4);
    g.fillStyle = '#1a1533'; g.beginPath(); g.moveTo(-16, -84); g.bezierCurveTo(-60, -78, -70, -30, -58 + a, 0); g.lineTo(-40, -10); g.lineTo(-24 + a, 2); g.lineTo(-4, -8); g.lineTo(18 + a, 2); g.lineTo(36, -10); g.lineTo(54 + a, 0); g.bezierCurveTo(64, -30, 56, -78, 16, -84); g.fill();
    g.fillStyle = '#3d2f7a'; g.beginPath(); g.moveTo(-14, -80); g.bezierCurveTo(-46, -66, -50, -34, -44, -14); g.lineTo(-26, -20); g.lineTo(-18, -70); g.fill();
    for (const [x, y, r] of [[-50, -30, 2.4], [-42, -52, 3], [-34, -24, 2], [46, -34, 2.6], [40, -56, 2], [34, -20, 3]]) dot(g, x, y, r, '#ffe9a0');
    box(g, -27, -72, 54, 54, 12, '#2b2640'); box(g, -27, -72, 14, 54, 10, '#4a4170'); box(g, -17, -84, 34, 15, 4, '#14111f'); box(g, -20, -76, 40, 6, 2, '#d9a93a');
    g.fillStyle = '#4b36a8'; g.beginPath(); g.moveTo(-13, -84); g.bezierCurveTo(-30, -112, 2, -112, -8, -136 + a); g.bezierCurveTo(26, -122, 8, -104, 13, -84); g.fill();
    g.fillStyle = '#8f78f0'; g.beginPath(); g.moveTo(-5, -84); g.bezierCurveTo(-12, -102, 8, -106, 2, -120 + a); g.bezierCurveTo(16, -108, 2, -98, 7, -84); g.fill();
    for (const x of [-9, 13]) { g.beginPath(); g.ellipse(x, -50, 7, 8.5, 0, 0, 7); g.fillStyle = '#ffd84d'; g.fill(); g.beginPath(); g.ellipse(x + 1, -50, 2.4, 7.5, 0, 0, 7); g.fillStyle = '#14111f'; g.fill(); }
    line(g, [[-19, -63], [-4, -57]], '#14111f', 4); line(g, [[23, -63], [8, -57]], '#14111f', 4); line(g, [[-4, -33], [2, -36], [10, -33]], '#ffd84d', 3);
    if (!g.bare) { g.save(); g.translate(YOTO_HAND[0], YOTO_HAND[1]); yotoWand(g, a * 0.012, 0); g.restore(); }
  },
  yukishiro(g, f) {                                    // 雪の結晶をまとった白い彫刻刀
    const a = f ? 4 : -4;
    g.fillStyle = '#9fd3ee'; g.beginPath(); g.moveTo(-8, -66); g.quadraticCurveTo(-58, -60, -66, -14 + a); g.lineTo(-48, -20); g.lineTo(-42, -4 + a); g.quadraticCurveTo(-20, -20, -4, -30); g.fill();
    legs(g, f, -10, 8); poly(g, [[-17, -46], [17, -46], [22, -8], [-22, -8]], '#f4f8fc'); poly(g, [[0, -46], [17, -46], [22, -8], [0, -8]], '#d5e3ef'); box(g, -19, -30, 38, 7, 2, '#3a6ea5'); dot(g, 0, -26, 5, '#f4c542');
    poly(g, [[-18, -46], [-18, -100], [18, -134], [18, -46]], '#eef4f9'); poly(g, [[4, -121], [18, -134], [18, -46], [4, -46]], '#b9cbdb'); line(g, [[-18, -100], [18, -134]], '#7fb6d9', 4);
    box(g, -22, -52, 44, 9, 3, '#3a6ea5'); face(g, 0, -76, 8, 'angry', 1);
    line(g, [[24, -32], [66, -82 + a]], '#3a6ea5', 6); poly(g, [[58, -76 + a], [68, -70 + a], [94, -116 + a], [80, -110 + a]], '#f4f8fc'); poly(g, [[63, -73 + a], [68, -70 + a], [94, -116 + a]], '#a9c4d8');
    for (const [x, y, r] of [[-44, -92, 10], [46, -132, 8]]) for (let i = 0; i < 3; i++) { const t = i * 1.047 + (f ? 0.3 : 0); line(g, [[x - Math.cos(t) * r, y - Math.sin(t) * r], [x + Math.cos(t) * r, y + Math.sin(t) * r]], '#8fd0ff', 3); }
  },
  hoshiochi(g, f) {                                    // 赤く光るひびが入った、いん石の文鎮
    const a = f ? 5 : -5;
    poly(g, [[-56, -2], [-62, -38], [-40, -78], [-6, -94], [34, -84], [58, -50], [56, -2]], '#4a4558'); poly(g, [[-6, -94], [34, -84], [58, -50], [56, -2], [14, -2], [24, -50]], '#363244'); poly(g, [[-56, -2], [-62, -38], [-40, -78], [-30, -44]], '#625c74');
    for (const w of ['#e2533f', '#ffd84d']) { const k = w === '#e2533f' ? 7 : 3; line(g, [[-44, -66], [-34, -42], [-46, -22], [-36, -4]], w, k); line(g, [[22, -86], [34, -64], [28, -44], [46, -26], [40, -4]], w, k); }
    dot(g, 0, -110, 13, '#f4c542'); dot(g, -4, -114, 4, '#fff6d3'); box(g, -7, -100, 14, 10, 2, '#b88a3a');
    for (const x of [-14, 12]) { dot(g, x, -54, 8.5, '#fff1a8'); dot(g, x + 2, -54, 3.8, INK); } line(g, [[-26, -70], [-7, -63]], INK, 5); line(g, [[24, -70], [5, -63]], INK, 5); line(g, [[-12, -30], [0, -35], [12, -30]], '#fff1a8', 4);
    poly(g, [[-84, -62 + a], [-72, -74 + a], [-64, -60 + a], [-74, -50 + a]], '#625c74'); poly(g, [[70, -88 - a], [82, -96 - a], [88, -82 - a], [76, -76 - a]], '#4a4558'); poly(g, [[-66, -108 - a], [-56, -114 - a], [-52, -102 - a]], '#4a4558');
  },

  /* ---------- 秘伝 ---------- */
  sumiryu(g, f) {                                      // 開いた巻物から立ちのぼる、墨の龍
    const a = mix(f, -5, 5), path = () => { g.beginPath(); g.moveTo(-4, -16); g.bezierCurveTo(-112, -22, -96, -104 + a, -22, -86); g.bezierCurveTo(40, -70, 84, -86 - a, 34, -132); }, body = (w, c) => { path(); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
    g.lineCap = g.lineJoin = 'round';
    for (const [x, y, r] of [[-66, -100, 13], [-84, -74, 11], [60, -62, 12], [-40, -110, 9], [74, -84, 9]]) dot(g, x, y + a, r, '#6d4fc4');   // 墨のけむり
    for (const [x, y, dx, dy] of [[-86, -56, -24, -10], [-60, -96, -14, -20], [-10, -90, 4, -24], [40, -78, 20, 16]]) poly(g, [[x - dy * 0.3, y + dx * 0.3], [x + dx, y + dy + a], [x + dy * 0.3, y - dx * 0.3]], '#f4c542');
    body(36, '#1d1a30'); body(16, '#3b3560'); g.setLineDash([2, 11]); body(8, '#f4c542'); g.setLineDash([]);
    line(g, [[-70, -40], [-92, -24 - a], [-100, -30 - a]], '#1d1a30', 8); line(g, [[30, -70], [52, -50 + a], [62, -54 + a]], '#1d1a30', 8);
    for (const [x, y] of [[-100, -30 - a], [62, -54 + a]]) for (const k of [-6, 0, 6]) line(g, [[x, y], [x + (x < 0 ? -9 : 9), y + k]], '#f4c542', 3);
    poly(g, [[20, -126], [2, -176], [14, -160], [18, -184], [34, -146]], '#f4c542'); poly(g, [[36, -138], [40, -180], [48, -162], [62, -178], [54, -140]], '#e0a92c');
    for (const [x, y, dx, dy] of [[10, -140, -28, -8], [8, -126, -32, 6], [12, -114, -26, 18]]) poly(g, [[x, y - 8], [x + dx, y + dy + a], [x, y + 8]], '#8f6bf0');
    poly(g, [[6, -140], [34, -158], [64, -150], [96, -134], [98, -122], [70, -118], [40, -108], [12, -114]], '#1d1a30'); poly(g, [[40, -112], [70, -116], [92, -116], [84, -102], [56, -98]], '#2d2848');
    for (const x of [62, 76, 88]) poly(g, [[x, -121], [x + 8, -122], [x + 4, -110]], '#fffdf6');
    poly(g, [[42, -142], [62, -138], [58, -130], [44, -132]], '#ffdc3d'); dot(g, 54, -136, 3.4, '#d8263a'); line(g, [[38, -150], [64, -142]], '#f4c542', 4); dot(g, 90, -131, 2.5, '#8f6bf0');
    line(g, [[90, -124], [104, -136 + a], [100, -156 + a]], '#f4c542', 3); line(g, [[86, -118], [106, -110 - a], [106, -92 - a]], '#f4c542', 3);
    box(g, -66, -22, 132, 20, 3, '#f7ebd0'); box(g, -66, -8, 132, 6, 2, '#e2cfa4'); for (let x = -46; x < 50; x += 16) line(g, [[x, -18], [x + 7, -12]], '#4a3f66', 2.5);
    for (const x of [-78, 62]) { box(g, x + 3, -36, 10, 40, 3, '#f4c542'); box(g, x, -29, 16, 28, 5, '#a8322c'); box(g, x, -29, 5, 28, 3, '#cf4a40'); }
  },

  miniryu(g, f) {                                      // スミリュウが10秒ごとに呼ぶ、ちっちゃい墨の竜の手下。空をただよう
    const a = mix(f, -3, 3);
    g.lineCap = g.lineJoin = 'round';
    for (const k of [0, 1]) poly(g, [[-4 + k * 8, -30], [-22 + k * 10, -56 - a * 1.6], [-10 + k * 10, -48 - a], [-2 + k * 10, -58 - a * 1.6], [4 + k * 8, -32]], k ? '#8f6bf0' : '#6d4fc4');   // 小さなつばさ
    const path = () => { g.beginPath(); g.moveTo(-36, -12 + a); g.bezierCurveTo(-24, 0 - a, -10, -32 + a, 6, -26); g.bezierCurveTo(16, -22, 20, -36, 14, -42); };
    for (const [w, c] of [[15, '#1d1a30'], [6, '#5a3fb0']]) { path(); g.lineWidth = w; g.strokeStyle = c; g.stroke(); }
    for (const k of [-6, 0, 6]) line(g, [[-38, -12 + a], [-46, -12 + a + k]], '#f4c542', 2.5);   // しっぽの先の金の毛
    poly(g, [[4, -40], [16, -52], [32, -48], [42, -38], [32, -31], [10, -32]], '#1d1a30');   // 頭
    poly(g, [[14, -50], [10, -64], [21, -52]], '#f4c542'); poly(g, [[23, -50], [26, -63], [30, -48]], '#e0a92c');   // つの
    dot(g, 25, -42, 3.4, '#ffdc3d'); dot(g, 26, -42, 1.5, '#d8263a'); poly(g, [[34, -34], [39, -35], [36, -30]], '#fffdf6');
    g.globalAlpha = 0.85; dot(g, 46, -36 - a * 0.5, 3.5, '#c9a8ff'); dot(g, 52, -39 + a * 0.5, 2.5, '#e6d8ff'); g.globalAlpha = 1;   // 口からもれる紫の火の粉
  },

  /* ---------- 伝説レア ---------- */
  randcut(g, f) {                                      // ランドセルの横から光る刃を広げた、はちまきの戦士
    const a = f ? 5 : -5;
    for (const d of [-1, 1]) {                         // 左右に3枚ずつの刃
      for (const [x, y, n] of [[92, -112, 0], [100, -72, 1], [86, -34, 2]]) { poly(g, [[d * 30, -70 + n * 14], [d * (x - 26), y - 12 + a], [d * x, y - 4 + a], [d * 32, -52 + n * 14]], n % 2 ? '#dff6ff' : '#bfe9ff'); line(g, [[d * 32, -52 + n * 14], [d * x, y - 4 + a]], '#4aa3e0', 3); }
      line(g, [[d * 26, -60], [d * 48, -70]], '#f4c542', 7);
    }
    legs(g, f, -8, 16);
    box(g, -36, -70, 72, 62, 9, '#7a1420'); box(g, -36, -92, 72, 60, 16, '#d8263a'); box(g, -36, -92, 18, 60, 14, '#f0505e');
    line(g, [[-27, -38], [27, -38]], '#ffc9c9', 2.5); box(g, -9, -42, 18, 18, 4, '#f4c542'); dot(g, 0, -33, 4, '#8a5a10');
    box(g, -38, -84, 76, 9, 2, '#fffdf6'); dot(g, 0, -80, 5, '#d8263a'); line(g, [[-36, -80], [-58, -94 + a], [-74, -86 + a]], '#fffdf6', 6); line(g, [[-36, -78], [-56, -76 - a]], '#fffdf6', 5);
    face(g, 1, -60, 11, 'angry', 1);
    poly(g, [[-10, -92], [10, -92], [5, -134], [-5, -122]], '#dff6ff'); line(g, [[-10, -92], [-5, -122], [5, -134]], '#4aa3e0', 3); for (const y of [-102, -112]) line(g, [[-7, y + 3], [7, y - 3]], '#7fb6d9', 2);
  },

  nijitape(g, f) {                                     // プレイヤーが描いてくれた絵のとおり：にこちゃんマークのテープ台と、丸いテープ。色はぬらない（白と黒の線だけ）
    const a = f ? 3 : 0, W = '#ffffff';
    g.save(); g.translate(0, -a); g.scale(-1, 1);                          // 左右を反対にして、にこちゃんマークを進む向き（敵のほう）に向ける
    g.lineWidth = 3; g.strokeStyle = INK; g.lineCap = g.lineJoin = 'round';
    const ring = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = W; g.fill(); g.stroke(); };
    ring(25, -38, 37); ring(25, -38, 11);                                    // 丸いテープと、まん中のあな
    const body = [[-62, -52], [-37, -61], [-11, -58], [-8, -30], [8, -4], [-46, 0]];   // テープ台
    g.beginPath(); body.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = W; g.fill(); g.stroke();
    line(g, [[-37, -61], [-30, -32], [-12, -35], [-11, -58]], INK, 3);       // テープを切るところ
    dot(g, -41, -20, 2.6, INK); dot(g, -29, -20, 2.6, INK);                  // にこちゃんマーク
    g.beginPath(); g.arc(-35, -16, 7, 0.35, Math.PI - 0.35); g.lineWidth = 2.5; g.stroke();
    g.restore();
  },

  /* ---------- コースのごほうびの限定キャラ ---------- */
  tablet(g, f) {                                       // 画面に顔がうつる、たち上がったタブレット。ペンを持ち、ふちのライトが光る
    const a = f ? 3 : -3; legs(g, f, -10, 15);
    for (let i = 0; i < 5; i++) { const t = -1.1 + i * 0.32; line(g, [[34 + Math.cos(t) * 14, -120 + Math.sin(t) * 14], [34 + Math.cos(t) * 26, -120 + Math.sin(t) * 26]], '#ffe14a', 3); }   // フラッシュの光
    g.save(); g.translate(0, -10); g.rotate(0.04);
    box(g, -42, -118, 84, 110, 13, '#9aa6b8'); box(g, -42, -118, 84, 106, 13, '#d6dee9'); box(g, -42, -118, 14, 106, 11, '#eef3f9');
    box(g, -35, -110, 70, 92, 7, '#0e1a3a'); box(g, -35, -110, 70, 34, 7, '#16357a'); poly(g, [[-35, -60], [10, -110], [26, -110], [-35, -46]], 'rgba(255,255,255,.12)');
    for (const x of [-13, 13]) { dot(g, x, -70, 7, '#5fe8ff'); dot(g, x + 2, -72, 2.5, '#ffffff'); }
    line(g, [[-9, -54], [1, -48], [11, -54]], '#5fe8ff', 3.5); dot(g, -24, -58, 4, 'rgba(255,106,213,.7)'); dot(g, 24, -58, 4, 'rgba(255,106,213,.7)');
    ['#ff6a5a', '#ffe14a', '#4cc95f', '#5f8cff'].forEach((c, i) => box(g, -29 + i * 15, -34, 11, 11, 3, c));
    dot(g, 0, -114, 2.2, INK); dot(g, 30, -110, 5, '#fff6b0'); dot(g, 30, -110, 2.5, '#ffffff');
    g.restore();
    line(g, [[-40, -64], [-54, -52 - a], [-50, -36 - a]], '#9aa6b8', 7);
    line(g, [[40, -66], [56, -60 + a], [62, -80 + a]], '#9aa6b8', 7); line(g, [[56, -70 + a], [72, -108 + a]], '#f4f6fa', 6); line(g, [[71, -106 + a], [74, -112 + a]], '#5f8cff', 5);
  },

  hakaishin(g, f) { drawGod(g, f, 'god'); },            // 破壊の神と、その進化・クリスマスの衣装（絵は drawGod）
  hanran(g, f) { drawGod(g, f, 'rebel'); },
  hakaixmas(g, f) { drawGod(g, f, 'god', true); },
  hanranxmas(g, f) { drawGod(g, f, 'rebel', true); },
  santafude(g, f) {                                    // サンタ帽の筆箱。ものさしのそりに乗り、えんぴつトナカイが引く
    const a = f ? 4 : -4, b = -a * 0.5;
    for (const [x, y, r, c] of [[-100, -120, 4, '#ffffff'], [-92, -72, 3, '#bfe9ff'], [-104, -44, 4, '#ffffff'], [38, -150, 4, '#ffffff'], [98, -142, 3, '#bfe9ff']]) dot(g, x, y + a, r, c);
    dot(g, -70, -74, 27, '#e9dcc3'); dot(g, -74, -80, 25, '#fff7e6'); line(g, [[-92, -62], [-72, -56]], '#c9b48c', 3);   // プレゼントの袋
    box(g, -100, -122 + b, 26, 24, 3, '#2f9d62'); box(g, -90, -122 + b, 6, 24, 0, '#ffd84d'); box(g, -100, -113 + b, 26, 6, 0, '#ffd84d'); poly(g, [[-87, -122 + b], [-98, -132 + b], [-97, -121 + b]], '#ffd84d'); poly(g, [[-87, -122 + b], [-76, -132 + b], [-77, -121 + b]], '#ffd84d');
    box(g, -72, -116 - b, 20, 22, 3, '#3d8fd1'); box(g, -65, -116 - b, 5, 22, 0, '#fffdf6');
    for (const [x, c, h] of [[26, '#f4c542', -118], [36, '#3d8fd1', -108]]) { box(g, x - 5, h, 10, 70, 2, c); poly(g, [[x - 5, h + 1], [x + 5, h + 1], [x, h - 13]], '#f7dcae'); }   // はみ出した鉛筆
    g.save(); g.translate(-16, -15); g.rotate(a * 0.005);
    box(g, -42, -104, 80, 70, 13, '#a81e2c'); box(g, -42, -104, 80, 62, 13, '#e0303e'); box(g, -42, -104, 16, 62, 12, '#f4606a');   // 筆箱の体
    box(g, -42, -52, 80, 11, 2, '#7d1420'); for (let x = -38; x < 38; x += 6) box(g, x, -50, 3.5, 7, 1, '#ffd84d'); box(g, 27, -53, 9, 17, 3, '#fff1a8');   // ファスナー
    g.beginPath(); g.ellipse(2, -72, 28, 15, 0, 0, 7); g.fillStyle = '#ffe6cd'; g.fill(); dot(g, -6, -78, 3.4, INK); dot(g, 14, -78, 3.4, INK); dot(g, -14, -71, 4, '#ff9d90'); dot(g, 22, -71, 4, '#ff9d90');
    g.fillStyle = '#fffdf6'; g.beginPath(); g.moveTo(-25, -70); g.quadraticCurveTo(-24, -42, 4, -38); g.quadraticCurveTo(32, -42, 33, -70); g.quadraticCurveTo(20, -60, 4, -66); g.quadraticCurveTo(-12, -60, -25, -70); g.fill(); line(g, [[0, -60], [4, -58], [8, -60]], INK, 2.5);   // ひげ
    g.fillStyle = '#e0303e'; g.beginPath(); g.moveTo(-34, -104); g.quadraticCurveTo(-18, -158, 26, -150 + a); g.quadraticCurveTo(46, -146 + a, 50, -126 + a); g.quadraticCurveTo(32, -132, 34, -104); g.fill(); g.fillStyle = '#b5202f'; g.beginPath(); g.moveTo(14, -104); g.quadraticCurveTo(20, -134, 50, -126 + a); g.quadraticCurveTo(32, -132, 34, -104); g.fill();
    box(g, -42, -112, 84, 16, 8, '#fffdf6'); dot(g, 51, -120 + a, 10, '#fffdf6'); g.restore();
    poly(g, [[-92, -46], [34, -46], [46, -62], [56, -60], [44, -16], [-78, -16]], '#1f7a4c'); poly(g, [[-84, -28], [47, -28], [44, -16], [-78, -16]], '#155c38'); line(g, [[-92, -46], [34, -46], [46, -62]], '#ffd84d', 6);   // そり
    drawEvo(g, [-24, -24, 'star']); dot(g, -58, -32, 4, '#ffd84d'); dot(g, 14, -32, 4, '#ffd84d');
    line(g, [[-62, -16], [-62, -5]], '#b8862a', 5); line(g, [[24, -16], [24, -5]], '#b8862a', 5); g.fillStyle = 'none'; line(g, [[-98, -4], [48, -4], [62, -10], [64, -22]], '#f2c968', 8); for (let x = -90; x < 46; x += 9) line(g, [[x, -7], [x, -3]], '#8a5a10', 1.8);   // ものさしの足
    line(g, [[50, -50], [70, -40 + a]], '#8a5a10', 3.5);
    g.save(); g.translate(82, a * 0.8); legs(g, f, -10, 6); box(g, -11, -66, 22, 58, 4, '#e0a14a'); box(g, -11, -66, 7, 58, 3, '#c4822f'); poly(g, [[-11, -65], [11, -65], [0, -88]], '#f7dcae'); poly(g, [[-4, -80], [4, -80], [0, -89]], INK);   // えんぴつトナカイ
    for (const d of [-1, 1]) { line(g, [[d * 7, -68], [d * 15, -88], [d * 12, -104]], '#7a4a2c', 4.5); line(g, [[d * 14, -86], [d * 24, -97]], '#7a4a2c', 4); }
    dot(g, -4, -52, 2.8, INK); dot(g, 7, -52, 2.8, INK); dot(g, 4, -43, 5.5, '#e0303e'); dot(g, 2.5, -45, 1.6, '#ffc9c9'); box(g, -13, -34, 26, 7, 2, '#e0303e'); dot(g, 0, -26, 4.5, '#ffd84d'); g.restore();
  },
  monokeshi(g, f) {                                    // お城のような、大きな消しゴムの壁。左右に大盾を持つ
    const a = f ? 3 : -3; legs(g, f, -8, 22);
    box(g, -50, -104, 100, 96, 14, '#fffdf6'); box(g, -50, -104, 22, 96, 12, '#ffffff'); box(g, 34, -100, 16, 90, 10, '#e3ddcf');
    for (const x of [-50, -18, 14]) { box(g, x, -122, 24, 26, 5, '#fffdf6'); box(g, x + 16, -120, 8, 22, 3, '#e3ddcf'); }
    box(g, -54, -54, 108, 46, 7, '#1f8f6d'); box(g, -54, -54, 108, 8, 3, '#f4c542'); box(g, -54, -18, 108, 7, 3, '#f4c542'); box(g, 36, -46, 18, 28, 0, '#17735a');
    poly(g, [[-14, -50], [14, -50], [14, -30], [0, -13], [-14, -30]], '#f4c542'); poly(g, [[-8, -45], [8, -45], [8, -32], [0, -22], [-8, -32]], '#fff3c4');
    face(g, 0, -76, 16, 'angry', 1); dot(g, -27, -67, 5, '#ffc2b8'); dot(g, 27, -67, 5, '#ffc2b8');
    for (const d of [-1, 1]) {                         // 大盾
      const x = d * 74, y = d === 1 ? a : -a;
      poly(g, [[x - 22, -92 + y], [x, -102 + y], [x + 22, -92 + y], [x + 20, -40 + y], [x, -14 + y], [x - 20, -40 + y]], '#f4c542');
      poly(g, [[x - 16, -87 + y], [x, -94 + y], [x + 16, -87 + y], [x + 14, -43 + y], [x, -24 + y], [x - 14, -43 + y]], '#1f8f6d');
      poly(g, [[x, -94 + y], [x + 16, -87 + y], [x + 14, -43 + y], [x, -24 + y]], '#17735a');
      line(g, [[x, -82 + y], [x, -38 + y]], '#fff3c4', 5); line(g, [[x - 9, -66 + y], [x + 9, -66 + y]], '#fff3c4', 5);
    }
  },

  /* ---------- イベント ---------- */
  sakura(g, f) {
    const a = f ? 0.15 : 0; legs(g, f, -10, 11);
    box(g, -24, -24, 48, 15, 4, '#b5446f'); poly(g, [[-20, -24], [20, -24], [12, -46], [-12, -46]], '#ffdbe8');
    for (let i = 0; i < 5; i++) { const t = i * 1.2566 - 1.571 + a; g.beginPath(); g.ellipse(Math.cos(t) * 21, -68 + Math.sin(t) * 21, 17, 12, t, 0, 7); g.fillStyle = i % 2 ? '#f58fb3' : '#f9a9c5'; g.fill(); }
    dot(g, 0, -68, 18, '#fff3f7'); face(g, 1, -70, 7, 'calm', 1); dot(g, -10, -62, 3, '#f9a9c5'); dot(g, 12, -62, 3, '#f9a9c5');
    dot(g, 42, -88 + a * 30, 5, '#f9a9c5'); dot(g, -44, -44 - a * 30, 4, '#f9a9c5');
  },
  kabuto(g, f) {
    legs(g, f, -10, 12); poly(g, [[-24, -10], [-18, -50], [18, -50], [24, -10]], '#2f5fa5'); poly(g, [[0, -50], [18, -50], [24, -10], [0, -10]], '#264d87');
    dot(g, 0, -56, 19, '#ffe6cd'); face(g, 2, -54, 7, 'angry', 1);
    poly(g, [[-40, -62], [0, -100], [40, -62]], '#e2533f'); poly(g, [[0, -100], [40, -62], [0, -62]], '#c43f30'); poly(g, [[-34, -62], [34, -62], [22, -54], [-22, -54]], '#f4c542');
    poly(g, [[-8, -76], [-44, -112], [-18, -68]], '#f4c542'); poly(g, [[8, -76], [44, -112], [18, -68]], '#f4c542');
    line(g, [[24, -28], [50, -62 - f * 4]], '#cfd5dd', 5);
  },
  uchiwa(g, f) {
    g.save(); g.translate(0, -10); g.rotate(f ? 0.07 : -0.05);
    box(g, -5, -26, 10, 28, 3, '#c9a25a'); g.beginPath(); g.ellipse(0, -60, 43, 38, 0, 0, 7); g.fillStyle = '#fffdf6'; g.fill();
    g.save(); g.clip(); g.fillStyle = '#3d8fd1'; g.fillRect(-50, -48, 100, 40); for (let i = -2; i < 4; i++) dot(g, i * 22 - 8, -47, 12, '#3d8fd1'); g.restore();
    for (let i = -3; i <= 3; i++) line(g, [[0, -24], [i * 9, -34]], '#c9a25a', 2);
    box(g, -36, -88, 72, 9, 2, '#e2533f'); face(g, 3, -66, 11, 'angry', 1); dot(g, 24, -40, 8, '#fffdf6'); dot(g, 24, -40, 4, '#e2533f');
    g.restore(); legs(g, f, -9, 9);
  },
  shiori(g, f) {
    legs(g, f, -10, 7); box(g, -14, -58, 28, 48, 3, '#7a3f2b'); line(g, [[-8, -18], [8, -18]], '#f4c542', 2.5);
    g.fillStyle = '#f4c542'; g.beginPath(); g.moveTo(0, -54); g.quadraticCurveTo(-26, -62, -44, -90); g.quadraticCurveTo(-24, -114, -4, -104); g.lineTo(0, -92); g.lineTo(4, -104); g.quadraticCurveTo(24, -114, 44, -90); g.quadraticCurveTo(26, -62, 0, -54); g.fill();
    for (const x of [-28, -14, 14, 28]) line(g, [[x * 0.3, -62], [x, -92]], '#d99f1f', 2);
    face(g, 2, -76, 8, 'calm', 1); line(g, [[0, -34], [-16, -24], [-12, -10 + f * 4]], '#e2533f', 3); poly(g, [[34, -38 - f * 5], [46, -50 - f * 5], [52, -36 - f * 5]], '#f4c542');
  },
  pumpkin(g, f) {
    legs(g, f, -8, 16); box(g, -30, -28, 60, 22, 5, '#fffdf6'); box(g, -30, -28, 60, 7, 2, '#6a3f86');
    for (const [x, r] of [[-26, 18], [26, 18], [-13, 21], [13, 21]]) { g.beginPath(); g.ellipse(x, -52, r, 28, 0, 0, 7); g.fillStyle = Math.abs(x) > 20 ? '#dd6f1a' : '#ee8427'; g.fill(); }
    g.beginPath(); g.ellipse(0, -52, 13, 29, 0, 0, 7); g.fillStyle = '#f79a3e'; g.fill();
    line(g, [[0, -80], [3, -90], [12, -95]], '#4b7a35', 7); poly(g, [[2, -84], [-20, -92], [-12, -80]], '#5f9a45');
    poly(g, [[-20, -54], [-12, -66], [-4, -54]], '#fff1a8'); poly(g, [[8, -54], [16, -66], [24, -54]], '#fff1a8'); poly(g, [[-16, -44], [20, -44], [12, -34], [2, -38], [-8, -34]], '#fff1a8');
  },
  tree(g, f) {
    legs(g, f, -8, 8); box(g, -10, -24, 20, 16, 2, '#e8b98a'); box(g, -10, -14, 20, 5, 0, '#e2533f');
    poly(g, [[-38, -20], [38, -20], [0, -60]], '#2f7d4f'); poly(g, [[-31, -44], [31, -44], [0, -82]], '#38925d'); poly(g, [[-23, -68], [23, -68], [0, -102]], '#45a86d');
    for (const [x, y, c] of [[-24, -25, '#e2533f'], [22, -26, '#f4c542'], [-17, -71, '#f4c542'], [16, -72, '#e2533f'], [-26, -48, '#8fd0ff'], [25, -49, '#f58fb3']]) dot(g, x, y, 5 + (f ? 0.8 : 0), c);
    face(g, 2, -48, 8, 'calm', 1); drawEvo(g, [0, -100, 'star']);
  },
  daruma(g, f) {
    g.save(); g.rotate(f ? 0.09 : -0.09);
    g.beginPath(); g.ellipse(0, -44, 42, 44, 0, 0, 7); g.fillStyle = '#c8322b'; g.fill(); g.beginPath(); g.ellipse(4, -54, 27, 22, 0, 0, 7); g.fillStyle = '#ffeedd'; g.fill();
    line(g, [[-18, -68], [-6, -72], [0, -66]], INK, 5); line(g, [[26, -68], [14, -72], [8, -66]], INK, 5); dot(g, -7, -56, 7, '#fff'); dot(g, 15, -56, 7, '#fff'); dot(g, -5, -56, 3.6, INK); dot(g, 17, -56, 3.6, INK);
    line(g, [[-3, -42], [4, -44], [11, -42]], INK, 3); line(g, [[-30, -22], [-18, -12], [-24, -28]], '#f4c542', 4); line(g, [[32, -22], [20, -12], [26, -28]], '#f4c542', 4); box(g, -6, -26, 20, 16, 3, '#f4c542');
    box(g, -26, -8, 52, 9, 4, '#34384b'); g.restore();
  },
  choco(g, f) {
    legs(g, f, -10, 13); box(g, -28, -92, 56, 82, 5, '#6b3f2a');
    for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) box(g, -24 + i * 17, -50 + r * 15, 14, 12, 2, '#8a5638');
    box(g, -23, -86, 46, 30, 4, '#f7d9c0'); face(g, 2, -74, 9, 'calm', 1);
    poly(g, [[-31, -24], [-20, -18], [-10, -25], [0, -18], [10, -25], [20, -18], [31, -24], [31, -8], [-31, -8]], '#d63d5e');
    const y = -62 - f * 5; dot(g, 36, y, 7, '#f0567a'); dot(g, 47, y, 7, '#f0567a'); poly(g, [[30, y + 3], [53, y + 3], [41.5, y + 17]], '#f0567a');
  },

  /* ---------- アイテム ---------- */
  it_candy(g) { poly(g, [[-16, -30], [-38, -46], [-34, -14]], '#f7a1b5'); poly(g, [[16, -30], [38, -46], [34, -14]], '#f7a1b5'); dot(g, 0, -30, 20, '#f4c542'); line(g, [[-8, -42], [2, -30], [-4, -18]], '#fff6d3', 5); },
  it_ticket(g) { g.save(); g.translate(0, -30); g.rotate(-0.2); box(g, -34, -18, 68, 36, 4, '#e2533f'); dot(g, -34, 0, 6, '#fffdf6'); dot(g, 34, 0, 6, '#fffdf6'); poly(g, [[-14, -11], [4, 0], [-14, 11]], '#fffdf6'); poly(g, [[2, -11], [20, 0], [2, 11]], '#fffdf6'); g.restore(); },
  it_bandage(g) { g.save(); g.translate(0, -30); g.rotate(-0.6); box(g, -38, -13, 76, 26, 13, '#e8b98a'); box(g, -13, -13, 26, 26, 2, '#fbe3c8'); for (const x of [-6, 6]) for (const y of [-6, 6]) dot(g, x, y, 2, '#c98f5c'); g.restore(); },
  it_fixtape(g) { poly(g, [[-34, -10], [-30, -44], [8, -54], [34, -20], [38, -8]], '#3d8fd1'); dot(g, -6, -30, 14, '#fffdf6'); dot(g, -6, -30, 6, '#3d8fd1'); line(g, [[10, -6], [44, -6]], '#fffdf6', 7); },
  it_computer(g) { box(g, -34, -62, 68, 46, 5, '#e8edf1'); box(g, -28, -56, 56, 32, 3, '#1f6b5a'); dot(g, -11, -42, 4, '#9df0a8'); dot(g, 11, -42, 4, '#9df0a8'); line(g, [[-9, -33], [0, -29], [9, -33]], '#9df0a8', 3); box(g, -7, -17, 14, 8, 0, '#a9b4c0'); box(g, -38, -10, 76, 13, 4, '#a9b4c0'); for (let i = 0; i < 6; i++) box(g, -33 + i * 11.5, -7, 8, 6, 1, '#4c5168'); },
  it_sniper(g) { g.strokeStyle = '#e2533f'; g.lineWidth = 6; g.beginPath(); g.arc(0, -32, 24, 0, 7); g.stroke(); for (const [a, b] of [[[-38, -32], [-12, -32]], [[38, -32], [12, -32]], [[0, -70], [0, -44]], [[0, 6], [0, -20]]]) line(g, [a, b], INK, 5); dot(g, 0, -32, 5, '#e2533f'); },
  it_fullnote(g) { box(g, -26, -64, 54, 62, 4, '#2f6fb3'); box(g, -18, -60, 44, 54, 2, '#fffdf6'); for (const y of [-50, -40, -30]) line(g, [[-12, y], [20, y]], '#a9c4d8', 2.5); for (let i = 0; i < 5; i++) dot(g, -24, -56 + i * 12, 3, '#cfd5dd'); poly(g, [[10, -40], [30, -18], [18, -18], [18, 2], [2, 2], [2, -18], [-10, -18]], '#f4c542'); },
  it_horn(g) { poly(g, [[-30, -38], [-30, -22], [22, -4], [22, -56]], '#f08a24'); g.beginPath(); g.ellipse(22, -30, 9, 26, 0, 0, 7); g.fillStyle = '#ffd08a'; g.fill(); box(g, -40, -38, 12, 16, 3, INK); line(g, [[-14, -20], [-10, -4]], INK, 6); line(g, [[38, -44], [46, -50]], '#e2533f', 4); line(g, [[40, -30], [50, -30]], '#e2533f', 4); },

  /* ---------- デジタルの世界の敵（digital.js） ---------- */
  pixel(g, f) {                                        // 四角い点が集まってできた虫
    const a = f ? 3 : -3, P = (x, y, c, s = 9) => { g.fillStyle = c; g.fillRect(x, y, s, s); };
    for (const x of [-16, -4, 8]) line(g, [[x + 4, -14], [x + 4 + a, -2], [x + 9 + a, -2]], INK, 3);
    [[-22, -40], [-13, -40], [-4, -40], [5, -40], [14, -40], [-22, -31], [-13, -31], [-4, -31], [5, -31], [14, -31], [-13, -49], [-4, -49], [5, -49], [-13, -22], [-4, -22], [5, -22]].forEach(([x, y], i) => P(x, y, i % 3 ? '#c03ad8' : '#ff6ad5'));
    P(-31, -36, '#c03ad8'); P(-31, -45, '#ff6ad5'); P(-20, -62, INK, 4); P(-8, -62, INK, 4); line(g, [[-18, -58], [-24, -66 + a]], INK, 2.5); line(g, [[-6, -58], [-2, -68 - a]], INK, 2.5);
    P(-24, -42, '#ffffff', 6); P(-10, -42, '#ffffff', 6); P(-22, -40, INK, 3); P(-8, -40, INK, 3); P(-20, -30, '#ffe14a', 8);
  },
  popup(g, f) {                                        // 目の前に開く、おしつけがましい広告の窓
    const a = f ? 4 : -4; legs(g, f, -10, 14);
    g.save(); g.translate(0, a * 0.5); g.rotate(-0.06);
    box(g, -36, -96, 72, 84, 6, '#fffdf6'); box(g, -36, -96, 72, 16, 6, '#ff4a6a'); box(g, 16, -93, 12, 10, 2, '#ffffff'); line(g, [[19, -91], [25, -85]], '#ff4a6a', 2.5); line(g, [[25, -91], [19, -85]], '#ff4a6a', 2.5);
    box(g, -28, -74, 56, 22, 4, '#ffe14a'); g.fillStyle = '#d8263a'; g.font = '900 13px "BIZ UDPGothic","Meiryo",sans-serif'; g.textAlign = 'center'; g.fillText('いまだけ!', 0, -58);
    face(g, -2, -38, 10, 'angry', -1); for (const y of [-22, -16]) line(g, [[-24, y], [24, y]], '#cfd5dd', 3);
    g.restore(); line(g, [[-36, -60], [-54, -70 + a]], '#ff4a6a', 4); poly(g, [[-60, -78 + a], [-48, -74 + a], [-56, -64 + a]], '#ffe14a');
  },
  virus(g, f) {                                        // とげの先に玉のついた、べたべたの雲
    const a = mix(f, 0, 0.15);
    for (let i = 0; i < 10; i++) { const t = i / 10 * 6.283 + a; line(g, [[Math.cos(t) * 24, -40 + Math.sin(t) * 24], [Math.cos(t) * 40, -40 + Math.sin(t) * 40]], '#7a3fc4', 5); dot(g, Math.cos(t) * 41, -40 + Math.sin(t) * 41, 6, i % 2 ? '#4cc95f' : '#b06aff'); }
    dot(g, 0, -40, 30, '#7a3fc4'); dot(g, -6, -46, 22, '#9a5ae0'); for (const [x, y] of [[-14, -14], [8, -12], [18, -20]]) dot(g, x, y, 5, '#7a3fc4');
    face(g, -6, -42, 9, 'angry', -1); dot(g, 10, -26, 4, '#4cc95f');
  },
  cable(g, f) {                                        // こんがらがったコード。先のプラグが頭
    const a = f ? 3 : -3;
    g.strokeStyle = '#2c2a3a'; g.lineWidth = 8; g.lineCap = 'round';
    for (const [x, y, r] of [[8, -26, 22], [-4, -34, 18], [14, -40, 16], [2, -18, 14]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.7, a * 0.05, 0, 6.283); g.stroke(); }
    g.strokeStyle = '#5a6a8a'; g.lineWidth = 3; for (const [x, y, r] of [[8, -26, 22], [-4, -34, 18]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.7, a * 0.05, 3.6, 5.6); g.stroke(); }
    line(g, [[-14, -40], [-30, -56 + a], [-40, -58 + a]], '#2c2a3a', 8);
    box(g, -66, -72 + a, 28, 26, 5, '#e8edf1'); box(g, -66, -72 + a, 8, 26, 4, '#cfd5dd'); for (const y of [-66, -54]) box(g, -76, y + a, 12, 5, 1, '#f4c542');
    dot(g, -54, -64 + a, 3, INK); dot(g, -46, -64 + a, 3, INK); line(g, [[-56, -54 + a], [-50, -57 + a], [-44, -54 + a]], INK, 2.5); line(g, [[-58, -70 + a], [-50, -67 + a]], INK, 2.5);
    for (const x of [-6, 18]) line(g, [[x, -8], [x + a, 0]], '#2c2a3a', 6);
  },
  drone(g, f) {                                        // 4つのプロペラで空にうかぶ、目玉のカメラ
    const a = mix(f, -1, 1), y = -66 + a * 3;
    for (const x of [-34, 34]) { line(g, [[x * 0.5, y], [x, y - 10]], '#5a6a8a', 5); g.beginPath(); g.ellipse(x, y - 14, 22, 4 + a * 1.5, 0, 0, 7); g.fillStyle = 'rgba(200,220,240,.75)'; g.fill(); dot(g, x, y - 12, 4, '#2c2a3a'); }
    box(g, -26, y - 10, 52, 22, 9, '#3a4a6a'); box(g, -26, y - 10, 52, 8, 6, '#5a6a8a'); dot(g, -10, y + 14, 13, '#1a1f3a'); dot(g, -10, y + 14, 8, '#ff4a4a'); dot(g, -13, y + 11, 3, '#ffffff');
    line(g, [[-20, y + 8], [-28, y + 2]], INK, 3); line(g, [[18, y + 12], [22, y + 26]], '#5a6a8a', 3); line(g, [[-4, y + 12], [-2, y + 26]], '#5a6a8a', 3); dot(g, 20, y - 2, 3, '#4cc95f');
  },
  glitch(g, f) {                                       // 画面のみだれが固まった、色のずれたかたまり
    const a = f ? 4 : -4; legs(g, f, -8, 18);
    box(g, -36 + a, -92, 72, 84, 4, 'rgba(255,60,90,.75)'); box(g, -36 - a, -92, 72, 84, 4, 'rgba(60,220,255,.75)'); box(g, -36, -92, 72, 84, 4, '#2a2a3a');
    for (const [x, y, w, c] of [[-36, -82, 50, '#5fe8ff'], [-20, -66, 56, '#ff6ad5'], [-36, -40, 40, '#ffe14a'], [-10, -26, 46, '#4cc95f'], [-30, -54, 30, '#ffffff']]) { g.fillStyle = c; g.fillRect(x + a * 0.5, y, w, 5); }
    dot(g, -14, -70, 7, '#ffffff'); dot(g, 10, -70, 7, '#ffffff'); g.fillStyle = INK; g.fillRect(-17, -73, 6, 6); g.fillRect(7, -73, 6, 6);
    line(g, [[-24, -82], [-8, -78]], '#ffffff', 3); line(g, [[20, -82], [4, -78]], '#ffffff', 3); line(g, [[-14, -48], [-6, -52], [2, -46], [10, -52]], '#ffffff', 3);
    for (const d of [-1, 1]) line(g, [[d * 36, -60], [d * 52, -52 - a * d], [d * 54, -36 - a * d]], '#2a2a3a', 10);
  },
  mousebig(g, f) {                                     // コードを切った大きなワイヤレスマウス。ボタンの目と、ホイールのつの
    const a = f ? 4 : -4; legs(g, f, -10, 30);
    g.strokeStyle = '#2c2a3a'; g.lineWidth = 6; g.beginPath(); g.moveTo(54, -40); g.quadraticCurveTo(90, -30, 84, -66 + a); g.stroke(); line(g, [[80, -72 + a], [92, -64 + a]], '#f4c542', 4); line(g, [[80, -60 + a], [92, -68 + a]], '#f4c542', 4);   // 切れたコードのしっぽ
    g.beginPath(); g.ellipse(0, -66, 62, 58, 0, 0, 7); g.fillStyle = '#3a3f5a'; g.fill(); g.beginPath(); g.ellipse(-6, -70, 54, 50, 0, 0, 7); g.fillStyle = '#596182'; g.fill();
    line(g, [[-58, -82], [56, -82]], '#2c2a3a', 4); line(g, [[0, -122], [0, -82]], '#2c2a3a', 4);
    box(g, -6, -112, 12, 26, 6, '#ff4a6a'); for (const y of [-106, -98, -92]) line(g, [[-4, y], [4, y]], '#ffc0cc', 2);
    for (const x of [-28, 28]) { dot(g, x, -98, 12, '#ffffff'); dot(g, x - 3, -96, 6, '#d8263a'); } line(g, [[-44, -116], [-16, -106]], INK, 6); line(g, [[44, -116], [16, -106]], INK, 6);
    poly(g, [[-30, -60], [30, -60], [22, -40], [-22, -40]], '#1a1f3a'); for (const x of [-20, -4, 12]) poly(g, [[x, -60], [x + 8, -60], [x + 4, -50]], '#ffffff');
    poly(g, [[-20, -124], [-12, -146], [-2, -128], [8, -150], [16, -128], [26, -144], [24, -122]], '#f4c542');
    for (const d of [-1, 1]) { line(g, [[d * 58, -64], [d * 82, -54 - a * d], [d * 92, -74 - a * d]], '#3a3f5a', 12); dot(g, d * 92, -76 - a * d, 9, '#596182'); }
  },
  datakumo(g, f) {                                     // なんでも雲にしまいこむ大王。おなかに上向きのやじるし
    const a = mix(f, -4, 4);
    for (const [x, y, w, h, c] of [[-96, -140, 30, 36, '#ffe14a'], [-110, -80, 28, 34, '#5f8cff'], [96, -130, 32, 26, '#4cc95f']]) { box(g, x, y + a, w, h, 3, '#ffffff'); box(g, x + 4, y + 4 + a, w - 8, h * 0.45, 2, c); }   // うかぶファイル
    for (const [x, y, r, c] of [[-56, -36, 34, '#9fb4d9'], [56, -36, 34, '#9fb4d9'], [0, -30, 40, '#9fb4d9'], [-40, -72, 42, '#c9d8ef'], [42, -72, 42, '#c9d8ef'], [0, -96, 50, '#e3ecf9'], [-30, -116, 28, '#f4f8ff'], [30, -118, 26, '#f4f8ff']]) dot(g, x, y, r, c);
    poly(g, [[0, -66], [22, -42], [10, -42], [10, -16], [-10, -16], [-10, -42], [-22, -42]], '#5f8cff');
    for (const x of [-24, 24]) { dot(g, x, -98, 10, '#ffffff'); dot(g, x - 2, -97, 5, '#3a2a6a'); } line(g, [[-38, -114], [-14, -106]], INK, 5); line(g, [[38, -114], [14, -106]], INK, 5); line(g, [[-10, -80], [0, -84], [10, -80]], INK, 4);
    poly(g, [[-24, -142], [-18, -168], [-6, -150], [0, -174], [6, -150], [18, -168], [24, -142]], '#f4c542'); dot(g, 0, -156, 4, '#5f8cff');
    for (const x of [-60, -20, 20, 60]) { g.globalAlpha = 0.6; line(g, [[x, -4], [x - 6, 12 + a]], '#5f8cff', 4); } g.globalAlpha = 1;
  },
  sumaou(g, f) {                                       // 通知のバッジをいっぱいつけた、つのとマントのスマホ
    const a = f ? 4 : -4; g.save(); g.scale(0.9, 0.9); legs(g, f, -10, 22);
    g.fillStyle = '#5a1030'; g.beginPath(); g.moveTo(-40, -140); g.quadraticCurveTo(-80, -70, -70, -4 + a); g.lineTo(70, -4 - a); g.quadraticCurveTo(80, -70, 40, -140); g.fill();   // マント
    box(g, -42, -160, 84, 152, 14, '#1a1a24'); box(g, -36, -150, 72, 132, 8, '#2a2f6a'); box(g, -10, -156, 20, 4, 2, '#3a3a4a');
    for (const d of [-1, 1]) poly(g, [[d * 22, -158], [d * 46, -196], [d * 36, -156]], '#d8263a');
    for (const x of [-16, 16]) { dot(g, x, -116, 10, '#ffffff'); dot(g, x - 2, -115, 5, '#d8263a'); } line(g, [[-30, -132], [-6, -124]], '#ffffff', 5); line(g, [[30, -132], [6, -124]], '#ffffff', 5);
    poly(g, [[-18, -94], [18, -94], [12, -80], [-12, -80]], '#0e0e18'); for (const x of [-12, 2]) poly(g, [[x, -94], [x + 8, -94], [x + 4, -86]], '#ffffff');
    for (let r = 0; r < 3; r++) box(g, -28, -70 + r * 16, 56, 12, 4, ['#5fe8ff', '#ffe14a', '#ff6ad5'][r]);
    for (const [x, y, n] of [[38, -156, '99'], [-46, -110, '!'], [44, -70, '5']]) { dot(g, x, y + a * 0.5, 11, '#ff3a3a'); g.fillStyle = '#ffffff'; g.font = '900 12px sans-serif'; g.textAlign = 'center'; g.fillText(n, x, y + 4 + a * 0.5); }
    for (const d of [-1, 1]) line(g, [[d * 42, -80], [d * 66, -70 - a * d], [d * 74, -92 - a * d]], '#1a1a24', 11);
    g.restore();
  },
  zeroichi(g, f) {                                     // 0と1でできた帝王。モニターの頭に王冠、光るマント
    const a = f ? 4 : -4; g.save(); g.scale(0.86, 0.86);
    g.fillStyle = '#2a0f5a'; g.beginPath(); g.moveTo(-36, -120); g.quadraticCurveTo(-96, -60, -88, -2 + a); g.lineTo(88, -2 - a); g.quadraticCurveTo(96, -60, 36, -120); g.fill();
    g.globalAlpha = 0.7; g.fillStyle = '#5fe8ff'; g.font = '700 14px monospace'; g.textAlign = 'center'; for (let i = 0; i < 14; i++) g.fillText(i % 3 ? '1' : '0', -70 + (i % 7) * 23, -70 + Math.floor(i / 7) * 40); g.globalAlpha = 1;
    legs(g, f, -10, 18);
    box(g, -30, -96, 60, 88, 8, '#14142a'); for (let r = 0; r < 5; r++) { g.fillStyle = r % 2 ? '#2fd0ff' : '#ff6ad5'; g.font = '700 15px monospace'; g.fillText(['10110', '01001', '11010', '00101', '10011'][r], 0, -78 + r * 15); }
    box(g, -10, -110, 20, 16, 2, '#3a3a5a');
    box(g, -52, -176, 104, 72, 10, '#c9d2de'); box(g, -46, -170, 92, 60, 6, '#05050f');
    for (const x of [-20, 20]) { box(g, x - 10, -152, 20, 14, 2, '#ff3a5a'); box(g, x - 4, -148, 6, 6, 0, '#ffffff'); } line(g, [[-34, -160], [-10, -154]], '#5fe8ff', 4); line(g, [[34, -160], [10, -154]], '#5fe8ff', 4);
    for (let i = 0; i < 6; i++) box(g, -24 + i * 8, -130, 6, 6 + (i % 2) * 4, 1, '#5fe8ff');
    poly(g, [[-40, -176], [-46, -206], [-24, -188], [0, -212], [24, -188], [46, -206], [40, -176]], '#f4c542'); for (const [x, y, c] of [[-40, -200, '#ff3a5a'], [0, -204, '#5fe8ff'], [40, -200, '#4cc95f']]) dot(g, x, y, 5, c);
    for (const d of [-1, 1]) { line(g, [[d * 30, -84], [d * 58, -70 - a * d], [d * 70, -94 - a * d]], '#14142a', 12); box(g, d * 70 - 8, -110 - a * d, 16, 16, 3, d < 0 ? '#2fd0ff' : '#ff6ad5'); }
    g.restore();
  },

  /* ---------- 色がない世界の敵（tape.js） ---------- */
  tapebit(g, f) {                                      // ちぎれたテープのはしっこ。ぎざぎざの口
    const a = f ? 4 : -4; legs(g, f, -8, 8);
    g.save(); g.translate(0, -30); g.rotate(0.15 + a * 0.02);
    g.globalAlpha = 0.9; poly(g, [[-22, -14], [18, -14], [22, -8], [18, -2], [22, 4], [18, 10], [22, 14], [-22, 14]], '#d8f0ff'); g.globalAlpha = 1;
    line(g, [[-22, -14], [18, -14]], '#9fc8e0', 2); line(g, [[-22, 14], [22, 14]], '#9fc8e0', 2);
    g.restore(); face(g, -6, -32, 7, 'angry', -1);
  },
  tapeball(g, f) {                                     // こんがらがったテープのかたまり
    const a = f ? 0.2 : 0;
    g.strokeStyle = '#cfe6f2'; g.lineWidth = 7;
    for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(0, -34, 30 - i * 2, 18 + i * 3, i * 0.7 + a, 0, 7); g.stroke(); }
    dot(g, 0, -34, 20, '#e8f6ff'); g.strokeStyle = '#8fb8d0'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(0, -34, 26, 14, i * 1.1 + a, 0, 7); g.stroke(); }
    face(g, -4, -36, 8, 'angry', -1); line(g, [[24, -20], [40, -8 + (f ? 4 : 0)]], '#cfe6f2', 6);
  },
  gumking(g, f) {                                      // ガムテープの王さま。茶色い大きな輪に、王冠
    const a = f ? 4 : -4; legs(g, f, -12, 30);
    g.save(); g.translate(0, -84 + a * 0.4);
    dot(g, 0, 0, 72, '#a8743c'); dot(g, 0, 0, 62, '#c48a4a'); for (let i = 0; i < 8; i++) { g.strokeStyle = '#9a6530'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 50 + i * 2, i, i + 1.2); g.stroke(); }
    dot(g, 0, 0, 34, '#5a3a22'); dot(g, 0, 0, 28, '#3a2416');
    g.restore();
    for (const x of [-24, 24]) { dot(g, x, -100, 11, '#ffffff'); dot(g, x - 3, -98, 5, '#d8263a'); } line(g, [[-40, -116], [-12, -106]], INK, 6); line(g, [[40, -116], [12, -106]], INK, 6);
    poly(g, [[-26, -70], [26, -70], [18, -54], [-18, -54]], '#1a0e08'); for (const x of [-16, -2, 12]) poly(g, [[x, -70], [x + 8, -70], [x + 4, -62]], '#ffffff');
    poly(g, [[60, -84], [104, -72 + a], [100, -56 + a], [58, -66]], '#c48a4a'); line(g, [[64, -80], [100, -68 + a]], '#9a6530', 2);   // のびたガムテープ
    poly(g, [[-30, -150], [-24, -176], [-10, -158], [0, -182], [10, -158], [24, -176], [30, -150]], '#f4c542'); dot(g, 0, -164, 5, '#ff5a6a');
    for (const d of [-1, 1]) line(g, [[d * 68, -60], [d * 88, -44 - a * d], [d * 94, -62 - a * d]], '#a8743c', 12);
  },

  /* ---------- 地上編・地中編の敵（ステージ51〜70） ---------- */
  leaf(g, f) {                                         // 風にのってくる、茶色いかれはっぱ
    const a = f ? 5 : -3; legs(g, f, -10, 6);
    g.save(); g.translate(0, -36 + a * 0.6); g.rotate(-0.35 + a * 0.03);
    g.beginPath(); g.moveTo(-30, 0); g.quadraticCurveTo(-6, -30, 30, 0); g.quadraticCurveTo(-6, 30, -30, 0); g.fillStyle = '#c0782f'; g.fill();
    g.beginPath(); g.moveTo(-30, 0); g.quadraticCurveTo(-6, -30, 30, 0); g.fillStyle = '#d89a48'; g.fill();
    line(g, [[-32, 0], [34, 0]], '#7a4a1c', 3); for (const x of [-14, 0, 14]) { line(g, [[x, 0], [x + 8, -10]], '#7a4a1c', 2); line(g, [[x, 0], [x + 8, 10]], '#7a4a1c', 2); }
    g.restore(); face(g, -4, -40 + a * 0.6, 8, 'angry', -1);
    g.globalAlpha = 0.6; for (const y of [-56, -44]) line(g, [[22, y], [40, y - 3]], '#cfe6f5', 3); g.globalAlpha = 1;
  },
  can(g, f) {                                          // ポイすてされた、へこんだ空きかん
    const a = f ? 3 : -3; legs(g, f, -10, 10);
    box(g, -20, -70, 40, 60, 6, '#d8263a'); box(g, -20, -70, 10, 60, 4, '#ff6a6a'); box(g, -20, -74, 40, 8, 4, '#cfd5dd'); box(g, -20, -14, 40, 6, 3, '#aeb8c4');
    box(g, -20, -52, 40, 14, 0, '#fffdf6'); g.fillStyle = '#d8263a'; g.font = '900 10px sans-serif'; g.textAlign = 'center'; g.fillText('〜〜', 0, -41);
    poly(g, [[12, -64], [20, -58], [20, -46], [14, -52]], '#a81c2c');   // へこみ
    box(g, -4, -80 + a * 0.3, 12, 5, 2, '#aeb8c4'); face(g, -2, -28, 8, 'angry', -1);
    for (const d of [-1, 1]) line(g, [[d * 20, -36], [d * 30, -26 - a * d]], INK, 4);
  },
  mud(g, f) {                                          // どろでできた、まんまるのだんご
    const a = f ? 3 : -3;
    for (const [x, y, r] of [[-26, -6, 8], [24, -4, 7]]) dot(g, x, y, r, '#6a4a2a');
    dot(g, 0, -34, 32, '#7a5232'); dot(g, -8, -42, 22, '#946a42'); for (const [x, y] of [[10, -50], [16, -22], [-18, -22], [-2, -60]]) dot(g, x, y, 4, '#5a3a1c');
    face(g, -6, -36, 10, 'angry', -1);
    dot(g, -46, -62 + a, 10, '#7a5232'); dot(g, -50, -66 + a, 4, '#946a42'); line(g, [[-24, -44], [-40, -56 + a]], '#7a5232', 8);   // 投げるどろ
  },
  tire(g, f) {                                         // 空き地にすてられた、空気のぬけた大きなタイヤ
    const a = f ? 5 : -5; legs(g, f, -14, 30);
    g.save(); g.translate(0, -82 + a * 0.5); g.scale(1, 0.92);
    dot(g, 0, 0, 74, '#26262e'); for (let i = 0; i < 18; i++) { const t = i / 18 * 6.283 + (f ? 0.17 : 0); box(g, Math.cos(t) * 66 - 6, Math.sin(t) * 66 - 6, 12, 12, 3, '#3a3a44'); }
    dot(g, 0, 0, 44, '#4a4a56'); dot(g, 0, 0, 30, '#b9b3a1'); dot(g, 0, 0, 10, '#8a8478');
    g.restore();
    for (const x of [-26, 26]) { dot(g, x, -112, 13, '#ffffff'); dot(g, x - 3, -110, 6, '#d8263a'); } line(g, [[-44, -130], [-14, -118]], '#ffd84d', 6); line(g, [[44, -130], [14, -118]], '#ffd84d', 6);
    poly(g, [[-28, -54], [28, -54], [20, -36], [-20, -36]], '#0e0e14'); for (const x of [-18, -2, 14]) poly(g, [[x, -54], [x + 8, -54], [x + 4, -45]], '#ffffff');
    line(g, [[56, -108], [80, -126]], '#aeb8c4', 5); box(g, 74, -134, 14, 8, 2, '#8b96a5');   // パンクの原因の、ささったくぎ
    poly(g, [[-22, -156], [-14, -178], [-4, -160], [6, -182], [14, -160], [24, -176], [26, -154]], '#f4c542');
  },
  signal(g, f) {                                       // 赤も黄も青もいっぺんに光らせる、こわれた信号機
    const a = f ? 4 : -4; legs(g, f, -10, 22);
    box(g, -8, -92, 16, 84, 3, '#6f747a');
    box(g, -42, -178, 84, 92, 12, '#2c3038'); box(g, -42, -178, 84, 12, 8, '#4a505a');
    [['#ff4a3a', -160], ['#ffd84d', -132], ['#4cd46a', -104]].forEach(([c, y]) => { g.globalAlpha = 0.35; dot(g, 0, y + 2, 20, c); g.globalAlpha = 1; dot(g, 0, y + 2, 12, c); });
    for (const x of [-12, 12]) { dot(g, x, -160, 4, INK); } line(g, [[-20, -170], [-6, -166]], INK, 3); line(g, [[20, -170], [6, -166]], INK, 3);
    line(g, [[-8, -98], [0, -104], [8, -98]], INK, 3);
    line(g, [[-36, -186], [-28, -176]], '#ffd84d', 4); line(g, [[38, -188], [28, -176]], '#ffd84d', 4); line(g, [[0, -190], [0, -180]], '#ffd84d', 4);   // ちかちか
    for (const d of [-1, 1]) { line(g, [[d * 42, -130], [d * 66, -118 - a * d], [d * 74, -140 - a * d]], '#4a505a', 10); box(g, d * 74 - 10, -158 - a * d, 20, 20, 4, d < 0 ? '#ff4a3a' : '#4cd46a'); }
  },
  pebble(g, f) {                                       // 小さくてかたい、じゃりいし
    const a = f ? 2 : -2; legs(g, f, -8, 8);
    poly(g, [[-22, -10], [-26, -30], [-14, -46], [8, -48], [24, -36], [22, -14], [6, -6]], '#8a8478'); poly(g, [[-22, -12], [-24, -30], [-12, -44], [0, -30], [-8, -16]], '#a8a296');
    for (const [x, y] of [[10, -24], [14, -38]]) dot(g, x, y, 2.5, '#6a645a'); face(g, -6, -28 + a * 0.3, 7, 'angry', -1);
  },
  root(g, f) {                                         // うねうねのびる、木の根っこ
    const a = f ? 4 : -4;
    g.strokeStyle = '#8a6238'; g.lineCap = 'round';
    for (const [x, w] of [[-10, 12], [10, 10], [2, 8]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 14, -30, x - 4, -56); g.stroke(); }
    dot(g, 0, -62, 22, '#7a5232'); dot(g, -6, -66, 14, '#946a42'); face(g, -4, -62, 8, 'angry', -1);
    g.lineWidth = 6; g.beginPath(); g.moveTo(-18, -66); g.quadraticCurveTo(-40, -80 + a, -58, -62 + a); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(-58, -62 + a); g.lineTo(-66, -70 + a); g.moveTo(-58, -62 + a); g.lineTo(-64, -54 + a); g.stroke();
    for (const [x, y] of [[-4, -86], [10, -84]]) line(g, [[x, y + 6], [x + 2, y - 4]], '#5fa04a', 4);
  },
  magma(g, f) {                                        // 地底からわく、熱いどろどろ
    const a = f ? 3 : -3;
    g.fillStyle = '#c2401c'; g.beginPath(); g.moveTo(-30, 0); g.quadraticCurveTo(-34, -44, 0, -50 + a); g.quadraticCurveTo(34, -44, 30, 0); g.fill();
    g.fillStyle = '#ff7a2e'; g.beginPath(); g.moveTo(-22, -6); g.quadraticCurveTo(-24, -38, 0, -42 + a); g.quadraticCurveTo(18, -38, 14, -6); g.fill();
    for (const [x, y, r] of [[-12, -22, 5], [10, -14, 4]]) dot(g, x, y, r, '#ffd84d');
    face(g, -4, -32 + a * 0.5, 9, 'angry', -1); g.globalAlpha = 0.6; for (const [x, y] of [[-10, -62], [8, -68]]) dot(g, x, y + a, 4, '#ff9a5c'); g.globalAlpha = 1;
  },
  mogura(g, f) {                                       // ヘルメットをかぶった、どろだらけのもぐらの大将
    const a = f ? 4 : -4; legs(g, f, -12, 26);
    g.beginPath(); g.ellipse(0, -74, 60, 64, 0, 0, 7); g.fillStyle = '#5a3a28'; g.fill(); g.beginPath(); g.ellipse(-8, -70, 44, 50, 0, 0, 7); g.fillStyle = '#7a5440'; g.fill();
    for (const [x, y] of [[30, -40], [-30, -30], [20, -110]]) dot(g, x, y, 7, '#4a2e1c');
    g.beginPath(); g.ellipse(-50, -86, 20, 14, 0, 0, 7); g.fillStyle = '#f2a0b0'; g.fill(); dot(g, -66, -88, 6, '#d8607a');   // ピンクの鼻
    for (const x of [-30, -6]) { dot(g, x, -108, 5, INK); } line(g, [[-38, -118], [-24, -114]], INK, 3); line(g, [[2, -118], [-12, -114]], INK, 3);
    for (const y of [-92, -82]) line(g, [[-56, y], [-80, y - 4]], INK, 2);
    g.beginPath(); g.arc(0, -126, 46, Math.PI, 0); g.fillStyle = '#f4c542'; g.fill(); box(g, -50, -130, 100, 10, 4, '#d8a52a'); dot(g, 0, -150, 12, '#fff6c9'); dot(g, 0, -150, 8, '#ffe14a');   // ライト付きヘルメット
    for (const d of [-1, 1]) { line(g, [[d * 54, -70], [d * 80, -56 - a * d]], '#5a3a28', 14); for (let i = -1; i <= 1; i++) line(g, [[d * 82, -56 - a * d], [d * 94, -62 + i * 7 - a * d]], '#efe6d2', 4); }
  },
  coreking(g, f) {                                     // 地球のまん中でねむっていた、マグマの大魔神
    const a = f ? 4 : -4; g.save(); g.scale(0.88, 0.88);
    for (const d of [-1, 1]) { line(g, [[d * 20, -30], [d * 30, 0 + (d * a > 0 ? -4 : 0)]], '#3a1a12', 18); box(g, d * 30 - 16, -8, 32, 10, 4, '#2a120c'); }
    poly(g, [[-70, -40], [-80, -130], [-46, -176], [46, -176], [80, -130], [70, -40], [40, -24], [-40, -24]], '#3a1a12');   // 岩の体
    poly(g, [[-58, -50], [-64, -126], [-36, -162], [0, -168], [-20, -120], [-40, -60]], '#5a2a18');
    g.strokeStyle = '#ff7a2e'; g.lineWidth = 5; g.lineCap = 'round'; for (const pts of [[[-50, -70], [-30, -90], [-40, -110]], [[40, -60], [24, -86], [44, -120]], [[-10, -40], [6, -60], [-4, -78]]]) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }   // マグマのひび
    dot(g, 0, -64, 18, '#ffd84d'); dot(g, 0, -64, 11, '#ff7a2e');
    for (const d of [-1, 1]) { poly(g, [[d * 10, -136], [d * 40, -150], [d * 38, -128], [d * 16, -122]], '#ffe14a'); line(g, [[d * 8, -142], [d * 42, -158]], INK, 6); }
    box(g, -30, -112, 60, 18, 6, '#1a0806'); for (let x = -26; x < 26; x += 11) poly(g, [[x, -112], [x + 9, -112], [x + 4.5, -102]], '#ff9a3c');
    for (const [x, h] of [[-40, 30], [-14, 40], [14, 40], [40, 30]]) { poly(g, [[x - 12, -174], [x + a * 0.6, -174 - h], [x + 12, -174]], '#ff5a1f'); poly(g, [[x - 6, -174], [x + a * 0.4, -174 - h * 0.6], [x + 6, -174]], '#ffd84d'); }   // 頭の炎
    for (const d of [-1, 1]) { line(g, [[d * 70, -110], [d * 98, -90 - a * d], [d * 104, -60 - a * d]], '#3a1a12', 20); dot(g, d * 104, -56 - a * d, 16, '#5a2a18'); dot(g, d * 104, -56 - a * d, 7, '#ff7a2e'); }
    g.restore();
  },

  /* ---------- 神への反逆編と、聖夜の敵 ---------- */
  feather(g, f) {                                      // てんしの羽と輪をつけた、ほこり
    const a = mix(f, -4, 8);
    for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { g.beginPath(); g.ellipse(d * (27 + i * 3), -44 + i * 12 + a * (i ? 0.3 : 1), 19 - i * 5, 8, d * (-0.6 + i * 0.5), 0, 7); g.fillStyle = i ? '#dfe6fb' : '#fffefb'; g.fill(); line(g, [[d * 18, -42 + i * 10], [d * (36 + i), -50 + i * 18 + a * (i ? 0.3 : 1)]], '#b9c4e6', 2); }
    for (let i = 0; i < 10; i++) { const t = i / 10 * 6.283 + mix(f, 0, 0.2); dot(g, Math.cos(t) * 16, -34 + Math.sin(t) * 14, 8, i % 2 ? '#b7b2c8' : '#cfcbe0'); }
    dot(g, 0, -34, 17, '#cfcbe0'); face(g, -5, -36, 7, 'angry', 0);
    g.strokeStyle = '#f4c542'; g.lineWidth = 5; g.beginPath(); g.ellipse(0, -66, 16, 5, 0, 0, 7); g.stroke();
  },
  judgepin(g, f) {                                     // てんびんを持った画びょう
    const a = f ? 5 : -5;
    poly(g, [[-5, -26], [5, -26], [0, 0]], '#cfd5dd'); line(g, [[0, -24], [0, -2]], '#8b96a5', 2);
    g.beginPath(); g.ellipse(0, -30, 26, 9, 0, 0, 7); g.fillStyle = '#b98a1e'; g.fill(); box(g, -13, -70, 26, 40, 5, '#e0b02c'); box(g, -13, -70, 8, 40, 4, '#ffe08a'); g.beginPath(); g.ellipse(0, -72, 24, 9, 0, 0, 7); g.fillStyle = '#f4c542'; g.fill();
    line(g, [[-40, -62 + a], [36, -62 - a]], '#6b4a12', 4); for (const [x, y] of [[-40, -62 + a], [36, -62 - a]]) { line(g, [[x - 9, y + 20], [x, y], [x + 9, y + 20]], '#6b4a12', 2); g.beginPath(); g.arc(x, y + 20, 11, 0, Math.PI); g.fillStyle = '#fff1c4'; g.fill(); }
    face(g, -3, -52, 6, 'angry', 0); poly(g, [[-12, -80], [-8, -92], [-2, -82], [2, -95], [7, -82], [12, -91], [13, -79]], '#fffdf6');
  },
  yukidama(g, f) {                                     // マフラーを巻いた雪玉
    const a = f ? 0.5 : 0; line(g, [[-24, -34], [-40, -46 + a * 8]], '#7a5232', 4); line(g, [[-36, -43], [-42, -38]], '#7a5232', 3); line(g, [[24, -32], [40, -40 - a * 8]], '#7a5232', 4);
    dot(g, 0, -28, 28, '#c5dcf2'); dot(g, -2, -31, 25, '#f7fbff');
    for (let i = 0; i < 4; i++) { const t = a * 2 + i * 1.6; dot(g, Math.cos(t) * 17, -29 + Math.sin(t) * 16, 3.5, '#d3e5f6'); }
    dot(g, -13, -34, 4, INK); dot(g, 5, -34, 4, INK); line(g, [[-21, -44], [-9, -40]], INK, 3); line(g, [[13, -44], [1, -40]], INK, 3); poly(g, [[-6, -30], [-26, -26], [-5, -24]], '#f08a24');
    g.strokeStyle = '#d8263a'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.arc(0, -34, 24, 0.35, 2.7); g.stroke(); line(g, [[17, -16], [26, -3]], '#b01828', 8);
  },
  raijin(g, f) {                                       // 雷雲の神。背中に消しゴムのたいこの輪を背負う
    const a = f ? 5 : -5; g.strokeStyle = '#7a5a2a'; g.lineWidth = 6; g.beginPath(); g.arc(0, -92, 74, Math.PI * 1.02, Math.PI * 1.98); g.stroke();
    for (let i = 0; i < 6; i++) { const t = Math.PI * (1.05 + i * 0.18), x = Math.cos(t) * 76, y = -92 + Math.sin(t) * 76; dot(g, x, y, 17, '#a8323a'); dot(g, x, y, 12, '#fbeed2'); for (let k = 0; k < 3; k++) { const q = k * 2.09 + i; dot(g, x + Math.cos(q) * 4.5, y + Math.sin(q) * 4.5, 3, '#2c2a3a'); } }
    for (const [x, y, r, c] of [[-50, -26, 25, '#5b648f'], [50, -26, 25, '#5b648f'], [0, -20, 30, '#5b648f'], [-34, -52, 30, '#7c87b8'], [34, -52, 30, '#7c87b8'], [0, -46, 34, '#7c87b8'], [0, -88, 42, '#96a1d0'], [-30, -100, 20, '#96a1d0'], [30, -100, 20, '#96a1d0'], [-12, -116, 19, '#b3bce4'], [14, -118, 17, '#b3bce4']]) dot(g, x, y, r, c);
    for (const x of [-44, -6, 34]) poly(g, [[x, -14], [x + 14, -14], [x + 7, 0], [x + 16, 0], [x - 5, 22], [x + 2, 6], [x - 7, 6]], '#ffe14a');
    for (const d of [-1, 1]) { poly(g, [[d * 14, -122], [d * 30, -116], [d * 34, -150]], '#ffd84d'); line(g, [[d * 52, -62], [d * 78, -62 - a * d], [d * 86, -82 - a * d]], '#7c87b8', 15); line(g, [[d * 78, -70 - a * d], [d * 100, -104 - a * d]], '#f4c542', 8); line(g, [[d * 97, -99 - a * d], [d * 102, -107 - a * d]], '#f7dcae', 8); }
    for (const x of [-20, 16]) { dot(g, x, -92, 12, '#fff'); dot(g, x - 4, -91, 5, '#b3261e'); } line(g, [[-36, -110], [-10, -101]], INK, 6); line(g, [[32, -110], [6, -101]], INK, 6);
    poly(g, [[-26, -74], [22, -74], [14, -54], [-18, -54]], '#3a1020'); for (const x of [-20, 14]) poly(g, [[x - 5, -74], [x + 5, -74], [x, -60]], '#fff'); line(g, [[-14, -58], [10, -58]], '#e2533f', 5);
  },
  clockgod(g, f) {                                     // サビた柱時計の神。長い針を、やりとして持つ
    const a = f ? 4 : -4; legs(g, f, -8, 22);
    box(g, -30, -52, 60, 44, 6, '#5b3320'); box(g, -24, -48, 48, 36, 4, '#2a1810'); line(g, [[0, -52], [a * 2.2, -22]], '#c9972b', 4); dot(g, a * 2.2, -20, 9, '#f4c542');
    for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283 + (f ? 0.13 : 0); g.save(); g.translate(Math.cos(t) * 60, -98 + Math.sin(t) * 60); g.rotate(t); box(g, -7, -8, 15, 16, 3, '#7a4426'); g.restore(); }   // 歯車のふち
    dot(g, 0, -98, 60, '#8f5230'); dot(g, 0, -98, 49, '#5b3320'); dot(g, 0, -98, 45, '#efe0bd');
    for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283, r = i % 3 ? 38 : 34; line(g, [[Math.cos(t) * 41, -98 + Math.sin(t) * 41], [Math.cos(t) * r, -98 + Math.sin(t) * r]], '#5b3320', i % 3 ? 2.5 : 5); }
    for (const [x, y, r] of [[-40, -134, 7], [46, -70, 9], [30, -142, 5], [-50, -80, 5]]) dot(g, x, y, r, '#c9622f');
    for (const x of [-17, 13]) { dot(g, x, -108, 9, '#fff'); dot(g, x - 3, -107, 4.5, '#b3261e'); } line(g, [[-32, -124], [-9, -116]], INK, 5); line(g, [[28, -124], [5, -116]], INK, 5);
    line(g, [[0, -92], [-26, -82 + a]], INK, 6); line(g, [[0, -92], [24, -84 - a]], INK, 6); dot(g, 0, -92, 6, '#c9972b'); line(g, [[-12, -70], [-2, -74], [8, -70]], INK, 4);   // 針のひげ
    poly(g, [[-26, -152], [-30, -182], [-13, -166], [0, -188], [13, -166], [30, -182], [26, -152]], '#c9972b'); for (const x of [-30, 0, 30]) dot(g, x, x ? -182 : -187, 4, '#ffe08a');
    for (const d of [-1, 1]) line(g, [[d * 56, -84], [d * 78, -66 - a * d]], '#7a4426', 12); line(g, [[-84, 4], [-76, -140]], '#3a2418', 7); poly(g, [[-90, -136], [-74, -178], [-62, -134], [-76, -142]], '#d9dee6'); dot(g, -79, -66 + a, 9, '#8f5230'); dot(g, 80, -66 - a, 9, '#8f5230');
  },
  kamisabaki(g, f) {                                   // 折り紙の衣を着た、さばきの神。大きなハンコを振り下ろす
    const a = f ? 5 : -5; for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283; line(g, [[Math.cos(t) * 40, -124 + Math.sin(t) * 40], [Math.cos(t) * 58, -124 + Math.sin(t) * 58]], '#f4c542', 5); }
    poly(g, [[0, -112], [-72, 0], [72, 0]], '#e9dcc0'); poly(g, [[0, -112], [-72, 0], [-20, 0]], '#fffaf0'); poly(g, [[0, -112], [20, 0], [72, 0]], '#d3c09a'); poly(g, [[-18, -84], [18, -84], [10, 0], [-10, 0]], '#b3263a'); for (const y of [-66, -48, -30, -12]) line(g, [[-7, y], [7, y]], '#f7d9a0', 4);
    for (const [x, y] of [[-46, -18], [-34, -34], [44, -16], [34, -34]]) line(g, [[x - 9, y], [x + 9, y]], '#a9946a', 2.5);
    poly(g, [[-40, -150], [0, -168], [40, -150], [32, -98], [0, -82], [-32, -98]], '#fffdf6'); poly(g, [[0, -168], [40, -150], [32, -98], [0, -82]], '#efe4cb'); line(g, [[0, -166], [0, -150]], '#cdb98c', 2.5);   // 紙の面
    poly(g, [[-30, -132], [-6, -124], [-10, -114], [-27, -118]], '#b3263a'); poly(g, [[30, -132], [6, -124], [10, -114], [27, -118]], '#b3263a'); dot(g, -17, -121, 3, '#fff1a8'); dot(g, 17, -121, 3, '#fff1a8'); line(g, [[-12, -98], [0, -103], [12, -98]], '#5a1a24', 4.5); poly(g, [[-5, -146], [5, -146], [0, -134]], '#f4c542');
    poly(g, [[-30, -156], [-22, -182], [22, -182], [30, -156], [0, -170]], '#3a2c4c'); box(g, -26, -188, 52, 9, 3, '#54406c');
    line(g, [[38, -70], [70, -78 - a], [80, -98 - a]], '#efe4cb', 13); dot(g, 80, -100 - a, 9, '#f3c9a5'); line(g, [[80, -84 - a], [80, -138 - a]], '#8a5a34', 9); box(g, 60, -166 - a, 42, 32, 5, '#a8323a'); box(g, 60, -142 - a, 42, 9, 2, '#e2533f');   // ハンコのつち
    line(g, [[-38, -70], [-66, -62 + a], [-78, -74 + a]], '#fffaf0', 13); box(g, -104, -108 + a, 34, 46, 3, '#fffdf6'); for (const y of [-98, -88, -78]) line(g, [[-98, y + a], [-77, y + a]], '#8b96a5', 2.5); line(g, [[-97, -104 + a], [-76, -68 + a]], '#d8263a', 5); line(g, [[-76, -104 + a], [-97, -68 + a]], '#d8263a', 5);
  },
  kamisama(g, f) {                                     // よごれの渦の上にいる、ひびわれた金の仮面の大神
    const a = f ? 5 : -5;
    for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1, k = i >> 1, y = -128 + k * 36, x = d * (88 + (k === 1 ? 14 : 0)); g.strokeStyle = ['#4a3a8c', '#3c2f5c', '#2c1f40'][k]; g.lineWidth = 17 - k * 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(d * 30, -82 + k * 14); g.quadraticCurveTo(d * 74, y + 34, x, y + a * d * (k === 1 ? -1 : 1)); g.stroke(); dot(g, x, y + a * d * (k === 1 ? -1 : 1), 10 - k, ['#8d8a94', '#7a6aa8', '#5b648f'][k]); }   // 6本の腕
    g.fillStyle = '#1d1430'; g.beginPath(); g.moveTo(-80, 0); g.bezierCurveTo(-92, -44, -62, -96, -42, -110); g.lineTo(42, -110); g.bezierCurveTo(62, -96, 92, -44, 80, 0); g.closePath(); g.fill();
    for (const [x, y, r, c] of [[-46, -26, 22, '#4a3a8c'], [44, -24, 24, '#6f6a7c'], [0, -20, 24, '#7a4a8c'], [-24, -56, 17, '#6f6a7c'], [28, -58, 17, '#4a3a8c']]) { g.strokeStyle = c; g.lineWidth = 7; g.beginPath(); for (let i = 0; i <= 24; i++) { const t = i / 24 * 9 + (f ? 0.4 : 0), q = r * i / 24; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * q, y + Math.sin(t) * q); } g.stroke(); }
    for (let i = 0; i < 9; i++) { const t = Math.PI * (1.02 + i * 0.12), r = i % 2 ? 70 : 60; poly(g, [[Math.cos(t - 0.1) * 40, -120 + Math.sin(t - 0.1) * 40], [Math.cos(t) * r, -120 + Math.sin(t) * r], [Math.cos(t + 0.1) * 40, -120 + Math.sin(t + 0.1) * 40]], i % 2 ? '#c9972b' : '#8a5a10'); }   // 冠の光
    g.beginPath(); g.moveTo(-44, -148); g.quadraticCurveTo(0, -172, 44, -148); g.quadraticCurveTo(50, -104, 0, -70); g.quadraticCurveTo(-50, -104, -44, -148); g.fillStyle = '#f4c542'; g.fill(); g.beginPath(); g.moveTo(0, -160); g.quadraticCurveTo(28, -160, 44, -148); g.quadraticCurveTo(50, -104, 0, -70); g.fillStyle = '#d9a526'; g.fill();
    for (const x of [-19, 19]) { poly(g, [[x - 14, -126], [x + 14, -126], [x + 9, -110], [x - 9, -110]], '#1d1430'); dot(g, x - 2, -118, 5, '#ff5a6a'); poly(g, [[x - 3, -110], [x + 3, -110], [x + 1, -78 + Math.abs(a)], [x - 1, -78 + Math.abs(a)]], '#4a3a8c'); }   // 黒いなみだ
    line(g, [[-36, -136], [-8, -130]], '#6b4a12', 5); line(g, [[36, -136], [8, -130]], '#6b4a12', 5); poly(g, [[-14, -92], [14, -92], [8, -82], [-8, -82]], '#1d1430'); for (const x of [-7, 0, 7]) line(g, [[x, -92], [x, -88]], '#fff', 3);
    line(g, [[10, -162], [4, -146], [16, -138], [8, -128]], '#6b4a12', 3.5); line(g, [[-40, -112], [-28, -104], [-32, -94]], '#6b4a12', 3); dot(g, 0, -148, 6, '#b3263a'); dot(g, -2, -150, 2, '#ffd0d8');
  },
  kurosanta(g, f) {                                    // サンタ帽をかぶった黒いゴミ袋。やぶれ目から、プレゼントがのぞく
    const a = f ? 5 : -5; legs(g, f, -8, 26);
    g.fillStyle = '#1c1a26'; g.beginPath(); g.moveTo(-20, -116); g.bezierCurveTo(-92, -100, -90, -8, -56, -5); g.lineTo(56, -5); g.bezierCurveTo(90, -8, 92, -100, 20, -116); g.fill();
    g.fillStyle = '#34303f'; g.beginPath(); g.moveTo(-24, -112); g.bezierCurveTo(-76, -92, -74, -30, -58, -18); g.bezierCurveTo(-56, -60, -42, -92, -24, -112); g.fill(); line(g, [[40, -92], [56, -58], [52, -30]], '#3f3a4c', 4);
    poly(g, [[-44, -44], [-30, -52], [-10, -42], [8, -50], [30, -42], [44, -48], [38, -16], [-38, -16]], '#0a0812');   // やぶれ目の口
    box(g, -32, -38, 22, 20, 3, '#2f9d62'); box(g, -23, -38, 4, 20, 0, '#ffd84d'); box(g, -6, -34, 18, 16, 3, '#d8263a'); box(g, 1, -34, 4, 16, 0, '#fffdf6'); box(g, 16, -38, 20, 20, 3, '#3d8fd1'); box(g, 24, -38, 4, 20, 0, '#fff1a8'); for (const x of [-36, -14, 14, 34]) poly(g, [[x - 5, -47], [x + 5, -47], [x, -36]], '#e8edf6');
    poly(g, [[-40, -88], [-10, -76], [-14, -64], [-36, -68]], '#ffe14a'); poly(g, [[38, -88], [10, -76], [14, -64], [34, -68]], '#ffe14a'); dot(g, -25, -72, 5, '#b3261e'); dot(g, 23, -72, 5, '#b3261e');
    for (const d of [-1, 1]) { line(g, [[d * 66, -62], [d * 90, -72 + a * d], [d * 96, -92 + a * d]], '#1c1a26', 14); dot(g, d * 96, -96 + a * d, 11, '#fffdf6'); }
    g.fillStyle = '#a81e2c'; g.beginPath(); g.moveTo(-34, -118); g.quadraticCurveTo(-26, -176, 22, -180 + a * 0.5); g.quadraticCurveTo(54, -172, 66, -142 + a); g.quadraticCurveTo(44, -158, 32, -150); g.lineTo(36, -118); g.closePath(); g.fill(); box(g, -42, -126, 84, 17, 8, '#fffdf6'); dot(g, 68, -138 + a, 11, '#fffdf6');
    for (const [x, y] of [[-96, -140], [92, -24], [-92, -30]]) dot(g, x, y - a, 4, '#fff');
  },

  /* ---------- 敵（左向き） ---------- */
  yarn(g, f) {
    const a = f ? 0.6 : 0; line(g, [[18, -8], [34, -3], [44, -12], [54, -5]], '#d9729a', 5);
    dot(g, 0, -28, 27, '#e88fae'); g.strokeStyle = '#c95f88'; g.lineWidth = 3;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(0, -28, 25, 6 + i * 6, a + i * 0.75, 0.2, 2.9); g.stroke(); }
    dot(g, -13, -32, 7, '#fff'); dot(g, 5, -32, 7, '#fff'); face(g, -5, -32, 9, 'angry', 0);
  },
  slipper(g, f) {
    g.save(); g.rotate(f ? 0.09 : 0);
    box(g, -44, -12, 90, 12, 6, '#7d5f9c'); g.fillStyle = '#b99ad6'; g.beginPath(); g.moveTo(-44, -10); g.bezierCurveTo(-50, -46, -14, -60, 12, -50); g.lineTo(18, -10); g.fill();
    for (let i = 0; i < 6; i++) dot(g, 8 + i * 2.4, -52 + i * 8, 9, '#fff3e2'); for (let i = 0; i < 3; i++) dot(g, 28 + i * 8, -14, 7, '#fff3e2');
    face(g, -18, -32, 10, 'angry', 0); g.restore();
  },
  screw(g, f) {
    legs(g, f, -8, 6); poly(g, [[-11, -64], [11, -64], [8, -14], [0, -4], [-8, -14]], '#8b96a5');
    for (let i = 0; i < 5; i++) line(g, [[-12, -20 - i * 8], [12, -25 - i * 8]], '#5b6472', 3.5);
    g.beginPath(); g.ellipse(0, -74, 29, 17, 0, 0, 7); g.fillStyle = '#a9b4c0'; g.fill(); box(g, -20, -92, 40, 6, 2, '#5b6472');
    dot(g, 19, -70, 5, '#b8622f'); dot(g, 24, -78, 3, '#b8622f'); dot(g, 5, -38, 4, '#b8622f'); face(g, -5, -74, 9, 'angry', 0);
  },
  soy(g, f) {
    const a = f ? 3 : 0;
    legs(g, f, -10, 9);
    poly(g, [[-20, -10], [-24, -44], [-10, -60], [10, -60], [24, -44], [20, -10]], '#6b2f1a');
    poly(g, [[-13, -60], [-16, -74], [-25, -78], [16, -78], [13, -60]], '#d63d3d');
    g.globalAlpha = 0.45; line(g, [[16, -42], [14, -18]], '#e8a27c', 4); g.globalAlpha = 1;
    dot(g, -30, -66 + a, 4, '#6b2f1a'); dot(g, -36, -54 + a, 3, '#6b2f1a');
    dot(g, -11, -36, 6, '#fff'); dot(g, 5, -36, 6, '#fff'); face(g, -4, -36, 8, 'angry', 0);
  },
  mold(g, f) {
    const a = f ? 3 : 0;
    for (const [x, y, r] of [[-28, -18, 18], [26, -18, 20], [-16, -44, 20], [16, -48, 22], [0, -22, 24]]) dot(g, x, y, r, '#6f9a5c');
    for (const [x, y, r] of [[-30, -28, 5], [28, -30, 6], [18, -60, 5], [-20, -56, 5], [30, -10, 4]]) dot(g, x, y, r, '#a9c98f');
    dot(g, -42, -60 - a, 4, '#a9c98f'); dot(g, 2, -84 - a, 5, '#a9c98f'); dot(g, 42, -66 + a, 4, '#a9c98f');
    face(g, -7, -32, 10, 'angry', 0);
  },
  receipt(g, f) {
    const a = mix(f, -7, 7);
    g.fillStyle = '#fffdf6'; g.beginPath(); g.moveTo(-20, -100); g.lineTo(22, -100);
    g.bezierCurveTo(30 + a, -70, 12 - a, -40, 26, -6); g.lineTo(18, -12); g.lineTo(10, -4); g.lineTo(2, -12); g.lineTo(-6, -4); g.lineTo(-16, -10);
    g.bezierCurveTo(-30 - a, -40, -12 + a, -70, -20, -100); g.fill();
    for (const y of [-46, -38, -30]) line(g, [[-12, y], [2, y]], '#aaa49a', 2.5);
    for (const y of [-46, -38, -30]) line(g, [[9, y], [15, y]], '#aaa49a', 2.5);
    line(g, [[-14, -22], [16, -22]], INK, 3);
    dot(g, -7, -76, 6, INK); dot(g, 11, -76, 6, INK); g.beginPath(); g.ellipse(2, -61, 5, 7, 0, 0, 7); g.fillStyle = INK; g.fill();
  },
  crumb(g, f) {
    const a = f ? -4 : 0;
    line(g, [[14, -6], [20, -14], [27, -8]], '#b9b3c2', 9);
    line(g, [[-14, -10], [-6, -22 + a], [4, -10], [12, -20 + a]], '#d8d2dd', 15);
    dot(g, -14, -14, 10, '#d8d2dd');
    face(g, -14, -15, 4, 'none', 0);
    line(g, [[-22, -22], [-16, -20]], INK, 2.5); line(g, [[-7, -22], [-12, -20]], INK, 2.5);
  },
  gum(g, f) {
    const a = f ? 4 : -2;
    g.fillStyle = '#6fc7a7'; g.beginPath();
    g.moveTo(-46, 0); g.bezierCurveTo(-44, -20, -34, -50 - a, -6, -52 - a); g.bezierCurveTo(26, -54 - a, 40, -22, 48, 0); g.fill();
    line(g, [[-40, -2], [-50, -30 - a]], '#8ddabd', 5); line(g, [[38, -6], [50, -38 + a]], '#8ddabd', 5);
    dot(g, -50, -32 - a, 5, '#8ddabd'); dot(g, 50, -40 + a, 5, '#8ddabd');
    g.globalAlpha = 0.5; dot(g, 12, -38 - a, 7, '#d6fff0'); g.globalAlpha = 1;
    face(g, -10, -26, 11, 'angry', 0);
  },
  plane(g, f) {                                        // 影は戦場で地面に描くので、絵には付けない（浮かせても影がいっしょに浮かないように）
    const a = mix(f, 0, -8);
    poly(g, [[-46, -48 + a], [40, -80 + a], [22, -44 + a]], '#fffdf6');
    poly(g, [[-46, -48 + a], [22, -44 + a], [34, -24 + a]], '#d3ccb9');
    poly(g, [[-46, -48 + a], [22, -44 + a], [8, -30 + a]], '#b3aa92');
    face(g, 4, -56 + a, 8, 'angry', 0);
  },
  battery(g, f) {
    const a = f ? 3 : 0;
    legs(g, f, -10, 13);
    box(g, -9, -100, 18, 12, 2, '#cfd5dd');
    box(g, -25, -90, 50, 82, 6, '#34384b'); box(g, -25, -90, 50, 24, 6, '#d99f1f');
    g.fillStyle = '#9ed84a'; g.beginPath(); g.moveTo(-27, -66); g.lineTo(27, -66); g.lineTo(27, -40 + a);
    g.quadraticCurveTo(20, -30 + a, 14, -46); g.quadraticCurveTo(6, -14 + a, -3, -48); g.quadraticCurveTo(-12, -28 - a, -16, -50); g.quadraticCurveTo(-24, -34, -27, -50); g.fill();
    dot(g, -12, -60, 7, '#fff'); dot(g, 6, -60, 7, '#fff');
    face(g, -5, -60, 9, 'angry', 0);
  },
  lead(g, f) {
    legs(g, f, -10, 5);
    poly(g, [[-8, -10], [8, -10], [8, -96], [2, -86], [-2, -102], [-8, -90]], '#565a6b');
    poly(g, [[3, -10], [8, -10], [8, -96], [3, -88]], '#3b3e4c');
    line(g, [[14, -42], [-38, -50]], INK, 5); line(g, [[-38, -50], [-46, -51]], '#8b96a5', 4);
    dot(g, -3, -66, 10, '#fff'); dot(g, -6, -66, 4.5, '#b3261e');
    line(g, [[-14, -78], [6, -73]], INK, 3.5);
  },
  dustking(g, f) {
    const a = f ? 0.12 : 0;
    for (let i = 0; i < 16; i++) {
      const t = i / 16 * Math.PI * 2 + a;
      dot(g, Math.cos(t) * 54, -64 + Math.sin(t) * 48, 17, i % 2 ? '#7a7683' : '#9995a3');
    }
    dot(g, 0, -64, 54, '#9995a3');
    line(g, [[20, -30], [40, -38], [34, -22]], '#e2533f', 3); line(g, [[-40, -90], [-28, -98]], '#2f6fb3', 3);
    poly(g, [[-34, -108], [-38, -142], [-18, -124], [0, -150], [18, -124], [38, -142], [34, -108]], '#f4c542');
    dot(g, -38, -142, 5, '#e2533f'); dot(g, 0, -150, 5, '#e2533f'); dot(g, 38, -142, 5, '#e2533f');
    dot(g, -22, -72, 13, '#fff'); dot(g, 10, -72, 13, '#fff'); dot(g, -26, -70, 5, INK); dot(g, 6, -70, 5, INK);
    line(g, [[-40, -92], [-14, -84]], INK, 6); line(g, [[28, -92], [2, -84]], INK, 6);
    poly(g, [[-28, -46], [16, -46], [8, -30], [-20, -30]], INK); poly(g, [[-22, -46], [-14, -46], [-18, -38]], '#fff'); poly(g, [[2, -46], [10, -46], [6, -38]], '#fff');
  },
  inkdako(g, f) {
    const a = f ? 8 : -8, black = '#1d1a33';
    for (const [x, d] of [[-26, -1], [-10, -1], [14, 1], [30, 1]]) {
      g.strokeStyle = black; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath();
      g.moveTo(x * 0.5, -100); g.bezierCurveTo(x, -158 + a * d, x + d * 40, -150 - a, x * 1.3 + d * 34, -112 + a); g.stroke();
    }
    poly(g, [[-46, 0], [-56, -62], [-30, -90], [30, -90], [56, -62], [46, 0]], '#7fa7d6');
    poly(g, [[-44, -2], [-53, -58], [53, -58], [44, -2]], '#2c2758');
    box(g, -32, -106, 64, 20, 4, '#b3923f');
    g.globalAlpha = 0.6; line(g, [[-44, -60], [-38, -14]], '#cfe3f7', 5); g.globalAlpha = 1;
    dot(g, -18, -42, 13, '#ffd84d'); dot(g, 14, -42, 13, '#ffd84d'); dot(g, -21, -41, 5, INK); dot(g, 11, -41, 5, INK);
    line(g, [[-36, -62], [-8, -52]], '#fff', 4); line(g, [[32, -62], [4, -52]], '#fff', 4);
    line(g, [[-20, -18], [-10, -23], [0, -18], [10, -23], [18, -18]], '#fff', 4);
  },
  dust(g, f) {
    for (let i = 0; i < 10; i++) {
      const t = i / 10 * Math.PI * 2 + (f ? 0.2 : 0);
      dot(g, Math.cos(t) * 17, -24 + Math.sin(t) * 15, 9, i % 2 ? '#8d8a94' : '#a3a0aa');
    }
    dot(g, 0, -24, 18, '#a3a0aa');
    face(g, -5, -26, 7, 'angry', 0);
  },
  stain(g, f) {
    const a = f ? 3 : -3;
    g.fillStyle = '#4a3a8c'; g.beginPath();
    g.moveTo(-30, 0); g.bezierCurveTo(-34, -20, -28, -56 + a, 0, -56);
    g.bezierCurveTo(30, -56 - a, 32, -22, 30, 0);
    g.quadraticCurveTo(20, -8, 12, 0); g.quadraticCurveTo(0, -9, -10, 0); g.quadraticCurveTo(-20, -8, -30, 0);
    g.fill();
    dot(g, 26, -58 + a, 5, '#4a3a8c'); dot(g, -24, -60 - a, 4, '#4a3a8c');
    dot(g, -13, -32, 8, '#fff'); dot(g, 7, -32, 8, '#fff');
    face(g, -5, -32, 10, 'angry', 0);
  },
  band(g, f) {
    const a = f ? 6 : -6;
    g.strokeStyle = '#c98a2b'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath();
    g.moveTo(36, -8); g.bezierCurveTo(22, -8 - 24 - a, 12, 10 + a * 0.5, 0, -10);
    g.bezierCurveTo(-8, -30 + a, -18, -12, -20, -34); g.stroke();
    g.beginPath(); g.ellipse(-22, -42, 15, 11, 0, 0, 7); g.fillStyle = '#e0a544'; g.fill();
    face(g, -24, -42, 6, 'angry', 0);
  },
  crumple(g, f) {
    legs(g, f, -10, 14);
    poly(g, [[-38, -34], [-30, -62], [-8, -76], [18, -72], [38, -50], [36, -22], [14, -6], [-18, -8]], '#ece7da');
    poly(g, [[-8, -76], [18, -72], [4, -54]], '#d3ccb9');
    poly(g, [[38, -50], [36, -22], [16, -34]], '#d3ccb9');
    poly(g, [[-18, -8], [14, -6], [0, -20]], '#c5bda8');
    line(g, [[4, -54], [16, -34], [0, -20]], '#b3aa92', 2);
    face(g, -12, -42, 9, 'angry', 0);
  },
  sticky(g, f) {
    const a = f ? -4 : 0;
    poly(g, [[-27, -78 + a], [27, -74 + a], [24, -22 + a], [-10, -22 + a], [-29, -36 + a]], '#f7a1b5');
    poly(g, [[-10, -22 + a], [-29, -36 + a], [-12, -40 + a]], '#d9708a');
    box(g, -25, -77 + a, 50, 9, 0, '#e8839b');
    line(g, [[2, -34 + a], [18, -35 + a]], '#d9708a', 2.5);
    face(g, -4, -54 + a, 9, 'angry', 0);
    g.globalAlpha = 0.25; g.beginPath(); g.ellipse(0, -2, 18, 3, 0, 0, 7); g.fillStyle = INK; g.fill(); g.globalAlpha = 1;
  },
  ring(g, f) {
    const a = f ? 3 : -3;
    legs(g, f, -12, 24);
    g.strokeStyle = '#6b3f20'; g.lineWidth = 24;
    g.beginPath(); g.ellipse(0, -66, 46 + a, 46 - a, 0, 0, 7); g.stroke();
    g.strokeStyle = '#8a5730'; g.lineWidth = 6;
    g.beginPath(); g.ellipse(0, -66, 50 + a, 50 - a, 0, 2.6, 5.2); g.stroke();
    dot(g, 48, -116, 8, '#6b3f20'); dot(g, 62, -98, 5, '#6b3f20'); dot(g, -56, -118, 6, '#6b3f20');
    dot(g, -14, -70, 12, '#fff'); dot(g, 12, -70, 12, '#fff');
    dot(g, -17, -69, 5, '#b3261e'); dot(g, 9, -69, 5, '#b3261e');
    line(g, [[-28, -88], [-8, -80]], INK, 5); line(g, [[26, -88], [6, -80]], INK, 5);
    poly(g, [[-18, -50], [16, -50], [8, -40], [-1, -47], [-10, -40]], INK);
  },

  /* ---------- 授業中ストーリーの敵・ボス・先生 ---------- */
  chalk(g, f) {
    const a = f ? 3 : -3; legs(g, f, -8, 7);
    g.globalAlpha = 0.75; for (const [x, y, r] of [[-26, -10, 9], [24, -14, 7], [-30, -34 + a, 5], [28, -42 - a, 5]]) dot(g, x, y, r, '#eef1f6'); g.globalAlpha = 1;
    box(g, -14, -62, 28, 54, 8, '#fdfdfb'); box(g, -14, -26, 28, 18, 5, '#f3a7bd'); poly(g, [[-14, -56], [-4, -66], [6, -60], [14, -66], [14, -50], [-14, -50]], '#dfe5ee');
    face(g, -2, -44, 7, 'angry', 0); line(g, [[-14, -32], [-25, -38 + a]], INK, 4); line(g, [[14, -32], [24, -28 - a]], INK, 4);
  },
  batsu(g, f) {
    const a = f ? 3 : -3; legs(g, f, -8, 15);
    line(g, [[-28, -72], [26, -16]], '#d8342c', 19); line(g, [[26, -72], [-28, -16]], '#d8342c', 19); line(g, [[-26, -74], [-10, -58]], '#ff7a66', 5);
    dot(g, -1, -44, 19, '#d8342c'); dot(g, -9, -47, 6.5, '#fff'); dot(g, 6, -47, 6.5, '#fff'); dot(g, -11, -46, 3, INK); dot(g, 4, -46, 3, INK);
    line(g, [[-18, -58], [-5, -53]], INK, 3.5); line(g, [[15, -58], [3, -53]], INK, 3.5); line(g, [[-8, -33], [-1, -37], [6, -33]], INK, 3); line(g, [[-36, -40 + a], [-46, -48 - a]], '#d8342c', 5); line(g, [[34, -40 - a], [44, -48 + a]], '#d8342c', 5);
  },
  rakugaki(g, f) {
    const a = f ? 4 : -4; legs(g, f, -8, 14);
    g.lineCap = g.lineJoin = 'round';
    for (const [c, w, k] of [['#3f6fd1', 15, 0], ['#7fa4ef', 5, 3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 64; i++) { const p = i / 64 * 6.283 * 3.2, r = 6 + i * 0.5 + k; g[i ? 'lineTo' : 'moveTo'](Math.cos(p) * r, -42 + Math.sin(p) * r * 0.9); } g.stroke(); }
    dot(g, -13, -50, 12, '#fff'); dot(g, 12, -52, 9, '#fff'); dot(g, -16, -49, 5, INK); dot(g, 9, -51, 4, INK); line(g, [[-20, -30], [-12, -24], [-4, -30], [4, -24], [12, -30]], '#fff', 4);
    line(g, [[-30, -62], [-40, -84 + a], [-26, -78], [-18, -92 - a], [-10, -74]], '#f4b52e', 6); line(g, [[-34, -34], [-54, -46 + a]], '#e2533f', 6); line(g, [[34, -34], [50, -24 - a]], '#2f9c6a', 6);
  },
  nemuke(g, f) {
    const a = mix(f, -4, 5);
    g.fillStyle = '#c9bdf2'; g.beginPath(); g.moveTo(-32, -8); g.bezierCurveTo(-40, -90, 40, -90, 34, -12); g.quadraticCurveTo(26, -2 + a, 18, -12); g.quadraticCurveTo(8, 0 - a, 0, -12); g.quadraticCurveTo(-10, 0 + a, -18, -12); g.quadraticCurveTo(-26, -2, -32, -8); g.fill();
    line(g, [[-20, -46], [-13, -42], [-6, -46]], INK, 3); line(g, [[6, -46], [13, -42], [20, -46]], INK, 3); g.beginPath(); g.ellipse(0, -30, 6, 8, 0, 0, 7); g.fillStyle = '#5b4a8c'; g.fill(); g.globalAlpha = 0.6; dot(g, 12, -28, 8, '#eaf7ff'); g.globalAlpha = 1;
    poly(g, [[-30, -62], [26, -70], [46, -96 + a]], '#5b6fc4'); line(g, [[-30, -60], [26, -68]], '#fffdf6', 8); dot(g, 47, -97 + a, 7, '#f4c542');
    for (const [x, y, s] of [[-42, -72, 7], [-54, -90 - a, 10]]) line(g, [[x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s]], '#6a5bb0', 4);
  },
  kokuban(g, f) {
    const a = f ? 4 : -4; legs(g, f, -10, 30);
    g.globalAlpha = 0.6; for (const [x, y, r] of [[-70, -14, 15], [72, -20, 13], [-62, -40 + a, 8], [66, -50 - a, 9]]) dot(g, x, y, r, '#f1f0e6'); g.globalAlpha = 1;
    box(g, -60, -124, 120, 70, 12, '#2f6f86'); box(g, -60, -124, 120, 18, 9, '#4a93ab'); box(g, -60, -62, 120, 40, 6, '#e9e2cd'); for (let i = -3; i <= 3; i++) line(g, [[i * 16, -58], [i * 16, -24]], '#c9bfa2', 4); box(g, -54, -26, 108, 12, 5, '#fdfdfb');
    line(g, [[-40, -130], [40, -130]], '#3a3f55', 12); line(g, [[-26, -128], [-2, -136], [26, -128]], '#8a5a34', 8);
    poly(g, [[-36, -98], [-6, -86], [-32, -78]], '#fff'); poly(g, [[32, -98], [2, -86], [28, -78]], '#fff'); dot(g, -24, -85, 5, '#b3261e'); dot(g, 20, -85, 5, '#b3261e'); line(g, [[-42, -106], [-6, -92]], INK, 7); line(g, [[38, -106], [2, -92]], INK, 7); line(g, [[-18, -68], [-2, -74], [14, -68]], INK, 5); line(g, [[12, -71], [30, -60]], '#f3a7bd', 5);
    line(g, [[-60, -80], [-88, -66 + a]], '#2f6f86', 13); dot(g, -90, -64 + a, 11, '#fdfdfb'); line(g, [[60, -80], [86, -92 - a]], '#2f6f86', 13); dot(g, 88, -94 - a, 11, '#fdfdfb');
  },
  dodge(g, f) {
    const a = f ? 4 : -4; legs(g, f, -10, 22);
    dot(g, 0, -66, 54, '#e0703a'); g.save(); g.beginPath(); g.arc(0, -66, 54, 0, 7); g.clip(); g.strokeStyle = '#8c3d1c'; g.lineWidth = 5; for (const x of [-62, 62]) { g.beginPath(); g.arc(x, -66, 44, 0, 7); g.stroke(); } line(g, [[-54, -100], [54, -112]], '#8c3d1c', 5);
    for (const [x, y, r] of [[-34, -26, 22], [-8, -16, 20], [24, -22, 24], [46, -44, 13], [34, -106, 12]]) dot(g, x, y, r, '#6b4a2c'); g.restore();
    dot(g, -22, -78, 13, '#fff'); dot(g, 12, -78, 13, '#fff'); dot(g, -26, -77, 6, INK); dot(g, 8, -77, 6, INK); line(g, [[-40, -98], [-12, -90]], INK, 7); line(g, [[28, -98], [4, -90]], INK, 7); poly(g, [[-26, -56], [18, -56], [10, -42], [-16, -42]], '#fff'); line(g, [[-26, -56], [18, -56]], INK, 4);
    line(g, [[-44, -112], [44, -120]], '#fdfdfb', 12); line(g, [[44, -118], [66, -132 + a]], '#fdfdfb', 8); line(g, [[44, -116], [70, -112 - a]], '#fdfdfb', 8);
    line(g, [[-50, -60], [-72, -84 + a]], '#e0703a', 12); dot(g, -80, -100 + a, 17, '#8a6238'); dot(g, -85, -105 + a, 5, '#b98b56'); line(g, [[50, -56], [72, -42 - a]], '#e0703a', 12); poly(g, [[-18, -124], [-12, -144], [0, -132], [12, -146], [16, -126]], '#f4c542');
  },
  homework(g, f) {
    const a = f ? 5 : -4; legs(g, f, -8, 30);
    const S = [[62, 0], [54, 6], [66, -5], [50, 4], [58, -6], [46, 3], [52, -3]]; S.forEach(([w, x], i) => { box(g, x - w, -26 - i * 15, w * 2, 15, 2, ['#fffdf6', '#e7eef6', '#fff3d1', '#f6e3e6', '#fffdf6', '#e3f0e2', '#fffdf6'][i]); line(g, [[x - w + 8, -18 - i * 15], [x + w - 10, -18 - i * 15]], '#b9c3cf', 2); });
    box(g, -42, -172, 84, 54, 8, '#fffdf6'); poly(g, [[42, -172], [42, -150], [22, -172]], '#d5dbe4'); for (const y of [-128, -120]) line(g, [[-34, y], [34, y]], '#cdd6e2', 2);
    poly(g, [[-32, -158], [-4, -146], [-28, -138]], '#5b3fa6'); poly(g, [[28, -158], [0, -146], [24, -138]], '#5b3fa6'); dot(g, -20, -147, 4.5, '#ffe07a'); dot(g, 16, -147, 4.5, '#ffe07a'); line(g, [[-14, -126], [-2, -132], [10, -126]], INK, 5);
    poly(g, [[-40, -170], [-62, -186], [-30, -180]], '#e2533f'); poly(g, [[40, -170], [62, -186], [30, -180]], '#e2533f');
    for (const d of [-1, 1]) { line(g, [[d * 54, -92], [d * 82, -70 + a * d], [d * 88, -44 + a * d]], '#8d7fc2', 13); box(g, d * 88 - 14, -44 + a * d, 28, 22, 3, '#fffdf6'); }
    line(g, [[-30, -74], [-10, -54]], '#d8342c', 7); line(g, [[-10, -74], [-30, -54]], '#d8342c', 7); g.strokeStyle = '#d8342c'; g.lineWidth = 6; g.beginPath(); g.arc(24, -64, 11, 0, 5); g.stroke();
  },
  mazekoze(g, f) {                                     // いろいろなよごれが、うずまいてまざった魔神
    const a = f ? 5 : -5;
    g.fillStyle = '#2c1838'; g.beginPath(); g.moveTo(-76, 0); g.bezierCurveTo(-96, -50, -84, -120 + a, -44, -134); g.bezierCurveTo(-18, -164 - a, 26, -160 + a, 46, -134); g.bezierCurveTo(88, -116, 94, -48, 76, 0); g.closePath(); g.fill();
    for (const [x, y, r, c] of [[-48, -40, 24, '#4a3a8c'], [44, -34, 27, '#b8502b'], [0, -26, 25, '#94752a'], [-40, -92, 22, '#b8487f'], [42, -92, 22, '#3f5f7d'], [2, -124, 20, '#8d8a94']]) { g.strokeStyle = c; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 26; i++) { const t = i / 26 * 9 + (f ? 0.4 : 0), q = r * i / 26; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * q, y + Math.sin(t) * q); } g.stroke(); }
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 24, -138); g.quadraticCurveTo(d * 44, -176, d * 74, -178 + a); g.quadraticCurveTo(d * 66, -146, d * 44, -126); g.fillStyle = '#f1e3b4'; g.fill(); line(g, [[d * 72, -72], [d * 94, -92 - a * d], [d * 98, -62 - a * d]], '#2c1838', 15); for (const p of [-8, 0, 8]) line(g, [[d * 98 + p, -60 - a * d], [d * 100 + p * 1.5, -46 - a * d]], '#f1e3b4', 5); }
    for (const x of [-24, 22]) { poly(g, [[x - 17, -92], [x + 17, -86], [x + 12, -68], [x - 14, -70]], '#ffe07a'); dot(g, x, -78, 6, '#b3261e'); } line(g, [[-46, -104], [-12, -92]], '#14081c', 7); line(g, [[44, -104], [12, -92]], '#14081c', 7);
    poly(g, [[-36, -56], [36, -56], [24, -30], [-24, -30]], '#14081c'); for (const x of [-27, -9, 9, 27]) poly(g, [[x - 8, -56], [x + 8, -56], [x, -43]], '#fff'); for (const x of [-14, 4]) poly(g, [[x - 2, -30], [x + 12, -30], [x + 5, -41]], '#fff');
  },
  /* 先生。f=0 は正面（こちらを見ている）、f=1 は後ろ姿（黒板に書いている） */
  teacher(g, f) {
    line(g, [[-12, -50], [-12, -4]], '#4a3b3b', 13); line(g, [[12, -50], [12, -4]], '#4a3b3b', 13); line(g, [[-20, -2], [-10, -2]], INK, 7); line(g, [[10, -2], [20, -2]], INK, 7);
    poly(g, [[-24, -112], [24, -112], [34, -36], [-34, -36]], '#3f6f9c'); box(g, -24, -112, 48, 46, 10, '#f4efe2');
    if (f) { line(g, [[22, -102], [44, -124], [50, -146]], '#f4efe2', 12); dot(g, 51, -150, 7, '#f3c9a5'); line(g, [[51, -156], [53, -168]], '#fff', 6); line(g, [[-22, -102], [-34, -72]], '#f4efe2', 12); dot(g, -35, -68, 7, '#f3c9a5'); dot(g, 0, -138, 29, '#5a3a2a'); dot(g, 0, -170, 14, '#5a3a2a'); box(g, -10, -160, 20, 7, 3, '#e2533f'); return; }
    line(g, [[22, -102], [36, -74], [22, -62]], '#f4efe2', 12); line(g, [[-22, -102], [-36, -74], [-22, -62]], '#f4efe2', 12); box(g, -16, -78, 32, 26, 3, '#2f8f6a'); poly(g, [[-9, -110], [9, -110], [0, -94]], '#e2533f');
    dot(g, 0, -170, 14, '#5a3a2a'); dot(g, 0, -138, 30, '#5a3a2a'); g.beginPath(); g.ellipse(0, -132, 23, 24, 0, 0, 7); g.fillStyle = '#f7d3b2'; g.fill(); g.beginPath(); g.ellipse(-4, -154, 26, 11, -0.15, 0, 7); g.fillStyle = '#5a3a2a'; g.fill();
    for (const x of [-10, 10]) { dot(g, x, -132, 9, '#fff'); g.strokeStyle = '#e2533f'; g.lineWidth = 3; g.beginPath(); g.arc(x, -132, 9, 0, 7); g.stroke(); dot(g, x, -131, 4, INK); } line(g, [[-2, -132], [2, -132]], '#e2533f', 3); line(g, [[-5, -117], [0, -115], [5, -117]], '#b3544a', 3); dot(g, -17, -121, 4, '#f3a9a0'); dot(g, 17, -121, 4, '#f3a9a0');
  },
  it_medal(g) { poly(g, [[-18, -70], [-4, -70], [4, -44], [-8, -40]], '#3d8fd1'); poly(g, [[18, -70], [4, -70], [-4, -44], [8, -40]], '#e2533f'); for (let i = 0; i < 8; i++) dot(g, Math.cos(i * 0.785) * 19, -24 + Math.sin(i * 0.785) * 19, 9, '#e86a5c'); dot(g, 0, -24, 17, '#fff3ee'); g.strokeStyle = '#e2533f'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 30; i++) { const p = i / 30 * 11, r = 1.5 + i * 0.37; g[i ? 'lineTo' : 'moveTo'](Math.cos(p) * r, -24 + Math.sin(p) * r); } g.stroke(); },
  it_gold(g) { poly(g, [[-18, -70], [-4, -70], [4, -44], [-8, -40]], '#7a4a9a'); poly(g, [[18, -70], [4, -70], [-4, -44], [8, -40]], '#b98be0'); for (let i = 0; i < 8; i++) dot(g, Math.cos(i * 0.785) * 19, -24 + Math.sin(i * 0.785) * 19, 9, '#e0a21c'); dot(g, 0, -24, 18, '#ffe27a'); const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 14, q = i / 10 * 6.283 - 1.571; p.push([Math.cos(q) * r, -24 + Math.sin(q) * r]); } poly(g, p, '#b87a08'); },

  /* ---------- 6つの編の敵とボス ---------- */
  matcha(g, f) {
    const a = f ? 3 : -3; legs(g, f, -8, 11);
    poly(g, [[-26, -46], [26, -46], [19, -8], [-19, -8]], '#4b3a34'); line(g, [[-24, -34], [23, -34]], '#8a6a52', 4);
    g.fillStyle = '#7fa843'; g.beginPath(); g.moveTo(-30, -44); g.bezierCurveTo(-34, -78 + a, -8, -84, 0, -78); g.bezierCurveTo(14, -86, 34, -74 - a, 30, -44); g.quadraticCurveTo(18, -34, 10, -44); g.quadraticCurveTo(-6, -32, -16, -44); g.fill();
    poly(g, [[-6, -78], [8, -78], [12, -96], [2, -90], [-8, -98]], '#3a2c22'); line(g, [[-20, -70], [18, -66]], '#fffdf6', 4);
    face(g, -4, -56, 9, 'angry', 0); line(g, [[-24, -30], [-54, -62 + a]], '#cfd5dd', 5); line(g, [[-22, -34], [-30, -26]], '#3a2c22', 5);
  },
  bug(g, f) {
    const a = f ? 5 : -5;
    for (const x of [-16, 0, 16]) { line(g, [[x, -18], [x - 8 + a, -2]], INK, 4); }
    box(g, -26, -46, 52, 34, 7, '#34507a'); box(g, -20, -40, 40, 20, 4, '#4be0e6'); poly(g, [[-10, -36], [-4, -30], [-10, -24]], INK); poly(g, [[10, -36], [4, -30], [10, -24]], INK);
    line(g, [[-14, -46], [-22, -62 + a]], INK, 3); line(g, [[14, -46], [22, -62 - a]], INK, 3); dot(g, -22, -64 + a, 4, '#ff5a7a'); dot(g, 22, -64 - a, 4, '#ff5a7a');
  },
  ember(g, f) {
    const a = f ? 3 : -3; legs(g, f, -9, 13);
    poly(g, [[-30, -16], [-34, -44], [-20, -64], [0, -70], [22, -62], [34, -40], [28, -12], [0, -6]], '#3a2b2b');
    poly(g, [[-20, -60], [-30, -84], [-8, -68]], '#f4c542'); poly(g, [[20, -60], [30, -84], [8, -68]], '#f4c542');
    line(g, [[-26, -24], [-12, -30], [2, -20], [18, -28]], '#ff7a2e', 4); dot(g, -12, -46, 7, '#ffd84d'); dot(g, 8, -46, 7, '#ffd84d'); face(g, -4, -46, 9, 'angry', 0);
    line(g, [[-30, -30], [-50, -48 + a]], '#7a5a44', 9); dot(g, -52, -50 + a, 9, '#8f6b50');
  },
  sheep(g, f) {
    const a = f ? 3 : 0; legs(g, f, -10, 16);
    for (const [x, y, r] of [[-22, -30, 18], [2, -22, 18], [24, -30, 18], [-12, -52, 19], [14, -54, 20]]) dot(g, x, y, r, '#fffefb');
    for (const [x, y, r] of [[10, -18, 12], [28, -26, 12]]) dot(g, x, y, r, '#dfe6f7'); g.beginPath(); g.ellipse(-26, -46, 15, 18, 0.2, 0, 7); g.fillStyle = '#5a5468'; g.fill();
    for (const x of [-32, -20]) { dot(g, x, -48, 4.5, '#fff'); dot(g, x - 1, -48, 2.2, INK); } line(g, [[-38, -58], [-30, -55]], INK, 3); line(g, [[-14, -58], [-22, -55]], INK, 3);
    g.strokeStyle = '#f4c542'; g.lineWidth = 4; g.beginPath(); g.ellipse(2, -86 - a, 20, 6, 0, 0, 7); g.stroke();
  },
  slime(g, f) {
    const a = f ? 5 : -4;
    g.fillStyle = '#58c48a'; g.beginPath(); g.moveTo(-30, 0); g.bezierCurveTo(-34, -30, -30, -66 - a, 0, -66 - a); g.bezierCurveTo(30, -66 - a, 34, -30, 30, 0); g.fill();
    line(g, [[-24, -26], [-46, -34 + a], [-60, -26]], '#58c48a', 8); line(g, [[-8, -62], [-14, -86 + a]], '#3f9c69', 4); line(g, [[10, -62], [18, -84 - a]], '#3f9c69', 4); dot(g, -14, -88 + a, 6, '#f7e04a'); dot(g, 18, -86 - a, 6, '#f7e04a');
    dot(g, -2, -42, 15, '#fff'); dot(g, -6, -42, 7, '#5b3f9c'); dot(g, -8, -44, 2.5, '#fff'); line(g, [[-20, -60], [10, -56]], INK, 4); line(g, [[-10, -18], [-2, -22], [6, -18]], INK, 3); g.globalAlpha = 0.45; dot(g, 18, -22, 5, '#d6ffe6'); g.globalAlpha = 1;
  },
  bone(g, f) {
    const a = f ? 3 : 0; legs(g, f, -8, 9);
    box(g, -10, -60, 20, 54, 6, '#e9dcc0'); for (const y of [-44, -32, -20]) line(g, [[-22, y], [22, y]], '#e9dcc0', 7); for (const y of [-44, -32, -20]) line(g, [[-20, y + 3], [20, y + 3]], '#bfae8a', 2);
    g.beginPath(); g.ellipse(-4, -78 - a, 25, 20, 0, 0, 7); g.fillStyle = '#f4ead2'; g.fill(); box(g, -20, -68 - a, 28, 14, 3, '#f4ead2'); for (const x of [-14, -6, 2]) line(g, [[x, -62 - a], [x, -56 - a]], INK, 2.5);
    dot(g, -13, -80 - a, 7, INK); dot(g, 5, -80 - a, 7, INK); dot(g, -14, -80 - a, 2.5, '#ff6a4a'); dot(g, 4, -80 - a, 2.5, '#ff6a4a'); line(g, [[14, -92 - a], [8, -84 - a], [16, -78 - a]], '#a8946a', 2.5);
  },
  shogun(g, f) {
    const a = f ? 4 : -4; legs(g, f, -10, 26);
    box(g, -46, -122, 92, 114, 3, '#8a5a34'); for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) box(g, -40 + i * 21, -116 + r * 26, 17, 22, 0, (r * 4 + i) % 7 === 3 ? '#4a3626' : '#fff8e6');
    poly(g, [[-40, -64], [-23, -52], [-30, -42], [-40, -44]], '#4a3626'); dot(g, -16, -78, 13, '#fff'); dot(g, 16, -78, 13, '#fff'); dot(g, -20, -77, 6, '#b3261e'); dot(g, 12, -77, 6, '#b3261e'); line(g, [[-34, -98], [-6, -88]], INK, 6); line(g, [[34, -98], [6, -88]], INK, 6); line(g, [[-14, -54], [0, -60], [14, -54]], INK, 5);
    poly(g, [[-58, -118], [58, -118], [34, -140], [-34, -140]], '#2f3a56'); poly(g, [[-30, -138], [-52, -172], [-12, -142]], '#f4c542'); poly(g, [[30, -138], [52, -172], [12, -142]], '#f4c542'); dot(g, 0, -138, 10, '#e2533f');
    line(g, [[-46, -50], [-84, -104 + a]], '#dfe5ea', 8); line(g, [[-42, -56], [-56, -44]], '#3a2c22', 7);
  },
  mecha(g, f) {
    const a = f ? 4 : 0; box(g, -38, -20, 26, 20, 4, '#4b5668'); box(g, 12, -20, 26, 20, 4, '#4b5668');
    box(g, -44, -92, 88, 76, 10, '#7d8b9c'); for (const [x, y, r] of [[-34, -30, 9], [30, -84, 8], [36, -40, 11]]) dot(g, x, y, r, '#a8602f'); box(g, -26, -72, 52, 34, 5, '#222a40'); for (let i = 0; i < 5; i++) box(g, -21 + i * 9, -48 - ((i * 7 + (f ? 5 : 0)) % 18), 6, 4 + ((i * 7 + (f ? 5 : 0)) % 18), 0, '#4be0e6');
    box(g, -34, -142, 68, 46, 8, '#93a1b1'); box(g, -28, -130, 56, 18, 8, '#1b2033'); dot(g, -14, -121, 6, '#ff4a5e'); dot(g, 10, -121, 6, '#ff4a5e'); line(g, [[-16, -104], [12, -104]], '#4b5668', 4); line(g, [[0, -142], [0, -164]], '#4b5668', 5); dot(g, 0, -168, 7, f ? '#ffd84d' : '#ff4a5e');
    line(g, [[-44, -78], [-72, -62 + a], [-82, -78 + a]], '#6b7889', 12); poly(g, [[-92, -92 + a], [-74, -96 + a], [-76, -80 + a]], '#4b5668'); line(g, [[44, -78], [66, -50 - a]], '#6b7889', 12); dot(g, 68, -46 - a, 10, '#4b5668');
  },
  kettle(g, f) {
    const a = f ? 5 : -5; legs(g, f, -8, 28);
    for (const [x, h] of [[-34, 30], [-12, 44], [12, 36], [34, 28]]) { g.fillStyle = '#ff7a2e'; g.beginPath(); g.moveTo(x - 13, -104); g.quadraticCurveTo(x - 10, -112 - h, x + a, -112 - h); g.quadraticCurveTo(x + 14, -116, x + 13, -104); g.fill(); }
    g.fillStyle = '#2e2a33'; g.beginPath(); g.moveTo(-58, -102); g.lineTo(58, -102); g.bezierCurveTo(64, -40, 44, -8, 0, -8); g.bezierCurveTo(-44, -8, -64, -40, -58, -102); g.fill(); box(g, -64, -110, 128, 14, 6, '#4a4452'); line(g, [[-64, -84], [-82, -84], [-82, -62], [-60, -62]], '#4a4452', 8); line(g, [[64, -84], [82, -84], [82, -62], [60, -62]], '#4a4452', 8);
    for (const [x, y, r] of [[-38, -36, 8], [34, -30, 9], [10, -20, 6]]) dot(g, x, y, r, '#5c3a2a'); poly(g, [[-38, -80], [-8, -66], [-34, -58]], '#ffd84d'); poly(g, [[38, -80], [8, -66], [34, -58]], '#ffd84d'); dot(g, -24, -67, 4, '#b3261e'); dot(g, 24, -67, 4, '#b3261e');
    poly(g, [[-28, -46], [28, -46], [20, -28], [10, -38], [0, -26], [-10, -38], [-20, -28]], '#ff7a2e');
  },
  seraph(g, f) {
    const a = mix(f, -4, 8);
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(d * (54 + i * 6), -96 + i * 22 + a * (i === 0 ? 1 : 0.4), 34 - i * 5, 12, d * (-0.5 + i * 0.35), 0, 7); g.fillStyle = i % 2 ? '#e4eafb' : '#fffefb'; g.fill(); }
    g.fillStyle = '#b9c7dc'; g.beginPath(); g.moveTo(-34, -124); g.quadraticCurveTo(0, -140, 34, -124); g.lineTo(44, -14); g.quadraticCurveTo(30, -26, 20, -8); g.quadraticCurveTo(8, -22, -4, -6); g.quadraticCurveTo(-18, -22, -28, -8); g.lineTo(-44, -18); g.fill();
    for (const x of [-22, 0, 22]) line(g, [[x, -60], [x * 1.2, -24]], '#8fa2bf', 3); for (const [x, y, r] of [[-26, -44, 7], [24, -50, 9], [6, -30, 6]]) dot(g, x, y, r, '#7a6a9c'); line(g, [[-36, -114], [36, -114]], '#6d9fd6', 4);
    dot(g, -16, -92, 12, '#fff'); dot(g, 12, -92, 12, '#fff'); dot(g, -20, -91, 5, INK); dot(g, 8, -91, 5, INK); line(g, [[-30, -108], [-8, -102]], INK, 5); line(g, [[26, -108], [4, -102]], INK, 5); line(g, [[-12, -70], [-2, -74], [8, -70]], INK, 4);
    g.strokeStyle = '#f4c542'; g.lineWidth = 7; g.beginPath(); g.ellipse(0, -156, 32, 9, 0, 0, 7); g.stroke();
  },
  hole(g, f) {
    const a = f ? 0.25 : 0; legs(g, f, -8, 24);
    g.fillStyle = '#23202e'; g.beginPath(); g.moveTo(-14, -124); g.bezierCurveTo(-74, -104, -70, -8, -40, -6); g.lineTo(40, -6); g.bezierCurveTo(70, -8, 74, -104, 14, -124); g.fill(); poly(g, [[-12, -120], [-30, -150], [-6, -140], [4, -156], [12, -138], [30, -148], [12, -120]], '#3a3549'); line(g, [[-14, -122], [14, -122]], '#f4c542', 6);
    ['#5b3fa6', '#8d5fd6', '#f08ad0', '#fff1a8'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 6 - i; g.beginPath(); g.ellipse(0, -44, 42 - i * 9, 26 - i * 5.5, -0.2, a + i, a + i + 5); g.stroke(); }); dot(g, 0, -44, 9, '#05040a');
    poly(g, [[-38, -98], [-8, -84], [-32, -76]], '#f08ad0'); poly(g, [[38, -98], [8, -84], [32, -76]], '#f08ad0'); dot(g, -24, -86, 4, INK); dot(g, 24, -86, 4, INK);
    for (const [x, y] of [[-74, -70], [70, -90], [-62, -128], [78, -30]]) dot(g, x, y + (f ? 4 : 0), 4, '#fff1a8');
  },
  rex(g, f) {
    const a = f ? 5 : -5, c = '#c9764a', d = '#9c5432', l = '#e3a070';
    line(g, [[30, -30], [62, -22], [88, -42 + a]], c, 22); line(g, [[70, -28], [90, -44 + a]], c, 14); line(g, [[-12, -20], [-14 - a, -4], [-26 - a, -4]], d, 18); line(g, [[24, -20], [26 + a, -4], [14 + a, -4]], d, 18);
    g.beginPath(); g.ellipse(10, -52, 42, 40, 0.2, 0, 7); g.fillStyle = c; g.fill(); g.beginPath(); g.ellipse(-8, -44, 22, 28, 0.1, 0, 7); g.fillStyle = l; g.fill(); line(g, [[-6, -84], [-14, -112]], c, 34);
    box(g, -78, -150, 84, 34, 12, c); box(g, -72, -120, 66, 20, 8, d); poly(g, [[-70, -118], [-60, -118], [-65, -108]], '#fff'); poly(g, [[-54, -118], [-44, -118], [-49, -106]], '#fff'); poly(g, [[-38, -118], [-28, -118], [-33, -108]], '#fff');
    dot(g, -22, -140, 10, '#fff'); dot(g, -26, -139, 4.5, '#b3261e'); line(g, [[-42, -156], [-12, -148]], INK, 6); dot(g, -70, -138, 3, d); for (const [x, y] of [[12, -140], [26, -112], [44, -86], [56, -60]]) poly(g, [[x - 9, y + 8], [x + 13, y + 10], [x + 8, y - 14]], '#5f9a6e');
    line(g, [[-22, -66], [-44, -62 + a], [-50, -70 + a]], d, 8); for (const [x, y] of [[20, -40], [34, -60], [6, -22]]) dot(g, x, y, 5, d);
  },

  /* もふわん大王：チョコ色の長い毛、まゆの明るい模様、しま模様の毛布がトレードマーク */
  mofudog(g, f) {
    const a = f ? 5 : -3, choco = '#5f3826', dark = '#43251a', tan = '#cf9560', cream = '#efcfa3';
    const oval = (x, y, rx, ry, c, r) => { g.beginPath(); g.ellipse(x, y, rx, ry, r || 0, 0, 7); g.fillStyle = c; g.fill(); };
    // しっぽ
    for (const [x, y, r, c] of [[52, -34, 13, choco], [64, -48 - a, 14, choco], [69, -64 - a, 13, choco], [66, -78 - a, 10, tan]]) dot(g, x, y, r, c);
    // 体と、しま模様の毛布
    oval(6, -38, 48, 38, choco);
    g.save(); g.beginPath(); g.moveTo(-42, -70); g.quadraticCurveTo(6, -90, 50, -66); g.quadraticCurveTo(72, -30, 62, -6); g.quadraticCurveTo(44, -14, 34, -4); g.quadraticCurveTo(24, -50, -42, -70); g.clip();
    const S = ['#e2743b', '#fff1d8', '#8a4b2c', '#fff1d8']; for (let i = 0; i < 12; i++) poly(g, [[-50 + i * 11, -95], [-39 + i * 11, -95], [-25 + i * 11, 2], [-36 + i * 11, 2]], S[i % 4]);
    g.restore();
    // 胸の毛と足
    oval(-12, -42, 22, 26, tan); for (const x of [-26, -12, 2]) poly(g, [[x - 9, -28], [x + 9, -28], [x, -12]], tan);
    oval(34, -8, 20, 9, tan); oval(-30, -8, 16, 9, tan); oval(4, -8, 16, 9, tan);
    for (const x of [-35, -28, -1, 6]) line(g, [[x, -9], [x - 1, -3]], dark, 2);
    // 骨の形のクッション
    g.save(); g.translate(-22, -30); g.rotate(-0.5 + a * 0.01);
    for (const [x, y] of [[-25, -7], [-25, 7], [25, -7], [25, 7]]) dot(g, x, y, 9.5, '#fff6e0'); box(g, -25, -8, 50, 16, 4, '#fff6e0'); line(g, [[-14, 3], [14, 3]], '#e6cf9f', 2.5);
    g.restore(); oval(-34, -20, 9, 7, choco, 0.5); oval(-4, -34, 9, 7, choco, 0.5);
    // 耳（長い毛がふさふさ）
    for (const d of [-1, 1]) {
      const X = x => -6 + d * x;
      g.fillStyle = dark; g.beginPath(); g.moveTo(X(22), -138); g.quadraticCurveTo(X(52), -156 - a, X(66), -128); g.quadraticCurveTo(X(78), -104, X(68), -78 + a * 0.6); g.lineTo(X(60), -88); g.lineTo(X(55), -74 + a * 0.6); g.lineTo(X(48), -88); g.quadraticCurveTo(X(40), -100, X(36), -112); g.fill();
      line(g, [[X(52), -128], [X(60), -112], [X(58), -96]], tan, 4);
    }
    // 顔
    oval(-6, -108, 46, 39, choco);
    for (const [x, y] of [[-14, -145], [-4, -149], [6, -145]]) poly(g, [[x - 7, y + 8], [x + 7, y + 8], [x + 1, y - 6]], choco);
    oval(-33, -92, 15, 14, tan); oval(21, -92, 15, 14, tan); oval(-6, -88, 21, 15, cream);
    oval(-24, -129, 6.5, 4.5, tan, -0.3); oval(12, -129, 6.5, 4.5, tan, 0.3);
    for (const x of [-24, 12]) { dot(g, x, -110, 10.5, '#1b100c'); dot(g, x - 3.5, -114, 4, '#fff'); dot(g, x + 3.5, -106, 2, '#fff'); }
    oval(-40, -98, 6, 4, '#f29c8e'); oval(28, -98, 6, 4, '#f29c8e');
    g.fillStyle = '#7c2f2a'; g.beginPath(); g.moveTo(-18, -87); g.quadraticCurveTo(-6, -82, 6, -87); g.quadraticCurveTo(4, -70, -6, -70); g.quadraticCurveTo(-16, -70, -18, -87); g.fill();
    oval(-6, -74, 6.5, 5, '#f58fa0');
    oval(-6, -96, 7.5, 5.5, '#2e1a14'); dot(g, -9, -98, 1.8, '#a88'); line(g, [[-6, -91], [-6, -86]], '#2e1a14', 2);
  },

  /* ---------- 拠点 ---------- */
  penstand(g) {
    line(g, [[-26, -90], [-34, -150]], '#e2533f', 9);
    line(g, [[-6, -90], [-8, -168]], '#2f6fb3', 9);
    line(g, [[14, -90], [20, -156]], '#f4c542', 9);
    line(g, [[28, -90], [42, -138]], '#1f9d8b', 9);
    poly(g, [[-46, -98], [46, -98], [40, 0], [-40, 0]], '#f5ead2');
    poly(g, [[-45, -84], [45, -84], [44, -68], [-44, -68]], '#e2533f');
    face(g, 4, -40, 14, 'calm', 2);
  },
  bin(g) {
    poly(g, [[-30, -110], [-10, -138], [10, -116]], '#ece7da');
    poly(g, [[4, -110], [26, -132], [36, -108]], '#d3ccb9');
    poly(g, [[-50, -112], [50, -112], [38, 0], [-38, 0]], '#4c5168');
    for (let i = -3; i <= 3; i++) line(g, [[i * 14, -104], [i * 10.5, -6]], '#6d7390', 2.5);
    for (let i = 0; i < 4; i++) line(g, [[-46 + i * 3, -88 + i * 24], [46 - i * 3, -88 + i * 24]], '#6d7390', 2.5);
    box(g, -54, -118, 108, 12, 4, '#34384b');
    dot(g, -18, -58, 10, '#ffd84d'); dot(g, 14, -58, 10, '#ffd84d');
    dot(g, -21, -57, 4, INK); dot(g, 11, -57, 4, INK);
    line(g, [[-30, -74], [-10, -67]], INK, 4); line(g, [[26, -74], [6, -67]], INK, 4);
  }
};

/* 進化のしるし：頭にのせるかざりと、その位置 [x, y, 種類] */
const EVO = {
  pencil: [0, -82, 'plume'], eraser: [4, -58, 'crown'], scissors: [2, -52, 'star'], glue: [0, -84, 'crown'],
  ruler: [2, -112, 'crown'], stapler: [-10, -56, 'star'], compass: [0, -106, 'crown'], brush: [0, -74, 'star'],
  punch: [0, -62, 'plume'], clip: [2, -50, 'crown'], tape: [-8, -74, 'plume'], calc: [0, -82, 'crown'],
  marker: [2, -70, 'star'], globe: [0, -114, 'crown'], sharpen: [0, -68, 'star'], notebook: [-2, -90, 'plume'],
  pin: [10, -38, 'crown'], magnet: [0, -62, 'star'], crayon: [0, -86, 'crown'], stamp: [0, -104, 'crown'],
  abacus: [0, -72, 'crown'], fountain: [0, -104, 'star'], bombpen: [-14, -66, 'crown'], cleaner: [-12, -90, 'crown'],
  goldpen: [0, -92, 'crown'], laser: [-22, -56, 'crown'], binder: [36, -94, 'crown'], inkship: [-20, -86, 'crown'], cutter: [0, -70, 'star'],
  projector: [0, -68, 'crown'], safe: [0, -102, 'crown'], clock: [0, -88, 'crown'], lampking: [14, -110, 'crown'], trophy: [0, -110, 'star'],
  firstaid: [0, -84, 'star'], musicbox: [4, -108, 'crown'], typewriter: [-4, -104, 'star'], robot: [0, -106, 'crown'], telescope: [-4, -82, 'crown'],
  piggy: [22, -76, 'crown'], dictionary: [0, -108, 'crown'], rocket: [12, -80, 'star'], kaleid: [0, -82, 'star'], keysnake: [36, -100, 'crown'],
  yotobari: [0, -138, 'star'], yukishiro: [0, -126, 'crown'], hoshiochi: [0, -122, 'crown'], randcut: [0, -128, 'star'], nijitape: [-26, -100, 'star'], tablet: [0, -134, 'star'], monokeshi: [0, -122, 'crown'], sumiryu: [30, -160, 'star'], santafude: [-20, -154, 'star'],
  sakura: [0, -100, 'crown'], kabuto: [0, -100, 'star'], uchiwa: [0, -108, 'crown'], shiori: [0, -108, 'crown'], pumpkin: [-4, -84, 'crown'],
  tree: [0, -110, 'crown'], daruma: [0, -88, 'crown'], choco: [0, -94, 'crown']
};
function drawEvo(g, [x, y, kind]) {
  if (kind === 'crown') {
    poly(g, [[x - 14, y + 2], [x - 16, y - 16], [x - 7, y - 8], [x, y - 20], [x + 7, y - 8], [x + 16, y - 16], [x + 14, y + 2]], '#f4c542');
    dot(g, x, y - 4, 3, '#e2533f');
  } else if (kind === 'plume') {
    g.fillStyle = '#e2533f'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 34, y - 30, x - 30, y + 4); g.quadraticCurveTo(x - 18, y - 8, x, y); g.fill();
    dot(g, x, y, 6, '#f4c542');
  } else {
    const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 14, t = i / 10 * 6.283 - 1.571; p.push([x + Math.cos(t) * r, y - 6 + Math.sin(t) * r]); }
    poly(g, p, '#f4c542');
  }
}

/* 第三形態の背中のかざり。頭のかざりの種類によって、つばさ・マント・ほのおの3つに分かれる */
function drawThirdBack(g, [x, y, kind], color) {
  const m = y * 0.62;
  if (kind === 'star') {                                // つばさ
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) {
      const a = -1.05 + i * 0.42, r = 66 - i * 9, cx = x + d * (20 + Math.cos(a) * r * 0.55), cy = m + Math.sin(a) * r * 0.55;
      g.beginPath(); g.ellipse(cx, cy, r * 0.58, 12, d * a, 0, 7); g.fillStyle = i % 2 ? '#fff7dc' : '#ffffff'; g.fill();
      g.beginPath(); g.ellipse(x + d * (20 + Math.cos(a) * r * 0.95), m + Math.sin(a) * r * 0.95, 13, 7, d * a, 0, 7); g.fillStyle = color; g.fill();
    }
  } else if (kind === 'crown') {                        // マントと後光
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = i % 2 ? 44 : 56; poly(g, [[x + Math.cos(a - 0.26) * 30, y + 12 + Math.sin(a - 0.26) * 30], [x + Math.cos(a) * r, y + 12 + Math.sin(a) * r], [x + Math.cos(a + 0.26) * 30, y + 12 + Math.sin(a + 0.26) * 30]], '#ffd95a'); }
    g.beginPath(); g.moveTo(x - 20, y + 10); g.quadraticCurveTo(x - 46, m, x - 56, -4); g.quadraticCurveTo(x - 36, -14, x - 20, -2); g.quadraticCurveTo(x, -14, x + 20, -2); g.quadraticCurveTo(x + 36, -14, x + 56, -4); g.quadraticCurveTo(x + 46, m, x + 20, y + 10); g.fillStyle = color; g.fill();
    line(g, [[x - 54, -6], [x - 36, -13], [x - 20, -3], [x, -13], [x + 20, -3], [x + 36, -13], [x + 54, -6]], '#fff7dc', 5);
  } else {                                              // ほのお
    for (const [dx, h, w] of [[-44, 34, 15], [-28, 58, 17], [0, 78, 20], [28, 58, 17], [44, 34, 15]]) for (const [c, k] of [[color, 1], ['#ffd95a', 0.6]]) {
      g.beginPath(); g.moveTo(x + dx - w * k, m + 26); g.quadraticCurveTo(x + dx - w * k, m - h * k * 0.4, x + dx * 1.15, m + 8 - h * k); g.quadraticCurveTo(x + dx + w * k, m - h * k * 0.3, x + dx + w * k, m + 26); g.fillStyle = c; g.fill();
    }
  }
}
/* 第三形態の光り方と、大きくなった頭のかざり */
function drawThirdFront(g, [x, y, kind]) {
  const px = SPRITE.size * SPRITE.scale, shine = g.createLinearGradient(0, -120, 40, 0);
  g.save(); g.globalCompositeOperation = 'source-atop';
  shine.addColorStop(0, 'rgba(255,240,150,.42)'); shine.addColorStop(0.5, 'rgba(255,240,150,0)'); shine.addColorStop(1, 'rgba(255,190,60,.3)');
  g.fillStyle = shine; g.fillRect(-px, -px, px * 2, px * 2); g.restore();
  g.save(); g.translate(x, y); g.scale(1.45, 1.45); drawEvo(g, [0, 1, kind]); g.restore();
  for (const [dx, dy, r] of [[-34, 18, 8], [36, 4, 10], [30, 46, 6]]) poly(g, [[x + dx, y + dy - r], [x + dx + r * 0.28, y + dy - r * 0.28], [x + dx + r, y + dy], [x + dx + r * 0.28, y + dy + r * 0.28], [x + dx, y + dy + r], [x + dx - r * 0.28, y + dy + r * 0.28], [x + dx - r, y + dy], [x + dx - r * 0.28, y + dy - r * 0.28]], '#fffbe0');
}
/* 第三形態の色。最初の対応属性の色を使う */
const thirdColor = name => { const own = { nijitape: '#4a4a4a', tablet: '#1f8fd0', santafude: '#1f8f55', monokeshi: '#12805f', sumiryu: '#5a2fb8' }[name]; if (own) return own; const u = UNITS.find(x => x.id === name), t = u && (u.strong.length === ALL.length || u.guard.length === ALL.length ? null : u.strong[0] || u.guard[0]); return t ? { dust: '#7c86a8', wet: '#5b49b8', paper: '#c2902a', rubber: '#d8552b', hard: '#3a7fc0', fluff: '#d9539a' }[t] : '#b3261e'; };

/* 第四形態から先の色と、背中に広がる刃の輪。形態が上がるほど、刃が増えて大きくなる。最後は虹色 */
const FORM_COLORS = [, , , '#ff7a2e', '#e8431c', '#e0b400', '#5a49d8', '#0f9fb0', '#27a35a', '#e0389a'];
const RAINBOW = ['#f0473a', '#ff9a2e', '#ffdc3d', '#4cc95f', '#2fa8e8', '#8a5be8', '#f062b4'];
const formColor = (name, evo) => evo > 2 ? FORM_COLORS[evo] : thirdColor(name);
function drawFormBack(g, evo) {
  const last = evo === FORM_COLORS.length - 1, n = last ? 28 : 12 + (evo - 3) * 2, R = 92 + (evo - 3) * 2, cy = -84;
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 - 1.571, w = 2.1 / n, r = i % 2 && !last ? R * 0.84 : R, at = (t, k) => [Math.cos(t) * k, cy + Math.sin(t) * k];
    if (Math.sin(a) > 0.55) continue;                  // 足もとには出さない
    poly(g, [at(a - w, 30), at(a - w * 0.55, r * 0.8), at(a, r), at(a + w * 0.55, r * 0.8), at(a + w, 30)], last ? RAINBOW[i % 7] : i % 2 ? '#ffe08a' : FORM_COLORS[evo]);
    line(g, [at(a, 34), at(a, r * 0.8)], 'rgba(255,255,255,.6)', 2);
  }
  if (evo > 5) for (let i = 0; i < (evo - 5) * 3; i++) { const t = Math.PI * (0.9 + 1.2 * (i + 0.5) / ((evo - 5) * 3)); dot(g, Math.cos(t) * R * 0.97, cy + Math.sin(t) * R * 0.97, 4.5, last ? '#fffbe0' : '#ffd95a'); }
}

/* 一度描いた絵は保存して使い回す（毎回描くより速い）。evo：0=最初の姿 1=第二形態 2=第三形態 3=第四形態 …。
   絵のある部分だけを切り取って持つので、たくさん並んでも軽い */
const SPRITE = { size: 220, ox: 110, oy: 190, scale: 2 };
const MONO = new Set(['nijitape', 'tapebit', 'tapeball', 'gumking']);   // 色をつけないキャラ（プレイヤーの絵のテープ台と、色がない世界だけの敵）。ほかの敵も、色がない世界では mono で白黒にする
const spriteCache = new Map(), SPRITE_MAX = 180;      // 古いものから捨てて、メモリを使いすぎないようにする
/* f：足の動き。ふつうは 0 か 1。浮いているキャラ（FLOAT）は 0〜1 のあいだの数も使い、FLOAT_STEPS 段にそろえて保存する。
   bare：戦場で別に動かす部品（ヨトバリの杖）を、絵からはずす */
const frameOf = (name, f) => FLOAT[name] ? Math.round(Math.max(0, Math.min(1, Number(f) || 0)) * FLOAT_STEPS) / FLOAT_STEPS : f ? 1 : 0;
const spriteKey = (name, f, evo, mono, bare) => name + frameOf(name, f) + 'e' + (Number(evo) || 0) + (mono && !MONO.has(name) ? 'm' : '') + (bare ? 'b' : '');
let sketch = null;                                    // 下書き用の画用紙（1枚を使い回す）
function sprite(name, f, evo, mono, bare) {
  evo = Number(evo) || 0;
  const key = spriteKey(name, f, evo, mono, bare), old = spriteCache.get(key), third = evo >= 2 && EVO[name], color = third && formColor(name, evo);
  if (old) { spriteCache.delete(key); spriteCache.set(key, old); return old; }   // 使ったものを、いちばん新しい所へ
  const k = SPRITE.scale, px = SPRITE.size * k;
  const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  if (!sketch) { sketch = make(px, px); sketch.pen = sketch.getContext('2d', { willReadFrequently: true }); }
  const g = sketch.pen;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, px, px);
  g.setTransform(k, 0, 0, k, SPRITE.ox * k, SPRITE.oy * k);
  if (evo > 2) drawFormBack(g, evo);
  if (third) drawThirdBack(g, third, color);
  g.bare = !!bare; DRAW[name](g, frameOf(name, f)); g.bare = false;
  if (third) drawThirdFront(g, third); else if (evo && EVO[name]) drawEvo(g, EVO[name]);

  // 絵が描かれている範囲をさがす
  const data = g.getImageData(0, 0, px, px).data;
  let x0 = px, y0 = px, x1 = 0, y1 = 0;
  for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) if (data[(y * px + x) * 4 + 3] > 8) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const pad = third ? 22 : 14, w = x1 - x0 + 1 + pad * 2, h = y1 - y0 + 1 + pad * 2;
  const cut = (c, dx, dy) => c.drawImage(sketch, x0, y0, w - pad * 2, h - pad * 2, pad + dx, pad + dy, w - pad * 2, h - pad * 2);
  const shape = color => {
    const c = make(w, h), p = c.getContext('2d');
    cut(p, 0, 0); p.globalCompositeOperation = 'source-in'; p.fillStyle = color; p.fillRect(0, 0, w, h);
    return c;
  };
  const img = make(w, h), o = img.getContext('2d');
  const ring = (c, r) => { const n = r > 12 ? 40 : 16; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; o.drawImage(c, Math.cos(t) * r, Math.sin(t) * r); } };
  if (third) { ring(shape(color), 19); ring(shape('#ffd95a'), 14); } else if (evo) ring(shape('#f4c542'), 12);
  ring(shape('#fffdf6'), 7);
  cut(o, 0, 0);
  if (MONO.has(name) || mono) {                                // 色をつけないキャラは、進化のかざりもふくめて白黒（灰色）にする
    const im = o.getImageData(0, 0, w, h), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const v = Math.round(d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11); d[i] = d[i + 1] = d[i + 2] = v; }
    o.putImageData(im, 0, 0);
  }
  const made = { img, x: (x0 - pad) / k - SPRITE.ox, y: (y0 - pad) / k - SPRITE.oy, w: w / k, h: h / k };
  spriteCache.set(key, made);
  if (spriteCache.size > SPRITE_MAX) spriteCache.delete(spriteCache.keys().next().value);
  return made;
}

/* カードや図鑑用：キャンバスいっぱいに1体を描く */
function drawIcon(canvas, name, evo, mono) {
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, canvas.width, canvas.height);
  const wide = { bombpen: 21, cleaner: 13, laser: 4, binder: 4, inkship: 4, projector: 16, lampking: 18, robot: 8, telescope: 4, cutter: 8, keysnake: 4, yotobari: 2, yukishiro: 12, hoshiochi: 1, tree: 0.1 }[name] || 0;      // 横長のキャラは、中心をずらして少し小さく
  const unit = UNITS.find(u => u.id === name);
  const tall = name.startsWith('it_') ? 104 : ENEMIES[name] && ENEMIES[name].boss ? 178 : unit && unit.drawer >= 6 ? 180 : wide || unit && unit.drawer === 4 ? 158 : 140;
  const p = sprite(name, 0, evo, mono), low = name.startsWith('it_') ? 0.8 : evo >= 2 ? 0.9 : 0.94;
  // 大きな絵は、わくに収まるまで縮める
  const s = Math.min(canvas.height / tall, canvas.width * 0.98 / p.w, canvas.height * low * 0.98 / -p.y);
  const left = Math.max(canvas.width * 0.01, Math.min(canvas.width * 0.99 - p.w * s, canvas.width / 2 + (p.x - wide) * s));
  g.drawImage(p.img, left, canvas.height * low + p.y * s, p.w * s, p.h * s);
}