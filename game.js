/* =========================================================
   game.js — главный игровой движок
   ========================================================= */

const CANVAS_W = 960, CANVAS_H = 600;
const SAVE_KEY = 'f1_td_career_v3';

let career = null;
let track = null;
let trackPath = [];
let trackSegs = [];

/* ================== УТИЛИТЫ ================== */
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
function fmtTime(ms) {
  if (ms == null || !isFinite(ms) || ms <= 0) return '—';
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const mm = Math.floor(ms % 1000);
  return `${m}:${s.toString().padStart(2, '0')}.${mm.toString().padStart(3, '0')}`;
}

/* ================== СОХРАНЕНИЕ ================== */
function saveGame(state) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); return true; }
  catch (e) { console.warn('Save failed', e); return false; }
}
function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}
function hasSave() { return !!localStorage.getItem(SAVE_KEY); }

/* ================== НОВАЯ КАРЬЕРА ================== */
function startNewCareer(first, last, nation) {
  career = {
    version: 7,
    lang: LANG,
    player: {
      first, last, nation, age: 18,
      teamId: 'cadillac',
      number: 99,
      pace: 65, tireManagement: 65, focus: 65,
      salary: TIER_SALARY[3],
      money: 0,
      trust: 50,
      status: 'rookie',
      reputation: 50,
      experience: 0,
      skill: 0.94,
      setup: { ...CAR_SETUP_DEFAULTS },
      components: { ice: COMPONENTS_LIMIT.ice, gearbox: COMPONENTS_LIMIT.gearbox },
      helmetColor: '#ffd24a',
      helmetStripe: '#ff2828',
      isReserve: false,
      reserveRacesLeft: 0,
      hospitalRaces: 0,
      penalties: { seconds: 0, points: 0, log: [] },
      _replacedDriver: null
    },
    season: 1,
    trackId: 'melbourne',
    raceIndex: 0,
    standings: { drivers: {}, teams: {} },
    bots: [],
    stats: { races: 0, wins: 0, podiums: 0, poles: 0, points: 0, bestPos: 99, seasons: 0, titles: 0 },
    careerLog: []
  };
  buildBots();
  initStandings();
  saveGame(career);
  refreshWeekendScreen();
  showScreen('weekend');
}
$('btn-create-ok').onclick = () => {
  const first = $('in-first').value.trim() || 'Pilot';
  const last = $('in-last').value.trim() || 'Rookie';
  const nation = $('in-nation').value;
  startNewCareer(first, last, nation);
};

/* ================== БОТЫ ================== */
function buildBots() {
  career.bots = [];
  const playerTeam = career.player.teamId;
  for (const d of DRIVERS) {
    if (d.teamId === playerTeam && !career.player._replacedDriver) {
      career.player._replacedDriver = d.id;
      continue;
    }
    if (d.id === career.player._replacedDriver) continue;
    career.bots.push({
      id: d.id, name: d.name,
      first: d.name.split(' ')[0], last: d.name.split(' ').slice(1).join(' '),
      short: d.short, teamId: d.teamId, nation: d.nation,
      pace: d.pace, aggression: d.aggression, style: d.style,
      number: d.number,
      age: DRIVER_AGE_2027[d.id] || 28
    });
  }
}

function initStandings() {
  career.standings = { drivers: {}, teams: {} };
  career.standings.drivers['player'] = 0;
  career.standings.teams[career.player.teamId] = 0;
  for (const b of career.bots) {
    career.standings.drivers[b.id] = 0;
    career.standings.teams[b.teamId] = career.standings.teams[b.teamId] || 0;
  }
  for (const tm of TEAMS) if (career.standings.teams[tm.id] === undefined) career.standings.teams[tm.id] = 0;
}

/* ================== ТРАССА ================== */
function loadTrack(id) {
  track = TRACKS[id];
  trackPath = track.waypoints ? track.waypoints.slice() : track.buildPath(CANVAS_W, CANVAS_H);
  trackSegs = [];
  for (let i = 0; i < trackPath.length; i++) {
    trackSegs.push([trackPath[i], trackPath[(i + 1) % trackPath.length]]);
  }
  if (career && career.player) {
    career._tireWearMul = track.tireWearMultiplier || 1.0;
    career._rainChance = (track.rainChance || 0) / 100;
    career._overtakeDiff = track.overtakeDifficulty || 2;
  }
}

function pointSegDist(px, py, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const len2 = dx * dx + dy * dy || 1;
  let tt = ((px - a.x) * dx + (py - a.y) * dy) / len2;
  tt = clamp(tt, 0, 1);
  return Math.hypot(px - (a.x + tt * dx), py - (a.y + tt * dy));
}
function distToCenter(px, py) {
  let best = Infinity;
  for (const s of trackSegs) {
    const d = pointSegDist(px, py, s[0], s[1]);
    if (d < best) best = d;
  }
  return best;
}
function isOnGravel(px, py) {
  const d = distToCenter(px, py);
  return d > track.width / 2 && d < track.width / 2 + track.gravelWidth;
}
function trackProgress(px, py) {
  let best = Infinity, idx = 0;
  for (let i = 0; i < trackPath.length; i++) {
    const d = Math.hypot(px - trackPath[i].x, py - trackPath[i].y);
    if (d < best) { best = d; idx = i; }
  }
  return idx;
}

/* ================== КЛАСС БОЛИДА ================== */
class Car {
  constructor(x, y, angle, color, isPlayer, tyreKey) {
    this.x = x; this.y = y;
    this.angle = angle; this.heading = angle;
    this.vx = 0; this.vy = 0;
    this.color = color;
    this.isPlayer = isPlayer;
    this.tyreType = TYRE_TYPES[tyreKey] || TYRE_TYPES.medium;
    this.tyreKey = tyreKey;
    this.tyre = 1.0;
    this.temp = 60;
    this.baseMax = 5.6;
    this.accel = 0.12;
    this.brake = 0.20;
    this.turnSpeed = 0.045;
    this.grip = 0.90;
    this.maxSpeedMul = 1;
    this.onGravel = false;
    this.lap = 0;
    this._lapStart = 0;
    this.bestLap = null;
    this.lastLap = null;
    this.finished = false;
    this.finishTime = null;
    this._lastProg = 0;
    this._sectorTimes = [null, null, null];
    this._personalBest = [Infinity, Infinity, Infinity];
    this._sectorStart = 0;
    this._curSector = 0;
    this.id = null;
    this.first = ''; this.last = ''; this.short = '';
    this.teamId = null;
    this.dnf = false;
    this.dnfReason = null;
    this.fire = false;
    this._fireTimer = 0;
    this.pitTimer = 0;
    this.pitStops = 0;
    this.lastPitLap = -1;
    this._pitNewTyre = null;
    this._pitSlow = false;
    this._lastPitTime = '0.0';
    this.damage = { frontWing: 0, puncture: false };
    this.ers = 1.0;
    this._ersActive = false;
    this._drsOpen = false;
    this._drsAvailable = false;
    this._slipstream = false;
    this._braking = false;
    this._sliding = false;
    this._radioTyre50 = false;
    this._radioTyre20 = false;
    this._spinCooldown = 0;
    this._offTrackTime = 0;
    this._penaltyIssued = false;
    this.steerAngle = 0;
    this.angularVel = 0;
    this.helmetColor = null;
    this.helmetStripe = null;
  }

  get maxSpeed() {
    let sp = this.baseMax * (this.maxSpeedMul || 1) * this.tyreType.maxSpeedMul
      * (this.onGravel ? 0.45 : 1) * (0.65 + 0.35 * this.tyre);
    if (this.damage?.frontWing > 0) sp *= 0.94;
    if (this.damage?.puncture) sp *= 0.6;
    return sp;
  }

  update(input, dt) {
    const speed = Math.hypot(this.vx, this.vy);
    const speedRatio = speed / this.baseMax;

    const steerInput = (input.left ? -1 : 0) + (input.right ? 1 : 0);
    this.steerAngle = lerp(this.steerAngle, steerInput * 0.045, 0.15);
    this.angularVel = lerp(this.angularVel, this.steerAngle * (speed / 3), 0.2);
    this.heading += this.angularVel;

    const engine = input.up ? this.accel : 0;
    const brake = input.down ? -this.brake : 0;

    this.temp = clamp(this.temp + (this._slipstream ? -0.3 : 0) + (speed * 0.05), 40, 140);
    let gripMul = 1;
    if (this.temp < 70) gripMul = 0.7 + (this.temp - 40) / 100 * 0.3;
    else if (this.temp > 120) gripMul = 1 - (this.temp - 120) / 100;
    gripMul *= this.tyreType.grip;
    gripMul *= game.weather?.gripMul || 1;
    if (career._overtakeDiff >= 4) gripMul *= 0.98;

    const fx = Math.cos(this.heading) * (engine + brake);
    const fy = Math.sin(this.heading) * (engine + brake);

    if (this._ersActive && this.ers > 0) {
      this.ers = Math.max(0, this.ers - dt / 3000);
      this.maxSpeedMul = 1.15;
    } else {
      this.ers = Math.min(1, this.ers + dt / 8000);
      this.maxSpeedMul = this._drsOpen ? 1.08 : 1.0;
    }

    this.vx += fx * dt / 16;
    this.vy += fy * dt / 16;
    this.vx *= this.grip * gripMul;
    this.vy *= this.grip * gripMul;

    const actualDir = Math.atan2(this.vy, this.vx || 0.01);
    let slipAngle = Math.abs(actualDir - this.heading);
    while (slipAngle > Math.PI) slipAngle = Math.abs(slipAngle - Math.PI * 2);
    this._sliding = slipAngle > 0.4 && speed > 1;

    const maxV = this.maxSpeed;
    if (speed > maxV) {
      this.vx = this.vx / speed * maxV;
      this.vy = this.vy / speed * maxV;
    }

    this.x += this.vx * dt / 16;
    this.y += this.vy * dt / 16;

    const wearMul = career._tireWearMul || 1.0;
    this.tyre = clamp(this.tyre - speed * 0.00010 * this.tyreType.wearRate * wearMul * (this.temp > 120 ? 1.5 : 1), 0, 1);

    this._braking = input.down && speed > 0.5;
    this._speedRatio = speedRatio;
    return { sliding: this._sliding, slipAngle, temp: this.temp };
  }
}

/* ================== БОТ ================== */
class BotCar extends Car {
  constructor(x, y, angle, color, skill, tyreKey, meta) {
    super(x, y, angle, color, false, tyreKey);
    this.baseMax *= skill;
    this.id = meta.id;
    this.first = meta.first;
    this.last = meta.last;
    this.short = meta.short;
    this.teamId = meta.teamId;
    this.aggression = meta.aggression || 80;
    this.style = meta.style || 'calculator';
    this.skill = skill;
  }
  updateBot(playerX, playerY) {
    const near = trackProgress(this.x, this.y);
    const target = trackPath[(near + 2) % trackPath.length];
    const desired = Math.atan2(target.y - this.y, target.x - this.x);
    let diff = desired - this.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;

    const input = { up: true, down: false, left: false, right: false };
    const playerDist = Math.hypot(playerX - this.x, playerY - this.y);
    const playerBehind = playerDist < 100;

    if (this.aggression > 90 && playerBehind && this.style === 'predator') {
      input.left = diff < 0;
      input.right = diff > 0;
    }
    if (this.style === 'defender' && playerBehind) {
      input.up = Math.abs(diff) < 0.4;
    }
    if (this.style === 'rookie' && playerDist < 80 && Math.random() < 0.008) {
      input.up = false; input.down = true;
    }

    if (Math.abs(diff) > 0.08) { if (diff > 0) input.right = true; else input.left = true; }
    if (Math.abs(diff) > 0.6) input.up = false;

    this.update(input, 16);
  }
}

/* ================== ИГРОВОЕ СОСТОЯНИЕ ================== */
const game = {
  canvas: null, ctx: null,
  cars: [], player: null,
  mode: 'menu', running: false,
  lastTime: 0, sessionTime: 0, sessionLength: 60,
  _raceLaps: 15, _raceLapsBackup: 15,
  _endTimer: 0, _finishedCount: 0,
  weather: WEATHER.dry, events: [],
  _weatherCheckLap: 0, _lastPositions: {},
  _startPositions: {},
  _playerOvertakes: 0,
  _timeMul: 1,
  _tvMode: false, _tvTargetId: null, _tvFocus: null,
  _photoFinish: null,
  _donutMode: false, _donutTimer: 0,
  safetyCar: null,
  _lastSCLap: -10,
  _cameraMode: 'top',
  _usedTeamRadio: false,
  _scenario: null
};

/* ================== ВВОД ================== */
const keys = {};
window.addEventListener('keydown', e => {
  keys[e.key] = true;
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
});
window.addEventListener('keyup', e => { keys[e.key] = false; });
function readInput() {
  return {
    up: keys['ArrowUp'] || keys['w'] || keys['W'],
    down: keys['ArrowDown'] || keys['s'] || keys['S'],
    left: keys['ArrowLeft'] || keys['a'] || keys['A'],
    right: keys['ArrowRight'] || keys['d'] || keys['D']
  };
}

/* Хоткеи */
window.addEventListener('keydown', e => {
  if (!game.running) return;
  const k = e.key.toLowerCase();
  if (k === 'c') toggleCamera();
  if (k === 'b') togglePitMenu();
  if (k === 'r') { const b = $('btn-team-radio'); if (b) b.click(); }
  if (k === 'e' && game.player && game.player._drsAvailable) game.player._drsOpen = true;
});

/* Ручной пит-стоп: P — medium, O — soft, I — hard, U — inter */
window.addEventListener('keydown', e => {
  if (!game.running || !game.player || game.player.dnf || game.player.finished) return;
  if (game.player.pitTimer > 0) return;
  const map = { p: 'medium', o: 'soft', i: 'hard', u: 'inter' };
  const k = e.key.toLowerCase();
  if (map[k]) performPitStop(game.player, map[k]);
});

/* ================== ИНИЦИАЛИЗАЦИЯ СЕССИИ ================== */
function initSession(isQuali, playerTyreKey) {
  loadTrack(career.trackId);
  const start = trackPath[0];
  const dir = Math.atan2(trackPath[1].y - trackPath[0].y, trackPath[1].x - trackPath[0].x);
  const perp = dir + Math.PI / 2;

  game.cars = [];
  const pTeam = TEAMS.find(t2 => t2.id === career.player.teamId);
  const player = new Car(start.x, start.y, dir, pTeam.color, true, playerTyreKey || 'medium');
  player.baseMax *= career.player.skill;
  player.id = 'player';
  player.first = career.player.first;
  player.last = career.player.last;
  player.short = career.player.last.substring(0,3).toUpperCase();
  player.teamId = career.player.teamId;
  player.helmetColor = career.player.helmetColor;
  player.helmetStripe = career.player.helmetStripe;
  game.cars.push(player);
  game.player = player;

  career.bots.forEach((b, i) => {
    const row = Math.floor((i + 1) / 2);
    const side = (i % 2 === 0) ? 1 : -1;
    const offX = Math.cos(perp) * side * 18;
    const offY = Math.sin(perp) * side * 18;
    const backX = -Math.cos(dir) * row * 26;
    const backY = -Math.sin(dir) * row * 26;
    const bot = new BotCar(
      start.x + offX + backX, start.y + offY + backY, dir,
      TEAMS.find(t2 => t2.id === b.teamId)?.color || '#888',
      b.skill || 0.9, 'medium', b
    );
    game.cars.push(bot);
  });

  for (const c of game.cars) {
    c._lastProg = trackProgress(c.x, c.y);
    c._lapStart = performance.now();
    c.lap = 0;
    c.finished = false;
  }

  // Стартовые позиции для башни ▲▼
  game._startPositions = {};
  game.cars.forEach((c, i) => {
    game._startPositions[c.id || 'player'] = i + 1;
  });

  game.mode = isQuali ? 'quali' : 'race';
  game.running = true;
  game.sessionTime = 0;
  game.sessionLength = isQuali ? 45 : 99999;
  game._raceLaps = getRaceLaps(career.trackId);
  game._finishedCount = 0;
  game._endTimer = 0;
  game.weather = WEATHER.dry;
  game.events = [];
  game._weatherCheckLap = 0;
  game._lastPositions = {};
  game._playerOvertakes = 0;
  game._usedTeamRadio = false;
  game.safetyCar = null;
  game._lastSCLap = -10;
  game._photoFinish = null;
  game._donutMode = false;
  game._timeMul = 1;
  game._tvMode = false;
  game._tvTargetId = null;
  game._cameraMode = 'top';

  const ticker = $('lt-ticker'); if (ticker) ticker.innerHTML = '';
  const radio = $('radio-box'); if (radio) radio.innerHTML = '';
}

/* ================== КРУГИ И СЕКТОРА ================== */
function checkLap(car) {
  const prog = trackProgress(car.x, car.y);
  const N = trackPath.length;
  const sectorSize = Math.floor(N / 3);
  const now = performance.now();

  if (!car._sectorTimes) {
    car._sectorTimes = [null, null, null];
    car._personalBest = [Infinity, Infinity, Infinity];
    car._sectorStart = now;
    car._curSector = 0;
  }
  const curSec = Math.floor(prog / sectorSize);
  if (curSec !== car._curSector && curSec >= 0 && curSec < 3) {
    const secMs = now - car._sectorStart;
    if (secMs > 500) {
      car._sectorTimes[curSec] = secMs;
      if (secMs < car._personalBest[curSec]) car._personalBest[curSec] = secMs;
    }
    car._sectorStart = now;
    car._curSector = curSec;
  }

  if (car._lastProg >= N - 2 && prog <= 1) {
    car.lap++;
    if (car.lap >= 1) {
      const lapMs = now - (car._lapStart || now);
      if (lapMs > 3000) {
        car.lastLap = lapMs;
        if (!car.bestLap || lapMs < car.bestLap) car.bestLap = lapMs;
      }
      car._lapStart = now;
      car._sectorStart = now;
      car._curSector = 0;
    }
    if (car.lap >= game._raceLaps && game.mode === 'race' && !car.finished) {
      car.finished = true;
      car.finishTime = game.sessionTime;
      game._finishedCount++;
      if (car.isPlayer) checkPhotoFinish();
    }
  }
  car._lastProg = prog;
}

/* ================== ФОТОФИНИШ ================== */
function checkPhotoFinish() {
  const finished = game.cars.filter(c => c.finished).sort((a, b) => a.finishTime - b.finishTime);
  if (finished.length < 2) return;
  const gap = Math.abs(finished[0].finishTime - finished[1].finishTime);
  if (gap < 0.15) {
    game._photoFinish = { gap };
    game._timeMul = 0.3;
    setTimeout(() => { game._timeMul = 1; }, 2500);
  }
}

/* ================== ПОГОДА ================== */
function randRadio(key) {
  const arr = RADIO_LINES[key][LANG] || RADIO_LINES[key].en;
  return arr[Math.floor(Math.random() * arr.length)];
}
function announceWeather(oldId, newId) {
  if (newId === 'wet') pushRadio(randRadio('weatherWet'), 'weather');
  else if (newId === 'damp') pushRadio(randRadio('weatherDamp'), 'weather');
  else pushRadio(randRadio('weatherDry'), 'weather');
  pushTickerEvent('fastest', `${LANG==='ru'?'Погода:':'Weather:'} ${WEATHER[newId].name[LANG]}`);
}
function rollWeatherForLap() {
  const w = game.weather.id;
  const tr = WEATHER_TRANSITIONS[w];
  if (!tr) return;
  const baseChance = career._rainChance || 0.1;
  if (w === 'dry' && Math.random() < baseChance * 0.3) {
    game.weather = WEATHER.damp;
    announceWeather('dry', 'damp');
    return;
  }
  if (Math.random() < tr.stay) return;
  const targets = Object.entries(tr.to);
  let acc = 0;
  const r2 = Math.random() * (1 - tr.stay);
  for (const [toId, chance] of targets) {
    acc += chance;
    if (r2 <= acc) {
      const old = game.weather.id;
      game.weather = WEATHER[toId];
      announceWeather(old, toId);
      return;
    }
  }
}

/* ================== ПОЛОМКИ / АВАРИИ ================== */
function tryMechanicalDNF(car) {
  if (car.dnf || car.finished) return;
  if (Math.random() < DNF_CHANCE_PER_LAP) {
    car.dnf = true;
    car.dnfReason = LANG === 'ru' ? 'Механическая поломка' : 'Mechanical failure';
    const name = car.isPlayer ? `${career.player.first} ${career.player.last}` : `${car.first} ${car.last}`;
    if (car.isPlayer) pushRadio(LANG === 'ru' ? 'Болид сломался!' : 'Car failure!', 'danger');
    else pushRadio(randRadio('dnfOther').replace('{name}', name), 'danger');
    pushTickerEvent('dnf', `${name} — ${car.dnfReason}`);
    if (Math.random() < SAFETY_CAR.deployChancePerLap) deploySafetyCar(car.dnfReason);
  }
}

function trySpin(car) {
  if (car.dnf || car.finished || car.pitTimer > 0) return;
  if (car._spinCooldown > 0) return;
  const speed = Math.hypot(car.vx, car.vy);
  if (car.onGravel && speed > 2.5 && Math.random() < SPIN_CHANCE_GRAVEL) {
    car._spinCooldown = 90;
    car.vx *= 0.3; car.vy *= 0.3;
    const name = car.isPlayer ? `${career.player.first} ${career.player.last}` : `${car.first} ${car.last}`;
    pushTickerEvent('spin', name);
    if (car.isPlayer) {
      pushRadio(LANG === 'ru' ? 'Вылет!' : 'Spin!', 'danger');
      trackRivalryContact(car);
    }
  }
}

function trackRivalryContact(car) {
  for (const other of game.cars) {
    if (other === car || other.isPlayer === car.isPlayer) continue;
    if (Math.hypot(other.x - car.x, other.y - car.y) < 25 && other.id) {
      // контакт с ботом
      if (!career.player._rivalry) career.player._rivalry = {};
      const r = career.player._rivalry[other.id] || { contacts: 0, isRival: false };
      r.contacts++;
      career.player._rivalry[other.id] = r;
      if (!r.isRival && r.contacts >= RIVALRY.contactThreshold) {
        r.isRival = true;
        other.aggression = Math.min(99, other.aggression + RIVALRY.aggressionBoost);
        other.style = 'predator';
        career.player.rivalId = other.id;
        pushRadio(`${t('rivalIntro')}: ${other.first} ${other.last}`, 'danger');
      }
    }
  }
}

function tryHeavyCrash(car) {
  if (car.dnf) return;
  const speed = Math.hypot(car.vx, car.vy) * 60;
  if (speed > 280 && Math.random() < 0.05) {
    car.dnf = true; car.fire = true; car._fireTimer = 4;
    car.dnfReason = LANG === 'ru' ? 'Тяжёлая авария' : 'Heavy crash';
    deploySafetyCar(t('redFlag'));
    if (car.isPlayer) triggerHospital(1 + Math.floor(Math.random() * 3));
    Audio.crash();
  } else if (speed > 220 && Math.random() < 0.02) {
    car.fire = true; car._fireTimer = 4;
  }
}

function updateFire(car, dtSec) {
  if (!car.fire) return;
  car._fireTimer -= dtSec;
  for (let i = 0; i < 3; i++) {
    particles.spawn(car.x, car.y, {
      vx: (Math.random() - 0.5) * 3, vy: -1 - Math.random() * 3,
      life: 25, size: 3 + Math.random() * 3,
      color: Math.random() < 0.5 ? '#ff6600' : '#ff2222', gravity: -0.05
    });
  }
  if (car._fireTimer <= 0) {
    car.fire = false;
    pushTickerEvent('dnf', LANG === 'ru' ? 'Пожар потушен' : 'Fire extinguished');
  }
}

function triggerHospital(racesOut) {
  career.player.hospitalRaces = racesOut;
  const ov = document.createElement('div');
  ov.className = 'hospital-overlay';
  ov.style.cssText = 'position:absolute;inset:0;background:rgba(80,0,0,.55);display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:30;color:#fff;font-size:22px;text-align:center;gap:12px';
  ov.innerHTML = `<div>🏥 ${t('hospital')}</div><div>${t('hospitalMsg').replace('{n}', racesOut)}</div>`;
  document.getElementById('game-wrap').appendChild(ov);
  setTimeout(() => ov.remove(), 3500);
}

/* ================== ПИТ-СТОП ================== */
function performPitStop(car, newTyreKey, wingChange) {
  if (car.dnf) return;
  const slow = Math.random() < PIT_STOP.slowChance;
  const base = PIT_STOP.normal.min + Math.random() * (PIT_STOP.normal.max - PIT_STOP.normal.min);
  const extra = slow ? (PIT_STOP.slowExtra.min + Math.random() * (PIT_STOP.slowExtra.max - PIT_STOP.slowExtra.min)) : 0;
  const wingTime = wingChange ? PIT_STOP.wingChangeTime : 0;
  car.pitTimer = base + extra + wingTime;
  car._pitNewTyre = newTyreKey;
  car.pitStops++;
  car.lastPitLap = car.lap;
  car._pitSlow = slow;
  car._lastPitTime = (base + extra + wingTime).toFixed(1);
  if (wingChange) car.damage.frontWing = 0;

  const name = car.isPlayer ? `${career.player.first} ${career.player.last}` : `${car.first} ${car.last}`;
  pushTickerEvent(slow ? 'pitSlow' : 'pit', `${name} — ${car._lastPitTime}s`);

  if (car.isPlayer) {
    Audio.pitStop();
    if (slow) {
      pushRadio(randRadio('pitSlow'), 'danger');
      if (SETTINGS.hardMode) setTimeout(() => pushRadio(makeRadioMessage('angryPit', { pitTime: car._lastPitTime }), 'angry', { angry: true }), 1500);
    } else {
      pushRadio(randRadio('pitDone'), 'info');
    }
  }
}
function updatePitTimer(car, dtSec) {
  if (car.pitTimer <= 0) return;
  car.pitTimer -= dtSec;
  car.vx = 0; car.vy = 0;
  if (car.pitTimer <= 0) {
    car.pitTimer = 0;
    if (car._pitNewTyre) {
      car.tyreKey = car._pitNewTyre;
      car.tyreType = TYRE_TYPES[car._pitNewTyre];
      car.tyre = 1.0;
      car.temp = 60;
      car._pitNewTyre = null;
    }
    car._radioTyre50 = false;
    car._radioTyre20 = false;
  }
}

/* ================== SAFETY CAR ================== */
function deploySafetyCar(reason) {
  if (game.safetyCar && game.safetyCar.active) return;
  if ((game.player.lap - (game._lastSCLap || -10)) < SAFETY_CAR.minLapsBetween) return;
  game._lastSCLap = game.player.lap;
  game.safetyCar = { active: true, lapsLeft: 2, reason };
  pushRadio(t('safetyCar') + ' — ' + reason, 'danger');
  pushTickerEvent('dnf', t('safetyCar') + ': ' + reason);
  Audio.safetyCarOn();
}
function updateSafetyCar(dtSec) {
  if (!game.safetyCar || !game.safetyCar.active) return;
  game.safetyCar.lapsLeft -= dtSec / 30;
  for (const c of game.cars) c.maxSpeedMul = SAFETY_CAR.speedMul;
  if (game.safetyCar.lapsLeft <= 0) {
    game.safetyCar.active = false;
    for (const c of game.cars) c.maxSpeedMul = 1;
    pushRadio(LANG === 'ru' ? 'Safety Car уходит, рестарт!' : 'Safety Car in, green flag!', 'info');
    Audio.safetyCarOff();
  }
}

/* ================== ОБГОНЫ / RIVALRY ================== */
function checkOvertakes() {
  if (!game.player || game.player.dnf) return;
  const order = [...game.cars].filter(c => !c.dnf)
    .sort((a, b) => (b.lap - a.lap) || (trackProgress(b.x, b.y) - trackProgress(a.x, a.y)));
  const myPos = order.indexOf(game.player) + 1;
  const prev = game._lastPositions['player'] || myPos;
  if (myPos < prev) {
    pushRadio(randRadio('overtake'), 'info');
    game._playerOvertakes++;
    const ahead = order[myPos - 2];
    if (ahead && !ahead.isPlayer) trackRivalryContact2(ahead);
  } else if (myPos > prev && prev > 0) {
    pushRadio(randRadio('overtaken'), 'info');
  }
  game._lastPositions['player'] = myPos;
}
function trackRivalryContact2(bot) {
  if (!bot.id) return;
  if (!career.player._rivalry) career.player._rivalry = {};
  const r = career.player._rivalry[bot.id] || { battles: 0, isRival: false };
  r.battles++;
  career.player._rivalry[bot.id] = r;
  if (!r.isRival && r.battles >= RIVALRY.positionBattlesThreshold) {
    r.isRival = true;
    bot.aggression = Math.min(99, bot.aggression + RIVALRY.aggressionBoost);
    bot.style = 'predator';
    career.player.rivalId = bot.id;
    pushRadio(`${t('rivalIntro')}: ${bot.first} ${bot.last}`, 'danger');
  }
}

/* ================== ОБНОВЛЕНИЕ ИГРЫ ================== */
function updateGame(dt) {
  if (!game.running) return;
  const dtScaled = dt * (game._timeMul || 1);
  const dtSec = dtScaled / 1000;

  if (game._tvMode) { updateTVMode(dtScaled); return; }

  game.sessionTime += dtSec;
  if (game.mode === 'quali' && game.sessionTime >= game.sessionLength) {
    endQualifying(); return;
  }

  /* === ERS / DRS игрока === */
  if (game.player && !game.player.dnf && !game.player.finished) {
    const ersKey = keys['Shift'] || keys[' '];
    game.player._ersActive = ersKey && game.player.ers > 0.05;
  }
  if (game.player && !game.player.dnf) {
    const sorted = [...game.cars].filter(c => !c.dnf)
      .sort((a, b) => (b.lap - a.lap) || (trackProgress(b.x, b.y) - trackProgress(a.x, a.y)));
    const myIdx = sorted.indexOf(game.player);
    game.player._drsAvailable = false;
    if (myIdx > 0) {
      const ahead = sorted[myIdx - 1];
      const gap = Math.hypot(ahead.x - game.player.x, ahead.y - game.player.y);
      if (gap < 130) {
        game.player._drsAvailable = true;
        game.player._drsOpen = true;
        game.player._slipstream = true;
      } else { game.player._drsOpen = false; game.player._slipstream = false; }
    } else { game.player._drsOpen = false; game.player._slipstream = false; }
  }

  /* === Игрок === */
  const input = readInput();
  if (!game.player.dnf && !game.player.finished && !game.player.fire) {
    updatePitTimer(game.player, dtSec);
    if (game.player.pitTimer <= 0) {
      game.player.onGravel = isOnGravel(game.player.x, game.player.y);
      game.player.update(input, dtScaled);
      checkLap(game.player);
      trySpin(game.player);
      tryMechanicalDNF(game.player);
      tryHeavyCrash(game.player);
      updateFire(game.player, dtSec);

      // Track evolution
      if (game.mode === 'quali') {
        const progress = game.sessionTime / game.sessionLength;
        if (progress > TRACK_EVOLUTION.window) {
          game.player.grip = 0.90 * (1 + TRACK_EVOLUTION.qualiBoost * progress);
        } else {
          game.player.grip = 0.90;
        }
      }

      // Радио шин
      if (game.player.tyre < 0.5 && !game.player._radioTyre50) {
        game.player._radioTyre50 = true;
        pushRadio(randRadio('tyreWorn'), 'tyre');
      }
      if (game.player.tyre < 0.2 && !game.player._radioTyre20) {
        game.player._radioTyre20 = true;
        pushRadio(randRadio('tyreCritical'), 'danger');
      }

      // Срезка
      const d = distToCenter(game.player.x, game.player.y);
      if (d > track.width / 2 + track.gravelWidth + 5) {
        game.player._offTrackTime += dtScaled;
        if (game.player._offTrackTime > 1500 && !game.player._penaltyIssued) {
          game.player._penaltyIssued = true;
          issuePenalty('trackLimits');
        }
      } else {
        game.player._offTrackTime = 0;
        game.player._penaltyIssued = false;
      }
    }
  } else if (game.player.fire) {
    game.player.vx *= 0.9; game.player.vy *= 0.9;
    updateFire(game.player, dtSec);
    if (input.down) game.player._fireTimer -= dtSec * 2;
  } else {
    game.player.vx *= 0.98; game.player.vy *= 0.98;
    game.player.x += game.player.vx; game.player.y += game.player.vy;
  }

  /* === Боты === */
  for (const c of game.cars) {
    if (c === game.player) continue;
    if (c.dnf) { updateFire(c, dtSec); continue; }
    if (c.finished) { c.vx *= 0.98; c.vy *= 0.98; c.x += c.vx; c.y += c.vy; continue; }
    updatePitTimer(c, dtSec);
    if (c.pitTimer > 0) continue;
    c.onGravel = isOnGravel(c.x, c.y);
    c.updateBot(game.player.x, game.player.y);
    checkLap(c);
    trySpin(c);
    tryMechanicalDNF(c);
    tryHeavyCrash(c);
    updateFire(c, dtSec);

    // Боты на пит
    if (c.tyre < 0.3 && c.lastPitLap !== c.lap && Math.random() < 0.05) {
      const opts = ['soft', 'medium', 'hard'];
      if (game.weather.id === 'wet' || game.weather.id === 'damp') opts.push('inter');
      performPitStop(c, opts[Math.floor(Math.random() * opts.length)]);
    }
  }

  /* === Погода по кругу === */
  const curLap = game.player.lap;
  if (curLap > game._weatherCheckLap) {
    game._weatherCheckLap = curLap;
    rollWeatherForLap();
    // Смена компонентов
    const comps = career.player.components;
    if (comps) {
      comps.ice = Math.max(0, comps.ice);
      // ERS изнашивает ICE
      if (game.player._ersActive) comps._wear = (comps._wear || 0) + COMPONENT_WEAR_FROM_ERS;
    }
  }

  /* === Safety Car === */
  updateSafetyCar(dtSec);

  /* === Обгоны === */
  game._overtakeCheckTimer = (game._overtakeCheckTimer || 0) + dtScaled;
  if (game._overtakeCheckTimer > 1200) {
    game._overtakeCheckTimer = 0;
    checkOvertakes();
  }

  /* === Частицы === */
  for (const c of game.cars) {
    if (c.dnf || c.finished) continue;
    const speed = Math.hypot(c.vx, c.vy);
    const ratio = speed / c.baseMax;
    if (ratio > 0.85 && Math.random() < 0.3) {
      const back = c.angle + Math.PI;
      particles.spawn(c.x + Math.cos(back) * 15, c.y + Math.sin(back) * 15, {
        vx: -c.vx * 0.3 + (Math.random() - 0.5) * 2,
        vy: -c.vy * 0.3 + (Math.random() - 0.5) * 2,
        life: 15 + Math.random() * 15, size: 1.5 + Math.random(),
        color: Math.random() < 0.5 ? '#ff8800' : '#ffdd00', gravity: 0.1
      });
    }
    if (c._sliding && Math.random() < 0.6) {
      const back = c.angle + Math.PI;
      particles.spawn(c.x + Math.cos(back) * 10, c.y + Math.sin(back) * 10, {
        vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2,
        life: 30, size: 3 + Math.random() * 3, color: 'rgba(220,220,220,0.6)'
      });
    }
    if (c._braking && Math.random() < 0.4) addSkidmark(c.x, c.y, c.angle);
    if ((game.weather?.id === 'wet' || game.weather?.id === 'damp') && Math.random() < 0.4) {
      particles.spawn(c.x, c.y + 10, {
        vx: (Math.random() - 0.5) * 3, vy: -1 - Math.random() * 2,
        life: 20, size: 1.5, color: 'rgba(180,200,255,0.7)'
      });
    }
    // Искры при проколе
    if (c.damage?.puncture && Math.random() < 0.6) {
      particles.spawn(c.x, c.y, {
        vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4,
        life: 12, size: 1.5, color: '#ffaa00'
      });
    }
  }
  particles.update(dtScaled);
  updateSkidmarks(dtScaled);

  /* === Звук === */
  if (Audio._started && game.player) {
    const ratio = Math.hypot(game.player.vx, game.player.vy) / game.player.baseMax;
    Audio.update(ratio, readInput().up ? 1 : 0, game.player._sliding ? 0.8 : 0, true);
  }

  /* === Финиш === */
  if (game.mode === 'race' && (game.player.finished || game.player.dnf)) {
    game._endTimer += dtScaled;
    if (game._endTimer > 1200) endRace();
  }

  /* === Пончики === */
  if (game._donutMode) {
    game._donutTimer -= dtSec;
    if (game._donutTimer <= 0) {
      game._donutMode = false;
      showPodium();
    }
  }

  /* === HUD и башня === */
  updateHUD();
  updateLiveTiming();
}

/* ================== HUD ================== */
function updateHUD() {
  if (!game.player) return;
  const p = game.player;
  const speed = Math.hypot(p.vx, p.vy) * 60;
  $('hud-speed').textContent = Math.round(speed);
  const badge = $('hud-tyre');
  badge.textContent = `${p.tyreType.label} ${Math.round(p.tyre * 100)}%`;
  badge.className = 'tyre-badge ' + p.tyreKey;
  $('hud-lap').textContent = `${Math.min(p.lap + 1, game._raceLaps)}/${game._raceLaps}`;
  $('hud-time').textContent = fmtTime(p.lastLap);
  $('hud-best').textContent = fmtTime(p.bestLap);

  const sorted = [...game.cars].sort((a, b) => {
    if (a.dnf && !b.dnf) return 1;
    if (b.dnf && !a.dnf) return -1;
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return (b.lap - a.lap) || (trackProgress(b.x, b.y) - trackProgress(a.x, a.y));
  });
  $('hud-pos').textContent = `${sorted.indexOf(p) + 1}/${game.cars.length}`;

  const pEl = $('hud-penalty');
  if (pEl && career.player.penalties) {
    pEl.textContent = career.player.penalties.points > 0
      ? `${t('penaltyPoints')}: ${career.player.penalties.points}/12` : '';
  }

  if (game.mode === 'quali') {
    const left = Math.max(0, game.sessionLength - game.sessionTime);
    $('hud-msg').textContent = `${t('qualifying')}: ${left.toFixed(1)}`;
  } else {
    $('hud-msg').textContent = p.finished ? '🏁' : '';
  }
}

/* ================== ШТРАФЫ ================== */
function issuePenalty(type) {
  const rule = PENALTY_RULES[type];
  if (!rule) return;
  const p = career.player;
  p.penalties = p.penalties || { seconds: 0, points: 0, log: [] };
  p.penalties.seconds += rule.seconds;
  p.penalties.points += rule.points;
  p.penalties.log.push({ type, season: career.season, race: career.raceIndex + 1 });
  pushRadio(`${t('penalty')}: ${rule.label[LANG]} +${rule.seconds}s`, 'danger');
  pushTickerEvent('dnf', `${t('penalty')} ${rule.label[LANG]} +${rule.seconds}s`);

  const seasonPoints = p.penalties.log.filter(l => l.season === career.season)
    .reduce((s, l) => s + (PENALTY_RULES[l.type]?.points || 0), 0);
  if (seasonPoints >= SUPERLICENSE.maxPoints && !p.isBanned) {
    p.isBanned = true;
    p.banRacesLeft = SUPERLICENSE.banRaces;
    alert(LANG === 'ru' ? `12 штрафных баллов! Бан на ${SUPERLICENSE.banRaces} гонку.` : `12 penalty points! Ban.`);
  }
}

/* ================== ЦИКЛ ================== */
function loop(tt) {
  const dt = Math.min(32, tt - (game.lastTime || tt));
  game.lastTime = tt;
  if (game.running) updateGame(dt);
  if (game.ctx) {
    if (track) drawTrack(game.ctx, tt);
    else { game.ctx.fillStyle = '#0b3d0b'; game.ctx.fillRect(0, 0, CANVAS_W, CANVAS_H); }
    const cam = getCameraTransform();
    game.ctx.save();
    if (cam.mode === 'cockpit') {
      game.ctx.translate(CANVAS_W/2, CANVAS_H/2);
      game.ctx.rotate(-cam.angle + Math.PI/2);
      game.ctx.scale(cam.zoom, cam.zoom);
      game.ctx.translate(-cam.x, -cam.y);
    } else {
      game.ctx.translate(cam.x, cam.y);
      game.ctx.scale(cam.zoom, cam.zoom);
      game.ctx.translate(-cam.x, -cam.y);
    }
    // фон
    if (track) drawEnvironment(game.ctx, tt);
    drawSkidmarks(game.ctx);
    if (game.player) drawSlipstream(game.ctx, game.player, game.cars);
    for (const c of game.cars) {
      c.angle = c.heading !== undefined ? c.heading : c.angle;
      drawDetailedCar(game.ctx, c, tt);
      if (c.fire) drawFire(game.ctx, c, tt);
    }
    particles.draw(game.ctx);
    if (cam.mode === 'top') drawNamePlates(game.ctx);
    drawRain(game.ctx);
    game.ctx.restore();
    if (cam.mode === 'cockpit') drawCockpitOverlay(game.ctx, tt);
    if (game._photoFinish) drawPhotoFinish(game.ctx, tt);
    drawSafetyCarBanner(game.ctx);
  }
  requestAnimationFrame(loop);
}

function getCameraTransform() {
  if (game._cameraMode === 'cockpit' && game.player) {
    const p = game.player;
    return { mode: 'cockpit', x: p.x, y: p.y, angle: p.heading || p.angle, zoom: 2.2 };
  }
  const p = game.player || game.cars[0];
  const speed = p ? Math.hypot(p.vx, p.vy) / p.baseMax : 0;
  const zoom = 1.1 - speed * 0.35;
  return { mode: 'top', x: CANVAS_W/2, y: CANVAS_H/2, angle: 0, zoom };
}
function toggleCamera() {
  game._cameraMode = game._cameraMode === 'top' ? 'cockpit' : 'top';
}

/* ================== СТАРТ СЕССИЙ ================== */
function startQualifying() {
  initSession(true, chosenTyre || 'medium');
  showHUD();
}
function startRaceWithTyre(tyreKey) {
  chosenTyre = tyreKey;
  initSession(false, tyreKey);
  showHUD();
}
function startSprint() {
  game._isSprint = true;
  game._raceLapsBackup = game._raceLaps || getRaceLaps(career.trackId);
  initSession(false, chosenTyre || 'soft');
  game._raceLaps = SPRINT_LAPS;
  showHUD();
}

/* ================== КОНЕЦ КВАЛИФИКАЦИИ ================== */
function endQualifying() {
  game.running = false;
  const times = game.cars.map(c => ({ car: c, best: c.bestLap || Infinity }));
  times.sort((a, b) => a.best - b.best);
  const pIdx = times.findIndex(x => x.car.isPlayer);
  game._playerQualiFail = pIdx >= Math.floor(times.length * 0.75);
  const rows = times.map((x, i) => ({
    pos: i + 1,
    name: x.car.isPlayer ? `${career.player.first} ${career.player.last}` : `${x.car.first} ${x.car.last}`,
    time: fmtTime(x.best),
    isPlayer: x.car.isPlayer
  }));
  showResults(t('resultsQ'), rows, () => {
    initSession(false, chosenTyre || 'medium');
    showHUD();
  });
}

/* ================== КОНЕЦ СПРИНТА ================== */
function endSprint() {
  game.running = false;
  game._isSprint = false;
  const order = [...game.cars].sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return (b.lap - a.lap) || (trackProgress(b.x, b.y) - trackProgress(a.x, a.y));
  });
  order.forEach((car, i) => {
    if (i < SPRINT_POINTS.length) {
      const id = car.isPlayer ? 'player' : car.id;
      career.standings.drivers[id] = (career.standings.drivers[id] || 0) + SPRINT_POINTS[i];
      career.standings.teams[car.teamId] = (career.standings.teams[car.teamId] || 0) + SPRINT_POINTS[i];
    }
  });
  if (game._raceLapsBackup) game._raceLaps = game._raceLapsBackup;
  const rows = order.slice(0, 8).map((car, i) => ({
    pos: i + 1,
    name: car.isPlayer ? `${career.player.first} ${career.player.last}` : `${car.first} ${car.last}`,
    time: car.finished ? fmtTime(car.finishTime * 1000) : '—',
    pts: SPRINT_POINTS[i] || 0,
    isPlayer: car.isPlayer
  }));
  showResults(t('sprintPoints'), rows, () => {
    refreshWeekendScreen();
    showScreen('weekend');
  });
}

/* ================== КОНЕЦ ГОНКИ ================== */
function endRace() {
  if (game._isSprint) { endSprint(); return; }
  game.running = false;
  const order = [...game.cars].sort((a, b) => {
    if (a.dnf && !b.dnf) return 1;
    if (b.dnf && !a.dnf) return -1;
    if (a.dnf && b.dnf) return 0;
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return (b.lap - a.lap) || (trackProgress(b.x, b.y) - trackProgress(a.x, a.y));
  });

  initStandingsIfNeeded();

  // Штрафы
  if (career.player.penalties?.seconds > 0 && !game.player.dnf) {
    const pCar = order.find(c => c.isPlayer);
    if (pCar && pCar.finished) {
      pCar.finishTime += career.player.penalties.seconds;
      order.sort((a, b) => (a.finished && b.finished) ? a.finishTime - b.finishTime : 0);
    }
    career.player.penalties.seconds = 0;
  }

  // Очки + бонус быстрого круга
  let fastestLapCar = null, fastestLapTime = Infinity;
  for (const c of game.cars) {
    if (c.bestLap && c.bestLap < fastestLapTime) { fastestLapTime = c.bestLap; fastestLapCar = c; }
  }
  order.forEach((car, i) => {
    const pts = POINTS[i] || 0;
    const id = car.isPlayer ? 'player' : car.id;
    career.standings.drivers[id] = (career.standings.drivers[id] || 0) + pts;
    career.standings.teams[car.teamId] = (career.standings.teams[car.teamId] || 0) + pts;
  });
  if (fastestLapCar && !fastestLapCar.dnf && order.indexOf(fastestLapCar) < 10) {
    const id = fastestLapCar.isPlayer ? 'player' : fastestLapCar.id;
    career.standings.drivers[id] += FASTEST_LAP_BONUS;
    career.standings.teams[fastestLapCar.teamId] += FASTEST_LAP_BONUS;
  }

  const pIdx = order.findIndex(c => c.isPlayer);
  const playerPos = pIdx >= 0 ? pIdx + 1 : order.length;
  const playerDnf = order.find(c => c.isPlayer)?.dnf || false;
  const slowPit = order.find(c => c.isPlayer)?._pitSlow || false;

  // Статистика
  career.stats = career.stats || { races: 0, wins: 0, podiums: 0, points: 0, bestPos: 99, seasons: 0, titles: 0 };
  career.stats.races++;
  if (!playerDnf) {
    if (playerPos === 1) career.stats.wins++;
    if (playerPos <= 3) career.stats.podiums++;
    career.stats.points += (POINTS[pIdx] || 0);
    if (playerPos < career.stats.bestPos) career.stats.bestPos = playerPos;
  }

  // Доверие
  const teammate = game.cars.find(c => c !== game.player && c.teamId === career.player.teamId);
  const teammatePos = teammate ? order.indexOf(teammate) + 1 : 99;
  updateTeamTrust({ pos: playerPos, dnf: playerDnf, teammatePos, playerFault: playerDnf });

  // Характеристики
  if (!playerDnf && playerPos <= 10) {
    career.player.pace = Math.min(99, career.player.pace + 1);
    career.player.focus = Math.min(99, career.player.focus + 1);
  }

  const rows = order.map((car, i) => ({
    pos: i + 1,
    name: car.isPlayer ? `${career.player.first} ${career.player.last}` : `${car.first} ${car.last}`,
    time: car.dnf ? 'DNF' : (car.finished ? fmtTime(car.finishTime * 1000) : '—'),
    pts: POINTS[i] || 0,
    isPlayer: car.isPlayer
  }));

  career.raceIndex++;
  const seasonEnd = career.raceIndex >= SEASON_CALENDAR.length;
  saveGame(career);

  showResults(t('resultsR'), rows, () => {
    showSocialFeed({
      raceName: TRACKS[career.trackId]?.name || 'GP',
      playerPos, playerDnf,
      playerTeam: career.player.teamId,
      slowPit,
      overtakes: game._playerOvertakes || 0,
      fastestLapByPlayer: order.find(c => c.isPlayer)?.bestLap ? fmtTime(order.find(c => c.isPlayer).bestLap) : null,
      playerAge: career.player.age,
      pitTime: order.find(c => c.isPlayer)?._lastPitTime || '0.0',
      qualiFail: game._playerQualiFail || false,
      hardIncident: false,
      rainHappened: game.weather.id !== 'dry',
      rivalName: null
    }, () => {
      if (seasonEnd) endSeason();
      else { refreshWeekendScreen(); showScreen('weekend'); }
    });
  });
}

function initStandingsIfNeeded() {
  if (!career.standings) initStandings();
  if (!career.standings.drivers['player']) career.standings.drivers['player'] = 0;
  for (const b of career.bots) if (career.standings.drivers[b.id] === undefined) career.standings.drivers[b.id] = 0;
  for (const tm of TEAMS) if (career.standings.teams[tm.id] === undefined) career.standings.teams[tm.id] = 0;
}

function updateTeamTrust(raceResult) {
  const p = career.player;
  const target = TEAM_TARGETS[p.teamId] || 11;
  let delta = 0;
  if (raceResult.pos <= target + 2) delta += 8;
  if (raceResult.pos <= target) delta += 4;
  if (raceResult.teammatePos && raceResult.pos < raceResult.teammatePos) delta += 4;
  if (raceResult.dnf && raceResult.playerFault) delta -= 15;
  if (game._usedTeamRadio) delta -= 5;
  p.trust = clamp(p.trust + delta, 0, 100);
  if (p.trust <= 0 && !p.isReserve) {
    p.isReserve = true;
    p.reserveRacesLeft = 5;
    alert(LANG === 'ru' ? 'Доверие упало до нуля. Вы в резерве.' : 'Trust zero. Reserve driver.');
  }
}

/* ================== КОНЕЦ СЕЗОНА ================== */
function endSeason() {
  career.player.age++;
  career.season++;
  career.raceIndex = 0;
  career.stats.seasons = (career.stats.seasons || 0) + 1;
  career._sprintDone = false;

  // Запись чемпиона в хронологию
  const currentYear = 2027 + career.season - 2;
  const sorted = Object.entries(career.standings.drivers || {}).sort((a, b) => b[1] - a[1]);
  if (sorted[0]) {
    const [winnerId, pts] = sorted[0];
    const isPlayer = winnerId === 'player';
    const winnerDriver = isPlayer ? `${career.player.first} ${career.player.last}` : (career.bots.find(b => b.id === winnerId)?.name || winnerId);
    const winnerTeamId = isPlayer ? career.player.teamId : (career.bots.find(b => b.id === winnerId)?.teamId || '—');
    const winnerTeam = TEAMS.find(t => t.id === winnerTeamId)?.name || '—';
    if (typeof appendSeasonToTimeline === 'function') appendSeasonToTimeline(currentYear, winnerDriver, winnerTeam, Math.round(pts));
    if (isPlayer) career.stats.titles = (career.stats.titles || 0) + 1;
  }

  // Старение
  const age = career.player.age;
  const p = career.player;
  if (age <= 22) { p.pace += 2; p.focus += 2; p.tireManagement += 1; }
  else if (age <= 34) { p.pace = Math.min(99, p.pace + 2); p.focus = Math.min(99, p.focus + 2); p.tireManagement = Math.min(99, p.tireManagement + 2); }
  else if (age <= 41) { p.pace -= 1; p.focus -= 1; p.tireManagement = Math.min(99, p.tireManagement + 1); }
  else {
    const fb = p._fitnessLevel || 0;
    p.pace = Math.max(40, p.pace - 3 + fb);
    p.focus = Math.max(40, p.focus - 3 + fb);
  }

  // Регламент
  applyRegulationShuffle();

  // Silly Season
  simulateSillySeason();

  // Контракты
  offerContracts();

  initStandings();
  resetSuperlicense();
  saveGame(career);

  if (age >= 50) { finishCareer('retire'); return; }

  alert(LANG === 'ru' ? `Сезон завершён! Возраст: ${age}` : `Season finished! Age: ${age}`);
  refreshWeekendScreen();
  showScreen('weekend');
  if (career._sillySeasonNews && career._sillySeasonNews.length) showSillySeasonNews();
}

/* ================== РЕГЛАМЕНТ ================== */
function applyRegulationShuffle() {
  if ((career.season - 1) % REGULATION.cycleYears !== 0) return;
  if (career.season === 1) return;
  for (const tm of TEAMS) {
    const shift = (Math.random() * 2 - 1) * REGULATION.shuffleRange * 100;
    tm.basePace = clamp(tm.basePace + shift, 78, 99);
    if (tm.tier > 1 && Math.random() < REGULATION.tierJumpChance) {
      tm.basePace = clamp(tm.basePace + 6, 78, 99);
    }
  }
  for (const tm of TEAMS) {
    if (tm.tier === 1) tm.basePace = Math.max(92, tm.basePace);
    if (tm.tier === 3) tm.basePace = Math.min(88, tm.basePace);
  }
  pushTickerEvent('fastest', t('regulation'));
}

/* ================== SILLY SEASON ================== */
function simulateSillySeason() {
  const news = [];
  for (const b of career.bots) b.age = (b.age || 28) + 1;

  const retired = career.bots.filter(b => (b.age || 30) >= 40 && Math.random() < 0.6);
  for (const r of retired) {
    news.push({ type: 'retire', text: LANG === 'ru' ? `${r.name} завершил карьеру.` : `${r.name} retired.` });
    const idx = career.bots.indexOf(r);
    if (idx >= 0 && typeof generateRegen === 'function') {
      const regen = generateRegen(r.teamId);
      career.bots[idx] = { ...regen, first: regen.name.split(' ')[0], last: regen.name.split(' ').slice(1).join(' ') };
      news.push({ type: 'regen', text: LANG === 'ru' ? `${regen.name} подписал контракт.` : `${regen.name} signed.` });
    }
  }

  const topTeams = TEAMS.filter(t => t.tier === 1);
  const topDrivers = career.bots.filter(b => topTeams.some(t => t.id === b.teamId) && (b.pace || 85) >= 90);
  if (topDrivers.length > 1 && Math.random() < 0.35) {
    const from = topDrivers[Math.floor(Math.random() * topDrivers.length)];
    const toTeam = topTeams.find(t => t.id !== from.teamId);
    if (toTeam) {
      const oldTeam = TEAMS.find(t => t.id === from.teamId);
      from.teamId = toTeam.id;
      news.push({ type: 'transfer', text: LANG === 'ru' ? `🚨 ${from.name} → ${toTeam.name}!` : `🚨 ${from.name} → ${toTeam.name}!` });
    }
  }
  career._sillySeasonNews = news;
}

/* ================== КОНТРАКТЫ ================== */
function offerContracts() {
  const p = career.player;
  const team = TEAMS.find(t => t.id === p.teamId);
  const target = TEAM_TARGETS[p.teamId] || 11;
  const sorted = Object.entries(career.standings.drivers).sort((a, b) => b[1] - a[1]);
  const myPos = sorted.findIndex(([id]) => id === 'player') + 1;
  const metTarget = myPos <= target;
  const exceeded = myPos <= Math.max(1, target - 3);
  if (!metTarget && team && team.tier === 1) {
    const lower = TEAMS.filter(t => t.tier === 2);
    if (lower.length) p.teamId = lower[Math.floor(Math.random() * lower.length)].id;
  } else if (exceeded) {
    const better = TEAMS.filter(t => t.tier < (team?.tier || 3));
    if (better.length) {
      if (confirm(LANG === 'ru' ? `${better[0].name} предлагает контракт!` : `${better[0].name} offers contract!`)) {
        p.teamId = better[0].id;
        p.salary = TIER_SALARY[better[0].tier];
        p._replacedDriver = null;
        buildBots();
      }
    }
  }
  p.money += p.salary;
}

/* ================== ФИНАЛ КАРЬЕРЫ ================== */
function finishCareer(reason) {
  if (!career) return;
  const sorted = Object.entries(career.standings.drivers || {}).sort((a, b) => b[1] - a[1]);
  const myIdx = sorted.findIndex(([id]) => id === 'player');
  const bestPos = Math.min(career.stats.bestPos || 99, myIdx >= 0 ? myIdx + 1 : 99);
  const team = TEAMS.find(t => t.id === career.player.teamId);
  const careerData = {
    name: `${career.player.first} ${career.player.last}`,
    nation: career.player.nation,
    years: `${2027}–${2027 + (career.stats.seasons || 1) - 1}`,
    teams: team ? team.name : '—',
    titles: career.stats.titles || 0,
    wins: career.stats.wins || 0,
    podiums: career.stats.podiums || 0,
    poles: career.stats.poles || 0,
    points: career.stats.points || 0,
    money: career.player.money || 0
  };
  if (typeof saveToHallOfFame === 'function') saveToHallOfFame(careerData);
  showCareerEnd(careerData);
  localStorage.removeItem(SAVE_KEY);
  career = null;
}

function showCareerEnd(data) {
  showScreen('career-end');
  $('ce-title').textContent = LANG === 'ru'
    ? `Карьера ${data.name} завершена` : `${data.name}'s career is over`;
  $('ce-summary').innerHTML = `
    <div>${LANG==='ru'?'Возраст':'Age'}: <b>${data.years}</b></div>
    <div>${LANG==='ru'?'Титулы':'Titles'}: <b>${data.titles}</b></div>
    <div>${LANG==='ru'?'Победы':'Wins'}: <b>${data.wins}</b></div>
    <div>${LANG==='ru'?'Подиумы':'Podiums'}: <b>${data.podiums}</b></div>
    <div>${LANG==='ru'?'Очки':'Points'}: <b>${data.points}</b></div>
    <div>${LANG==='ru'?'Деньги':'Money'}: <b>$${data.money.toFixed(1)}M</b></div>
    <div>${LANG==='ru'?'Команда':'Team'}: <b>${data.teams}</b></div>
  `;
  $('btn-ce-ok').onclick = () => { career = null; renderMenu(); showScreen('menu'); };
}

/* ================== СЦЕНАРИИ ================== */
function startScenario(id) {
  const sc = SCENARIOS[id];
  career = {
    version: 9, lang: LANG,
    player: {
      first: 'You', last: 'Driver', nation: 'ru', age: 25,
      teamId: 'ferrari', pace: 90, tireManagement: 85, focus: 85,
      setup: sc.forceSetup || CAR_SETUP_DEFAULTS,
      money: 0, trust: 50, status: 'contender', salary: 0, reputation: 50,
      components: { ice: 3, gearbox: 4 },
      helmetColor: '#ffd24a', helmetStripe: '#ff2828',
      penalties: { seconds: 0, points: 0, log: [] }
    },
    season: 1, trackId: sc.trackId, raceIndex: 0,
    standings: { drivers: {}, teams: {} }, bots: [],
    stats: { races: 0, wins: 0, podiums: 0, points: 0, bestPos: 99 },
    careerLog: [], _scenario: sc
  };
  buildBots();
  initStandings();
  hideAllScreens();
  showHUD();
  initSession(false, sc.forceTyre || 'medium');
  game.weather = WEATHER[sc.weather];
  game._scenario = sc;
  game._raceLaps = sc.laps;
  pushRadio(sc.name[LANG] || sc.name.en, 'info');
}

/* ================== ПОДИУМ ================== */
function showPodium() {
  showScreen('podium');
  const order = [...game.cars].filter(c => !c.dnf).sort((a, b) => a.finishTime - b.finishTime);
  const winner = order[0];
  const country = winner?.isPlayer ? career.player.nation : (winner?.nation || 'it');
  if (typeof Audio !== 'undefined') {
    Audio.init();
    setTimeout(() => Audio.playAnthem(country), 300);
  }
  const cv = $('podium-canvas');
  const ctx = cv.getContext('2d');
  let animT = 0;
  function draw(t) {
    animT = t;
    ctx.clearRect(0, 0, 960, 400);
    ctx.fillStyle = '#333';
    ctx.fillRect(200, 220, 560, 100);
    ctx.fillStyle = '#555';
    ctx.fillRect(340, 180, 120, 40);
    ctx.fillRect(500, 200, 120, 20);
    ctx.fillRect(240, 200, 120, 20);
    order.slice(0, 3).forEach((c, i) => {
      const x = 400 + (i - 1) * 160;
      const y = 190 - i * 20;
      ctx.fillStyle = teamColors(c.teamId).primary;
      ctx.fillRect(x - 30, y, 60, 25);
    });
    for (let i = 0; i < 200; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 200;
      ctx.fillStyle = `hsl(${40 + Math.random() * 20},80%,${50 + Math.random() * 30}%)`;
      ctx.beginPath();
      ctx.arc(480 + Math.cos(a) * r, 220 + Math.sin(a) * r * 0.5, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (animT < 3000) requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
$('btn-podium-ok').onclick = () => { Audio.stopAnthem(); hideAllScreens(); endRace(); };

/* ================== СБРОС ЛИЦЕНЗИИ ================== */
function resetSuperlicense() {
  const p = career.player;
  if (p.penalties) { p.penalties.points = 0; p.penalties.log = []; }
  p.isBanned = false; p.banRacesLeft = 0;
}

/* ================== RADIO КНОПКА ================== */
$('btn-team-radio').onclick = () => {
  if (!game || !game.running) return;
  game._usedTeamRadio = true;
  if (!SETTINGS.hardMode) {
    pushRadio(LANG === 'ru' ? 'Пилот: Пока справляюсь.' : 'Driver: Hanging in there.', 'info');
    return;
  }
  const phrases = {
    ru: ['Пилот: Что за **** тут?!', 'Пилот: Да вы издеваетесь!'],
    en: ['Driver: What the f***?!', 'Driver: Are you kidding me!']
  };
  pushRadio(phrases[LANG][Math.floor(Math.random() * phrases[LANG].length)], 'angry', { angry: true });
  if (career) career.player.reputation = Math.max(0, (career.player.reputation || 100) - 1);
};

/* ================== СТАРТ ================== */
function boot() {
  loadSettings();
  try { RACE_LENGTH_SETTINGS.short = localStorage.getItem('f1_race_length_short') === '1'; } catch (e) {}
  game.canvas = $('game');
  game.ctx = game.canvas.getContext('2d');
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      this.beginPath();
      this.moveTo(x + r, y);
      this.arcTo(x + w, y, x + w, y + h, r);
      this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r);
      this.arcTo(x, y, x + w, y, r);
      this.closePath();
      return this;
    };
  }
  if (typeof buildProceduralPatterns === 'function') buildProceduralPatterns(game.ctx);
  if (typeof initRain === 'function') initRain();
  Audio.init();
  requestAnimationFrame(loop);
}
window.addEventListener('DOMContentLoaded', boot);
