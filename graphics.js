/* =========================================================
   graphics.js — вся отрисовка Canvas
   Болиды, шлемы, трибуны, частицы, текстуры, дождь, Halo
   ========================================================= */

/* ================== ПАЛИТРА КОМАНД ================== */
const TEAM_COLORS = {
  mclaren:     { primary: '#FF8000', secondary: '#1a1a1a', accent: '#FFC906' },
  mercedes:    { primary: '#00D2BE', secondary: '#111111', accent: '#ffffff' },
  ferrari:     { primary: '#E80020', secondary: '#ffffff', accent: '#FFE600' },
  redbull:     { primary: '#3671C6', secondary: '#0a0e3a', accent: '#FFC906' },
  racingbulls: { primary: '#6692FF', secondary: '#ffffff', accent: '#e02020' },
  williams:    { primary: '#64C4FF', secondary: '#0a0a3a', accent: '#ffffff' },
  alpine:      { primary: '#0093CC', secondary: '#ff87bc', accent: '#ffffff' },
  aston:       { primary: '#229971', secondary: '#ffffff', accent: '#cedc00' },
  haas:        { primary: '#B6BABD', secondary: '#111111', accent: '#e6002b' },
  audi:        { primary: '#F50537', secondary: '#111111', accent: '#ffffff' },
  cadillac:    { primary: '#D4AF37', secondary: '#111111', accent: '#ffffff' }
};

function teamColors(id) {
  return TEAM_COLORS[id] || { primary: '#ff2828', secondary: '#111', accent: '#fff' };
}

/* ================== ПРОЦЕДУРНЫЕ ТЕКСТУРЫ ================== */
const PATTERNS = {};

function buildProceduralPatterns(ctx) {
  /* --- Асфальт: тёмно-серый + зерно --- */
  const asphalt = document.createElement('canvas');
  asphalt.width = asphalt.height = 64;
  const actx = asphalt.getContext('2d');
  actx.fillStyle = '#2a2a2a';
  actx.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 900; i++) {
    const v = 30 + Math.floor(Math.random() * 30);
    actx.fillStyle = `rgb(${v},${v},${v})`;
    actx.fillRect(Math.random() * 64, Math.random() * 64, 1, 1);
  }
  PATTERNS.asphalt = ctx.createPattern(asphalt, 'repeat');

  /* --- Трава: тёмно-зелёный + фактура --- */
  const grass = document.createElement('canvas');
  grass.width = grass.height = 64;
  const gctx = grass.getContext('2d');
  gctx.fillStyle = '#0d3d0d';
  gctx.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 400; i++) {
    const g = 30 + Math.floor(Math.random() * 50);
    gctx.fillStyle = `rgb(${Math.floor(g*0.3)},${g},${Math.floor(g*0.3)})`;
    gctx.fillRect(Math.random() * 64, Math.random() * 64, 2, 1);
  }
  PATTERNS.grass = ctx.createPattern(grass, 'repeat');

  /* --- Гравий: бежевый + мелкая галька --- */
  const gravel = document.createElement('canvas');
  gravel.width = gravel.height = 64;
  const grctx = gravel.getContext('2d');
  grctx.fillStyle = '#8a7a4a';
  grctx.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 500; i++) {
    grctx.fillStyle = Math.random() < 0.5 ? '#a89568' : '#6a5a3a';
    grctx.fillRect(Math.random() * 64, Math.random() * 64, 2, 2);
  }
  PATTERNS.gravel = ctx.createPattern(gravel, 'repeat');

  /* --- Прорезиненная траектория (racing line) --- */
  const racing = document.createElement('canvas');
  racing.width = racing.height = 128;
  const rctx = racing.getContext('2d');
  rctx.fillStyle = 'rgba(20,20,20,0.7)';
  rctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 400; i++) {
    rctx.fillStyle = 'rgba(10,10,10,0.4)';
    rctx.fillRect(Math.random() * 128, Math.random() * 128, 4, 1);
  }
  PATTERNS.racingLine = ctx.createPattern(racing, 'repeat');

  /* --- Поребрик (красно-белая шахматка) --- */
  const kerb = document.createElement('canvas');
  kerb.width = 32; kerb.height = 8;
  const kctx = kerb.getContext('2d');
  kctx.fillStyle = '#ff2828'; kctx.fillRect(0, 0, 16, 8);
  kctx.fillStyle = '#f0f0f0'; kctx.fillRect(16, 0, 16, 8);
  PATTERNS.kerb = ctx.createPattern(kerb, 'repeat');
}

/* ================== ДЕТАЛИЗИРОВАННЫЙ БОЛИД ================== */
function drawDetailedCar(ctx, car, t) {
  const c = teamColors(car.teamId);
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle);

  /* --- Тень --- */
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(2, 3, 24, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  /* --- Шасси (нос + корпус) --- */
  ctx.fillStyle = c.primary;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(18, -5);
  ctx.lineTo(2, -7);
  ctx.lineTo(-12, -6);
  ctx.lineTo(-18, -4);
  ctx.lineTo(-18, 4);
  ctx.lineTo(-12, 6);
  ctx.lineTo(2, 7);
  ctx.lineTo(18, 5);
  ctx.closePath();
  ctx.fill();

  /* --- Понтоны (боковые воздухозаборники) --- */
  ctx.fillStyle = c.secondary;
  ctx.beginPath();
  ctx.moveTo(8, -5); ctx.lineTo(-10, -5); ctx.lineTo(-12, -9); ctx.lineTo(6, -9); ctx.closePath();
  ctx.moveTo(8, 5);  ctx.lineTo(-10, 5);  ctx.lineTo(-12, 9);  ctx.lineTo(6, 9);  ctx.closePath();
  ctx.fill();

  /* --- Переднее крыло --- */
  ctx.fillStyle = c.accent;
  ctx.fillRect(22, -9, 4, 18);
  ctx.fillStyle = c.primary;
  ctx.fillRect(24, -8, 1.5, 16);

  /* --- Заднее крыло + DRS --- */
  ctx.fillStyle = c.accent;
  ctx.fillRect(-20, -9, 3, 18);
  if (car._drsOpen) {
    ctx.fillStyle = 'rgba(0,220,0,0.9)';
    ctx.fillRect(-22, -9, 2, 18);
  }
  ctx.fillStyle = c.primary;
  ctx.fillRect(-22, -7, 2, 14);

  /* --- Колёса (шины) --- */
  ctx.fillStyle = '#111';
  ctx.fillRect(8, -11, 7, 4);
  ctx.fillRect(8, 7, 7, 4);
  ctx.fillRect(-14, -11, 7, 4);
  ctx.fillRect(-14, 7, 7, 4);

  /* Цветная полоска шин */
  ctx.fillStyle = car.tyreType?.color || '#e01010';
  ctx.fillRect(8, -10.5, 7, 1);
  ctx.fillRect(8, 9.5, 7, 1);
  ctx.fillRect(-14, -10.5, 7, 1);
  ctx.fillRect(-14, 9.5, 7, 1);

  /* --- Кокпит --- */
  ctx.fillStyle = '#0a0a0a';
  ctx.beginPath();
  ctx.ellipse(-2, 0, 5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  /* --- Шлем пилота --- */
  const helmet = car.helmetColor || (car.isPlayer ? '#ffd24a' : '#f0f0f0');
  ctx.fillStyle = helmet;
  ctx.beginPath();
  ctx.arc(-2, 0, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Визор
  ctx.fillStyle = 'rgba(30,30,60,.9)';
  ctx.fillRect(-1, -1.5, 2, 3);

  /* --- Задний фонарь (мигает при торможении/ERS/дожде) --- */
  const brake = car._braking || car._ersActive;
  ctx.fillStyle = brake ? '#ff2828' : 'rgba(200,20,20,0.6)';
  ctx.shadowColor = '#ff2828';
  ctx.shadowBlur = brake ? 12 : 4;
  ctx.fillRect(-20, -1.5, 2, 3);
  ctx.shadowBlur = 0;
  if ((game.weather?.id === 'wet' || game.weather?.id === 'damp') && Math.sin(t * 0.01) > 0) {
    ctx.fillStyle = '#ff4040';
    ctx.fillRect(-20, -1.5, 2, 3);
  }

  /* --- Повреждение: обломок антикрыла --- */
  if (car.damage?.frontWing > 0) {
    ctx.fillStyle = 'rgba(40,40,40,0.8)';
    ctx.fillRect(20, -7, 3, 4);
  }

  ctx.restore();
}

/* ================== ПОРЕБРИКИ ================== */
function drawKerb(ctx, a, b, width) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx);
  const steps = Math.floor(len / 10);
  for (let i = 0; i < steps; i++) {
    const t0 = i / steps;
    const px = a.x + dx * t0;
    const py = a.y + dy * t0;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.fillStyle = (i % 2 === 0) ? '#ff2828' : '#f0f0f0';
    ctx.fillRect(0, -width / 2 - 3, 10, 4);
    ctx.fillRect(0, width / 2 - 1, 10, 4);
    ctx.restore();
  }
}

/* ================== ТРИБУНЫ С БОЛЕЛЬЩИКАМИ ================== */
function drawGrandstands(ctx, t, intensity = 1) {
  const cx = CANVAS_W / 2, cy = CANVAS_H / 2;
  const stands = [
    { a: -Math.PI / 2, r: 340, w: 160, h: 40 },
    { a: 0,            r: 340, w: 100, h: 40 },
    { a: Math.PI,      r: 340, w: 160, h: 40 },
    { a: Math.PI / 2,  r: 310, w: 120, h: 40 }
  ];
  for (const s of stands) {
    const sx = cx + Math.cos(s.a) * s.r;
    const sy = cy + Math.sin(s.a) * (s.r * 0.62);
    // Каркас трибуны
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(sx - s.w / 2, sy - s.h / 2, s.w, s.h);
    ctx.strokeStyle = '#333';
    ctx.strokeRect(sx - s.w / 2, sy - s.h / 2, s.w, s.h);

    // Болельщики: сетка точек с покачиванием
    const cols = Math.floor(s.w / 5);
    const rows = Math.floor(s.h / 6);
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const bx = sx - s.w / 2 + i * 5 + 2.5;
        const by = sy - s.h / 2 + j * 6 + 3;
        const bob = Math.sin(t * 0.008 + i * 1.3 + j * 0.7) * 1.5 * intensity;
        const hue = (i * 37 + j * 71) % 360;
        ctx.fillStyle = `hsl(${hue}, 70%, 55%)`;
        ctx.beginPath();
        ctx.arc(bx, by + bob, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Флаги при высокой интенсивности
    if (intensity > 0.7) {
      for (let k = 0; k < 4; k++) {
        const fx = sx - s.w / 2 + 15 + k * (s.w / 4);
        const flagWave = Math.sin(t * 0.01 + k) * 3;
        ctx.fillStyle = k % 2 === 0 ? '#ff2828' : '#ffd24a';
        ctx.fillRect(fx, sy - s.h / 2 - 10 + flagWave, 8, 5);
      }
    }

    // Цветной дым при лидере/обгоне
    if (intensity > 0.85) {
      const hue = (t * 0.03) % 360;
      ctx.fillStyle = `hsla(${hue},80%,60%,0.15)`;
      ctx.beginPath();
      ctx.arc(sx, sy - s.h / 2 - 20, 30 + Math.sin(t * 0.005) * 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/* ================== СИСТЕМА ЧАСТИЦ ================== */
class ParticleSystem {
  constructor() { this.particles = []; }
  spawn(x, y, opts = {}) {
    this.particles.push({
      x, y,
      vx: opts.vx || 0, vy: opts.vy || 0,
      life: opts.life || 30, maxLife: opts.life || 30,
      size: opts.size || 2,
      color: opts.color || '#fff',
      gravity: opts.gravity || 0,
      drag: opts.drag || 0.95
    });
    if (this.particles.length > 800) this.particles.shift();
  }
  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * (dt / 16);
      p.y += p.vy * (dt / 16);
      p.vy += p.gravity * (dt / 16);
      p.vx *= p.drag; p.vy *= p.drag;
      p.life -= dt / 16;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }
  draw(ctx) {
    for (const p of this.particles) {
      const a = p.life / p.maxLife;
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
const particles = new ParticleSystem();

/* ================== СКИДМАРКИ ================== */
const skidmarks = [];
function addSkidmark(x, y, angle) {
  skidmarks.push({ x, y, angle, life: 300, maxLife: 300 });
  if (skidmarks.length > 300) skidmarks.shift();
}
function drawSkidmarks(ctx) {
  for (const s of skidmarks) {
    ctx.globalAlpha = (s.life / s.maxLife) * 0.4;
    ctx.fillStyle = '#0a0a0a';
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.angle);
    ctx.fillRect(-3, -2, 6, 1.2);
    ctx.fillRect(-3, 1, 6, 1.2);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
function updateSkidmarks(dt) {
  for (let i = skidmarks.length - 1; i >= 0; i--) {
    skidmarks[i].life -= dt / 16;
    if (skidmarks[i].life <= 0) skidmarks.splice(i, 1);
  }
}

/* ================== ДОЖДЬ ================== */
const raindrops = [];
function initRain() {
  raindrops.length = 0;
  for (let i = 0; i < 200; i++) {
    raindrops.push({
      x: Math.random() * CANVAS_W,
      y: Math.random() * CANVAS_H,
      speed: 8 + Math.random() * 6,
      len: 8 + Math.random() * 10
    });
  }
}
function drawRain(ctx) {
  if (game.weather?.id !== 'wet' && game.weather?.id !== 'damp') return;
  const intensity = game.weather.id === 'wet' ? 1 : 0.4;
  ctx.strokeStyle = `rgba(180,200,255,${0.4 * intensity})`;
  ctx.lineWidth = 1;
  for (const d of raindrops) {
    ctx.beginPath();
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x - 2, d.y + d.len);
    ctx.stroke();
    d.y += d.speed * intensity;
    d.x -= 1.5 * intensity;
    if (d.y > CANVAS_H) { d.y = -10; d.x = Math.random() * CANVAS_W; }
    if (d.x < 0) d.x = CANVAS_W;
  }
}

/* ================== СЛИПСТРИМ ================== */
function drawSlipstream(ctx, player, cars) {
  for (const c of cars) {
    if (c === player) continue;
    const dx = c.x - player.x, dy = c.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 130 && dist > 30) {
      const ang = Math.atan2(dy, dx);
      const mx = (c.x + player.x) / 2;
      const my = (c.y + player.y) / 2;
      ctx.strokeStyle = `rgba(120,200,255,${0.4 * (1 - dist / 130)})`;
      ctx.lineWidth = 1.5;
      for (let i = -1; i <= 1; i++) {
        const off = i * 6;
        ctx.beginPath();
        ctx.moveTo(mx + Math.cos(ang + Math.PI / 2) * off, my + Math.sin(ang + Math.PI / 2) * off);
        ctx.lineTo(c.x + Math.cos(ang + Math.PI / 2) * off, c.y + Math.sin(ang + Math.PI / 2) * off);
        ctx.stroke();
      }
    }
  }
}

/* ================== ОКРУЖЕНИЕ ТРАССЫ ================== */
function drawEnvironment(ctx, t) {
  // Трава
  ctx.fillStyle = PATTERNS.grass || '#0b3d0b';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Гравий
  ctx.strokeStyle = PATTERNS.gravel || '#7a6a3a';
  ctx.lineWidth = track.width + track.gravelWidth * 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(trackPath[0].x, trackPath[0].y);
  for (let i = 1; i < trackPath.length; i++) ctx.lineTo(trackPath[i].x, trackPath[i].y);
  ctx.closePath();
  ctx.stroke();

  // Асфальт
  ctx.strokeStyle = PATTERNS.asphalt || '#2a2a2a';
  ctx.lineWidth = track.width;
  ctx.stroke();

  // Прорезиненная траектория
  ctx.strokeStyle = PATTERNS.racingLine || 'rgba(20,20,20,.4)';
  ctx.lineWidth = track.width * 0.5;
  ctx.stroke();

  // Поребрики
  for (let i = 0; i < trackPath.length; i++) {
    drawKerb(ctx, trackPath[i], trackPath[(i + 1) % trackPath.length], track.width);
  }

  // Старт-финиш (шахматка)
  ctx.save();
  ctx.translate(trackPath[0].x, trackPath[0].y);
  ctx.rotate(Math.atan2(trackPath[1].y - trackPath[0].y, trackPath[1].x - trackPath[0].x));
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#fff' : '#111';
    ctx.fillRect(-4, -track.width / 2 + i * (track.width / 6), 8, track.width / 6);
  }
  ctx.restore();

  // Трибуны
  const leader = game.player || game.cars[0];
  let intensity = 0.5;
  if (leader) {
    const isLeading = game.player && game.cars.indexOf(game.player) === 0;
    intensity = isLeading ? 1 : 0.7;
  }
  drawGrandstands(ctx, t, intensity);
}

/* ================== ПЛАШКИ ИМЁН ================== */
function drawNamePlates(ctx) {
  if (!game.player) return;
  for (const c of game.cars) {
    if (c === game.player) continue;
    const d = Math.hypot(c.x - game.player.x, c.y - game.player.y);
    if (d > 140) continue;
    const alpha = clamp(1 - d / 140, 0.35, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    const label = `${c.first} ${c.last}`;
    ctx.font = 'bold 11px sans-serif';
    const w = ctx.measureText(label).width + 14;
    const bx = c.x - w / 2;
    const by = c.y - 30;
    ctx.fillStyle = 'rgba(0,0,0,.75)';
    if (ctx.roundRect) {
      ctx.beginPath(); ctx.roundRect(bx, by, w, 18, 4); ctx.fill();
    } else {
      ctx.fillRect(bx, by, w, 18);
    }
    ctx.strokeStyle = c.color || '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, c.x, by + 9);
    ctx.restore();
  }
}

/* ================== SAFETY CAR БАННЕР ================== */
function drawSafetyCarBanner(ctx) {
  if (!game.safetyCar || !game.safetyCar.active) return;
  ctx.save();
  ctx.fillStyle = 'rgba(255,210,74,.9)';
  ctx.fillRect(CANVAS_W / 2 - 140, 20, 280, 40);
  ctx.fillStyle = '#111';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🚨 ' + (typeof t === 'function' ? t('safetyCar') : 'SAFETY CAR'), CANVAS_W / 2, 40);
  ctx.restore();
}

/* ================== HALO ДЛЯ КОКПИТА ================== */
function drawCockpitOverlay(ctx, t) {
  // Виньетка по краям
  const grd = ctx.createRadialGradient(
    CANVAS_W / 2, CANVAS_H / 2, CANVAS_H * 0.3,
    CANVAS_W / 2, CANVAS_H / 2, CANVAS_H * 0.8
  );
  grd.addColorStop(0, 'rgba(0,0,0,0)');
  grd.addColorStop(1, 'rgba(0,0,0,0.8)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Halo (дуга)
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(CANVAS_W / 2, CANVAS_H + 100, 240, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(CANVAS_W / 2 - 200, CANVAS_H);
  ctx.lineTo(CANVAS_W / 2 + 200, CANVAS_H);
  ctx.stroke();

  // Переднее крыло внизу экрана
  ctx.fillStyle = '#111';
  ctx.fillRect(CANVAS_W / 2 - 120, CANVAS_H - 30, 240, 20);
}

/* ================== ФОТОФИНИШ ================== */
function drawPhotoFinish(ctx, t) {
  if (!game._photoFinish) return;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 48px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(typeof t === 'function' ? t('photoFinish') : 'PHOTO FINISH', CANVAS_W / 2, CANVAS_H / 2 - 20);
  ctx.font = 'bold 32px sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText('+' + (game._photoFinish.gap || 0).toFixed(3) + 's', CANVAS_W / 2, CANVAS_H / 2 + 30);
  // Вспышки фотокамер
  for (let i = 0; i < 5; i++) {
    if (Math.random() < 0.4) {
      const x = Math.random() * CANVAS_W;
      const y = Math.random() * CANVAS_H * 0.4;
      ctx.fillStyle = 'rgba(255,255,255,' + (0.3 + Math.random() * 0.5) + ')';
      ctx.beginPath();
      ctx.arc(x, y, 4 + Math.random() * 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/* ================== ПОЖАР БОЛИДА ================== */
function drawFire(ctx, car, t) {
  if (!car.fire) return;
  for (let i = 0; i < 6; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 12;
    ctx.fillStyle = Math.random() < 0.5
      ? `rgba(255,${100 + Math.random() * 100},0,0.8)`
      : `rgba(255,50,0,0.6)`;
    ctx.beginPath();
    ctx.arc(car.x + Math.cos(a) * r, car.y + Math.sin(a) * r - 5, 3 + Math.random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Чёрный дым над огнём
  ctx.fillStyle = 'rgba(30,30,30,0.4)';
  ctx.beginPath();
  ctx.arc(car.x, car.y - 20, 15 + Math.sin(t * 0.01) * 5, 0, Math.PI * 2);
  ctx.fill();
}
