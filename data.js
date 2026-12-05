/* =========================================================
   data.js — база данных игры
   24 трассы + 4 ретро, 11 команд, 22 пилота, Зал славы,
   спонсоры, сценарии, компоненты, шаблоны пресс-конференций
   ========================================================= */

/* ================== ЛОКАЛИЗАЦИЯ ================== */
const I18N = {
  ru: {
    newCareer: 'Новая карьера', continue: 'Продолжить', standings: 'Турнирные таблицы',
    createTitle: 'Создание пилота', firstName: 'Имя', lastName: 'Фамилия',
    nation: 'Национальность', age: 'Возраст', startCareer: 'Начать карьеру', back: 'Назад',
    lap: 'Круг', pos: 'Позиция', lastLap: 'Круг', bestLap: 'Лучший', speed: 'Скорость',
    kmh: 'км/ч', tyre: 'Шины', chooseTyres: 'Выбор шин', startRace: 'В гонку',
    drivers: 'Личный зачёт', teams: 'Кубок конструкторов', qualifying: 'Квалификация',
    race: 'Гонка', toMenu: 'В меню', resultsQ: 'Результаты квалификации',
    resultsR: 'Результаты гонки', weekend: 'Уик-энд', settings: 'Настройки',
    hardModeLabel: 'Жёсткий режим эфира / Цензура (18+)',
    hardModeSub: 'Токсичные критики в соцсетях, мат по радио (в стиле ***)',
    garage: 'Гараж и тренировки', regulation: 'Новый технический регламент FIA!',
    regulationSub: 'Рейтинги команд перемешаны. Рынок трансферов открыт.',
    penalty: 'Штраф', penaltyPoints: 'Штрафные баллы', ban: 'Бан на гонку',
    safetyCar: 'SAFETY CAR', sprint: 'Спринт', sprintPoints: 'Очки спринта',
    rival: 'Главный соперник', rivalIntro: 'У вас появился главный соперник',
    setup: 'Настройки болида', aero: 'Прижимная сила', suspension: 'Жёсткость подвески',
    brakeBias: 'Баланс тормозов', cameraTop: 'Камера: сверху', cameraCockpit: 'Камера: кокпит',
    pitMenu: 'Пит-стоп', selectTyre: 'Выберите шины', photoFinish: 'ФОТОФИНИШ',
    podium: 'ПОДИУМ', donuts: 'Крути пончики! (газ + руль)', scenario: 'Сценарии',
    scenarioWin: 'Сценарий пройден!', scenarioLose: 'Сценарий провален',
    medicalCar: 'MEDICAL CAR', redFlag: 'КРАСНЫЙ ФЛАГ', tvMode: 'TV Director',
    speedX: 'Скорость', hospital: 'Госпиталь',
    hospitalMsg: 'Вы в госпитале. Пропущено этапов: {n}',
    hof: 'Зал славы', replay: 'Повтор', sponsors: 'Спонсоры', pressConf: 'Пресс-конференция',
    components: 'Компоненты', ice: 'Двигатель', gearbox: 'КПП',
    wingChange: 'Замена крыла +6 сек', puncture: 'Прокол',
    trackEvolution: 'Эволюция трассы', multi21: 'Пропустить напарника',
    yes: 'Да', no: 'Нет', driverOfDay: 'Гонщик дня', combo: 'Комбо',
    tyres: {
      soft: { name: 'Soft', desc: 'Быстрые, изнашиваются за 2–3 круга' },
      medium: { name: 'Medium', desc: 'Баланс скорости и износа' },
      hard: { name: 'Hard', desc: 'Медленнее, но ходят долго' },
      inter: { name: 'Intermediate', desc: 'Для влажной трассы' }
    },
    nations: {
      ru: 'Россия', it: 'Италия', gb: 'Великобритания', de: 'Германия', es: 'Испания',
      fr: 'Франция', nl: 'Нидерланды', fi: 'Финляндия', br: 'Бразилия', jp: 'Япония',
      au: 'Австралия', mx: 'Мексика', ca: 'Канада', mc: 'Монако', th: 'Таиланд', cn: 'Китай'
    }
  },
  en: {
    newCareer: 'New Career', continue: 'Continue', standings: 'Standings',
    createTitle: 'Driver Creation', firstName: 'First name', lastName: 'Last name',
    nation: 'Nationality', age: 'Age', startCareer: 'Start Career', back: 'Back',
    lap: 'Lap', pos: 'Pos', lastLap: 'Lap', bestLap: 'Best', speed: 'Speed',
    kmh: 'km/h', tyre: 'Tyres', chooseTyres: 'Tyre Selection', startRace: 'Start Race',
    drivers: 'Drivers', teams: 'Constructors', qualifying: 'Qualifying',
    race: 'Race', toMenu: 'Menu', resultsQ: 'Qualifying Results',
    resultsR: 'Race Results', weekend: 'Weekend', settings: 'Settings',
    hardModeLabel: 'Hardcore Broadcast Mode / Censorship (18+)',
    hardModeSub: 'Toxic critics on social media, profanity on radio (broadcast-style ***)',
    garage: 'Garage & Training', regulation: 'New FIA Technical Regulations!',
    regulationSub: 'Team ratings shuffled. Transfer market opens.',
    penalty: 'Penalty', penaltyPoints: 'Penalty points', ban: 'Race ban',
    safetyCar: 'SAFETY CAR', sprint: 'Sprint', sprintPoints: 'Sprint points',
    rival: 'Main rival', rivalIntro: 'You have a new main rival',
    setup: 'Car Setup', aero: 'Aero', suspension: 'Suspension', brakeBias: 'Brake Bias',
    cameraTop: 'Camera: Top', cameraCockpit: 'Camera: Cockpit',
    pitMenu: 'Pit Stop', selectTyre: 'Select Tyres', photoFinish: 'PHOTO FINISH',
    podium: 'PODIUM', donuts: 'Do donuts! (throttle + steer)', scenario: 'Scenarios',
    scenarioWin: 'Scenario complete!', scenarioLose: 'Scenario failed',
    medicalCar: 'MEDICAL CAR', redFlag: 'RED FLAG', tvMode: 'TV Director',
    speedX: 'Speed', hospital: 'Hospital',
    hospitalMsg: 'In hospital. Races missed: {n}',
    hof: 'Hall of Fame', replay: 'Replay', sponsors: 'Sponsors', pressConf: 'Press Conference',
    components: 'Components', ice: 'Engine', gearbox: 'Gearbox',
    wingChange: 'Wing change +6 sec', puncture: 'Puncture',
    trackEvolution: 'Track evolution', multi21: 'Let teammate through',
    yes: 'Yes', no: 'No', driverOfDay: 'Driver of the Day', combo: 'Combo',
    tyres: {
      soft: { name: 'Soft', desc: 'Fast but wears in 2–3 laps' },
      medium: { name: 'Medium', desc: 'Balanced speed and wear' },
      hard: { name: 'Hard', desc: 'Slower but durable' },
      inter: { name: 'Intermediate', desc: 'For wet track' }
    },
    nations: {
      ru: 'Russia', it: 'Italy', gb: 'United Kingdom', de: 'Germany', es: 'Spain',
      fr: 'France', nl: 'Netherlands', fi: 'Finland', br: 'Brazil', jp: 'Japan',
      au: 'Australia', mx: 'Mexico', ca: 'Canada', mc: 'Monaco', th: 'Thailand', cn: 'China'
    }
  }
};

let LANG = 'ru';
function t(key) {
  const parts = key.split('.');
  let v = I18N[LANG];
  for (const p of parts) { if (!v) return key; v = v[p]; }
  return v ?? key;
}

/* ================== КОМАНДЫ (11) ================== */
const TEAMS = [
  { id: 'mclaren',     name: 'McLaren',      short: 'MCL', color: '#FF8000', tier: 1, basePace: 96 },
  { id: 'mercedes',    name: 'Mercedes',     short: 'MER', color: '#00D2BE', tier: 1, basePace: 97 },
  { id: 'ferrari',     name: 'Ferrari',      short: 'FER', color: '#E80020', tier: 1, basePace: 95 },
  { id: 'redbull',     name: 'Red Bull',     short: 'RBR', color: '#3671C6', tier: 1, basePace: 98 },
  { id: 'racingbulls', name: 'Racing Bulls', short: 'RB',  color: '#6692FF', tier: 2, basePace: 85 },
  { id: 'williams',    name: 'Williams',     short: 'WIL', color: '#64C4FF', tier: 2, basePace: 87 },
  { id: 'alpine',      name: 'Alpine',       short: 'ALP', color: '#0093CC', tier: 2, basePace: 85 },
  { id: 'aston',       name: 'Aston Martin', short: 'AMR', color: '#229971', tier: 2, basePace: 86 },
  { id: 'haas',        name: 'Haas',         short: 'HAS', color: '#B6BABD', tier: 3, basePace: 83 },
  { id: 'audi',        name: 'Audi',         short: 'AUD', color: '#F50537', tier: 3, basePace: 83 },
  { id: 'cadillac',    name: 'Cadillac',     short: 'CAD', color: '#D4AF37', tier: 3, basePace: 82 }
];

/* ================== ПИЛОТЫ (22) ================== */
const DRIVERS = [
  { id: 'nor', name: 'Lando Norris',      short: 'NOR', teamId: 'mclaren',     nation: 'gb', number: 1,  pace: 96, aggression: 82, style: 'calculator' },
  { id: 'pia', name: 'Oscar Piastri',     short: 'PIA', teamId: 'mclaren',     nation: 'au', number: 81, pace: 94, aggression: 85, style: 'calculator' },
  { id: 'ant', name: 'Kimi Antonelli',    short: 'ANT', teamId: 'mercedes',    nation: 'it', number: 12, pace: 97, aggression: 92, style: 'predator' },
  { id: 'rus', name: 'George Russell',    short: 'RUS', teamId: 'mercedes',    nation: 'gb', number: 63, pace: 94, aggression: 84, style: 'calculator' },
  { id: 'lec', name: 'Charles Leclerc',   short: 'LEC', teamId: 'ferrari',     nation: 'mc', number: 16, pace: 95, aggression: 88, style: 'predator' },
  { id: 'ham', name: 'Lewis Hamilton',    short: 'HAM', teamId: 'ferrari',     nation: 'gb', number: 44, pace: 95, aggression: 80, style: 'calculator' },
  { id: 'ver', name: 'Max Verstappen',    short: 'VER', teamId: 'redbull',     nation: 'nl', number: 3,  pace: 98, aggression: 97, style: 'predator' },
  { id: 'had', name: 'Isack Hadjar',      short: 'HAD', teamId: 'redbull',     nation: 'fr', number: 6,  pace: 88, aggression: 91, style: 'predator' },
  { id: 'law', name: 'Liam Lawson',       short: 'LAW', teamId: 'racingbulls', nation: 'nz', number: 30, pace: 85, aggression: 90, style: 'defender' },
  { id: 'lin', name: 'Arvid Lindblad',    short: 'LIN', teamId: 'racingbulls', nation: 'gb', number: 41, pace: 83, aggression: 89, style: 'rookie' },
  { id: 'sai', name: 'Carlos Sainz',      short: 'SAI', teamId: 'williams',    nation: 'es', number: 55, pace: 87, aggression: 78, style: 'defender' },
  { id: 'alb', name: 'Alex Albon',        short: 'ALB', teamId: 'williams',    nation: 'th', number: 23, pace: 84, aggression: 75, style: 'defender' },
  { id: 'gas', name: 'Pierre Gasly',      short: 'GAS', teamId: 'alpine',      nation: 'fr', number: 10, pace: 85, aggression: 83, style: 'calculator' },
  { id: 'col', name: 'Franco Colapinto',  short: 'COL', teamId: 'alpine',      nation: 'ar', number: 43, pace: 83, aggression: 87, style: 'predator' },
  { id: 'alo', name: 'Fernando Alonso',   short: 'ALO', teamId: 'aston',       nation: 'es', number: 14, pace: 86, aggression: 86, style: 'defender' },
  { id: 'str', name: 'Lance Stroll',      short: 'STR', teamId: 'aston',       nation: 'ca', number: 18, pace: 78, aggression: 88, style: 'rookie' },
  { id: 'bea', name: 'Oliver Bearman',    short: 'BEA', teamId: 'haas',        nation: 'gb', number: 87, pace: 83, aggression: 86, style: 'rookie' },
  { id: 'oco', name: 'Esteban Ocon',      short: 'OCO', teamId: 'haas',        nation: 'fr', number: 31, pace: 82, aggression: 93, style: 'defender' },
  { id: 'hul', name: 'Nico Hulkenberg',   short: 'HUL', teamId: 'audi',        nation: 'de', number: 27, pace: 83, aggression: 76, style: 'calculator' },
  { id: 'bor', name: 'Gabriel Bortoleto', short: 'BOR', teamId: 'audi',        nation: 'br', number: 5,  pace: 81, aggression: 80, style: 'rookie' },
  { id: 'per', name: 'Sergio Perez',      short: 'PER', teamId: 'cadillac',    nation: 'mx', number: 11, pace: 82, aggression: 84, style: 'defender' },
  { id: 'bot', name: 'Valtteri Bottas',   short: 'BOT', teamId: 'cadillac',    nation: 'fi', number: 77, pace: 81, aggression: 74, style: 'calculator' }
];

const DRIVER_AGE_2027 = {
  alo: 45, ham: 42, hul: 39, bot: 37, per: 37, ver: 29, lec: 29, sai: 32, gas: 31,
  alb: 30, rus: 29, nor: 27, oco: 30, str: 28, pia: 26, law: 25, col: 24, bea: 21,
  bor: 22, ant: 20, had: 22, lin: 19
};

const TEAM_TARGETS = {
  mclaren: 1, mercedes: 2, ferrari: 3, redbull: 4, racingbulls: 5, williams: 6,
  alpine: 7, aston: 8, haas: 9, audi: 10, cadillac: 11
};
const TIER_SALARY = { 1: 25, 2: 10, 3: 2 };

/* ================== ТРАССЫ (24 + 4 ретро) ================== */
const TRACKS = {
  bahrain: {
    id: 'bahrain', name: 'Bahrain', name_ru: 'Бахрейн', country: 'bh',
    laps: 57, width: 90, gravelWidth: 30, tireWearMultiplier: 1.5, rainChance: 5, overtakeDifficulty: 2,
    waypoints: [
      {x:280,y:120},{x:520,y:120},{x:620,y:130},{x:680,y:160},{x:700,y:210},
      {x:680,y:260},{x:640,y:280},{x:600,y:270},{x:580,y:230},{x:540,y:210},
      {x:480,y:230},{x:420,y:280},{x:340,y:320},{x:280,y:340},{x:220,y:360},
      {x:180,y:400},{x:160,y:450},{x:200,y:490},{x:280,y:500},{x:360,y:480},
      {x:400,y:440},{x:420,y:380},{x:400,y:320},{x:360,y:260},{x:320,y:200},{x:280,y:160}
    ]
  },
  jeddah: {
    id: 'jeddah', name: 'Jeddah', name_ru: 'Джидда', country: 'sa',
    laps: 50, width: 75, gravelWidth: 18, tireWearMultiplier: 0.9, rainChance: 5, overtakeDifficulty: 3,
    waypoints: [
      {x:200,y:100},{x:600,y:100},{x:720,y:140},{x:740,y:200},{x:700,y:240},
      {x:640,y:230},{x:600,y:180},{x:560,y:200},{x:600,y:280},{x:680,y:340},
      {x:740,y:400},{x:720,y:470},{x:640,y:500},{x:540,y:490},{x:480,y:440},
      {x:440,y:380},{x:380,y:360},{x:300,y:400},{x:220,y:440},{x:160,y:400},
      {x:150,y:320},{x:180,y:260},{x:200,y:200},{x:180,y:140}
    ]
  },
  melbourne: {
    id: 'melbourne', name: 'Melbourne', name_ru: 'Мельбурн', country: 'au',
    laps: 58, width: 82, gravelWidth: 22, tireWearMultiplier: 1.0, rainChance: 25, overtakeDifficulty: 2,
    waypoints: [
      {x:300,y:140},{x:480,y:140},{x:560,y:160},{x:600,y:200},{x:580,y:250},
      {x:520,y:270},{x:480,y:240},{x:460,y:290},{x:500,y:340},{x:560,y:380},
      {x:580,y:430},{x:520,y:470},{x:420,y:480},{x:320,y:460},{x:240,y:420},
      {x:200,y:360},{x:220,y:300},{x:280,y:270},{x:320,y:230},{x:300,y:180}
    ]
  },
  suzuka: {
    id: 'suzuka', name: 'Suzuka', name_ru: 'Сузука', country: 'jp',
    laps: 53, width: 80, gravelWidth: 22, tireWearMultiplier: 1.4, rainChance: 45, overtakeDifficulty: 4,
    waypoints: [
      {x:480,y:100},{x:560,y:110},{x:600,y:150},{x:580,y:200},{x:540,y:220},
      {x:500,y:200},{x:480,y:180},{x:460,y:220},{x:440,y:270},{x:400,y:290},
      {x:340,y:280},{x:300,y:250},{x:280,y:200},{x:300,y:150},{x:340,y:130},
      {x:380,y:150},{x:400,y:190},{x:420,y:230},{x:440,y:280},{x:460,y:330},
      {x:500,y:370},{x:540,y:390},{x:560,y:430},{x:520,y:480},{x:440,y:500},
      {x:360,y:480},{x:300,y:440},{x:260,y:380},{x:240,y:320},{x:260,y:260},
      {x:300,y:230},{x:340,y:250},{x:360,y:290},{x:380,y:330},{x:400,y:370},
      {x:440,y:400},{x:480,y:410},{x:500,y:370},{x:480,y:330},{x:460,y:290},
      {x:440,y:240},{x:460,y:200}
    ]
  },
  shanghai: {
    id: 'shanghai', name: 'Shanghai', name_ru: 'Шанхай', country: 'cn',
    laps: 56, width: 88, gravelWidth: 26, tireWearMultiplier: 1.3, rainChance: 35, overtakeDifficulty: 2,
    waypoints: [
      {x:260,y:180},{x:400,y:130},{x:520,y:140},{x:600,y:180},{x:620,y:240},
      {x:600,y:280},{x:540,y:270},{x:500,y:240},{x:460,y:240},{x:440,y:280},
      {x:460,y:340},{x:520,y:400},{x:600,y:440},{x:680,y:470},{x:720,y:430},
      {x:700,y:370},{x:640,y:320},{x:560,y:290},{x:480,y:300},{x:400,y:320},
      {x:320,y:360},{x:260,y:400},{x:220,y:420},{x:180,y:380},{x:180,y:320},
      {x:220,y:270},{x:240,y:220}
    ]
  },
  miami: {
    id: 'miami', name: 'Miami', name_ru: 'Майами', country: 'us',
    laps: 57, width: 86, gravelWidth: 24, tireWearMultiplier: 1.0, rainChance: 30, overtakeDifficulty: 2,
    waypoints: [
      {x:280,y:160},{x:440,y:120},{x:580,y:140},{x:660,y:180},{x:700,y:230},
      {x:680,y:290},{x:620,y:320},{x:540,y:300},{x:480,y:280},{x:420,y:300},
      {x:380,y:340},{x:360,y:400},{x:380,y:450},{x:440,y:470},{x:520,y:450},
      {x:580,y:420},{x:620,y:380},{x:640,y:330},{x:600,y:370},{x:520,y:400},
      {x:440,y:420},{x:360,y:410},{x:300,y:380},{x:240,y:340},{x:200,y:280},
      {x:200,y:220},{x:240,y:180}
    ]
  },
  montreal: {
    id: 'montreal', name: 'Montreal', name_ru: 'Монреаль', country: 'ca',
    laps: 70, width: 82, gravelWidth: 22, tireWearMultiplier: 0.9, rainChance: 40, overtakeDifficulty: 2,
    waypoints: [
      {x:200,y:200},{x:600,y:200},{x:700,y:220},{x:720,y:270},{x:700,y:320},
      {x:640,y:340},{x:580,y:320},{x:540,y:340},{x:520,y:400},{x:560,y:450},
      {x:640,y:470},{x:700,y:440},{x:720,y:380},{x:700,y:380},{x:640,y:400},
      {x:580,y:420},{x:520,y:440},{x:440,y:440},{x:360,y:420},{x:300,y:380},
      {x:260,y:320},{x:240,y:260},{x:220,y:220}
    ]
  },
  monaco: {
    id: 'monaco', name: 'Monaco', name_ru: 'Монако', country: 'mc',
    laps: 78, width: 68, gravelWidth: 0, tireWearMultiplier: 0.6, rainChance: 20, overtakeDifficulty: 5,
    waypoints: [
      {x:300,y:200},{x:400,y:180},{x:460,y:180},{x:500,y:200},{x:520,y:240},
      {x:560,y:240},{x:600,y:220},{x:640,y:240},{x:660,y:280},{x:640,y:320},
      {x:600,y:340},{x:560,y:320},{x:540,y:340},{x:520,y:400},{x:500,y:440},
      {x:440,y:460},{x:380,y:460},{x:320,y:440},{x:280,y:400},{x:260,y:340},
      {x:240,y:280},{x:240,y:240},{x:280,y:220}
    ]
  },
  barcelona: {
    id: 'barcelona', name: 'Barcelona', name_ru: 'Барселона', country: 'es',
    laps: 66, width: 88, gravelWidth: 28, tireWearMultiplier: 1.4, rainChance: 15, overtakeDifficulty: 4,
    waypoints: [
      {x:260,y:180},{x:420,y:140},{x:520,y:140},{x:600,y:180},{x:620,y:240},
      {x:600,y:290},{x:540,y:290},{x:520,y:250},{x:540,y:210},{x:500,y:200},
      {x:440,y:220},{x:380,y:260},{x:320,y:320},{x:280,y:380},{x:260,y:440},
      {x:280,y:480},{x:340,y:480},{x:420,y:460},{x:500,y:440},{x:560,y:440},
      {x:600,y:460},{x:620,y:490},{x:580,y:510},{x:500,y:510},{x:400,y:500},
      {x:320,y:480},{x:260,y:440},{x:220,y:380},{x:200,y:320},{x:200,y:240}
    ]
  },
  austria: {
    id: 'austria', name: 'Spielberg', name_ru: 'Ред Булл Ринг', country: 'at',
    laps: 71, width: 86, gravelWidth: 28, tireWearMultiplier: 1.1, rainChance: 35, overtakeDifficulty: 2,
    waypoints: [
      {x:280,y:140},{x:480,y:140},{x:600,y:160},{x:660,y:200},{x:660,y:260},
      {x:620,y:300},{x:560,y:300},{x:520,y:280},{x:480,y:300},{x:460,y:340},
      {x:440,y:400},{x:420,y:440},{x:380,y:460},{x:320,y:460},{x:260,y:440},
      {x:220,y:400},{x:200,y:340},{x:200,y:280},{x:220,y:220},{x:240,y:180}
    ]
  },
  silverstone: {
    id: 'silverstone', name: 'Silverstone', name_ru: 'Сильверстоун', country: 'gb',
    laps: 52, width: 92, gravelWidth: 30, tireWearMultiplier: 1.3, rainChance: 55, overtakeDifficulty: 3,
    waypoints: [
      {x:240,y:180},{x:380,y:140},{x:480,y:140},{x:560,y:160},{x:600,y:200},
      {x:600,y:250},{x:560,y:280},{x:520,y:270},{x:500,y:240},{x:480,y:240},
      {x:440,y:260},{x:400,y:300},{x:360,y:350},{x:340,y:400},{x:320,y:450},
      {x:280,y:470},{x:220,y:460},{x:180,y:420},{x:160,y:360},{x:160,y:300},
      {x:180,y:240},{x:200,y:200}
    ]
  },
  spa: {
    id: 'spa', name: 'Spa-Francorchamps', name_ru: 'Спа-Франкоршам', country: 'be',
    laps: 44, width: 90, gravelWidth: 32, tireWearMultiplier: 1.1, rainChance: 65, overtakeDifficulty: 2,
    waypoints: [
      {x:200,y:180},{x:240,y:160},{x:280,y:180},{x:300,y:220},{x:280,y:260},
      {x:240,y:280},{x:220,y:320},{x:240,y:360},{x:300,y:380},{x:380,y:360},
      {x:440,y:340},{x:480,y:320},{x:520,y:280},{x:560,y:240},{x:600,y:220},
      {x:660,y:220},{x:720,y:240},{x:740,y:280},{x:720,y:340},{x:680,y:380},
      {x:620,y:400},{x:560,y:420},{x:500,y:440},{x:440,y:460},{x:380,y:470},
      {x:300,y:460},{x:240,y:440},{x:200,y:400},{x:180,y:340},{x:160,y:280},{x:160,y:220}
    ]
  },
  hungary: {
    id: 'hungary', name: 'Hungaroring', name_ru: 'Хунгароринг', country: 'hu',
    laps: 70, width: 78, gravelWidth: 24, tireWearMultiplier: 0.9, rainChance: 25, overtakeDifficulty: 4,
    waypoints: [
      {x:280,y:200},{x:400,y:160},{x:500,y:180},{x:560,y:220},{x:560,y:280},
      {x:540,y:320},{x:500,y:340},{x:460,y:320},{x:440,y:340},{x:420,y:400},
      {x:380,y:440},{x:320,y:460},{x:260,y:440},{x:220,y:400},{x:200,y:340},
      {x:200,y:280},{x:220,y:240},{x:240,y:220}
    ]
  },
  zandvoort: {
    id: 'zandvoort', name: 'Zandvoort', name_ru: 'Зандворт', country: 'nl',
    laps: 72, width: 76, gravelWidth: 20, tireWearMultiplier: 1.2, rainChance: 45, overtakeDifficulty: 4,
    waypoints: [
      {x:280,y:160},{x:440,y:160},{x:540,y:180},{x:580,y:220},{x:580,y:280},
      {x:540,y:300},{x:500,y:290},{x:480,y:260},{x:460,y:280},{x:440,y:340},
      {x:420,y:400},{x:380,y:440},{x:320,y:460},{x:260,y:440},{x:220,y:400},
      {x:200,y:340},{x:200,y:280},{x:220,y:220},{x:240,y:180}
    ]
  },
  monza: {
    id: 'monza', name: 'Monza', name_ru: 'Монца', country: 'it',
    laps: 53, width: 94, gravelWidth: 30, tireWearMultiplier: 0.7, rainChance: 20, overtakeDifficulty: 1,
    waypoints: [
      {x:160,y:220},{x:200,y:180},{x:260,y:180},{x:300,y:220},{x:320,y:260},
      {x:340,y:280},{x:400,y:280},{x:440,y:260},{x:480,y:240},{x:560,y:240},
      {x:640,y:240},{x:720,y:220},{x:760,y:220},{x:780,y:260},{x:760,y:320},
      {x:720,y:360},{x:680,y:380},{x:640,y:360},{x:600,y:340},{x:560,y:360},
      {x:520,y:400},{x:500,y:440},{x:480,y:460},{x:440,y:460},{x:380,y:440},
      {x:320,y:420},{x:280,y:400},{x:240,y:380},{x:200,y:340},{x:180,y:300},{x:160,y:260}
    ]
  },
  madrid: {
    id: 'madrid', name: 'Madrid', name_ru: 'Мадрид', country: 'es',
    laps: 57, width: 78, gravelWidth: 15, tireWearMultiplier: 1.0, rainChance: 15, overtakeDifficulty: 3,
    waypoints: [
      {x:300,y:180},{x:460,y:160},{x:580,y:180},{x:640,y:220},{x:660,y:280},
      {x:620,y:320},{x:560,y:320},{x:520,y:300},{x:500,y:340},{x:500,y:400},
      {x:480,y:440},{x:420,y:460},{x:340,y:460},{x:280,y:440},{x:240,y:400},
      {x:240,y:340},{x:260,y:280},{x:240,y:240},{x:260,y:200}
    ]
  },
  baku: {
    id: 'baku', name: 'Baku', name_ru: 'Баку', country: 'az',
    laps: 51, width: 76, gravelWidth: 12, tireWearMultiplier: 0.8, rainChance: 10, overtakeDifficulty: 1,
    waypoints: [
      {x:120,y:200},{x:300,y:180},{x:460,y:180},{x:560,y:200},{x:620,y:240},
      {x:660,y:280},{x:680,y:320},{x:660,y:360},{x:620,y:380},{x:580,y:360},
      {x:560,y:320},{x:540,y:300},{x:520,y:340},{x:500,y:400},{x:460,y:440},
      {x:400,y:460},{x:340,y:460},{x:300,y:420},{x:280,y:360},{x:260,y:340},
      {x:240,y:380},{x:200,y:420},{x:160,y:400},{x:140,y:340},{x:120,y:280}
    ]
  },
  singapore: {
    id: 'singapore', name: 'Singapore', name_ru: 'Сингапур', country: 'sg',
    laps: 62, width: 74, gravelWidth: 10, tireWearMultiplier: 1.2, rainChance: 35, overtakeDifficulty: 5,
    waypoints: [
      {x:300,y:180},{x:420,y:160},{x:520,y:180},{x:560,y:220},{x:540,y:260},
      {x:500,y:280},{x:480,y:260},{x:460,y:300},{x:480,y:360},{x:520,y:400},
      {x:560,y:420},{x:600,y:400},{x:600,y:360},{x:560,y:340},{x:520,y:360},
      {x:480,y:400},{x:440,y:440},{x:380,y:460},{x:320,y:460},{x:260,y:440},
      {x:220,y:400},{x:200,y:340},{x:220,y:280},{x:260,y:240},{x:280,y:200}
    ]
  },
  austin: {
    id: 'austin', name: 'Austin', name_ru: 'Остин', country: 'us',
    laps: 56, width: 88, gravelWidth: 28, tireWearMultiplier: 1.3, rainChance: 20, overtakeDifficulty: 3,
    waypoints: [
      {x:260,y:180},{x:380,y:140},{x:480,y:140},{x:560,y:180},{x:600,y:220},
      {x:580,y:260},{x:540,y:260},{x:520,y:240},{x:500,y:280},{x:520,y:340},
      {x:560,y:380},{x:600,y:400},{x:640,y:380},{x:660,y:340},{x:640,y:300},
      {x:600,y:320},{x:560,y:340},{x:520,y:380},{x:480,y:420},{x:440,y:460},
      {x:380,y:480},{x:320,y:460},{x:280,y:420},{x:260,y:380},{x:240,y:340},
      {x:220,y:280},{x:220,y:220},{x:240,y:200}
    ]
  },
  mexico: {
    id: 'mexico', name: 'Mexico City', name_ru: 'Мехико', country: 'mx',
    laps: 71, width: 86, gravelWidth: 26, tireWearMultiplier: 0.9, rainChance: 15, overtakeDifficulty: 2,
    waypoints: [
      {x:200,y:200},{x:400,y:160},{x:520,y:160},{x:600,y:200},{x:620,y:260},
      {x:600,y:300},{x:560,y:300},{x:540,y:280},{x:520,y:320},{x:520,y:400},
      {x:500,y:440},{x:440,y:460},{x:360,y:460},{x:300,y:440},{x:260,y:400},
      {x:240,y:340},{x:260,y:280},{x:240,y:240},{x:220,y:220}
    ]
  },
  brazil: {
    id: 'brazil', name: 'São Paulo', name_ru: 'Интерлагос', country: 'br',
    laps: 71, width: 82, gravelWidth: 24, tireWearMultiplier: 1.0, rainChance: 60, overtakeDifficulty: 2,
    waypoints: [
      {x:240,y:200},{x:400,y:160},{x:520,y:180},{x:580,y:220},{x:600,y:280},
      {x:580,y:340},{x:540,y:360},{x:500,y:340},{x:480,y:320},{x:460,y:360},
      {x:440,y:420},{x:400,y:460},{x:340,y:480},{x:280,y:460},{x:240,y:420},
      {x:200,y:380},{x:180,y:320},{x:180,y:280},{x:200,y:240}
    ]
  },
  lasvegas: {
    id: 'lasvegas', name: 'Las Vegas', name_ru: 'Лас-Вегас', country: 'us',
    laps: 50, width: 80, gravelWidth: 12, tireWearMultiplier: 0.7, rainChance: 5, overtakeDifficulty: 1,
    waypoints: [
      {x:120,y:240},{x:300,y:200},{x:460,y:200},{x:560,y:220},{x:620,y:260},
      {x:660,y:300},{x:680,y:340},{x:660,y:380},{x:600,y:400},{x:540,y:380},
      {x:500,y:360},{x:480,y:400},{x:460,y:440},{x:400,y:460},{x:340,y:440},
      {x:300,y:400},{x:280,y:360},{x:260,y:380},{x:220,y:400},{x:180,y:380},
      {x:160,y:340},{x:160,y:280}
    ]
  },
  qatar: {
    id: 'qatar', name: 'Lusail', name_ru: 'Лусаил', country: 'qa',
    laps: 57, width: 90, gravelWidth: 32, tireWearMultiplier: 1.6, rainChance: 0, overtakeDifficulty: 2,
    waypoints: [
      {x:240,y:180},{x:400,y:140},{x:520,y:140},{x:620,y:180},{x:660,y:220},
      {x:680,y:280},{x:660,y:340},{x:620,y:380},{x:580,y:360},{x:560,y:320},
      {x:540,y:340},{x:520,y:400},{x:480,y:440},{x:420,y:460},{x:340,y:460},
      {x:280,y:440},{x:240,y:400},{x:220,y:340},{x:220,y:280},{x:240,y:220}
    ]
  },
  abudhabi: {
    id: 'abudhabi', name: 'Yas Marina', name_ru: 'Абу-Даби', country: 'ae',
    laps: 58, width: 88, gravelWidth: 26, tireWearMultiplier: 1.0, rainChance: 0, overtakeDifficulty: 2,
    waypoints: [
      {x:260,y:180},{x:400,y:140},{x:520,y:160},{x:600,y:200},{x:620,y:260},
      {x:600,y:300},{x:560,y:300},{x:540,y:280},{x:520,y:320},{x:540,y:380},
      {x:580,y:420},{x:640,y:440},{x:700,y:420},{x:720,y:380},{x:700,y:340},
      {x:660,y:360},{x:620,y:380},{x:580,y:400},{x:540,y:440},{x:480,y:460},
      {x:420,y:460},{x:360,y:440},{x:300,y:420},{x:260,y:380},{x:240,y:340},
      {x:240,y:280},{x:260,y:220}
    ]
  },
  /* ===== 4 ретро-трассы (с 2028, 25% шанс) ===== */
  hockenheim: {
    id: 'hockenheim', name: 'Hockenheimring', name_ru: 'Хоккенхаймринг', country: 'de',
    laps: 67, width: 84, gravelWidth: 26, tireWearMultiplier: 1.1, rainChance: 30, overtakeDifficulty: 2,
    retro: true,
    waypoints: [
      {x:280,y:160},{x:440,y:160},{x:540,y:180},{x:580,y:220},{x:580,y:280},
      {x:540,y:300},{x:500,y:290},{x:480,y:260},{x:460,y:280},{x:440,y:340},
      {x:420,y:400},{x:380,y:440},{x:320,y:460},{x:260,y:440},{x:220,y:400},
      {x:200,y:340},{x:200,y:280},{x:220,y:220},{x:240,y:180}
    ]
  },
  sepang: {
    id: 'sepang', name: 'Sepang', name_ru: 'Сепанг', country: 'my',
    laps: 56, width: 88, gravelWidth: 30, tireWearMultiplier: 1.3, rainChance: 55, overtakeDifficulty: 3,
    retro: true,
    waypoints: [
      {x:240,y:200},{x:400,y:160},{x:520,y:180},{x:580,y:220},{x:600,y:280},
      {x:580,y:340},{x:540,y:360},{x:500,y:340},{x:480,y:320},{x:460,y:360},
      {x:440,y:420},{x:400,y:460},{x:340,y:480},{x:280,y:460},{x:240,y:420},
      {x:200,y:380},{x:180,y:320},{x:180,y:280},{x:200,y:240}
    ]
  },
  istanbul: {
    id: 'istanbul', name: 'Istanbul Park', name_ru: 'Истанбул-Парк', country: 'tr',
    laps: 58, width: 86, gravelWidth: 26, tireWearMultiplier: 1.2, rainChance: 25, overtakeDifficulty: 3,
    retro: true,
    waypoints: [
      {x:260,y:180},{x:420,y:140},{x:540,y:160},{x:600,y:200},{x:620,y:260},
      {x:600,y:300},{x:560,y:300},{x:540,y:280},{x:520,y:320},{x:540,y:380},
      {x:580,y:420},{x:640,y:440},{x:700,y:420},{x:720,y:380},{x:700,y:340},
      {x:660,y:360},{x:620,y:380},{x:580,y:400},{x:540,y:440},{x:480,y:460},
      {x:420,y:460},{x:360,y:440},{x:300,y:420},{x:260,y:380},{x:240,y:340},
      {x:240,y:280},{x:260,y:220}
    ]
  },
  nurburgring: {
    id: 'nurburgring', name: 'Nürburgring', name_ru: 'Нюрбургринг', country: 'de',
    laps: 60, width: 82, gravelWidth: 24, tireWearMultiplier: 1.0, rainChance: 45, overtakeDifficulty: 4,
    retro: true,
    waypoints: [
      {x:280,y:200},{x:400,y:160},{x:500,y:180},{x:560,y:220},{x:560,y:280},
      {x:540,y:320},{x:500,y:340},{x:460,y:320},{x:440,y:340},{x:420,y:400},
      {x:380,y:440},{x:320,y:460},{x:260,y:440},{x:220,y:400},{x:200,y:340},
      {x:200,y:280},{x:220,y:240},{x:240,y:220}
    ]
  }
};

const SEASON_CALENDAR = [
  'melbourne','shanghai','suzuka','bahrain','jeddah','miami','montreal','monaco',
  'barcelona','austria','silverstone','spa','hungary','zandvoort','monza','madrid',
  'baku','singapore','austin','mexico','brazil','lasvegas','qatar','abudhabi'
];
const RETRO_TRACKS = ['hockenheim', 'sepang', 'istanbul', 'nurburgring'];
const SPRINT_TRACKS = ['shanghai', 'miami', 'spa', 'austin', 'brazil', 'qatar'];
const SPRINT_POINTS = [8, 7, 6, 5, 4, 3, 2, 1];
const SPRINT_LAPS = 4;

/* ================== ШИНЫ, ОЧКИ, ПОГОДА ================== */
const TYRE_TYPES = {
  soft:   { key: 'soft',   grip: 1.00, wearRate: 1.00, maxSpeedMul: 1.00, color: '#e01010', label: 'S' },
  medium: { key: 'medium', grip: 0.97, wearRate: 0.65, maxSpeedMul: 0.99, color: '#e8b800', label: 'M' },
  hard:   { key: 'hard',   grip: 0.94, wearRate: 0.40, maxSpeedMul: 0.98, color: '#eeeeee', label: 'H' },
  inter:  { key: 'inter',  grip: 0.88, wearRate: 0.55, maxSpeedMul: 0.95, color: '#00a000', label: 'I' }
};
const POINTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
const WEATHER = {
  dry:  { id: 'dry',  name: { ru: 'Сухо',   en: 'Dry' },  gripMul: 1.00 },
  damp: { id: 'damp', name: { ru: 'Влажно', en: 'Damp' }, gripMul: 0.92 },
  wet:  { id: 'wet',  name: { ru: 'Дождь',  en: 'Wet' },  gripMul: 0.82 }
};
const WEATHER_TRANSITIONS = {
  dry:  { stay: 0.92, to: { damp: 0.08 } },
  damp: { stay: 0.78, to: { dry: 0.12, wet: 0.10 } },
  wet:  { stay: 0.72, to: { damp: 0.28 } }
};

/* ================== НАСТРОЙКИ БОЛИДА ================== */
const CAR_SETUP_DEFAULTS = { aero: 50, suspension: 50, brakeBias: 50 };
const CAR_SETUP_RANGE = { aero: [0, 100], suspension: [0, 100], brakeBias: [0, 100] };

/* ================== КОМПОНЕНТЫ (Пакет А) ================== */
const COMPONENTS_LIMIT = { ice: 3, gearbox: 4 };
const COMPONENTS_PENALTY = { positions: 10 };
const COMPONENT_WEAR_FROM_ERS = 0.004;   // за 1 активацию ERS

/* ================== TRACK EVOLUTION ================== */
const TRACK_EVOLUTION = { qualiBoost: 0.06, window: 0.75 };

/* ================== TEAM ORDERS (Multi-21) ================== */
const TEAM_ORDERS = { trustGain: 12, trustLoss: 15, fanGain: 15, gapThreshold: 80 };
const FASTEST_LAP_BONUS = 1;

/* ================== ПИТ-СТОП, ПОЛОМКИ ================== */
const PIT_STOP = {
  normal: { min: 2.2, max: 3.4 },
  slowChance: 0.12,
  slowExtra: { min: 4.0, max: 12.0 },
  wingChangeTime: 6.0
};
const DNF_CHANCE_PER_LAP = 0.006;
const SPIN_CHANCE_GRAVEL = 0.02;
const SAFETY_CAR = {
  deployChancePerLap: 0.04, minLapsBetween: 3, speedMul: 0.45, bunchUpRadius: 120
};
const PENALTY_RULES = {
  pitlaneSpeeding: { seconds: 5, points: 2, label: { ru: 'Превышение на пит-лейн', en: 'Pit lane speeding' } },
  trackLimits:     { seconds: 5, points: 1, label: { ru: 'Срезка трассы', en: 'Track limits' } },
  collision:       { seconds: 10, points: 3, label: { ru: 'Столкновение', en: 'Collision' } },
  dangerousDriving:{ seconds: 10, points: 4, label: { ru: 'Опасное вождение', en: 'Dangerous driving' } },
  speedingYellow:  { seconds: 10, points: 2, label: { ru: 'Скорость под жёлтыми', en: 'Speeding under yellow' } }
};
const SUPERLICENSE = { maxPoints: 12, banRaces: 1 };

/* ================== RIVALRY ================== */
const RIVALRY = { contactThreshold: 3, positionBattlesThreshold: 5, aggressionBoost: 15 };

/* ================== РЕГЛАМЕНТ ================== */
const REGULATION = { cycleYears: 4, shuffleRange: 0.05, tierJumpChance: 0.35 };

/* ================== ВОЗРАСТ ================== */
const CAREER_AGE = { start: 18, peakStart: 26, peakEnd: 32, declineStart: 33, retire: 50 };

/* ================== КОНТРАКТЫ ================== */
const CONTRACT_REQUIREMENTS = {
  haas:    { minPoints: 0,   minPos: 22 },
  sauber:  { minPoints: 5,   minPos: 18 },
  rb:      { minPoints: 15,  minPos: 15 },
  williams:{ minPoints: 25,  minPos: 12 },
  alpine:  { minPoints: 40,  minPos: 10 },
  aston:   { minPoints: 70,  minPos: 8 },
  mclaren: { minPoints: 120, minPos: 6 },
  mercedes:{ minPoints: 180, minPos: 4 },
  ferrari: { minPoints: 240, minPos: 3 },
  redbull: { minPoints: 300, minPos: 2 }
};

/* ================== ЗАЛ СЛАВЫ ================== */
const HALL_LEGENDS = [
  { name: 'Michael Schumacher', country: 'de', titles: 7, wins: 91,  years: '1994–2004' },
  { name: 'Lewis Hamilton',     country: 'gb', titles: 7, wins: 105, years: '2008–2020' },
  { name: 'Juan Manuel Fangio', country: 'ar', titles: 5, wins: 24,  years: '1951–1957' },
  { name: 'Alain Prost',        country: 'fr', titles: 4, wins: 51,  years: '1985–1993' },
  { name: 'Sebastian Vettel',   country: 'de', titles: 4, wins: 53,  years: '2010–2013' },
  { name: 'Max Verstappen',     country: 'nl', titles: 4, wins: 60,  years: '2021–2024' },
  { name: 'Jack Brabham',       country: 'au', titles: 3, wins: 14,  years: '1959–1966' },
  { name: 'Jackie Stewart',     country: 'gb', titles: 3, wins: 27,  years: '1969–1973' },
  { name: 'Niki Lauda',         country: 'at', titles: 3, wins: 25,  years: '1975–1984' },
  { name: 'Nelson Piquet',      country: 'br', titles: 3, wins: 23,  years: '1981–1987' },
  { name: 'Ayrton Senna',       country: 'br', titles: 3, wins: 41,  years: '1988–1991' },
  { name: 'Alberto Ascari',     country: 'it', titles: 2, wins: 13,  years: '1952–1953' },
  { name: 'Jim Clark',          country: 'gb', titles: 2, wins: 25,  years: '1963–1965' },
  { name: 'Graham Hill',        country: 'gb', titles: 2, wins: 14,  years: '1962–1968' },
  { name: 'Emerson Fittipaldi', country: 'br', titles: 2, wins: 14,  years: '1972–1974' },
  { name: 'Mika Hakkinen',      country: 'fi', titles: 2, wins: 20,  years: '1998–1999' },
  { name: 'Fernando Alonso',    country: 'es', titles: 2, wins: 32,  years: '2005–2006' },
  { name: 'James Hunt',         country: 'gb', titles: 1, wins: 10,  years: '1976' },
  { name: 'Mario Andretti',     country: 'us', titles: 1, wins: 12,  years: '1978' },
  { name: 'Kimi Raikkonen',     country: 'fi', titles: 1, wins: 21,  years: '2007' },
  { name: 'Jenson Button',      country: 'gb', titles: 1, wins: 15,  years: '2009' },
  { name: 'Nico Rosberg',       country: 'de', titles: 1, wins: 23,  years: '2016' },
  { name: 'Lando Norris',       country: 'gb', titles: 1, wins: 9,   years: '2025' },
  { name: 'Kimi Antonelli',     country: 'it', titles: 1, wins: 5,   years: '2026' }
];

const CHAMPIONS_TIMELINE = [
  { year:1950,driver:'Giuseppe Farina',team:'Alfa Romeo',points:30 },
  { year:1951,driver:'Juan Manuel Fangio',team:'Alfa Romeo',points:31 },
  { year:1952,driver:'Alberto Ascari',team:'Ferrari',points:36 },
  { year:1953,driver:'Alberto Ascari',team:'Ferrari',points:34.5 },
  { year:1954,driver:'Juan Manuel Fangio',team:'Maserati/Mercedes',points:42 },
  { year:1955,driver:'Juan Manuel Fangio',team:'Mercedes',points:40 },
  { year:1956,driver:'Juan Manuel Fangio',team:'Ferrari',points:30 },
  { year:1957,driver:'Juan Manuel Fangio',team:'Maserati',points:40 },
  { year:1958,driver:'Mike Hawthorn',team:'Ferrari',points:42 },
  { year:1959,driver:'Jack Brabham',team:'Cooper',points:31 },
  { year:1960,driver:'Jack Brabham',team:'Cooper',points:43 },
  { year:1961,driver:'Phil Hill',team:'Ferrari',points:34 },
  { year:1962,driver:'Graham Hill',team:'BRM',points:42 },
  { year:1963,driver:'Jim Clark',team:'Lotus',points:54 },
  { year:1964,driver:'John Surtees',team:'Ferrari',points:40 },
  { year:1965,driver:'Jim Clark',team:'Lotus',points:54 },
  { year:1966,driver:'Jack Brabham',team:'Brabham',points:42 },
  { year:1967,driver:'Denny Hulme',team:'Brabham',points:51 },
  { year:1968,driver:'Graham Hill',team:'Lotus',points:48 },
  { year:1969,driver:'Jackie Stewart',team:'Matra',points:63 },
  { year:1970,driver:'Jochen Rindt',team:'Lotus',points:45 },
  { year:1971,driver:'Jackie Stewart',team:'Tyrrell',points:62 },
  { year:1972,driver:'Emerson Fittipaldi',team:'Lotus',points:61 },
  { year:1973,driver:'Jackie Stewart',team:'Tyrrell',points:71 },
  { year:1974,driver:'Emerson Fittipaldi',team:'McLaren',points:55 },
  { year:1975,driver:'Niki Lauda',team:'Ferrari',points:64.5 },
  { year:1976,driver:'James Hunt',team:'McLaren',points:69 },
  { year:1977,driver:'Niki Lauda',team:'Ferrari',points:72 },
  { year:1978,driver:'Mario Andretti',team:'Lotus',points:64 },
  { year:1979,driver:'Jody Scheckter',team:'Ferrari',points:51 },
  { year:1980,driver:'Alan Jones',team:'Williams',points:67 },
  { year:1981,driver:'Nelson Piquet',team:'Brabham',points:50 },
  { year:1982,driver:'Keke Rosberg',team:'Williams',points:44 },
  { year:1983,driver:'Nelson Piquet',team:'Brabham',points:59 },
  { year:1984,driver:'Niki Lauda',team:'McLaren',points:72 },
  { year:1985,driver:'Alain Prost',team:'McLaren',points:73 },
  { year:1986,driver:'Alain Prost',team:'McLaren',points:72 },
  { year:1987,driver:'Nelson Piquet',team:'Williams',points:73 },
  { year:1988,driver:'Ayrton Senna',team:'McLaren',points:90 },
  { year:1989,driver:'Alain Prost',team:'McLaren',points:76 },
  { year:1990,driver:'Ayrton Senna',team:'McLaren',points:78 },
  { year:1991,driver:'Ayrton Senna',team:'McLaren',points:96 },
  { year:1992,driver:'Nigel Mansell',team:'Williams',points:108 },
  { year:1993,driver:'Alain Prost',team:'Williams',points:99 },
  { year:1994,driver:'Michael Schumacher',team:'Benetton',points:92 },
  { year:1995,driver:'Michael Schumacher',team:'Benetton',points:102 },
  { year:1996,driver:'Damon Hill',team:'Williams',points:97 },
  { year:1997,driver:'Jacques Villeneuve',team:'Williams',points:81 },
  { year:1998,driver:'Mika Hakkinen',team:'McLaren',points:100 },
  { year:1999,driver:'Mika Hakkinen',team:'McLaren',points:76 },
  { year:2000,driver:'Michael Schumacher',team:'Ferrari',points:108 },
  { year:2001,driver:'Michael Schumacher',team:'Ferrari',points:123 },
  { year:2002,driver:'Michael Schumacher',team:'Ferrari',points:144 },
  { year:2003,driver:'Michael Schumacher',team:'Ferrari',points:93 },
  { year:2004,driver:'Michael Schumacher',team:'Ferrari',points:148 },
  { year:2005,driver:'Fernando Alonso',team:'Renault',points:133 },
  { year:2006,driver:'Fernando Alonso',team:'Renault',points:134 },
  { year:2007,driver:'Kimi Raikkonen',team:'Ferrari',points:110 },
  { year:2008,driver:'Lewis Hamilton',team:'McLaren',points:98 },
  { year:2009,driver:'Jenson Button',team:'Brawn',points:95 },
  { year:2010,driver:'Sebastian Vettel',team:'Red Bull',points:256 },
  { year:2011,driver:'Sebastian Vettel',team:'Red Bull',points:392 },
  { year:2012,driver:'Sebastian Vettel',team:'Red Bull',points:281 },
  { year:2013,driver:'Sebastian Vettel',team:'Red Bull',points:397 },
  { year:2014,driver:'Lewis Hamilton',team:'Mercedes',points:384 },
  { year:2015,driver:'Lewis Hamilton',team:'Mercedes',points:381 },
  { year:2016,driver:'Nico Rosberg',team:'Mercedes',points:385 },
  { year:2017,driver:'Lewis Hamilton',team:'Mercedes',points:363 },
  { year:2018,driver:'Lewis Hamilton',team:'Mercedes',points:408 },
  { year:2019,driver:'Lewis Hamilton',team:'Mercedes',points:413 },
  { year:2020,driver:'Lewis Hamilton',team:'Mercedes',points:347 },
  { year:2021,driver:'Max Verstappen',team:'Red Bull',points:395.5 },
  { year:2022,driver:'Max Verstappen',team:'Red Bull',points:454 },
  { year:2023,driver:'Max Verstappen',team:'Red Bull',points:575 },
  { year:2024,driver:'Max Verstappen',team:'Red Bull',points:437 },
  { year:2025,driver:'Lando Norris',team:'McLaren',points:423 },
  { year:2026,driver:'Kimi Antonelli',team:'Mercedes',points:410 }
];

const HOF_KEY = 'f1_td_hall_of_fame_v1';
const TIMELINE_KEY = 'f1_td_timeline_v1';

/* ================== СПОНСОРЫ (Пакет Б) ================== */
const SPONSORS = [
  { id: 'oil',     name: 'Apex Oil',      bonus: 0.5, target: 'overtakes5', desc: { ru: '5 обгонов', en: '5 overtakes' } },
  { id: 'tech',    name: 'Quantum Tech',  bonus: 1.0, target: 'noGravel',   desc: { ru: 'Не выезжать на гравий', en: 'Stay off gravel' } },
  { id: 'bank',    name: 'Global Bank',   bonus: 2.0, target: 'qualiTop5',  desc: { ru: 'Топ-5 в квалификации', en: 'Top-5 in qualifying' } },
  { id: 'energy',  name: 'Volt Energy',   bonus: 1.5, target: 'top10',      desc: { ru: 'Финиш в топ-10', en: 'Finish in top-10' } },
  { id: 'watch',   name: 'Luxury Watches',bonus: 0.8, target: 'fastestLap', desc: { ru: 'Быстрый круг', en: 'Fastest lap' } }
];

/* ================== ШАБЛОНЫ ПРЕСС-КОНФЕРЕНЦИЙ ================== */
const PRESS_CONF = {
  win: {
    q: {
      ru: 'Как ощущения от победы?',
      en: 'How does the win feel?'
    },
    answers: [
      { key: 'team', text: { ru: 'Это заслуга всей команды. Спасибо инженерам.', en: 'It is the whole team. Thanks to the engineers.' }, trust: +10, fans: +5, rival: 0 },
      { key: 'bold', text: { ru: 'Я знал, что выиграю. Мы были быстрее всех.', en: 'I knew I would win. We were faster than everyone.' }, trust: 0, fans: +15, rival: +5 },
      { key: 'scandal', text: { ru: 'Напарник — второй, это всё, что нужно знать.', en: 'My teammate is second, that is all you need to know.' }, trust: -10, fans: +20, rival: +15 }
    ]
  },
  incident: {
    q: {
      ru: 'Что случилось в инциденте с {rival}?',
      en: 'What happened in the incident with {rival}?'
    },
    answers: [
      { key: 'team', text: { ru: 'Гонка есть гонка. Я двигаюсь дальше.', en: 'Racing is racing. I move on.' }, trust: +5, fans: 0, rival: 0 },
      { key: 'bold', text: { ru: 'Он сам себя вынес. Я был впереди.', en: 'He took himself out. I was ahead.' }, trust: 0, fans: +10, rival: +10 },
      { key: 'scandal', text: { ru: 'Стюарды опять закрыли глаза. Позор.', en: 'Stewards closed their eyes again. Disgrace.' }, trust: -5, fans: +15, rival: +20 }
    ]
  }
};

/* ================== СЦЕНАРИИ ================== */
const SCENARIOS = {
  rainBreakthrough: {
    id: 'rainBreakthrough', name: { ru: 'Прорыв под ливнем', en: 'Rain Breakthrough' },
    desc: { ru: 'Стартуй 22-м в Бразилии за 4 круга до финиша под ливнем. Дотяни до подиума.',
            en: 'Start 22nd at Brazil with 4 laps to go in rain. Reach the podium.' },
    trackId: 'brazil', laps: 4, startPos: 22, weather: 'wet', targetPos: 3
  },
  brokenGearbox: {
    id: 'brokenGearbox', name: { ru: 'Сломанная коробка', en: 'Broken Gearbox' },
    desc: { ru: 'Удержи P1 в Монако 3 круга с заклинившей КПП.',
            en: 'Hold P1 at Monaco for 3 laps with a stuck gearbox.' },
    trackId: 'monaco', laps: 3, startPos: 1, weather: 'dry', targetPos: 1, powerPenalty: 0.7
  },
  abuDhabiTitle: {
    id: 'abuDhabiTitle', name: { ru: 'Битва за титул', en: 'Title Fight' },
    desc: { ru: 'Равные очки с соперником. Кто выше — тот чемпион.',
            en: 'Equal points with rival. Higher finisher takes it all.' },
    trackId: 'abudhabi', laps: 3, startPos: 2, weather: 'dry', targetPos: 1, rivalEqual: true
  },
  monzaMinWing: {
    id: 'monzaMinWing', name: { ru: 'Монца на минималках', en: 'Monza Min Wing' },
    desc: { ru: 'Пройди Монцу с минимальным крылом.',
            en: 'Beat Monza on minimum wing.' },
    trackId: 'monza', laps: 4, startPos: 8, weather: 'dry', targetPos: 1, forceSetup: { aero: 0 }
  },
  wetSpa: {
    id: 'wetSpa', name: { ru: 'Ливень в Спа', en: 'Spa Downpour' },
    desc: { ru: '5 кругов в Спа под дождём на Intermediate.',
            en: '5 laps at Spa in the wet on Inters.' },
    trackId: 'spa', laps: 5, startPos: 22, weather: 'wet', targetPos: 5, forceTyre: 'inter'
  }
};

/* ================== ХОТКЕИ ================== */
const KEYMAP = {
  throttle: ['w','W','ArrowUp'],
  brake:    ['s','S','ArrowDown'],
  left:     ['a','A','ArrowLeft'],
  right:    ['d','D','ArrowRight'],
  ers:      ['Shift',' '],
  drs:      ['e','E'],
  pit:      ['b','B'],
  camera:   ['c','C'],
  radio:    ['r','R'],
  replay:   ['v','V']
};

/* ================== РАДИО И СОЦСЕТИ ================== */
const RADIO_LINES = {
  tyreWorn:     { ru: ['Шины на исходе, готовься к пит-стопу.'], en: ['Tyres are gone, box box.'] },
  tyreCritical: { ru: ['Шины убиты! Заезжай сейчас!'], en: ['Tyres are dead! Box now!'] },
  weatherDamp:  { ru: ['Начинает моросить.'], en: ['Light rain starting.'] },
  weatherWet:   { ru: ['Ливень! Нужны дождевые шины!'], en: ['Heavy rain! Wets needed!'] },
  weatherDry:   { ru: ['Дождь стихает.'], en: ['Rain is easing.'] },
  overtake:     { ru: ['Отличный обгон!'], en: ['Great overtake!'] },
  overtaken:    { ru: ['Тебя обошли.'], en: ['You lost a position.'] },
  gapAhead:     { ru: ['Впереди идущий в секунде.'], en: ['Car ahead within a second.'] },
  pitDone:      { ru: ['Пит-стоп завершён.'], en: ['Pit stop done.'] },
  pitSlow:      { ru: ['Заминка на пите!'], en: ['Slow pit stop!'] },
  dnfOther:     { ru: ['{name} сошёл.'], en: ['{name} has retired.'] }
};

const EVENT_TYPES = {
  dnf:    { ru: 'СХОД',    en: 'DNF',    color: '#ff4040' },
  spin:   { ru: 'ВЫЛЕТ',   en: 'SPIN',   color: '#ffaa00' },
  pit:    { ru: 'ПИТ',     en: 'PIT',    color: '#4ec3ff' },
  pitSlow:{ ru: 'ЗАМИНКА', en: 'SLOW PIT',color: '#ff8800' },
  overtake:{ru: 'ОБГОН',   en: 'OVERTAKE',color: '#6bff6b' },
  fastest:{ ru: 'БЫСТРЫЙ КРУГ', en: 'FASTEST LAP', color: '#c070ff' }
};

/* ================== НАСТРОЙКИ (жёсткий режим) ================== */
const SETTINGS = { hardMode: false };
const SETTINGS_KEY = 'f1_td_settings_v1';
function loadSettings() {
  try { const raw = localStorage.getItem(SETTINGS_KEY); if (raw) Object.assign(SETTINGS, JSON.parse(raw)); } catch (e) {}
  return SETTINGS;
}
function saveSettings() {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(SETTINGS)); } catch (e) {}
}

/* ================== ЦЕНЗУРА ================== */
const CENSOR_ROOTS = [
  'хер','херн','хуй','хуев','хуё','пизда','бля','блять','ебать','ёб','сука','сучки',
  'мудак','говно','дерьмо','жопа','срака','залупа','fuck','fck','shit','sh1t','bitch',
  'bastard','ass','damn','hell','crap','piss','dick','cock','pussy','twat','wanker'
];
function censor(text) {
  if (!text) return text;
  let out = text;
  for (const root of CENSOR_ROOTS) {
    out = out.replace(new RegExp(`\\b([А-Яа-яЁё]?)${root}[А-Яа-яЁё]*\\b`, 'gi'), (m, f) => (f || '') + '***');
    out = out.replace(new RegExp(`\\b${root}[a-z]*\\b`, 'gi'), (m) => m.charAt(0) + '***');
  }
  return out;
}

/* ================== РЕГЕНЫ (Silly Season) ================== */
const REGEN_NAMES = {
  first: ['Luca','Mateo','Theo','Oliver','Noah','Ethan','Kai','Diego','Yuki','Min-Jun','Rafael','Felix','Ander','Théo','Ivan','Nikita','Sacha','Bruno','Aki','Enzo'],
  last: ['Moretti','Silva','Hartmann','Okafor','Novak','Tanaka','Petrov','Larsen','Costa','Dubois','Weber','Kim','Rossi','Sato','Müller','Kowalski','Fernández','Andersen','Chen','Popescu']
};
const REGEN_NATIONS = ['it','br','de','ng','cz','jp','ru','dk','pt','fr','at','kr','es','th','pl','ar','se','cn','ro','us'];
function generateRegen(teamId) {
  const first = REGEN_NAMES.first[Math.floor(Math.random() * REGEN_NAMES.first.length)];
  const last = REGEN_NAMES.last[Math.floor(Math.random() * REGEN_NAMES.last.length)];
  const nation = REGEN_NATIONS[Math.floor(Math.random() * REGEN_NATIONS.length)];
  const team = TEAMS.find(t => t.id === teamId);
  const pace = Math.max(72, Math.min(92, (team?.basePace || 85) - 4 + Math.floor(Math.random() * 6)));
  return {
    id: `regen_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    name: `${first} ${last}`, short: last.substring(0, 3).toUpperCase(),
    teamId, nation, number: 2 + Math.floor(Math.random() * 98),
    pace, aggression: 75 + Math.floor(Math.random() * 20),
    style: ['calculator','predator','defender','rookie'][Math.floor(Math.random() * 4)],
    age: 18 + Math.floor(Math.random() * 4), isRegen: true
  };
}

/* ================== УТИЛИТЫ ================== */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function applySetupEffects(setup) {
  return {
    maxSpeedMul:  1 + (50 - setup.aero) * 0.0015,
    corneringMul: 1 + (setup.aero - 50) * 0.0012,
    tyreWearMul:  1 + (setup.aero - 50) * 0.002,
    brakeBalance: setup.brakeBias / 100
  };
}
/* ================== ДЛИНА ГОНКИ ================== */
/* Переопределяем laps у трасс по длине + настройка */
const TRACK_RACE_LAPS = {
  /* Короткие (Монако, Австрия, Бразилия, Зандворт, Венгрия, Мексика) — 25–30 */
  monaco: 28, austria: 30, brazil: 28, zandvoort: 26, hungary: 26, mexico: 26,
  /* Средние (Мельбурн, Шанхай, Майами, Монреаль, Барселона, Сильверстоун, Баку, Сингапур, Остин, Катар, Абу-Даби, Хоккенхайм, Сепанг, Истанбул, Нюрбургринг) — 18–22 */
  melbourne: 20, shanghai: 20, miami: 20, montreal: 20, barcelona: 20,
  silverstone: 18, baku: 20, singapore: 20, austin: 20, qatar: 20,
  abudhabi: 20, hockenheim: 20, sepang: 20, istanbul: 20, nurburgring: 20,
  /* Длинные (Джидда, Сузука, Бахрейн, Спа, Монца, Мадрид) — 10–14 */
  jeddah: 12, suzuka: 13, bahrain: 15, spa: 12, monza: 15, madrid: 12,
  lasvegas: 14
};

/* Режим длины гонки (переключается в настройках) */
const RACE_LENGTH_SETTINGS = { short: false };  // false = полная (по TRACK_RACE_LAPS), true = короткая
const RACE_LENGTH_SHORT_MOD = 0.6;  // короткая = 60% от полной

function getRaceLaps(trackId) {
  const full = TRACK_RACE_LAPS[trackId] || TRACKS[trackId]?.laps || 15;
  if (RACE_LENGTH_SETTINGS.short) {
    return Math.max(6, Math.round(full * RACE_LENGTH_SHORT_MOD));
  }
  return full;
}
