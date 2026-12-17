/* =====================================================================
   versus.js … 2人対戦の「ルール」だけを計算するファイル
   engine.js の戦いをもとに、左右どちらの陣地にもプレイヤーがいる形にしたもの。
   Seat      … 1人ぶんの持ち物（ひらめき・ノート・ライト・ぶんちん・文具）
   Versus    … 対戦の本体。計算する側（部屋を作った人）の端末で動く
   RemoteWar … 部屋に入った人の端末で動く「うつし」。届いた様子を表示するだけ
   ===================================================================== */

const VERSUS = {
  baseHp: 12000,        // おたがいの拠点の体力
  baseRate: 0.6,        // 拠点へのダメージの倍率
  baseMax: 3000,        // 1回の攻撃で拠点に入るダメージの上限（とても強い文具でも、一撃では終わらない）
  time: 300,            // 制限時間(秒)。過ぎたら、拠点の体力が多く残っている方の勝ち
  width: 1250,          // 戦場の広さ
  level: 5,             // 「公平」のときの全員のLv
  rate: 1.35,           // ひらめきがたまる速さの倍率
  bounty: 0.2,          // 相手の文具を倒すと、その値段の何割をもらえるか
  weightAtk: 320        // ぶんちんの威力
};
const VERSUS_SKY = { desk: ['#f7d9b0', '#f2b98c'], japan: ['#fbe3e6', '#f3b9c6'], future: ['#2c2f6b', '#5a4aa0'], heaven: ['#cfe8ff', '#fdf3ff'], space: ['#0d1030', '#2c2c5c'], past: ['#f4d9a0', '#d8a35c'] };

/* 対戦で呼ぶ値段。対戦では設備が使えないので、高い文具も、ノートを最大にすれば呼べる値段まで下げる */
const duelCost = def => Math.min(def.cost, RULES.ideaMax[RULES.ideaMax.length - 1]);

class Seat {
  /* side:1 は左、-1 は右 / team:{ ids:文具, levels:Lv, third:第三形態の文具, forms:第四形態より先の姿の番号 } */
  constructor(war, side, team) {
    this.war = war; this.side = side;
    this.ids = team.ids; this.levels = team.levels; this.third = team.third || []; this.forms = team.forms || {};
    this.idea = RULES.startIdea; this.noteLv = 0; this.cooldown = {};
    const x = side === 1 ? 300 : war.width - 300;
    this.lamp = { x, goal: x };
    this.weight = { cd: 10, falling: 0, x };
  }
  ideaMax() { return RULES.ideaMax[this.noteLv]; }
  ideaRate() { return RULES.ideaRate[this.noteLv] * VERSUS.rate; }
  noteCost() { return RULES.noteCost[this.noteLv] || 0; }
  costOf(def) { return duelCost(def); }
  cdOf(def) { return formDef(def, this.formFor(def.id)).cd; }
  formFor(id) { return this.third.includes(id) ? this.forms[id] || 2 : (this.levels[id] || 1) >= RULES.evoLevel ? 1 : 0; }
  earn(n) { this.idea = Math.min(this.ideaMax(), this.idea + n); }
  canSummon(def) {
    return !this.war.result && this.ids.includes(def.id) && this.idea >= duelCost(def) && !(this.cooldown[def.id] > 0) &&
      this.war.fighters.filter(f => f.side === this.side && !f.def.minion).length < RULES.maxUnits;   // 手下は数に入れない
  }
  summon(def) {
    if (!def || !this.canSummon(def)) return false;
    const lv = this.levels[def.id] || 1, form = this.formFor(def.id), w = this.war;
    this.idea -= duelCost(def);
    this.cooldown[def.id] = this.cdOf(def);
    w.addFighter(formDef(def, form), this.side, this.side === 1 ? w.baseL + 25 : w.baseR - 25, powerOf(lv, form >= 2), form);
    w.events.push({ type: 'summon', id: def.id, side: this.side });
    return true;
  }
  canUpgradeNote() { return !this.war.result && this.noteLv < RULES.noteCost.length && this.idea >= this.noteCost(); }
  upgradeNote() {
    if (!this.canUpgradeNote()) return false;
    this.idea -= this.noteCost(); this.noteLv++;
    this.war.events.push({ type: 'note', side: this.side });
    return true;
  }
  moveLamp(x) { if (Number.isFinite(x)) this.lamp.goal = Math.max(this.war.baseL, Math.min(this.war.baseR, x)); }
  dropWeight() {
    const w = this.weight;
    if (this.war.result || w.cd > 0 || w.falling > 0) return false;
    w.falling = RULES.weightFall; w.x = this.lamp.x; w.cd = RULES.weightCd;
    return true;
  }
  /* 時間を進める */
  tick(dt) {
    this.earn(this.ideaRate() * dt);
    for (const id in this.cooldown) this.cooldown[id] = Math.max(0, this.cooldown[id] - dt);
    const gap = this.lamp.goal - this.lamp.x, step = RULES.lampSpeed * dt, w = this.weight;
    this.lamp.x += Math.abs(gap) <= step ? gap : Math.sign(gap) * step;
    w.cd = Math.max(0, w.cd - dt);
    if (w.falling > 0 && (w.falling -= dt) <= 0) {
      w.falling = 0;
      for (const f of this.war.fighters) if (f.side !== this.side && f.hp > 0 && Math.abs(f.x - w.x) <= RULES.lampRadius) {
        this.war.damage(f, VERSUS.weightAtk);
        if (f.hp > 0) this.war.knock(f);
      }
      this.war.events.push({ type: 'weight', x: w.x });
    }
  }
}

class Versus extends Battle {
  constructor(teams, theme, width) {
    super({ name: '対戦', sky: VERSUS_SKY[theme], width: width || VERSUS.width, baseHp: 1, mag: 1, tip: '', waves: [], onHalf: [] }, {}, 0, {});
    this.halfDone = true; this.theme = theme; this.baseRate = VERSUS.baseRate; this.baseMax = VERSUS.baseMax;
    this.playerHp = this.playerMax = this.enemyHp = this.enemyMax = VERSUS.baseHp;
    this.seats = { 1: new Seat(this, 1, teams[0]), '-1': new Seat(this, -1, teams[1]) };
  }
  left() { return Math.max(0, VERSUS.time - this.time); }
  /* 自分のライトは味方の攻撃を速く、相手のライトは自分の足をおそくする */
  light(f) {
    const lit = s => Math.abs(f.x - this.seats[s].lamp.x) <= RULES.lampRadius;
    return [lit(f.side) ? RULES.lampHaste : 1, lit(-f.side) ? RULES.lampSlow : 1];
  }
  update(dt) {
    if (this.result) return;
    this.time += dt;
    for (const s of [1, -1]) this.seats[s].tick(dt);
    for (const f of this.fighters) if (f.hp > 0) this.updateFighter(f, dt);
    for (const f of this.fighters) if (f.hp <= 0) {
      const reward = Math.round(duelCost(f.def) * VERSUS.bounty);
      this.seats[-f.side].earn(reward);
      this.events.push({ type: 'defeat', x: f.x, side: f.side, reward, id: f.def.id });
    }
    this.fighters = this.fighters.filter(f => f.hp > 0);
    const me = this.playerHp, you = this.enemyHp;
    if (me <= 0 || you <= 0 || this.left() <= 0) this.finish(me === you || me <= 0 && you <= 0 ? 'draw' : me > you ? 'win' : 'lose');
  }
}

/* ---------- 通信 ----------
   計算は部屋を作った人の端末だけで行い、その様子を1秒に12回ほど送る。
   相手の画面では左右を入れかえるので、どちらの人も「自分が左」に見える。 */
const STATES = ['walk', 'windup', 'wait', 'knock'], OPPOSITE = { win: 'lose', lose: 'win' };
function packWar(war, events, no) {
  const r = v => Math.round(v * 100) / 100, flip = x => Math.round((war.width - x) * 10) / 10;
  const me = war.seats[-1], you = war.seats[1], w = s => ({ cd: r(s.weight.cd), falling: r(s.weight.falling), x: flip(s.weight.x) });
  return {
    t: 'war', no, time: r(war.time), hp: [Math.round(war.enemyHp), Math.round(war.playerHp)], res: OPPOSITE[war.result] || war.result,
    f: war.fighters.map(f => [f.id, f.def.id, -f.side, flip(f.x), Math.round(Math.max(0, f.hp / f.maxHp) * 1000) / 1000, STATES.indexOf(f.state), r(f.t), r(f.rest), r(f.slow), r(f.stop), f.evo]),
    me: { idea: Math.floor(me.idea), noteLv: me.noteLv, cooldown: Object.fromEntries(Object.entries(me.cooldown).filter(e => e[1] > 0).map(([k, v]) => [k, r(v)])), lamp: flip(me.lamp.x), weight: w(me) },
    you: { lamp: flip(you.lamp.x), weight: w(you) },
    ev: events.map(e => ({ ...e, type: OPPOSITE[e.type] || e.type, ...('x' in e ? { x: flip(e.x) } : {}), ...('from' in e ? { from: flip(e.from) } : {}), ...(Array.isArray(e.xs) ? { xs: e.xs.map(flip) } : {}), ...('side' in e ? { side: -e.side } : {}) }))
  };
}

/* 部屋に入った人の持ち物。ボタンを押すと、その命令を相手の端末へ送る */
class RemoteSeat extends Seat {
  constructor(war, team, send) { super(war, 1, team); this.send = send; }
  summon(def) { if (!this.canSummon(def)) return false; this.cooldown[def.id] = 0.3; this.send({ t: 'do', a: 'summon', id: def.id }); return true; }
  upgradeNote() { if (!this.canUpgradeNote()) return false; this.send({ t: 'do', a: 'note' }); return true; }
  moveLamp(x) { super.moveLamp(x); this.send({ t: 'do', a: 'lamp', x: Math.round(this.lamp.goal) }); }
  dropWeight() { if (this.war.result || this.weight.cd > 0) return false; this.send({ t: 'do', a: 'weight' }); return true; }
}
class RemoteWar {
  constructor(team, theme, width, send) {
    Object.assign(this, { theme, width, stage: { sky: VERSUS_SKY[theme], tip: '' }, baseL: RULES.baseL, baseR: width - RULES.baseL, time: 0, result: null, fighters: [], events: [], buff: { power: 0, cook: 0 }, no: 0, quiet: 0 });
    this.playerHp = this.playerMax = this.enemyHp = this.enemyMax = VERSUS.baseHp;
    this.seats = { 1: new RemoteSeat(this, team, send), '-1': new Seat(this, -1, { ids: [], levels: {} }) };
  }
  left() { return Math.max(0, VERSUS.time - this.time); }
  /* 届いた様子を取りこむ */
  apply(p) {
    this.events.push(...p.ev.filter(e => !OPPOSITE[e.type] && e.type !== 'draw'));
    if (p.no <= this.no) return;
    this.no = p.no; this.quiet = 0; this.time = p.time;
    [this.playerHp, this.enemyHp] = p.hp;
    const old = new Map(this.fighters.map(f => [f.id, f]));
    this.fighters = p.f.map(([id, name, side, x, hp, st, t, rest, slow, stop, evo]) => {
      const u = UNITS.find(v => v.id === name), f = old.get(id) || { id, def: u ? formDef(u, Math.min(evo, maxForm(u))) : MINIONS[name], side, x, age: 0, maxHp: 1, weak: 0, crack: 0, evo };
      return Object.assign(f, { goal: x, hp, state: STATES[st], t, rest, slow, stop });
    }).filter(f => f.def);
    const me = this.seats[1], you = this.seats[-1];
    me.idea = p.me.idea; me.noteLv = p.me.noteLv; me.cooldown = p.me.cooldown; me.weight = p.me.weight; me.lamp.x = p.me.lamp;
    you.lamp.x = p.you.lamp; you.weight = p.you.weight;
    if (p.res && !this.result) { this.result = p.res; this.events.push({ type: p.res }); }
  }
  /* 次の様子が届くまでの間を、なめらかにつなぐ */
  update(dt) {
    this.quiet += dt;
    if (this.result || this.quiet > 1.5) return;
    this.time += dt;
    for (const f of this.fighters) {
      f.age += dt; f.t -= dt; f.rest = Math.max(0, f.rest - dt);
      if (f.state === 'walk' && !(f.stop > 0)) f.goal += f.side * f.def.speed * (f.slow > 0 ? 0.5 : 1) * dt;
      f.x += (f.goal - f.x) * Math.min(1, dt * 14);
    }
    for (const s of [1, -1]) { const w = this.seats[s].weight; if (w.falling > 0) w.falling = Math.max(0.001, w.falling - dt); w.cd = Math.max(0, w.cd - dt); }
    const me = this.seats[1];
    me.earn(me.ideaRate() * dt);
    for (const id in me.cooldown) me.cooldown[id] = Math.max(0, me.cooldown[id] - dt);
  }
}

/* 相手から届いた命令を、右側の人の操作として行う。知らない命令は無視する */
function obey(war, m) {
  const s = war.seats[-1];
  if (m.a === 'summon') s.summon(UNITS.find(u => u.id === m.id));
  if (m.a === 'note') s.upgradeNote();
  if (m.a === 'weight') s.dropWeight();
  if (m.a === 'lamp') s.moveLamp(war.width - Number(m.x));
}
/* 出撃する文具の一覧を点検する。fair なら全員同じLv */
function cleanTeam(raw, fair) {
  const ids = [...new Set(Array.isArray(raw && raw.ids) ? raw.ids : [])].filter(id => UNITS.some(u => u.id === id)).slice(0, RULES.teamSize);
  if (!ids.length) ids.push('pencil', 'eraser', 'scissors');
  const lv = id => fair ? VERSUS.level : Math.max(1, Math.min(RULES.maxLevel, Math.floor(Number(((raw && raw.levels) || {})[id])) || 1));
  const levels = Object.fromEntries(ids.map(id => [id, lv(id)])), third = Array.isArray(raw && raw.third) ? raw.third : [];
  const high = fair ? [] : ids.filter(id => third.includes(id) && levels[id] >= RULES.thirdLevel), forms = {};
  for (const id of high) { const f = Math.min(maxForm(UNITS.find(u => u.id === id)), Math.floor(Number(((raw && raw.forms) || {})[id])) || 2); if (f > 2) forms[id] = f; }
  return { ids, levels, third: high, forms };
}

if (typeof module !== 'undefined') module.exports = { VERSUS, duelCost, Seat, Versus, RemoteWar, packWar, obey, cleanTeam };
