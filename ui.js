/* =========================================================
   ui.js — интерфейс, локализация, все экраны
   ========================================================= */

function $(id) { return document.getElementById(id); }

/* ================== ЛОКАЛИЗАЦИЯ ================== */
function applyLang() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });
  document.querySelectorAll('.lang-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === LANG);
  });
  document.documentElement.lang = LANG;
  renderMenu();
  if (typeof career !== 'undefined' && career) refreshWeekendScreen();
}

function fillNations() {
  const sel = $('in-nation');
  if (!sel) return;
  sel.innerHTML = '';
  for (const code of Object.keys(I18N[LANG].nations)) {
    const opt = document.createElement('option');
    opt.value = code;
    opt.textContent = I18N[LANG].nations[code];
    sel.appendChild(opt);
  }
}

/* ================== ЭКРАНЫ ================== */
const ALL_SCREENS = [
  'menu', 'create', 'weekend', 'tyre-select', 'tables', 'results',
  'social-screen', 'career-end', 'settings', 'setup', 'pit-quick',
  'podium', 'scenarios', 'garage', 'hall-of-fame', 'press-conf',
  'fia-council', 'sponsors', 'replay', 'helmet-editor'
];

function showScreen(id) {
  ALL_SCREENS.forEach(s => { const el = $(s); if (el) el.classList.toggle('hidden', s !== id); });
  const hud = $('hud'); if (hud) hud.classList.add('hidden');
  const tower = $('position-tower'); if (tower) tower.classList.add('hidden');
  const lt = $('live-timing'); if (lt) lt.classList.add('hidden');
}
function hideAllScreens() {
  ALL_SCREENS.forEach(s => { const el = $(s); if (el) el.classList.add('hidden'); });
  ['hud', 'position-tower', 'live-timing'].forEach(s => { const el = $(s); if (el) el.classList.add('hidden'); });
}
function showHUD() {
  ALL_SCREENS.forEach(s => { const el = $(s); if (el) el.classList.add('hidden'); });
  ['hud', 'position-tower', 'live-timing'].forEach(s => { const el = $(s); if (el) el.classList.remove('hidden'); });
}

/* ================== МЕНЮ ================== */
function renderMenu() {
  const btns = $('menu-buttons');
  if (!btns) return;
  btns.innerHTML = '';
  const mk = (label, fn, disabled = false, cls = '') => {
    const b = document.createElement('button');
    b.textContent = label;
    if (cls) b.className = cls;
    b.onclick = fn;
    b.disabled = disabled;
    btns.appendChild(b);
  };
  mk(t('newCareer'), () => {
    $('in-first').value = ''; $('in-last').value = '';
    fillNations();
    showScreen('create');
  });
  mk(t('continue'), () => {
    const s = loadGame(); if (!s) return;
    career = s; refreshWeekendScreen(); showScreen('weekend');
  }, !hasSave());
  mk(t('standings'), () => {
    const s = loadGame(); if (!s) return;
    career = s; openTables();
  }, !hasSave());
  mk(t('scenario'), openScenarios);
  mk(t('hof'), openHallOfFame);
  mk(t('settings'), openSettings);
}

/* ================== НАСТРОЙКИ ================== */
function openSettings() {
  showScreen('settings');
  const tEl = $('toggle-hardmode');
  if (tEl) {
    tEl.classList.toggle('on', SETTINGS.hardMode);
    tEl.onclick = () => {
      SETTINGS.hardMode = !SETTINGS.hardMode;
      tEl.classList.toggle('on', SETTINGS.hardMode);
      saveSettings();
    };
  }
  const rEl = $('toggle-racelength');
  if (rEl && typeof RACE_LENGTH_SETTINGS !== 'undefined') {
    rEl.classList.toggle('on', RACE_LENGTH_SETTINGS.short);
    rEl.onclick = () => {
      RACE_LENGTH_SETTINGS.short = !RACE_LENGTH_SETTINGS.short;
      rEl.classList.toggle('on', RACE_LENGTH_SETTINGS.short);
      try { localStorage.setItem('f1_race_length_short', RACE_LENGTH_SETTINGS.short ? '1' : '0'); } catch(e){}
    };
  }
}
$('btn-settings-back').onclick = () => showScreen('menu');

/* ================== СОЗДАНИЕ ================== */
$('btn-create-back').onclick = () => showScreen('menu');

/* ================== УИК-ЭНД ================== */
function refreshWeekendScreen() {
  if (!career) return;
  const team = TEAMS.find(t2 => t2.id === career.player.teamId);
  const track = TRACKS[career.trackId];
  const currentYear = 2027 + (career.season || 1) - 1;
  const trackName = LANG === 'ru' && track.name_ru ? track.name_ru : track.name;
  $('wk-title').textContent = `${t('weekend')} · ${trackName} · ${currentYear}`;
  const trustColor = career.player.trust >= 60 ? '#6bff6b'
    : career.player.trust >= 30 ? '#ffd24a' : '#ff4040';
  const ageCls = career.player.age >= 40 ? 'age-badge legend'
    : career.player.age >= 33 ? 'age-badge veteran' : 'age-badge';
  const raceLaps = typeof getRaceLaps === 'function' ? getRaceLaps(career.trackId) : track.laps;
  $('wk-info').innerHTML = `
    <div><b>${career.player.first} ${career.player.last}</b>
      (${I18N[LANG].nations[career.player.nation]})
      <span class="${ageCls}">${career.player.age} ${LANG==='ru'?'лет':'y.o.'}</span></div>
    <div>${team ? team.name : '—'} · ${LANG==='ru'?'Рейтинг':'Rating'}: ${(career.player.skill*100).toFixed(1)}</div>
    <div>${trackName} (${track.country}) · ${raceLaps} ${LANG==='ru'?'кругов':'laps'} (${RACE_LENGTH_SETTINGS.short ? (LANG==='ru'?'короткая':'short') : (LANG==='ru'?'полная':'full')})</div>
    <div style="margin-top:8px">${LANG==='ru'?'Доверие':'Trust'}:
      <span style="color:${trustColor};font-weight:700">${career.player.trust}%</span></div>
    <div style="font-size:12px;color:#888">Pace: ${career.player.pace} · Tire: ${career.player.tireManagement} · Focus: ${career.player.focus}</div>
    <div style="font-size:12px;color:#888">$${(career.player.money||0).toFixed(1)}M · ${career.player.status||'rookie'}</div>
    <div style="font-size:12px;color:#888">${LANG==='ru'?'Сезон':'Season'} ${career.season} ·
      ${LANG==='ru'?'Гонок':'Races'}: ${career.stats?.races||0} ·
      ${LANG==='ru'?'Побед':'Wins'}: ${career.stats?.wins||0}</div>
  `;
  const btns = $('wk-buttons');
  btns.innerHTML = '';
  const q = document.createElement('button');
  q.textContent = t('qualifying');
  q.onclick = openSetupScreen;
  const r = document.createElement('button');
  r.textContent = t('race');
  r.onclick = () => openTyreSelect();
  const g = document.createElement('button');
  g.textContent = t('garage');
  g.onclick = openGarage;
  const b = document.createElement('button');
  b.textContent = t('toMenu');
  b.onclick = () => { saveGame(career); renderMenu(); showScreen('menu'); };
  const ret = document.createElement('button');
  ret.className = 'btn-danger';
  ret.textContent = LANG === 'ru' ? 'Завершить карьеру' : 'Retire';
  ret.onclick = () => {
    if (confirm(LANG === 'ru' ? 'Точно завершить карьеру?' : 'Retire from career?')) finishCareer('manual');
  };
  btns.append(q, r);
  if (typeof SPRINT_TRACKS !== 'undefined' && SPRINT_TRACKS.includes(career.trackId) && !career._sprintDone) {
    const sp = document.createElement('button');
    sp.textContent = t('sprint');
    sp.onclick = () => { career._sprintDone = true; startSprint(); };
    btns.appendChild(sp);
  }
  btns.append(g, b, ret);
}

/* ================== НАСТРОЙКА БОЛИДА ================== */
function openSetupScreen() {
  showScreen('setup');
  const s = career.player.setup || CAR_SETUP_DEFAULTS;
  [{ k:'aero', r:'set-aero', v:'val-aero' },
   { k:'suspension', r:'set-susp', v:'val-susp' },
   { k:'brakeBias', r:'set-brake', v:'val-brake' }].forEach(m => {
    const el = $(m.r), valEl = $(m.v);
    if (!el) return;
    el.value = s[m.k]; valEl.textContent = s[m.k];
    el.oninput = () => { valEl.textContent = el.value; };
  });
}
$('btn-setup-ok').onclick = () => {
  career.player.setup = {
    aero: +$('set-aero').value,
    suspension: +$('set-susp').value,
    brakeBias: +$('set-brake').value
  };
  saveGame(career);
  startQualifying();
};

/* ================== ВЫБОР ШИН ================== */
let chosenTyre = 'medium';
function openTyreSelect() {
  const wrap = $('tyre-options'); if (!wrap) return;
  wrap.innerHTML = '';
  for (const key of ['soft', 'medium', 'hard', 'inter']) {
    const tt = TYRE_TYPES[key];
    const card = document.createElement('div');
    card.className = 'tyre-card' + (key === chosenTyre ? ' selected' : '');
    card.dataset.tyre = key;
    card.innerHTML = `
      <div class="tyre-icon">${tt.label}</div>
      <div class="tyre-name">${t('tyres.' + key + '.name')}</div>
      <div class="tyre-desc">${t('tyres.' + key + '.desc')}</div>`;
    card.onclick = () => {
      chosenTyre = key;
      wrap.querySelectorAll('.tyre-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
    };
    wrap.appendChild(card);
  }
  showScreen('tyre-select');
}
$('btn-tyre-back').onclick = () => showScreen('weekend');
$('btn-tyre-go').onclick = () => startRaceWithTyre(chosenTyre);

/* ================== ПИТ-МЕНЮ ================== */
let _pitMenuOpen = false;
function togglePitMenu() {
  if (!game.running || !game.player) return;
  _pitMenuOpen = !_pitMenuOpen;
  if (!_pitMenuOpen) { hideAllScreens(); showHUD(); return; }
  showScreen('pit-quick');
  const wrap = $('pit-tyre-buttons'); wrap.innerHTML = '';
  for (const key of ['soft','medium','hard','inter']) {
    const b = document.createElement('button');
    b.textContent = TYRE_TYPES[key].label + ' ' + key;
    b.onclick = () => {
      if (typeof performPitStop === 'function') performPitStop(game.player, key);
      _pitMenuOpen = false; hideAllScreens(); showHUD();
    };
    wrap.appendChild(b);
  }
  if (game.player.damage?.frontWing > 0) {
    const wb = document.createElement('button');
    wb.textContent = t('wingChange');
    wb.onclick = () => {
      if (typeof performPitStop === 'function') performPitStop(game.player, chosenTyre, true);
      _pitMenuOpen = false; hideAllScreens(); showHUD();
    };
    wrap.appendChild(wb);
  }
}

/* ================== ТАБЛИЦЫ ================== */
function openTables() {
  showScreen('tables');
  const dTbl = $('tbl-drivers');
  dTbl.innerHTML = `<tr><th>#</th><th>${t('drivers')}</th><th>Pts</th></tr>`;
  const rows = Object.entries(career.standings.drivers || {}).map(([id, pts]) => {
    let name = id;
    if (id === 'player') name = `${career.player.first} ${career.player.last} (${LANG==='ru'?'вы':'you'})`;
    else {
      const b = career.bots.find(x => x.id === id);
      name = b ? `${b.first} ${b.last}` : id;
    }
    return { id, name, pts };
  }).sort((a, b) => b.pts - a.pts);
  rows.forEach((r, i) => {
    const tr = document.createElement('tr');
    if (r.id === 'player') tr.classList.add('me');
    tr.innerHTML = `<td>${i + 1}</td><td>${r.name}</td><td>${r.pts}</td>`;
    dTbl.appendChild(tr);
  });
  const tTbl = $('tbl-teams');
  tTbl.innerHTML = `<tr><th>#</th><th>${t('teams')}</th><th>Pts</th></tr>`;
  const trs = TEAMS.map(tm => ({ name: tm.name, pts: (career.standings.teams || {})[tm.id] || 0 }))
    .sort((a, b) => b.pts - a.pts);
  trs.forEach((r, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${i + 1}</td><td>${r.name}</td><td>${r.pts}</td>`;
    tTbl.appendChild(tr);
  });
}
$('btn-tables-back').onclick = () => { if (career) saveGame(career); showScreen('menu'); };

/* ================== РЕЗУЛЬТАТЫ ================== */
function showResults(title, rows, onOk) {
  showScreen('results');
  $('res-title').textContent = title;
  const tbl = $('tbl-results');
  tbl.innerHTML = `<tr><th>#</th><th>${t('drivers')}</th><th>Time</th><th>Pts</th></tr>`;
  rows.forEach(r => {
    const tr = document.createElement('tr');
    if (r.isPlayer) tr.classList.add('me');
    tr.innerHTML = `<td>${r.pos}</td><td>${r.name}</td><td>${r.time}</td><td>${r.pts ?? ''}</td>`;
    tbl.appendChild(tr);
  });
  $('btn-results-ok').onclick = onOk;
}

/* ================== РАДИО ================== */
function pushRadio(text, cls = 'info', opts = {}) {
  const box = $('radio-box'); if (!box) return;
  const div = document.createElement('div');
  div.className = 'radio-msg ' + cls + (opts.angry ? ' angry' : '');
  const wave = '<span class="radio-wave"><span></span><span></span><span></span><span></span><span></span></span>';
  const tag = opts.angry ? 'DRIVER' : 'ENGINEER';
  div.innerHTML = `${wave}<span class="radio-tag">${tag}</span>${text}`;
  if (!opts.noAck) {
    const btn = document.createElement('button');
    btn.className = 'radio-ack';
    btn.textContent = LANG === 'ru' ? 'Понял / Copy' : 'Copy';
    btn.onclick = (e) => {
      e.stopPropagation();
      div.classList.add('fading');
      setTimeout(() => { if (div.parentNode) div.parentNode.removeChild(div); }, 300);
    };
    div.appendChild(btn);
  }
  box.appendChild(div);
  while (box.children.length > 3) box.removeChild(box.firstChild);
  setTimeout(() => { div.classList.add('fading'); }, 8000);
  setTimeout(() => { if (div.parentNode) div.parentNode.removeChild(div); }, 8800);
}

/* ================== БЕГУЩАЯ СТРОКА ================== */
function pushTickerEvent(type, text) {
  const ticker = $('lt-ticker'); if (!ticker) return;
  const cfg = EVENT_TYPES[type]; if (!cfg) return;
  const item = document.createElement('span');
  item.className = 'tk-item';
  item.innerHTML = `<span class="tk-badge" style="background:${cfg.color}">${cfg[LANG] || cfg.en}</span>${text}`;
  ticker.appendChild(item);
  while (ticker.children.length > 6) ticker.removeChild(ticker.firstChild);
  ticker.style.animation = 'none';
  void ticker.offsetWidth;
  ticker.style.animation = `tickerScroll ${Math.max(12, ticker.children.length * 6)}s linear infinite`;
}

/* ================== LIVE TIMING + БАШНЯ ================== */
function updateLiveTiming() {
  if (!game || !game.cars || !game.cars.length) return;

  /* Сортировка */
  const order = [...game.cars].sort((a, b) => {
    if (a.dnf && !b.dnf) return 1;
    if (b.dnf && !a.dnf) return -1;
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return (b.lap - a.lap) || (trackProgress(b.x, b.y) - trackProgress(a.x, a.y));
  });

  /* ===== ЛЕВАЯ БАШНЯ ===== */
  const tower = $('position-tower');
  if (tower) {
    tower.innerHTML = `<div class="pt-header">${LANG==='ru'?'ПОЗИЦИИ':'POSITIONS'}</div>`;
    const leader = order[0];
    order.forEach((c, i) => {
      const pos = i + 1;
      const id = c.id || 'player';
      const startPos = (game._startPositions && game._startPositions[id]) || pos;
      const delta = startPos - pos;

      let deltaHtml = '<span class="pt-delta flat">—</span>';
      if (delta > 0) deltaHtml = `<span class="pt-delta up">▲ +${delta}</span>`;
      else if (delta < 0) deltaHtml = `<span class="pt-delta down">▼ ${delta}</span>`;

      const team = TEAMS.find(t2 => t2.id === c.teamId);
      const teamColor = team?.color || '#555';
      const name = c.isPlayer
        ? `${career.player.first.charAt(0)}. ${career.player.last.substring(0,3).toUpperCase()}`
        : (c.short || (c.last ? c.last.substring(0,3).toUpperCase() : '???'));
      const tyre = c.tyreType.label;

      let gapText = '—';
      if (i === 0) gapText = 'LEADER';
      else {
        const prev = order[i - 1];
        const gapDist = Math.hypot(c.x - prev.x, c.y - prev.y);
        if (gapDist > 200) {
          const lapDiff = (leader.lap - c.lap) + (trackProgress(leader.x, leader.y) - trackProgress(c.x, c.y)) / trackPath.length;
          gapText = '+' + Math.max(0, lapDiff * 1.5).toFixed(1) + 's';
        } else {
          gapText = '+' + (gapDist / 30).toFixed(1) + 's';
        }
      }

      const row = document.createElement('div');
      row.className = 'pt-row' + (c.isPlayer ? ' player' : '') + (c.dnf ? ' dnf' : '');
      row.innerHTML = `
        <div class="pt-pos">${pos}</div>
        <div class="pt-team-bar" style="background:${teamColor}"></div>
        <div class="pt-name">${name}</div>
        <div class="pt-delta-wrap">${deltaHtml}</div>
        <div class="pt-tyre ${tyre}">${tyre}</div>
        <div class="pt-gap">${gapText}</div>`;
      tower.appendChild(row);
    });
  }

  /* ===== ПРАВАЯ LIVE TIMING (с секторами) ===== */
  const tbl = $('lt-table'); if (!tbl) return;
  const N = trackPath.length;
  const bestSectors = [Infinity, Infinity, Infinity];
  for (const c of game.cars) {
    if (!c._sectorTimes) continue;
    for (let s = 0; s < 3; s++) {
      if (c._sectorTimes[s] != null && c._sectorTimes[s] < bestSectors[s]) bestSectors[s] = c._sectorTimes[s];
    }
  }

  tbl.innerHTML = `<tr><th>P</th><th>${LANG==='ru'?'Пилот':'Driver'}</th><th>${LANG==='ru'?'Ш':'T'}</th><th>S1</th><th>S2</th><th>S3</th></tr>`;
  order.forEach((c, i) => {
    const tr = document.createElement('tr');
    tr.dataset.carId = c.id || 'player';
    if (c.isPlayer) tr.classList.add('player');
    if (c.dnf) tr.classList.add('dnf');
    const name = c.isPlayer ? `${career.player.first} ${career.player.last}` : `${c.first.charAt(0)}. ${c.last}`;
    const tyre = c.tyreType.label;
    const sectors = (c._sectorTimes || []).map((tm, s) => {
      if (tm == null) return '<span style="color:#555">—</span>';
      let color = '#ffd24a';
      if (tm === bestSectors[s]) color = '#c070ff';
      else if (c._personalBest && tm === c._personalBest[s]) color = '#6bff6b';
      return `<span style="color:${color}">${(tm/1000).toFixed(2)}</span>`;
    }).join('</td><td>');
    tr.innerHTML = `
      <td class="lt-pos">${i + 1}</td>
      <td class="lt-name">${name}</td>
      <td><span class="lt-tyre ${tyre}">${tyre}</span></td>
      <td>${sectors || '—'}</td>`;
    tbl.appendChild(tr);
  });

  const wEl = $('lt-weather');
  if (wEl && game.weather) {
    const icons = { dry: '☀', damp: '🌦', wet: '🌧' };
    const names = { dry: {ru:'СУХО',en:'DRY'}, damp:{ru:'ВЛАЖНО',en:'DAMP'}, wet:{ru:'ДОЖДЬ',en:'WET'} };
    wEl.textContent = `${icons[game.weather.id]} ${names[game.weather.id][LANG]}`;
  }
}

/* TV-режим: клик по таблице */
document.addEventListener('click', e => {
  const tr = e.target.closest('#lt-table tr');
  if (!tr || !game._tvMode) return;
  const car = game.cars.find(c => c.id === tr.dataset.carId);
  if (car) game._tvTargetId = car.id;
});

/* ================== СОЦСЕТИ ================== */
function buildSocialFeed(raceData) {
  const feed = [];
  const playerName = `${career.player.first} ${career.player.last}`;
  const team = TEAMS.find(t2 => t2.id === career.player.teamId);
  const teamName = team ? team.name : '—';
  const vars = {
    player: playerName, team: teamName, track: raceData.raceName || 'GP',
    tire: game.player?.tyreType?.label || 'M',
    pitTime: raceData.pitTime || '0.0',
    rival: raceData.rivalName || (LANG==='ru'?'соперник':'rival'),
    pos: raceData.playerPos
  };
  const push = (type, key) => {
    const tpl = SOCIAL_TEMPLATES_V2[type]?.[key];
    if (!tpl) return;
    let text = tpl[LANG] || tpl.en;
    for (const [k, v] of Object.entries(vars)) text = text.split(`{${k}}`).join(v ?? '');
    const authors = SOCIAL_AUTHORS_V2[type] || [{ handle: '@anon', name: 'Anon' }];
    const author = authors[Math.floor(Math.random() * authors.length)];
    feed.push({ type, author, text });
  };
  if (raceData.playerDnf) { push('journalist','dnf'); push('fan','dnf'); push('critic','dnf'); }
  else if (raceData.playerPos === 1) { push('journalist','win'); push('fan','win'); push('critic','win'); }
  else if (raceData.playerPos <= 3) { push('journalist','podium'); push('fan','podium'); push('critic','podium'); }
  else if (raceData.playerPos <= 10) { push('journalist','points'); push('fan','points'); push('critic','points'); }
  else { push('journalist','midfield'); push('fan','midfield'); push('critic','midfield'); }
  if (raceData.slowPit) { push('fan','slowPit'); push('journalist','slowPit'); }
  if (raceData.overtakes > 0) push('fan','overtake');
  if (raceData.rainHappened) push('fan','rain');
  if (raceData.qualiFail) push('journalist','qualiFail');
  if (raceData.hardIncident) push('journalist','hardIncident');
  if (career.player.age >= 40) push('critic','ageOld');
  else if (career.player.age <= 20) push('critic','ageYoung');
  if (SETTINGS.hardMode) {
    if (raceData.playerDnf) push('toxic','spin');
    if (raceData.qualiFail) push('toxic','qualiFail');
    if (raceData.hardIncident) push('toxic','hardIncident');
    if (career.player.age >= 42) push('toxic','ageHate');
  }
  for (let i = feed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [feed[i], feed[j]] = [feed[j], feed[i]];
  }
  return feed.slice(0, 8);
}

function showSocialFeed(raceData, onOk) {
  showScreen('social-screen');
  $('social-title').textContent = LANG === 'ru'
    ? `Соцсети после ${raceData.raceName || 'гонки'}`
    : `Social Feed after ${raceData.raceName || 'the race'}`;
  const feedEl = $('social-feed'); feedEl.innerHTML = '';
  buildSocialFeed(raceData).forEach((post, i) => {
    const div = document.createElement('div');
    div.className = `social-post ${post.type}`;
    div.style.animationDelay = (i * 0.08) + 's';
    const initial = post.author.name.charAt(0).toUpperCase();
    const verified = post.author.verified ? '<span class="sp-verified"></span>' : '';
    const typeLabel = {
      journalist: LANG==='ru'?'журналист':'journalist',
      fan: LANG==='ru'?'фанат':'fan',
      critic: LANG==='ru'?'критик':'critic',
      toxic: LANG==='ru'?'хейтер':'hater'
    }[post.type] || post.type;
    div.innerHTML = `
      <div class="sp-head">
        <div class="sp-avatar">${initial}</div>
        <div><div class="sp-name">${post.author.name}${verified}</div>
          <div class="sp-handle">${post.author.handle} · ${typeLabel}</div></div>
      </div>
      <div class="sp-body">${post.text}</div>
      <div class="sp-footer">❤ ${Math.floor(Math.random()*900+100)} · 🔁 ${Math.floor(Math.random()*200+10)} · ${Math.floor(Math.random()*60)} мин</div>`;
    feedEl.appendChild(div);
  });
  $('btn-social-ok').onclick = onOk;
}

/* ================== ЗАЛ СЛАВЫ ================== */
function openHallOfFame() {
  showScreen('hall-of-fame');
  renderHofTab('legends');
  document.querySelectorAll('#hof-tabs .tab').forEach(b => {
    b.onclick = () => {
      document.querySelectorAll('#hof-tabs .tab').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      renderHofTab(b.dataset.tab);
    };
  });
}
$('btn-hof-back').onclick = () => showScreen('menu');

function renderHofTab(tab) {
  const el = $('hof-content'); if (!el) return;
  if (tab === 'legends') {
    const sorted = [...HALL_LEGENDS].sort((a, b) => b.titles - a.titles || b.wins - a.wins);
    el.innerHTML = `<div class="hof-legend" style="color:#ffd24a;border-bottom:2px solid #E10600">
      <div>#</div><div>${LANG==='ru'?'Пилот':'Driver'}</div><div>${LANG==='ru'?'Титулы':'Titles'}</div><div>${LANG==='ru'?'Победы':'Wins'}</div></div>`;
    sorted.forEach((l, i) => {
      el.innerHTML += `<div class="hof-legend"><div>${i + 1}</div>
        <div>${l.name} <span style="color:#888">(${l.years})</span></div>
        <div class="champ">${l.titles}</div><div>${l.wins}</div></div>`;
    });
  } else if (tab === 'timeline') {
    const custom = JSON.parse(localStorage.getItem(TIMELINE_KEY) || '[]');
    const all = [...CHAMPIONS_TIMELINE, ...custom];
    el.innerHTML = '';
    all.forEach(r => {
      el.innerHTML += `<div class="hof-timeline-row">
        <span class="year">${r.year}</span>
        <span style="flex:1;color:#fff">${r.driver}</span>
        <span style="color:#888">${r.team}</span>
        <span style="color:#ffd24a">${r.points} pts</span></div>`;
    });
  } else {
    const hof = JSON.parse(localStorage.getItem(HOF_KEY) || '[]');
    if (hof.length === 0) {
      el.innerHTML = `<p style="color:#888;text-align:center;padding:30px">${LANG==='ru'?'Пока нет завершённых карьер':'No finished careers yet'}</p>`;
      return;
    }
    el.innerHTML = '';
    hof.forEach(c => {
      el.innerHTML += `<div class="scenario-card" style="cursor:default;margin-bottom:10px">
        <div class="sc-name">${c.name} — ${c.rank}</div>
        <div class="sc-desc">${c.years} · ${c.teams}<br>
          ${LANG==='ru'?'Титулы':'Titles'}: ${c.titles} · ${LANG==='ru'?'Победы':'Wins'}: ${c.wins} ·
          ${LANG==='ru'?'Подиумы':'Podiums'}: ${c.podiums} · $${c.money}M</div></div>`;
    });
  }
}

function saveToHallOfFame(careerData) {
  const hof = JSON.parse(localStorage.getItem(HOF_KEY) || '[]');
  let rank = LANG === 'ru' ? 'Новичок' : 'Rookie';
  if (careerData.titles >= 7) rank = 'GOAT';
  else if (careerData.titles >= 3) rank = LANG === 'ru' ? 'Живая легенда' : 'Living legend';
  else if (careerData.titles >= 1) rank = LANG === 'ru' ? 'Чемпион мира' : 'World Champion';
  hof.push({ ...careerData, rank });
  localStorage.setItem(HOF_KEY, JSON.stringify(hof));
}

function appendSeasonToTimeline(season, driver, team, points) {
  const t2 = JSON.parse(localStorage.getItem(TIMELINE_KEY) || '[]');
  t2.push({ year: season, driver, team, points });
  localStorage.setItem(TIMELINE_KEY, JSON.stringify(t2));
}

/* ================== СЦЕНАРИИ ================== */
function openScenarios() {
  showScreen('scenarios');
  const wrap = $('scenario-list'); wrap.innerHTML = '';
  for (const id of Object.keys(SCENARIOS)) {
    const sc = SCENARIOS[id];
    const card = document.createElement('div');
    card.className = 'scenario-card';
    card.innerHTML = `<div class="sc-name">${sc.name[LANG] || sc.name.en}</div>
      <div class="sc-desc">${sc.desc[LANG] || sc.desc.en}</div>`;
    card.onclick = () => startScenario(id);
    wrap.appendChild(card);
  }
}
$('btn-scen-back').onclick = () => showScreen('menu');

/* ================== ГАРАЖ ================== */
function openGarage() {
  showScreen('garage');
  const p = career.player;
  $('garage-info').innerHTML = `
    <div>${LANG==='ru'?'Деньги':'Money'}: <b>$${(p.money||0).toFixed(1)}M</b></div>
    <div>Pace: ${p.pace} · Tire: ${p.tireManagement} · Focus: ${p.focus}</div>
    <div>${LANG==='ru'?'Возраст':'Age'}: ${p.age}</div>
    <div style="margin-top:8px;font-size:12px;color:#888">${LANG==='ru'?'Компоненты':'Components'}: ICE ${p.components?.ice ?? COMPONENTS_LIMIT.ice}/${COMPONENTS_LIMIT.ice} · GB ${p.components?.gearbox ?? COMPONENTS_LIMIT.gearbox}/${COMPONENTS_LIMIT.gearbox}</div>`;
  const btns = $('garage-buttons'); btns.innerHTML = '';
  const add = (label, cost, effect) => {
    const b = document.createElement('button');
    b.textContent = `${label} ($${cost}M)`;
    b.disabled = (p.money || 0) < cost;
    b.onclick = () => { p.money -= cost; effect(); saveGame(career); openGarage(); };
    btns.appendChild(b);
  };
  add(LANG==='ru'?'Симулятор (+1 Pace)':'Simulator (+1 Pace)', 5, () => p.pace = Math.min(99, p.pace + 1));
  add(LANG==='ru'?'Фитнес (+1 Focus)':'Fitness (+1 Focus)', 5, () => p.focus = Math.min(99, p.focus + 1));
  add(LANG==='ru'?'Шинный семинар (+1 Tire)':'Tyre Seminar (+1 Tire)', 5, () => p.tireManagement = Math.min(99, p.tireManagement + 1));
  if (p.age >= 38) {
    add(LANG==='ru'?'Замедлить старение':'Slow Aging', 10, () => p._fitnessLevel = (p._fitnessLevel || 0) + 1);
  }
  const spBtn = document.createElement('button');
  spBtn.textContent = t('sponsors');
  spBtn.onclick = openSponsors;
  btns.appendChild(spBtn);
}
$('btn-garage-back').onclick = () => showScreen('weekend');

/* ================== СПОНСОРЫ ================== */
function openSponsors() {
  showScreen('sponsors');
  const wrap = $('sponsor-list'); if (!wrap) return;
  wrap.innerHTML = '';
  SPONSORS.forEach(sp => {
    const card = document.createElement('div');
    card.className = 'scenario-card';
    card.innerHTML = `<div class="sc-name">${sp.name} — $${sp.bonus}M</div>
      <div class="sc-desc">${sp.desc[LANG] || sp.desc.en}</div>`;
    card.onclick = () => {
      career.player.sponsor = sp.id;
      saveGame(career);
      showScreen('weekend');
    };
    wrap.appendChild(card);
  });
}
$('btn-sponsors-back').onclick = () => showScreen('garage');

/* ================== ПРЕСС-КОНФЕРЕНЦИИ ================== */
function openPressConference(type, vars, onDone) {
  showScreen('press-conf');
  const conf = PRESS_CONF[type] || PRESS_CONF.win;
  const q = (conf.q[LANG] || conf.q.en).replace(/{rival}/g, vars.rival || 'rival');
  $('pc-question').textContent = q;
  const wrap = $('pc-answers'); wrap.innerHTML = '';
  conf.answers.forEach(a => {
    const b = document.createElement('button');
    b.textContent = a.text[LANG] || a.text.en;
    b.onclick = () => {
      career.player.trust = clamp((career.player.trust || 50) + a.trust, 0, 100);
      career.player.reputation = clamp((career.player.reputation || 50) + a.fans, 0, 100);
      if (a.rival > 0 && career.player.rivalId) {
        const rival = career.bots.find(x => x.id === career.player.rivalId);
        if (rival) rival.aggression = Math.min(99, rival.aggression + a.rival);
      }
      saveGame(career);
      onDone();
    };
    wrap.appendChild(b);
  });
}

/* ================== СОВЕТ FIA ================== */
function openFIACouncil() {
  showScreen('fia-council');
  const vars = {
    player: `${career.player.first} ${career.player.last}`,
    team: TEAMS.find(t => t.id === career.player.teamId)?.name || '—',
    track: TRACKS[career.trackId]?.name || '—'
  };
  if (typeof genFIA === 'function') {
    const dlg = genFIA(vars);
    $('fia-intro').textContent = dlg.intro;
    $('fia-body').textContent = dlg.body;
    $('fia-reaction').textContent = dlg.reaction;
    $('fia-outro').textContent = dlg.outro;
  }
  $('btn-fia-ok').onclick = () => {
    if (Math.random() < 0.5) {
      for (const tm of TEAMS) if (tm.tier === 1) tm.basePace = Math.max(90, tm.basePace - 1);
    } else {
      for (const tm of TEAMS) if (tm.tier >= 2) tm.basePace = Math.min(95, tm.basePace + 1);
    }
    saveGame(career);
    showScreen('weekend');
  };
}

/* ================== ТВ-РЕЖИМ ================== */
function buildTVControls() {
  let wrap = $('tv-controls');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'tv-controls';
    document.getElementById('game-wrap').appendChild(wrap);
  }
  wrap.innerHTML = '';
  [1, 2, 4].forEach(mul => {
    const b = document.createElement('button');
    b.textContent = mul + 'x';
    b.onclick = () => { game._timeMul = mul; };
    wrap.appendChild(b);
  });
}

/* ================== ШЛЕМ ================== */
function openHelmetEditor() {
  showScreen('helmet-editor');
  const p = career.player;
  const colors = ['#ff2828','#ffd24a','#4ec3ff','#6bff6b','#c070ff','#ff8000','#ffffff','#111111'];
  const wrap = $('helmet-options'); wrap.innerHTML = '';
  const makeRow = (label, key, current) => {
    const row = document.createElement('div');
    row.innerHTML = `<b>${label}</b><br>`;
    colors.forEach(c => {
      const sw = document.createElement('span');
      sw.style.cssText = `display:inline-block;width:30px;height:30px;background:${c};margin:3px;cursor:pointer;border-radius:50%;border:3px solid ${current===c?'#fff':'transparent'}`;
      sw.onclick = () => { p[key] = c; saveGame(career); openHelmetEditor(); };
      row.appendChild(sw);
    });
    wrap.appendChild(row);
  };
  makeRow(LANG==='ru'?'Основной':'Base', 'helmetColor', p.helmetColor || '#ffd24a');
  makeRow(LANG==='ru'?'Полоса':'Stripe', 'helmetStripe', p.helmetStripe || '#ff2828');
  $('btn-helmet-ok').onclick = () => showScreen('weekend');
}

/* ================== АВТОЗАПУСК ================== */
document.addEventListener('DOMContentLoaded', () => {
  fillNations();
  applyLang();
  renderMenu();
  showScreen('menu');
});
