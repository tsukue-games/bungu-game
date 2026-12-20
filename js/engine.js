/* =====================================================================
   engine.js … 戦闘の「ルール」だけを計算するファイル
   絵も音もここには無い。update(秒数) を呼ぶと時間が少し進む。
   画面に出したい出来事は events に入れて、main.js に伝える。
   ===================================================================== */

class Battle {
  /* opts.up:設備のLv / opts.foe:敵を強くする倍率（むずかしい） / opts.bossHp:ボスの体力の倍率 */
  constructor(stage, levels, stageNo, opts) {
    this.up = Object.assign({ rate: 0, cook: 0, note: 0, weight: 0 }, opts && opts.up);
    for (const k in this.up) this.up[k] = upPower(this.up[k]);   // ボールで上げたLv11から先は、半分だけ効く（data.js の upPower）
    this.foe = (opts && opts.foe) || 1;
    this.bossHp = (opts && opts.bossHp) || 1;
    this.easy = stage.easy || 1;              // easy：第1章・第2章の敵と砦を弱くする倍率（data.js の EASY）
    this.foeMag = stage.mag * this.foe * (stage.late || 1) * this.easy;   // late：未来編から先のステージで、敵をさらに強くする倍率（data.js の LATE）
    this.itemCd = 0;
    this.godCd = 0;                           // 「破壊の神」に次に頼めるまでの秒数
    this.robot = null;                        // 自動そうさ { on, team, t }
    this.third = (opts && opts.third) || [];  // 第三形態になっている文具
    this.forms = (opts && opts.forms) || {};  // 第四形態より先に進んだ文具の、姿の番号
    this.teacher = stage.teacher ? { state: 'write', t: stage.teacher } : null;   // 授業中ストーリーの先生
    this.sniper = 0;                          // 次にスナイパーが撃つまでの秒数（0 は不在）
    this.team = (opts && opts.team) || [];
    this.buff = { power: 0, cook: 0, heal: 0 };   // アイテムの効き目が残っている秒数
    this.healT = 0;                           // ばんそうこう：次に少し回復するまでの秒数
    this.stage = stage;
    this.levels = levels || {};
    this.width = stage.width;
    this.baseL = RULES.baseL;
    this.baseR = stage.width - RULES.baseL;
    this.time = 0;
    this.idea = RULES.startIdea;
    this.noteLv = 0;
    this.playerHp = this.playerMax = RULES.playerHp + RULES.playerHpPerStage * (stageNo || 0);
    this.enemyHp = this.enemyMax = Math.round(stage.baseHp * this.foe * this.easy);
    this.fighters = [];
    this.cooldown = {};                       // 味方ごとの「次に呼べるまで」の残り秒
    this.lamp = { x: 300, goal: 300 };
    this.weight = { cd: 10, falling: 0, x: 0 };
    this.waves = stage.waves.map(w => ({ e: w.e, next: w.from, every: w.every, left: w.max || Infinity }));
    this.halfDone = false;
    this.baseRate = 1;                        // 拠点へのダメージの倍率（対戦で使う）
    this.baseMax = Infinity;                  // 1回の攻撃で拠点に入るダメージの上限（対戦で使う）
    this.result = null;                       // 'win' / 'lose'
    this.events = [];
    this.nextId = 1;
  }

  /* ---------- 設備のLvをふくめた値 ---------- */
  ideaMax() { return Math.round(RULES.ideaMax[this.noteLv] * (1 + UPGRADES.note.step * this.up.note)); }
  ideaRate() { return RULES.ideaRate[this.noteLv] * (1 + UPGRADES.rate.step * this.up.rate); }
  noteCost() { return Math.round((RULES.noteCost[this.noteLv] || 0) * (1 - UPGRADES.note.sub * this.up.note)); }  // 0 なら最大Lv
  costOf(def) { return def.cost; }
  /* 呼んだときの姿の番号と、もう一度呼べるまでの秒数（姿によって変わる文具がある） */
  formFor(id) { return this.third.includes(id) ? Math.max(2, Math.min(maxForm(UNITS.find(u => u.id === id)), this.forms[id] || 2)) : (this.levels[id] || 1) >= RULES.evoLevel ? 1 : 0; }
  cdOf(def) { return formDef(def, this.formFor(def.id)).cd * (1 - UPGRADES.cook.step * this.up.cook); }
  weightCd() { return RULES.weightCd * (1 - UPGRADES.weight.sub * this.up.weight); }
  weightAtk() { return RULES.weightAtk * this.stage.mag * (1 + UPGRADES.weight.step * this.up.weight); }

  /* ---------- プレイヤーの操作 ---------- */
  canSummon(def) {
    return !this.result && !this.looking() && this.idea >= def.cost && !(this.cooldown[def.id] > 0) &&
      this.fighters.filter(f => f.side === 1 && !f.def.minion).length < RULES.maxUnits;   // 手下（minion）は数に入れない
  }
  summon(def) {
    if (!this.canSummon(def)) return false;
    const lv = this.levels[def.id] || 1, third = this.third.includes(def.id), form = third ? Math.max(2, Math.min(maxForm(def), this.forms[def.id] || 2)) : lv >= RULES.evoLevel ? 1 : 0;
    this.idea -= def.cost;
    this.cooldown[def.id] = this.cdOf(def);
    this.addFighter(formDef(def, form), 1, this.baseL + 25, powerOf(lv, third), form);
    this.events.push({ type: 'summon', id: def.id });
    return true;
  }
  /* 自爆できる文具（def.blast）が戦場にいれば、いちばん前の1体を返す */
  blaster(def) {
    if (!def.blast || this.result || this.looking()) return null;
    let f = null;
    for (const o of this.fighters) if (o.side === 1 && o.hp > 0 && o.def.id === def.id && (!f || o.x > f.x)) f = o;
    return f;
  }
  /* 自爆：いちばん前の1体が爆発して、まわり（blastR）の敵全員に blast のダメージ。砦には当たらない。
     爆発した文具はやられる（復活もしない）。爆発しなかったら false
     blastOne の文具は、そのとき いちばん体力の多い敵1体だけに当てる（敵がいなければ、何もしないで false） */
  detonate(def) {
    const f = this.blaster(def);
    if (!f) return false;
    let foes = this.fighters.filter(o => o.side === -1 && o.hp > 0 && Math.abs(o.x - f.x) <= def.blastR);
    if (def.blastOne) { if (!foes.length) return false; foes = [foes.reduce((a, o) => o.hp > a.hp ? o : a)]; }
    const xs = foes.slice(0, 16).map(o => Math.round(o.x)), target = def.blastOne ? foes[0].def.id : null;
    for (const o of foes) this.damage(o, def.blast);
    f.hp = 0; f.revived = true;
    this.events.push({ type: 'blast', x: f.x, id: def.id, n: foes.length, damage: def.blast, r: def.blastR, xs, target });
    return true;
  }
  canUpgradeNote() {
    return !this.result && this.noteLv < RULES.noteCost.length && this.idea >= this.noteCost();
  }
  upgradeNote() {
    if (!this.canUpgradeNote()) return false;
    this.idea -= this.noteCost();
    this.noteLv++;
    this.events.push({ type: 'note' });
    return true;
  }
  moveLamp(x) {
    this.lamp.goal = Math.max(this.baseL, Math.min(this.baseR, x));
  }
  dropWeight() {
    if (this.result || this.looking() || this.weight.cd > 0 || this.weight.falling > 0) return false;
    this.weight.falling = RULES.weightFall;
    this.weight.x = this.lamp.x;
    this.weight.cd = this.weightCd();
    return true;
  }
  /* アイテムを使う。使っても意味がない場面では false を返し、減らさない */
  useItem(id) {
    if (this.result || this.looking() || this.itemCd > 0) return false;
    const foes = this.fighters.filter(f => f.side === -1);
    if (id === 'candy') {
      if (this.idea >= this.ideaMax()) return false;
      this.earn(this.ideaMax() / 2);
    } else if (id === 'ticket') {
      this.cooldown = {}; this.buff.cook = RULES.itemTime;
    } else if (id === 'bandage') {
      // だれもけがをしていなくても使える（前は、何も起きずに使えなかった）。そのあと itemTime 秒、少しずつ回復しつづける
      this.mend(0.5, 0.3);
      this.buff.heal = RULES.itemTime; this.healT = 1;
    } else if (id === 'fixtape') {
      if (!foes.length) return false;
      for (const f of foes) f.stop = Math.max(f.stop, f.def.boss ? 2 : 5);
    } else if (id === 'horn') {
      this.buff.power = RULES.itemTime;
    } else if (id === 'computer') {
      if (this.robot) return false;
      this.robot = { on: true, t: 0 };
    } else if (id === 'sniper') {
      if (this.sniper > 0) return false;
      this.sniper = 1.5;
    } else if (id === 'fullnote') {
      if (this.noteLv >= RULES.noteCost.length) return false;
      this.noteLv = RULES.noteCost.length;
    } else return false;
    this.itemCd = RULES.itemCd;
    this.events.push({ type: 'item', id });
    return true;
  }
  /* 破壊の神：left〜right（画面に見えている範囲）にいる敵全員に、決まったダメージを与える。
     砦には当たらない。当たった数を返す（0 なら何も起きていない） */
  godStrike(left, right, damage = GOD.damage) {
    if (this.result || this.looking() || this.godCd > 0) return 0;
    const foes = this.fighters.filter(f => f.side === -1 && f.hp > 0 && f.x >= left && f.x <= right);
    if (!foes.length) return 0;
    const xs = foes.map(f => f.x);
    for (const f of foes) this.damage(f, damage);
    this.godCd = GOD.cd;
    this.events.push({ type: 'god', xs, damage });
    return foes.length;
  }
  heal(f, rate) {
    if (f.hp <= 0 || f.hp >= f.maxHp) return;
    if (f.side === -1 && f.def.boss) rate *= 0.25;     // 敵のボスは体力がとても多いので、回復は4分の1（でないと、削りきれなくなる）
    f.hp = Math.min(f.maxHp, f.hp + f.maxHp * rate);
    this.events.push({ type: 'heal', x: f.x });
  }
  /* 味方全員の体力を rate、ペン立てを base の割合だけ回復する（ばんそうこう） */
  mend(rate, base) {
    for (const f of this.fighters) if (f.side === 1) this.heal(f, rate);
    this.playerHp = Math.min(this.playerMax, this.playerHp + this.playerMax * base);
  }
  earn(n) { this.idea = Math.min(this.ideaMax(), this.idea + n); }

  /* 先生：黒板に書く → ふりむきそう → こちらを見る、のくり返し */
  looking() { return !!this.teacher && this.teacher.state === 'look'; }
  updateTeacher(dt) {
    const T = this.teacher;
    T.t -= dt;
    if (T.state === 'write' && T.t <= RULES.teacherWarn) T.state = 'warn';
    else if (T.state === 'warn' && T.t <= 0) { T.state = 'look'; T.t = RULES.teacherLook; }
    else if (T.state === 'look' && T.t <= 0) { T.state = 'write'; T.t = this.stage.teacher; }
    else return;
    this.events.push({ type: 'teacher', state: T.state });
  }

  /* ---------- 時間を進める ---------- */
  update(dt) {
    if (this.result) return;
    if (this.teacher) {
      this.updateTeacher(dt);
      if (this.looking()) { this.earn(this.ideaRate() * dt); return; }   // 見られている間は、ひらめきだけがたまる
    }
    this.time += dt;
    this.earn(this.ideaRate() * dt);
    this.itemCd = Math.max(0, this.itemCd - dt);
    this.godCd = Math.max(0, this.godCd - dt);
    const fast = this.buff.cook > 0 ? 3 : 1;
    for (const k in this.buff) this.buff[k] = Math.max(0, this.buff[k] - dt);
    for (const id in this.cooldown) this.cooldown[id] = Math.max(0, this.cooldown[id] - dt * fast);
    if (this.buff.heal > 0 && (this.healT -= dt) <= 0) { this.healT = 1; this.mend(RULES.bandageTick, RULES.bandageBase); }   // ばんそうこう：1秒ごとに少し回復

    const gap = this.lamp.goal - this.lamp.x, step = RULES.lampSpeed * dt;
    this.lamp.x += Math.abs(gap) <= step ? gap : Math.sign(gap) * step;

    if (this.robot && this.robot.on && (this.robot.t -= dt) <= 0) { this.robot.t = 0.25; autoPlay(this, this, this.team, 1); }
    if (this.sniper > 0 && (this.sniper -= dt) <= 0) { this.sniper = RULES.sniperEvery; this.snipe(); }
    this.updateWeight(dt);
    this.spawnEnemies();
    for (const f of this.fighters) if (f.hp > 0) this.updateFighter(f, dt);

    for (const f of this.fighters) {
      if (f.hp > 0) continue;
      const reward = f.side === -1 ? Math.round(f.def.reward * (f.coin || 1)) : 0;
      if (reward) this.earn(reward);
      this.events.push({ type: 'defeat', x: f.x, side: f.side, reward, boss: f.def.boss, id: f.def.id });
    }
    this.fighters = this.fighters.filter(f => f.hp > 0);

    if (this.enemyHp <= 0) this.finish('win');
    else if (this.playerHp <= 0) this.finish('lose');
  }

  finish(result) {
    this.result = result;
    this.events.push({ type: result });
  }

  spawnEnemies() {
    for (const w of this.waves) {
      if (this.time >= w.next && w.left > 0) {
        w.next += w.every;
        w.left--;
        this.addFighter(ENEMIES[w.e], -1, this.baseR - 25, this.foeMag);
      }
    }
    // 砦の体力が半分を切るか、味方が砦の近くまで来たら、ボス（待ち伏せの敵）が出る
    // ボスのいないステージでは、その章のボス（stage.guest）も少し弱くして出す
    const guest = this.stage.guest && ENEMIES[this.stage.guest], ambush = guest ? [this.stage.guest, ...this.stage.onHalf] : this.stage.onHalf;
    const near = ambush.length && this.fighters.some(f => f.side === 1 && f.hp > 0 && f.x >= this.baseR - RULES.bossNear);
    if (!this.halfDone && (this.enemyHp <= this.enemyMax / 2 || near)) {
      this.halfDone = true;
      ambush.forEach((e, i) => {
        this.addFighter(ENEMIES[e], -1, this.baseR - 25 - i * 14, this.foeMag);
        const f = this.fighters[this.fighters.length - 1];
        if (ENEMIES[e].boss) f.gate = true;              // このボスを倒すまで、砦にダメージが入らない
        if (guest && i === 0) { const [h, a] = this.stage.guestPow || GUEST_POW[0]; f.maxHp *= h; f.hp = f.maxHp; f.atk *= a; f.calm = true; return; }   // calm：本気モードにならない
        const king = ENEMIES[e].boss && this.stage.king;
        if (king) { f.maxHp *= king.hp; f.hp = f.maxHp; f.atk *= king.atk; f.last = !king.tough; }   // 章の最後のボス
      });
      // 登場の衝撃で味方を押し返す
      for (const f of this.fighters) if (f.side === 1 && f.x > this.baseR - 320) this.knock(f);
      this.events.push({ type: 'alarm', boss: ambush.some(e => ENEMIES[e].boss) });
    }
  }

  /* 管理者モード：好きな敵を呼ぶ。x を省くと敵の砦から出る。呼べた数を返す */
  callEnemy(id, count, x) {
    const def = ENEMIES[id];
    if (this.result || !def) return 0;
    const n = Math.max(0, count);
    const from = Math.max(this.baseL + 60, Math.min(this.baseR - 25, x == null ? this.baseR - 25 : x));
    for (let i = 0; i < n; i++) this.addFighter(def, -1, Math.max(this.baseL + 60, from - (i % 24) * 9), this.foeMag);
    if (n) this.events.push({ type: 'called', boss: def.boss, name: def.name });
    return n;
  }

  /* 管理者モード：left〜right（画面の中）の敵を全員倒す。砦には当たらない。倒した数を返す */
  clearFoes(left, right) {
    if (this.result) return 0;
    const foes = this.fighters.filter(f => f.side === -1 && f.hp > 0 && f.x >= left && f.x <= right);
    for (const f of foes) f.hp = 0;
    return foes.length;
  }
  /* 管理者モード：ひらめき（お金）を、いまの上限まで増やす */
  fillIdea() { if (!this.result) this.idea = this.ideaMax(); }
  /* 管理者モード：ノートを最大Lvにする */
  fullNote() { if (!this.result) this.noteLv = RULES.noteCost.length; }
  /* 管理者モード：敵の砦の体力を0にする。次に時間が進んだとき、ふつうに勝ったのと同じになる（ボスは出てこない） */
  /* 待ち伏せで出てきたボスが、まだ1体でも生きているか（そのあいだ、敵の砦にダメージが入らない） */
  shielded() { return this.halfDone && this.fighters.some(f => f.gate && f.hp > 0); }
  winNow() { if (!this.result) { this.halfDone = true; this.enemyHp = 0; } }

  /* evo：姿の番号。0=はじめの姿 1=第二形態 2=第三形態 … */
  addFighter(def, side, x, mag, evo) {
    const hp = def.hp * mag * (side === -1 && def.boss ? this.bossHp : 1);
    this.fighters.push({
      id: this.nextId++, def, side, x, evo: evo || 0,
      hp, maxHp: hp, atk: def.atk * mag,
      state: 'walk',      // walk:進む  windup:ふりかぶる  wait:次の攻撃待ち  knock:後ずさり
      t: 0, rest: 0, slow: 0, stop: 0, weak: 0, crack: 0, kbLeft: def.kb, age: 0, coin: 1
    });
  }

  /* スナイパー：ペン立てにいちばん近い敵を撃つ */
  snipe() {
    let f = null;
    for (const o of this.fighters) if (o.side === -1 && o.hp > 0 && (!f || o.x < f.x)) f = o;
    if (!f) { this.sniper = 1; return; }             // 敵がいなければ、1秒後にもう一度さがす
    this.damage(f, this.weightAtk() * RULES.sniperAtk);
    if (f.hp > 0 && !f.def.boss) this.knock(f);
    this.events.push({ type: 'snipe', x: f.x });
  }

  updateWeight(dt) {
    const w = this.weight;
    w.cd = Math.max(0, w.cd - dt);
    if (w.falling > 0) {
      w.falling -= dt;
      if (w.falling <= 0) {
        w.falling = 0;
        for (const f of this.fighters) {
          if (f.side === -1 && Math.abs(f.x - w.x) <= RULES.lampRadius) {
            this.damage(f, this.weightAtk());
            if (f.hp > 0 && !f.def.boss) this.knock(f);
          }
        }
        this.events.push({ type: 'weight', x: w.x });
      }
    }
  }

  /* ライトの効き目。[攻撃の速さの倍率, 足の速さの倍率] */
  light(f) {
    const lit = Math.abs(f.x - this.lamp.x) <= RULES.lampRadius;
    return [f.side === 1 && lit ? RULES.lampHaste : 1, f.side === -1 && lit ? RULES.lampSlow : 1];
  }

  /* 1体ぶんの行動。「届く敵がいれば攻撃、いなければ前進」 */
  updateFighter(f, dt) {
    const [bright, dim] = this.light(f);              // ライトの効き目
    const haste = bright * (f.raged ? f.def.rage.haste : 1);

    f.weak = Math.max(0, f.weak - dt);                // 攻撃力が半分の残り秒
    f.crack = Math.max(0, f.crack - dt);              // 受けるダメージ1.5倍の残り秒

    if (f.state === 'knock') {
      f.t -= dt;
      f.x -= f.side * 170 * dt;
      f.x = Math.max(this.baseL + 20, Math.min(this.baseR - 20, f.x));
      if (f.t <= 0) f.state = 'walk';
      return;
    }
    if (f.stop > 0) { f.stop -= dt; return; }        // 止められている間は何もできない

    f.age += dt;
    f.rest = Math.max(0, f.rest - dt * haste);
    f.slow = Math.max(0, f.slow - dt);
    if (f.def.stretch) this.stretchCut(f, dt);
    if (f.def.summon) this.callMinion(f, dt);

    if (f.state === 'windup') {
      f.t -= dt * haste;
      if (f.t <= 0) {
        this.strike(f);
        f.rest = f.def.interval;
        f.state = 'wait';
      }
      return;
    }
    if (this.baseInReach(f) || this.canReach(f)) {
      if (f.rest <= 0) { f.state = 'windup'; f.t = f.def.windup; }
      else f.state = 'wait';
      return;
    }
    f.state = 'walk';
    if (f.def.stepHeal) this.stepHeal(f, dt);
    let speed = f.def.speed;
    if (f.raged) speed *= f.def.rage.haste;
    if (f.slow > 0) speed *= 0.5;
    speed *= dim;
    f.x += f.side * speed * dt;
  }

  /* 攻撃が届く相手が、1体でもいるか（敵が何百体いても速いように、見つけたらすぐやめる） */
  canReach(f) {
    for (const o of this.fighters) {
      if (o.side === f.side || o.hp <= 0) continue;
      const d = (o.x - f.x) * f.side;
      if (d >= -30 && d <= f.def.range) return true;
    }
    return false;
  }
  /* 攻撃が届く相手を、近い順に返す */
  targets(f) {
    return this.fighters
      .filter(o => {
        if (o.side === f.side || o.hp <= 0) return false;
        const d = (o.x - f.x) * f.side;
        return d >= -30 && d <= f.def.range;
      })
      .sort((a, b) => (a.x - b.x) * f.side);
  }
  baseInReach(f) {
    return f.side === 1 ? this.baseR - f.x <= f.def.range + 20 : f.x - this.baseL <= f.def.range + 20;
  }

  strike(f) {
    const d = f.def, list = this.targets(f);
    const hit = d.area ? list : list.slice(0, 1);
    const crit = !!d.crit && Math.random() < d.crit;
    const cheer = f.side === 1 && this.buff.power > 0 ? 1.5 : 1;
    const power = f.atk * (crit ? 2 : 1) * cheer * (f.weak > 0 ? 0.5 : 1);
    let bonus = false, guard = false;
    for (const o of hit) {
      const good = matches(d.strong, o.def.type), safe = matches(o.def.guard, d.type);
      bonus = bonus || good; guard = guard || safe;
      if (d.coin) o.coin = Math.max(o.coin, d.coin);
      const sp = d.special && o.def.type && o.def.type.includes(d.special.type) ? d.special : null;
      let dealt = power * (good ? RULES.typeBonus : 1) * (safe ? RULES.guardRate : 1) * (o.def.boss && d.bossKill || 1) *
        (sp && sp.kind === 'mega' ? sp.value : 1) * (o.crack > 0 ? 1.5 : 1);
      if (d.lastCut && o.last) dealt = Math.max(dealt, o.maxHp / d.lastCut * 1.0001);   // 最後のボスを、決まった回数で倒す
      this.damage(o, dealt);
      if (sp) this.useSpecial(f, o, sp);
      // はね返す力を持つ味方が、決まった属性の敵に攻撃されたとき
      const back = o.def.special;
      if (back && back.kind === 'reflect' && d.type && d.type.includes(back.type)) {
        this.damage(f, dealt * back.value);
        this.events.push({ type: 'special', x: o.x, name: back.name });
      }
      const half = o.def.boss ? 0.4 : 1;             // ボスには効き目が短い
      if (d.slow) o.slow = Math.max(o.slow, d.slow * half);
      if (d.stop) o.stop = Math.max(o.stop, d.stop * half);
      if (d.push && !f.calm && o.hp > 0 && !o.def.boss && Math.random() < d.push) this.knock(o);   // 章のボスの代わりに来たボス（calm）は、吹き飛ばさない
    }
    if (this.baseInReach(f) && (d.area || !hit.length)) {
      const hurt = Math.min(this.baseMax, power * this.baseRate);
      // ボス（待ち伏せの敵）が出てくるまでは、砦は半分より下がらない。出てきたボスを全部倒すまでは、砦にダメージが入らない
      if (f.side === 1 && this.shielded()) this.events.push({ type: 'shield', x: this.baseR });
      else {
        if (f.side === 1) this.enemyHp = Math.max(this.halfDone ? 0 : Math.ceil(this.enemyMax / 2), this.enemyHp - hurt);
        else this.playerHp = Math.max(0, this.playerHp - hurt);
        this.events.push({ type: 'base', side: -f.side });
      }
    }
    if (d.heal) for (const o of this.fighters) if (o.side === f.side && Math.abs(o.x - f.x) <= d.range) this.heal(o, d.heal);
    const at = hit.length ? hit[0].x : f.x + f.side * d.range;
    const ev = { type: 'hit', x: at, from: f.x, side: f.side, id: d.id, big: d.atk >= 80, crit, bonus, guard };
    if (d.fx === 'magic' || d.fx === 'ryu' || d.fx === 'tape') ev.xs = hit.slice(0, 16).map(o => Math.round(o.x));   // 魔法陣やほのおを出す場所（当たった敵ひとりずつ）
    if (d.fx === 'ryu' || d.fx === 'flame') ev.who = f.id;   // 火をはいた龍（画面では、その口から火を出す）
    this.events.push(ev);
  }

  /* カッターの刃をのばす（def.stretch）。歩いている間も、every 秒ごとに reach までの敵全員を切る。砦には当たらない。
     近く（ふつうの攻撃が届く所）にしか敵がいないときは、のばさない */
  stretchCut(f, dt) {
    const d = f.def, S = d.stretch;
    if ((f.cut = (f.cut || 0) - dt) > 0) return;
    const hit = this.fighters.filter(o => o.side !== f.side && o.hp > 0 && (o.x - f.x) * f.side >= -30 && (o.x - f.x) * f.side <= S.reach);
    if (!hit.some(o => (o.x - f.x) * f.side > d.range)) { f.cut = 0.25; return; }
    f.cut = S.every;
    const power = f.atk * S.rate * (f.side === 1 && this.buff.power > 0 ? 1.5 : 1) * (f.weak > 0 ? 0.5 : 1);
    let far = f.x;
    for (const o of hit) {
      const good = matches(d.strong, o.def.type), safe = matches(o.def.guard, d.type);
      this.damage(o, power * (good ? RULES.typeBonus : 1) * (safe ? RULES.guardRate : 1) * (o.crack > 0 ? 1.5 : 1));
      if ((o.x - far) * f.side > 0) far = o.x;
    }
    this.events.push({ type: 'stretch', from: f.x, x: far, side: f.side, id: d.id, n: hit.length });
  }

  /* 足ぶみで仲間を回復する（def.stepHeal）。歩いている（足ぶみしている）あいだ、stepEvery 秒の一歩ごとに、
     range の中にいる仲間の体力を stepHeal ずつ回復する。自分は回復しない */
  stepHeal(f, dt) {
    const d = f.def;
    f.step = (f.step || 0) + dt;
    while (f.step >= d.stepEvery) {
      f.step -= d.stepEvery;
      const xs = [];
      for (const o of this.fighters) if (o !== f && o.side === f.side && o.hp > 0 && o.hp < o.maxHp && Math.abs(o.x - f.x) <= d.range) { o.hp = Math.min(o.maxHp, o.hp + d.stepHeal); if (xs.length < 8) xs.push(Math.round(o.x)); }
      if (xs.length) this.events.push({ type: 'stepheal', x: f.x, xs, amount: d.stepHeal });
    }
  }

  /* 手下を呼ぶ（def.summon）。every 秒ごとに1体。同じ文具が呼んだ手下は、同時に max 体まで */
  callMinion(f, dt) {
    const S = f.def.summon, M = typeof MINIONS !== 'undefined' && MINIONS[S.id];
    if (!M) return;
    f.call = (f.call == null ? S.every : f.call) - dt;
    if (f.call > 0) return;
    f.call = S.every;
    if (this.fighters.filter(o => o.owner === f.id && o.hp > 0).length >= S.max) return;
    this.addFighter({ ...M, hp: f.maxHp * S.hp, atk: f.atk * S.atk }, f.side, f.x + f.side * 12, 1);
    this.fighters[this.fighters.length - 1].owner = f.id;
    this.events.push({ type: 'minion', x: f.x, side: f.side, id: M.id });
  }

  /* 専用効果。決まった属性の敵に当てたときだけ呼ばれる */
  useSpecial(f, o, sp) {
    const v = sp.value, boss = o.def.boss;
    if (sp.kind === 'reflect') return;                // これは攻撃されたときに働く
    if (sp.kind === 'stop') o.stop = Math.max(o.stop, v * (boss ? 0.4 : 1));
    if (sp.kind === 'weak') o.weak = v;
    if (sp.kind === 'crack') o.crack = v;
    if (sp.kind === 'burn' && o.hp > 0) this.damage(o, o.maxHp * v * (boss ? 0.25 : 1));
    if (sp.kind === 'finish' && !boss && o.hp > 0 && o.hp <= o.maxHp * v) o.hp = 0;
    if (sp.kind === 'drain') this.heal(f, v);
    if (sp.kind === 'coin') o.coin = Math.max(o.coin, v);
    if (sp.kind === 'push' && !boss && o.hp > 0) this.knock(o);
    this.events.push({ type: 'special', x: o.x, name: sp.name });
  }

  /* ダメージ。体力が区切りを下回るたびに1回後ずさりする */
  damage(o, amount) {
    o.hp -= amount;
    if (o.hp <= 0 && o.def.revive && !o.revived) {
      o.revived = true; o.hp = o.maxHp / 2; o.kbLeft = o.def.kb;
      this.events.push({ type: 'revive', x: o.x });
      this.knock(o);
      return;
    }
    if (o.hp <= 0) return;
    const rage = o.def.rage;
    if (rage && !o.raged && !o.calm && o.hp <= o.maxHp * rage.at) {   // 本気モードに入る
      o.raged = true; o.atk *= rage.power; o.stop = o.slow = 0;
      rage.call.forEach((id, i) => this.addFighter(ENEMIES[id], o.side, Math.min(this.baseR - 25, o.x + 20 + i * 24), this.foeMag));
      this.events.push({ type: 'rage', x: o.x, id: o.def.id });
    }
    if (o.kbLeft > 0 && o.hp <= o.maxHp * o.kbLeft / (o.def.kb + 1)) {
      while (o.kbLeft > 0 && o.hp <= o.maxHp * o.kbLeft / (o.def.kb + 1)) o.kbLeft--;
      this.knock(o);
    }
  }
  knock(o) { o.state = 'knock'; o.t = 0.35; }
}

/* 自動そうさ。アイテムの「文房具そうさコンピューター」と、対戦のコンピューターが使う。
   b:戦場 / seat:ひらめきやノートを持つ側 / team:出撃できる文具 / side:1 は左、-1 は右 */
function autoPlay(b, seat, team, side) {
  const mine = b.fighters.filter(f => f.side === side), foes = b.fighters.filter(f => f.side === -side);
  const ahead = list => list.reduce((x, f) => side === 1 ? Math.max(x, f.x) : Math.min(x, f.x), side === 1 ? b.baseL + 100 : b.baseR - 100);
  seat.moveLamp(ahead(mine));
  const near = foes.filter(f => Math.abs(f.x - seat.lamp.x) < RULES.lampRadius);
  if (near.length >= 2 || near.some(f => f.def.boss || f.def.cost >= 400)) seat.dropWeight();
  // 壁役：値段のわりに体力が多い文具を、いつも前に置く
  const walls = team.filter(u => !(u.drawer >= 7)).sort((x, y) => y.hp / y.cost - x.hp / x.cost).slice(0, 2).filter(u => u.cost <= 400);
  const price = u => seat.costOf(u);
  const front = mine.filter(f => walls.some(u => u.id === f.def.id)).length;
  if (front < 4) for (const u of walls) if (seat.summon(u)) break;
  // 味方がそろったら、ノートを先に育てる。高い切り札がいるときは最大まで
  //（壁役のほかに呼べる文具がまだ1つも無いなら、早めに育てる）
  const others = team.filter(u => !walls.includes(u)), need = others.length && Math.min(...others.map(price)) > seat.ideaMax() ? 3 : 4 + seat.noteLv;
  if (mine.length >= need && seat.canUpgradeNote()) seat.upgradeNote();
  const big = team.filter(u => price(u) > seat.ideaMax()).length, saveUp = big && mine.length >= need && seat.noteLv < RULES.noteCost.length;
  if (saveUp) return;
  for (const u of [...team].sort((x, y) => price(y) - price(x) || y.cost - x.cost)) {
    if (walls.includes(u)) continue;
    if (seat.idea >= Math.min(price(u) + 60, seat.ideaMax())) seat.summon(u);
    else if (price(u) > 900 && mine.length >= 8 && !(seat.cooldown[u.id] > 0) && price(u) <= seat.ideaMax()) break;   // 切り札のためにためる
  }
}

/* ひきだしガチャを1回引く。owned は仲間の一覧、levels は各Lv、rnd は 0〜1 の乱数。
   opt.rate:出やすさ / opt.least:最低でもこのレア度（確定枠で使う）
   opt.limited:いま出る限定キャラ（季節限定の伝説レアも） / opt.pick:出やすくする属性 */
function openDrawer(owned, levels, rnd, opt) {
  const { rate = GACHAS[0].rate, least = 1, limited = [], pick, rainbow } = opt || {};
  let roll = rnd() * 100, rank = Math.min(...Object.keys(rate));
  for (const r of [7, 6, 4, 3, 2]) if (rate[r]) { if (roll < rate[r]) { rank = r; break; } roll -= rate[r]; }
  rank = least === 6 ? 6 : Math.max(rank, least);       // 限定確定のときは、選んだ限定キャラだけ
  const ok = u => (levels[u.id] || 1) < RULES.maxLevel || !owned.includes(u.id);
  const pool = r => UNITS.filter(u => (r === 1 ? !u.drawer && !u.event && owned.includes(u.id) : u.drawer === r) && !u.course && (!u.months || limited.includes(u.id)) && ok(u));   // course：コースのごほうびの文具は出ない
  // その種類がぜんぶ最大Lvなら、近い上の種類、次に下の種類から出す
  // 虹色のひきだしは、伝説レアが全員最大Lvなら限定から（限定が全員最大なら伝説レアから）
  // そのひきだしのいちばん上の種類より上からは出さない（銅で、ふつうとレアが全部最大Lvでも、激レアは出ない）
  const top = Math.max(...Object.keys(rate));
  const order = rainbow ? [rank, 13 - rank, 4, 3, 2, 1] : [rank, ...[2, 3, 4].filter(r => r > rank), ...[4, 3, 2, 1].filter(r => r < rank), 6].filter(r => r === rank || r <= top);
  let list = [];
  for (const r of order) if (!list.length) list = pool(r);
  if (!list.length) return null;                     // すべて最大Lv
  const fit = pick && list[0].drawer === 4 ? list.filter(u => u.strong.includes(pick)) : [];
  if (fit.length && rnd() < RULES.pickRate) list = fit;
  const unit = list[Math.floor(rnd() * list.length)];
  return { unit, rank: unit.drawer || 1, isNew: !owned.includes(unit.id) };
}

if (typeof module !== 'undefined') module.exports = { Battle, openDrawer, autoPlay };
