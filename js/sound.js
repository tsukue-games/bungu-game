/* =====================================================================
   sound.js … 効果音とBGM
   音声ファイルは使わず、ブラウザの WebAudio で音を合成している。
   曲はこのゲームのための書き下ろし。

   楽譜の読み方： 1マス = 8分音符、| が小節の区切り
     D5 = 高さ5のレ   A#4 = 高さ4のラのシャープ   . = 何も鳴らさない
   chords は1小節に1つの和音。伴奏とベースはここから自動で作る。
   ===================================================================== */

const SONGS = {
  /* 作戦ノート：のんびりした放課後 */
  map: {
    bpm: 104, lead: 'sine', drums: 'soft',
    chords: 'F Dm A# C F Am Gm C',
    melody: `A4 . C5 . F5 . E5 C5 | D5 . . A4 . . F4 . | A#4 . D5 . C5 A#4 . A4 | G4 . . . C5 . . .
           | A4 . C5 . A5 . G5 F5 | E5 . C5 . . . A4 . | A#4 . A4 G4 . D5 . . | C5 . . E5 . . . .`
  },
  /* 戦闘：文房具たちの行進 */
  battle: {
    bpm: 148, lead: 'square', drums: 'march',
    chords: 'Dm Dm A# C Dm Gm A A F C Gm Dm A# F Gm A',
    melody: `D5 . F5 D5 A4 . D5 E5 | F5 . E5 D5 C5 . A4 . | A#4 . D5 F5 . E5 D5 . | E5 . C5 . G4 A4 C5 .
           | D5 . F5 D5 A5 . G5 F5 | G5 . . F5 E5 . D5 . | C#5 . E5 . A4 . C#5 E5 | A5 . . . A4 . . .
           | C5 C5 . A4 C5 . F5 . | E5 . G5 . E5 C5 . . | D5 D5 . A#4 D5 . G5 . | F5 . A5 . F5 D5 . .
           | D5 . A#4 D5 F5 . D5 . | C5 . A4 C5 F5 . . . | G5 F5 E5 D5 A#4 . G4 . | A4 . C#5 . E5 . G5 .`
  },
  /* ボス：真夜中の大勝負 */
  boss: {
    bpm: 166, lead: 'sawtooth', drums: 'rush',
    chords: 'Em Em C D Em Am B B',
    melody: `E5 . . B4 E5 . G5 . | F#5 E5 . B4 . . D5 . | C5 . E5 . G5 . E5 C5 | D5 . F#5 . A5 . . .
           | B5 . A5 G5 . E5 . . | C5 . E5 A5 . G5 E5 . | D#5 . F#5 . B4 . D#5 . | B5 . B4 B4 B5 . B4 .`
  },

  /* ここから下は、敵が強いステージの曲（main.js の MUSIC_TIERS で、ステージの強さから選ぶ） */
  /* 戦闘・つよい：ピンチの行進 */
  battle2: {
    bpm: 156, lead: 'square', drums: 'march',
    chords: 'Gm Gm D# F Gm Cm D D',
    melody: `G4 . A#4 D5 . G5 F5 D5 | A#4 . A4 G4 . D5 . . | D#5 . D5 A#4 . G4 A#4 D#5 | F5 . D5 . C5 A4 . F4
           | G4 G4 . A#4 D5 . G5 . | D#5 . C5 . G4 C5 D#5 . | D5 . F#5 A5 . F#5 D5 A4 | F#4 . A4 . D5 . . .`
  },
  /* 戦闘・すごくつよい：よごれ大軍団 */
  battle3: {
    bpm: 168, lead: 'sawtooth', drums: 'rush',
    chords: 'Cm Cm G# A# Cm Fm G G',
    melody: `C5 . C5 D#5 . G5 . D#5 | F5 D#5 D5 C5 . G4 . . | G#4 . C5 D#5 . G#5 . G5 | F5 . D5 . A#4 . D5 F5
           | G5 . D#5 . C5 . G5 C6 | G#5 . G5 F5 . C5 F5 G#5 | G5 . B4 D5 . G5 F5 D5 | B4 . D5 . G5 . G4 .`
  },
  /* 戦闘・さいきょう（超スーパー激ムズコース・デジタルの世界）：さいきょうの戦場 */
  battle4: {
    bpm: 180, lead: 'sawtooth', drums: 'storm',
    chords: 'Dm Dm A# A# C C A A Dm Gm A# A Dm C A# A',
    melody: `D5 . A4 D5 F5 . E5 D5 | A5 . . G5 F5 . E5 . | F5 . D5 . A#4 . D5 F5 | A#5 . A5 . G5 . F5 .
           | E5 . C5 E5 G5 . E5 G5 | C6 . . A#5 A5 . G5 . | A5 . E5 . C#5 . E5 A5 | C#6 . . . A4 . C#5 E5
           | D6 . A5 . F5 . D5 . | D5 . G5 A#5 D6 . A#5 G5 | F5 . A#5 . D6 . F5 . | E5 . A5 C#6 E6 . C#6 A5
           | D6 . C6 A#5 A5 . F5 D5 | E5 . G5 . C6 . E5 G5 | F5 . D5 F5 A#5 . A5 G5 | A5 . . . A4 . A4 .`
  },
  /* ボス・すごくつよい：最強のよごれ */
  boss2: {
    bpm: 178, lead: 'sawtooth', drums: 'rush',
    chords: 'F#m F#m D E F#m Bm C# C#',
    melody: `F#5 . . C#5 F#5 . A5 . | G#5 F#5 . C#5 . . E5 . | D5 . F#5 . A5 . F#5 D5 | E5 . G#5 . B5 . . .
           | C#6 . B5 A5 . F#5 . . | D5 . F#5 B5 . A5 F#5 . | F5 . G#5 . C#5 . F5 . | C#6 . C#5 C#5 C#6 . C#5 .`
  }
};
/* ボス・さいきょう：最強のよごれを、もっと速く、太鼓をもっと激しく */
SONGS.boss3 = { bpm: 192, lead: 'sawtooth', drums: 'storm', chords: SONGS.boss2.chords, melody: SONGS.boss2.melody };

const NOTE_NO = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const hz = n => 440 * Math.pow(2, (n - 69) / 12);
const noteNo = s => NOTE_NO[s.slice(0, -1)] + 12 * (Number(s.slice(-1)) + 1);

/* 楽譜の文字を、数字のならびに変える */
function readSong(song) {
  if (song.ready) return song;
  song.steps = song.melody.replace(/\|/g, ' ').trim().split(/\s+/).map(s => s === '.' ? 0 : noteNo(s));
  song.bars = song.chords.split(' ').map(c => {
    const minor = c.endsWith('m'), root = NOTE_NO[minor ? c.slice(0, -1) : c];
    return { root, third: root + (minor ? 3 : 4), fifth: root + 7 };
  });
  song.ready = true;
  return song;
}

const Sound = {
  ctx: null, muted: false, musicOff: false, song: null, timer: null, step: 0, next: 0,

  /* 指やマウスでさわった「その瞬間」に呼ばれる（下の WAKE）。スマホは、ここで準備しないと音を止めたままにする。
     電話や別のアプリで音が止められたときも、次にさわったときに元にもどる */
  wake() {
    if (this.ctx && this.ctx.state === 'running' && this.opened) return;
    // iPhone：横のスイッチが消音でも、音楽アプリと同じように鳴らす
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* 古い機種 */ }
    this.start();
    if (!this.ctx) return;
    const s = this.ctx.createBufferSource();             // 音のない音を1つ鳴らして、出口を開ける
    s.buffer = this.ctx.createBuffer(1, 1, 22050); s.connect(this.ctx.destination); s.start(0);
    this.opened = true;
    this.hum();
    if (this.want && !this.timer) this.playSong(this.want);
  },
  /* 古い iPhone：無音の「音楽」を流しておくと、消音スイッチの影響を受けない */
  hum() {
    const apple = /iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
    if (!apple || navigator.audioSession) return;
    if (!this.silent) {
      const n = 4000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), put = (at, text) => [...text].forEach((c, i) => { b[at + i] = c.charCodeAt(0); });
      put(0, 'RIFF'); v.setUint32(4, 36 + n, true); put(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); put(36, 'data'); v.setUint32(40, n, true);
      this.silent = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' })));
      this.silent.loop = true; this.silent.setAttribute('playsinline', '');
      document.addEventListener('visibilitychange', () => { if (document.hidden) this.silent.pause(); else this.opened = false; });
    }
    const p = this.silent.play(); if (p) p.catch(() => {});
  },

  /* ブラウザの決まりで、最初のクリック後でないと音は鳴らせない */
  start() {
    if (!this.ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      this.ctx = new A();
      this.setup(this.ctx);
    }
    if (this.ctx.state !== 'running') { const p = this.ctx.resume(); if (p) p.catch(() => {}); }   // iPhone では 'interrupted' のこともある
  },
  setup(ctx) {
    this.out = ctx.createDynamicsCompressor();        // 音が重なっても割れないようにする
    this.out.connect(ctx.destination);
    this.music = ctx.createGain(); this.music.gain.value = 0.55; this.music.connect(this.out);
    this.noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  },

  /* 音を1つ鳴らす */
  voice(t, freq, len, type, vol, to, slideTo) {
    const o = this.ctx.createOscillator(), v = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + len);
    v.gain.setValueAtTime(0.0001, t);
    v.gain.linearRampToValueAtTime(vol, t + 0.008);
    v.gain.exponentialRampToValueAtTime(0.0005, t + len);
    o.connect(v).connect(to); o.start(t); o.stop(t + len + 0.02);
  },
  /* 「シャッ」という雑音。打楽器に使う */
  noise(t, len, freq, vol, to) {
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), v = this.ctx.createGain();
    s.buffer = this.noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2;
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0005, t + len);
    s.connect(f).connect(v).connect(to); s.start(t); s.stop(t + len);
  },

  /* ---------- BGM ---------- */
  playSong(name) {
    if (this.song === name && this.timer) return;
    this.stopMusic();
    this.want = name;                                    // まだ音を出せないときは、さわったあとに鳴らす
    if (!this.ctx) return;
    this.song = name; this.step = 0; this.next = this.ctx.currentTime + 0.08;
    // 少し先の音まで予約しておくので、画面が重くなってもリズムがくずれない
    this.timer = setInterval(() => {
      if (this.next < this.ctx.currentTime) this.next = this.ctx.currentTime + 0.03;
      while (this.next < this.ctx.currentTime + 0.18) {
        if (!this.muted && !this.musicOff) this.songStep(readSong(SONGS[name]), this.step, this.next);
        this.next += 30 / SONGS[name].bpm;
        this.step++;
      }
    }, 40);
  },
  stopMusic() { clearInterval(this.timer); this.timer = null; this.song = null; this.want = null; },

  songStep(song, step, t) {
    const s = step % song.steps.length, beat = s % 8, bar = song.bars[Math.floor(s / 8)];
    const len = 30 / song.bpm, to = this.music, soft = song.drums === 'soft';
    const n = song.steps[s];
    if (n) {
      let hold = 1;                                   // 次の音まで少しのばす
      while (hold < 3 && song.steps[s + hold] === 0) hold++;
      this.voice(t, hz(n), len * hold * 0.95, song.lead, song.lead === 'sine' ? 0.3 : 0.1, to);
      if (!soft) this.voice(t, hz(n + 12), len * 0.6, 'sine', 0.07, to);   // 笛のような重ね
    }
    // ベース：「ブン・ブン」と根音と5度を行き来する
    if (beat % 2 === 0) this.voice(t, hz(36 + (beat % 4 === 0 ? bar.root : bar.fifth - (bar.fifth > 11 ? 12 : 0))), len * 1.3, 'triangle', 0.34, to);
    // 伴奏：裏拍の「チャッ」
    if (beat % 2 === 1) for (const c of [bar.root, bar.third, bar.fifth]) this.voice(t, hz(60 + c), len * (soft ? 0.9 : 0.4), 'triangle', 0.07, to);

    if (soft) { if (beat === 4) this.tap(t, to, 0.16); return; }
    if (beat % 4 === 0) this.voice(t, 130, 0.14, 'sine', 0.5, to, 45);     // 机をたたく「ドン」
    if (beat % 4 === 2) this.noise(t, 0.12, 1800, 0.32, to);              // 紙をはじく「パン」
    if (beat % 2 === 1) this.snip(t, to);
    if (beat === 7) { this.tap(t, to, 0.2); this.tap(t + len / 2, to, 0.2); }
    if ((song.drums === 'rush' || song.drums === 'storm') && beat % 2 === 0) this.tap(t + len / 2, to, 0.16);
    if (song.drums === 'storm' && beat % 4 === 2) this.voice(t, 110, 0.12, 'sine', 0.42, to, 40);   // さいきょうの曲：「ドン」をもう1つ足して、あらしのように
  },
  tap(t, to, vol) { this.voice(t, 1150, 0.045, 'triangle', vol, to, 700); },            // えんぴつの「コツ」
  snip(t, to) { this.noise(t, 0.035, 6500, 0.2, to); this.noise(t + 0.05, 0.03, 8200, 0.13, to); }, // はさみの「チョキ」

  /* ---------- 効果音 ---------- */
  play(name) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime, T = (f, l, ty, v, s, d) => this.voice(now + (d || 0), f, l, ty, v, this.out, s);
    if (name === 'summon') T(420, 0.12, 'triangle', 0.2, 780);
    if (name === 'hit') T(190, 0.07, 'square', 0.04, 90);
    if (name === 'big') T(140, 0.2, 'sawtooth', 0.09, 50);
    if (name === 'crit') { T(880, 0.18, 'square', 0.07, 1760); T(140, 0.2, 'sawtooth', 0.1, 50); }
    if (name === 'defeat') T(520, 0.16, 'triangle', 0.09, 160);
    if (name === 'note') [523, 659, 784].forEach((f, i) => T(f, 0.14, 'triangle', 0.16, 0, i * 0.07));
    if (name === 'weight') { T(90, 0.45, 'sine', 0.5, 35); this.noise(now, 0.25, 500, 0.4, this.out); }
    if (name === 'boom') { T(110, 0.7, 'sine', 0.6, 28); this.noise(now, 0.3, 350, 0.6, this.out); this.noise(now + 0.08, 0.28, 900, 0.3, this.out); }
    if (name === 'bark') { T(300, 0.11, 'sawtooth', 0.13, 620); T(560, 0.14, 'sawtooth', 0.12, 240, 0.1); this.noise(now + 0.02, 0.12, 1200, 0.12, this.out); }
    if (name === 'alarm') [0, 0.22, 0.44].forEach(d => T(330, 0.18, 'sawtooth', 0.1, 250, d));
    if (name === 'warn') [0, 0.16].forEach(d => T(740, 0.1, 'triangle', 0.14, 700, d));
    if (name === 'look') { T(1180, 0.5, 'triangle', 0.16, 1175); T(1760, 0.6, 'sine', 0.1, 1755, 0.06); }
    if (name === 'drawer') { this.noise(now, 0.28, 700, 0.35, this.out); [392, 523, 659, 1047].forEach((f, i) => T(f, 0.22, 'triangle', 0.16, 0, 0.35 + i * 0.09)); }
    if (name === 'win') [392, 494, 587, 784, 988].forEach((f, i) => T(f, 0.3, 'triangle', 0.2, 0, i * 0.13));
    if (name === 'lose') [330, 294, 247, 196].forEach((f, i) => T(f, 0.4, 'triangle', 0.18, 0, i * 0.22));
  }
};
/* WAKE：どこをさわっても、音の準備をする。準備がすんでいれば何もしない */
for (const type of ['touchend', 'pointerup', 'mousedown', 'click', 'keydown']) window.addEventListener(type, () => Sound.wake(), { capture: true, passive: true });
