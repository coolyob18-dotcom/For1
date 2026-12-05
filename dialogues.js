/* =========================================================
   dialogues.js — комбинаторный генератор диалогов
   Категории: FIA, Boss, Engineer, Rival, Fans
   Комбинации: 10 × 12 × 10 × 8 = 9600 на категорию × 5 = 48000+
   С подстановкой {player}, {team}, {rival}, {track}, {boss}, {tire}, {pos}
   ========================================================= */

/* ---------- Хелперы ---------- */
function _pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function _fill(tpl, vars) {
  if (!tpl) return '';
  let out = tpl;
  for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(v ?? '');
  return out;
}

/* ================== 1. FIA ↔ РУКОВОДИТЕЛИ КОМАНД ================== */
const FIA_DIALOG = {
  intro: {
    ru: [
      'Заседание Технического совета FIA объявляется открытым.',
      'Комиссары FIA собрали руководителей команд для обсуждения регламента.',
      'Экстренное совещание: поступили протесты от нескольких команд.',
      'Повестка дня: гибкие антикрылья, картография мотора, лимит бюджетов.',
      'FIA напоминает: безопасность и честность — превыше всего.',
      'Руководители команд, прошу внимания. Есть вопросы по новинкам.',
      'Техническая делегация FIA изучила данные последних гонок.',
      'Обсуждаем дорожный просвет и расход топлива. Голосуем.',
      'FIA рассматривает жалобу на гибкость переднего крыла.',
      'Совещание по безопасности: участились контакты на трассе.'
    ],
    en: [
      'The FIA Technical Council meeting is now open.',
      'FIA commissioners gathered team principals to discuss regulations.',
      'Emergency meeting: several teams have lodged protests.',
      'Agenda: flexible wings, engine mapping, budget cap.',
      'FIA reminds: safety and fairness come first.',
      'Team principals, your attention please. Questions on new developments.',
      'FIA technical delegation reviewed data from recent races.',
      'Discussing ride height and fuel consumption. Let us vote.',
      'FIA is reviewing a complaint about front wing flexibility.',
      'Safety meeting: contact incidents on track are increasing.'
    ]
  },
  body: {
    ru: [
      'Предложение: ужесточить проверку гибкости переднего крыла на 2%.',
      'Предложение: разрешить доработку охлаждения для жарких гонок.',
      'Предложение: запретить картографию мотора в квалификации.',
      'Предложение: снизить лимит бюджетов на 5% со следующего сезона.',
      'Предложение: ввести дополнительные проверки дорожного просвета.',
      'Предложение: обязать команды раскрывать данные телеметрии.',
      'Предложение: ограничить использование ERS в первых кругах.',
      'Предложение: усилить штрафы за срезки трассы.',
      'Предложение: ввести единый поставщик топлива.',
      'Предложение: запретить «гибкие» днища с 2028 года.',
      'Предложение: увеличить минимальный вес болида на 10 кг.',
      'Предложение: ввести обязательные датчики G-силы.'
    ],
    en: [
      'Proposal: tighten front wing flexibility checks by 2%.',
      'Proposal: allow cooling upgrades for hot races.',
      'Proposal: ban engine mapping in qualifying.',
      'Proposal: cut budget cap by 5% from next season.',
      'Proposal: introduce additional ride height checks.',
      'Proposal: require teams to disclose telemetry data.',
      'Proposal: limit ERS use in the opening laps.',
      'Proposal: increase penalties for track limits.',
      'Proposal: introduce a single fuel supplier.',
      'Proposal: ban flexible floors from 2028.',
      'Proposal: raise minimum car weight by 10 kg.',
      'Proposal: mandate G-force sensors.'
    ]
  },
  reaction: {
    ru: [
      'Руководитель {team}: «Это ударит по нашим инвестициям!»',
      'Руководитель {team}: «Мы поддерживаем, безопасность важнее.»',
      'Руководитель {team}: «FIA должна дать время на адаптацию.»',
      'Руководитель {team}: «Это уравняет шансы, мы за.»',
      'Руководитель {team}: «Протестуем, это против духа гонок.»',
      'Руководитель {team}: «Наши юристы изучат формулировку.»',
      'Руководитель {team}: «Наконец-то FIA навела порядок.»',
      'Руководитель {team}: «Мы уже готовили такой апгрейд.»',
      'Руководитель {team}: «Это решение продиктовано политикой.»',
      'Руководитель {team}: «Готовы голосовать за.»'
    ],
    en: [
      'Team principal {team}: "This hits our investments!"',
      'Team principal {team}: "We support it, safety first."',
      'Team principal {team}: "FIA must allow adaptation time."',
      'Team principal {team}: "This levels the field, we are in."',
      'Team principal {team}: "We protest, this is against racing spirit."',
      'Team principal {team}: "Our lawyers will review the wording."',
      'Team principal {team}: "Finally FIA is restoring order."',
      'Team principal {team}: "We were already preparing such upgrade."',
      'Team principal {team}: "This decision is politically driven."',
      'Team principal {team}: "We are ready to vote yes."'
    ]
  },
  outro: {
    ru: [
      'Голосование: решение принято большинством голосов.',
      'Голосование: предложение отклонено.',
      'FIA объявит финальное решение в течение 48 часов.',
      'Решение вступает в силу со следующего этапа.',
      'FIA благодарит руководителей за конструктивный диалог.',
      'Протокол заседания будет опубликован на сайте FIA.',
      'Следующее заседание — через 4 этапа.',
      'FIA напоминает о недопустимости давления на комиссаров.'
    ],
    en: [
      'Vote: decision passed by majority.',
      'Vote: proposal rejected.',
      'FIA will announce the final decision within 48 hours.',
      'The decision takes effect from the next round.',
      'FIA thanks principals for constructive dialogue.',
      'The minutes will be published on the FIA website.',
      'Next meeting — in 4 rounds.',
      'FIA reminds: pressure on stewards is unacceptable.'
    ]
  }
};

/* ================== 2. БОСС ↔ ИГРОК ================== */
const BOSS_DIALOG = {
  intro: {
    ru: [
      '{boss} вызывает тебя в моторхоум.',
      '{boss} хочет обсудить твоё выступление.',
      '{boss} ждёт тебя в офисе команды.',
      '{boss} звонит по видеосвязи.',
      '{boss} приглашает на разговор после гонки.',
      '{boss} встретил тебя в паддоке.',
      '{boss} просит зайти на минуту.',
      '{boss} хочет поговорить о контракте.',
      '{boss} недоволен последними результатами.',
      '{boss} доволен твоим прогрессом.'
    ],
    en: [
      '{boss} calls you to the motorhome.',
      '{boss} wants to discuss your performance.',
      '{boss} awaits you in the team office.',
      '{boss} calls via video link.',
      '{boss} invites you for a chat after the race.',
      '{boss} met you in the paddock.',
      '{boss} asks you to drop by for a minute.',
      '{boss} wants to talk about the contract.',
      '{boss} is unhappy with recent results.',
      '{boss} is pleased with your progress.'
    ]
  },
  body: {
    ru: [
      '«Твои результаты в {track} ниже ожиданий. Нужен прогресс.»',
      '«Мы довольны твоей работой с шинами, продолжай.»',
      '«Напарник обгоняет тебя в чемпионате. Это неприемлемо.»',
      '«Команда инвестирует в тебя. Оправдай доверие.»',
      '«Нам нужны очки в Кубке конструкторов. Ты знаешь, что делать.»',
      '«Твоя авария стоила нам $2M. Больше так нельзя.»',
      '«Мы рассматриваем продление контракта. Покажи себя.»',
      '«FIA давит на нас из-за твоих радиоэфиров. Успокойся.»',
      '«Твой фидбэк по болиду помогает инженерам. Спасибо.»',
      '«Следующая гонка — решающая для твоего будущего.»',
      '«Мы дадим тебе новые детали, если покажешь результат.»',
      '«Спонсоры спрашивают о тебе. Не подведи.»'
    ],
    en: [
      '"Your results at {track} are below expectations. We need progress."',
      '"We are pleased with your tyre management, keep going."',
      '"Your teammate is ahead in the championship. Unacceptable."',
      '"The team invests in you. Justify the trust."',
      '"We need points in the Constructors. You know what to do."',
      '"Your crash cost us $2M. No more of that."',
      '"We are considering a contract extension. Show yourself."',
      '"FIA is pressuring us over your team radio. Calm down."',
      '"Your feedback on the car helps the engineers. Thank you."',
      '"The next race is decisive for your future."',
      '"We will give you new parts if you deliver results."',
      '"Sponsors are asking about you. Do not let us down."'
    ]
  },
  reaction: {
    ru: [
      'Ты: «Я сделаю всё возможное.»',
      'Ты: «Мне нужно больше поддержки от команды.»',
      'Ты: «Я не виноват, болид не едет.»',
      'Ты: «Дайте мне время, я адаптируюсь.»',
      'Ты: «Я готов бороться за титул.»',
      'Ты: «Мне нужны новые детали.»',
      'Ты: «Я понимаю, исправлюсь.»',
      'Ты: «Напарник получает лучшую стратегию.»',
      'Ты: «Я выложусь на 100%.»',
      'Ты: «Мне всё равно, что говорят.»'
    ],
    en: [
      'You: "I will do my best."',
      'You: "I need more support from the team."',
      'You: "It is not my fault, the car does not perform."',
      'You: "Give me time, I will adapt."',
      'You: "I am ready to fight for the title."',
      'You: "I need new parts."',
      'You: "I understand, I will improve."',
      'You: "My teammate gets the better strategy."',
      'You: "I will give 100%."',
      'You: "I do not care what they say."'
    ]
  },
  outro: {
    ru: [
      '{boss}: «Хорошо, посмотрим в следующей гонке.»',
      '{boss}: «Доверие команды растёт.»',
      '{boss}: «Помни, мы одна команда.»',
      '{boss}: «Не подведи.»',
      '{boss}: «Свободен.»',
      '{boss}: «Жду результат.»',
      '{boss}: «Мы обсудим это ещё раз.»',
      '{boss}: «Продолжай в том же духе.»'
    ],
    en: [
      '{boss}: "Fine, we will see in the next race."',
      '{boss}: "Team trust is growing."',
      '{boss}: "Remember, we are one team."',
      '{boss}: "Do not let us down."',
      '{boss}: "You are dismissed."',
      '{boss}: "I await results."',
      '{boss}: "We will discuss this again."',
      '{boss}: "Keep it up."'
    ]
  }
};

/* ================== 3. ИНЖЕНЕР ↔ ИГРОК ================== */
const ENGINEER_DIALOG = {
  intro: {
    ru: [
      'Инженер: «{player}, есть данные по подвеске.»',
      'Инженер: «{player}, температура тормозов растёт.»',
      'Инженер: «{player}, обсудим тактику пит-стопов.»',
      'Инженер: «{player}, шины {tire} работают нестабильно.»',
      'Инженер: «{player}, атака соперника ожидается.»',
      'Инженер: «{player}, баланс болида изменился.»',
      'Инженер: «{player}, нужен твой фидбэк по поворотам.»',
      'Инженер: «{player}, проверим настройки на утро.»',
      'Инженер: «{player}, есть новый апгрейд.»',
      'Инженер: «{player}, погода меняется, будь готов.»'
    ],
    en: [
      'Engineer: "{player}, we have suspension data."',
      'Engineer: "{player}, brake temperatures are rising."',
      'Engineer: "{player}, let us discuss pit strategy."',
      'Engineer: "{player}, {tire} tyres are inconsistent."',
      'Engineer: "{player}, rival attack expected."',
      'Engineer: "{player}, car balance has changed."',
      'Engineer: "{player}, we need your feedback on corners."',
      'Engineer: "{player}, let us check setup in the morning."',
      'Engineer: "{player}, we have a new upgrade."',
      'Engineer: "{player}, weather is changing, be ready."'
    ]
  },
  body: {
    ru: [
      '«Предлагаю пит-стоп на 12-м круге.»',
      '«Попробуем более жёсткую подвеску?»',
      '«Соперник на {rival} атакует по внутренней.»',
      '«Смени баланс тормозов на -2%.»',
      '«Шины {tire} на пределе, готовься.»',
      '«Апгрейд даст +0.2 сек на круге.»',
      '«Проверь торможение в 3-м повороте.»',
      '«Ожидается дождь через 3 круга.»',
      '«Активируй ERS на выходе из 7-го.»',
      '«Напарник использует DRS, будь осторожен.»',
      '«Батарея разряжена, экономь.»',
      '«Мы видим проблемы с задним крылом.»'
    ],
    en: [
      '"Pit stop on lap 12 is recommended."',
      '"Let us try stiffer suspension?"',
      '"Rival {rival} is attacking on the inside."',
      '"Change brake bias by -2%."',
      '"{tire} tyres are on the limit, prepare."',
      '"The upgrade gives +0.2s per lap."',
      '"Check braking in Turn 3."',
      '"Rain expected in 3 laps."',
      '"Activate ERS on exit of Turn 7."',
      '"Teammate is using DRS, be careful."',
      '"Battery is drained, save energy."',
      '"We see issues with the rear wing."'
    ]
  },
  reaction: {
    ru: [
      'Ты: «Согласен, давай.»',
      'Ты: «Нет, попробуем другой план.»',
      'Ты: «Понял, атакую.»',
      'Ты: «Шины уже мёртвые.»',
      'Ты: «Нужен более ранний пит.»',
      'Ты: «Дай мне чистый воздух.»',
      'Ты: «Слышу тебя.»',
      'Ты: «Не сейчас, позже.»',
      'Ты: «Проверю на следующем круге.»',
      'Ты: «Спасибо за инфо.»'
    ],
    en: [
      'You: "Agreed, let us go."',
      'You: "No, we will try another plan."',
      'You: "Copy, attacking."',
      'You: "Tyres are already dead."',
      'You: "We need an earlier pit."',
      'You: "Give me clean air."',
      'You: "I hear you."',
      'You: "Not now, later."',
      'You: "I will check next lap."',
      'You: "Thanks for the info."'
    ]
  },
  outro: {
    ru: [
      'Инженер: «Принято.»',
      'Инженер: «Работаем.»',
      'Инженер: «Понял тебя.»',
      'Инженер: «Будь осторожен.»',
      'Инженер: «Жди команду.»',
      'Инженер: «Хорошо, действуем.»',
      'Инженер: «Следи за шинами.»',
      'Инженер: «Удачи.»'
    ],
    en: [
      'Engineer: "Understood."',
      'Engineer: "Copy."',
      'Engineer: "Heard you."',
      'Engineer: "Be careful."',
      'Engineer: "Await the call."',
      'Engineer: "Alright, let us go."',
      'Engineer: "Watch the tyres."',
      'Engineer: "Good luck."'
    ]
  }
};

/* ================== 4. СОПЕРНИКИ ↔ ИГРОК ================== */
const RIVAL_DIALOG = {
  intro: {
    ru: [
      '{rival} подошёл к тебе после гонки.',
      '{rival} встретил тебя в паддоке.',
      '{rival} оставил комментарий в соцсетях.',
      '{rival} дал интервью о вашей борьбе.',
      '{rival} пожал тебе руку после финиша.',
      '{rival} ждёт тебя у моторхоума.',
      '{rival} написал тебе сообщение.',
      '{rival} сделал резкое заявление прессе.',
      '{rival} поздравил тебя с подиумом.',
      '{rival} выразил недовольство твоим манёвром.'
    ],
    en: [
      '{rival} approached you after the race.',
      '{rival} met you in the paddock.',
      '{rival} left a comment on social media.',
      '{rival} gave an interview about your battle.',
      '{rival} shook your hand after the finish.',
      '{rival} waits for you at the motorhome.',
      '{rival} messaged you.',
      '{rival} made a sharp statement to the press.',
      '{rival} congratulated you on the podium.',
      '{rival} expressed displeasure with your move.'
    ]
  },
  body: {
    ru: [
      '«Отличная борьба в {track}, уважение.»',
      '«Ты выдавил меня на внешнюю, это грязно.»',
      '«В следующий раз я тебя не пропущу.»',
      '«Поздравляю с подиумом, заслужил.»',
      '«Твоя защита была на грани.»',
      '«Стюарды должны были дать тебе штраф.»',
      '«Увидимся в следующей гонке.»',
      '«Ты хорошо работаешь с шинами, молодец.»',
      '«Не лезь в мою траекторию.»',
      '«Будем бороться до конца сезона.»',
      '«Твоя команда дала тебе лучшую стратегию.»',
      '«Соперничество делает нас сильнее.»'
    ],
    en: [
      '"Great battle at {track}, respect."',
      '"You pushed me wide, that is dirty."',
      '"Next time I will not let you through."',
      '"Congrats on the podium, you earned it."',
      '"Your defense was on the edge."',
      '"Stewards should have given you a penalty."',
      '"See you in the next race."',
      '"You manage tyres well, well done."',
      '"Stay out of my line."',
      '"We will fight until the end of the season."',
      '"Your team gave you the better strategy."',
      '"Rivalry makes us stronger."'
    ]
  },
  reaction: {
    ru: [
      'Ты: «Взаимно, отличная гонка.»',
      'Ты: «Ты сам виноват, я был впереди.»',
      'Ты: «Без проблем, увидимся.»',
      'Ты: «Это была честная борьба.»',
      'Ты: «Не подходи ко мне больше.»',
      'Ты: «Спасибо, уважаю.»',
      'Ты: «Поговорим на трассе.»',
      'Ты: «Ты тоже хорош.»',
      'Ты: «Не наезжай на меня.»',
      'Ты: «Сезон длинный, посмотрим.»'
    ],
    en: [
      'You: "Mutual, great race."',
      'You: "It is your own fault, I was ahead."',
      'You: "No problem, see you."',
      'You: "It was fair racing."',
      'You: "Do not come near me again."',
      'You: "Thanks, respect."',
      'You: "Let us talk on track."',
      'You: "You are good too."',
      'You: "Do not push me."',
      'You: "The season is long, we will see."'
    ]
  },
  outro: {
    ru: [
      '{rival}: «Посмотрим, кто смеётся последним.»',
      '{rival}: «Соперничество продолжается.»',
      '{rival}: «Уважение остаётся.»',
      '{rival}: «Я запомню этот момент.»',
      '{rival}: «До встречи в {track}.»',
      '{rival}: «Не расслабляйся.»',
      '{rival}: «Хорошо, мир.»',
      '{rival}: «В следующей гонке я буду первым.»'
    ],
    en: [
      '{rival}: "We will see who laughs last."',
      '{rival}: "The rivalry continues."',
      '{rival}: "Respect remains."',
      '{rival}: "I will remember this."',
      '{rival}: "See you at {track}."',
      '{rival}: "Do not relax."',
      '{rival}: "Alright, peace."',
      '{rival}: "Next race I will be first."'
    ]
  }
};

/* ================== 5. ФАНАТЫ ↔ ПРЕССА ================== */
const FANS_DIALOG = {
  intro: {
    ru: [
      'Фанаты обсуждают твой результат в {track}.',
      'Пресса пишет о твоём возрасте.',
      'Соцсети взорвались после гонки.',
      'Слухи о трансфере набирают обороты.',
      'Обсуждают твой конфликт с {rival}.',
      'Фанаты спорят о твоём шансе на титул.',
      'Пресса критикует стратегию {team}.',
      'Твой обгон в {track} стал вирусным.',
      'Болельщики требуют твоего повышения.',
      'Обсуждают твою зарплату.'
    ],
    en: [
      'Fans discuss your result at {track}.',
      'The press writes about your age.',
      'Social media exploded after the race.',
      'Transfer rumors are gaining momentum.',
      'They discuss your conflict with {rival}.',
      'Fans debate your title chances.',
      'The press criticizes {team} strategy.',
      'Your overtake at {track} went viral.',
      'Fans demand your promotion.',
      'They discuss your salary.'
    ]
  },
  body: {
    ru: [
      '«{player} — будущий чемпион!»',
      '«{player} уже староват для F1.»',
      '«{team} использует {player} неправильно.»',
      '«Обгон {player} в {track} — лучший в сезоне!»',
      '«{player} должен перейти в топ-команду.»',
      '«{player} слишком агрессивен.»',
      '«Стратегия {team} провалилась.»',
      '«{player} заслуживает большего.»',
      '«{player} и {rival} — новая вражда.»',
      '«{player} — тёмная лошадка сезона.»',
      '«{team} должна дать {player} лучший болид.»',
      '«{player} — король обгонов!»'
    ],
    en: [
      '" {player} is a future champion!"',
      '"{player} is too old for F1."',
      '"{team} is using {player} wrong."',
      '"{player}\'s overtake at {track} is the best of the season!"',
      '"{player} should move to a top team."',
      '"{player} is too aggressive."',
      '"{team} strategy failed."',
      '"{player} deserves more."',
      '"{player} and {rival} — new rivalry."',
      '"{player} is the dark horse of the season."',
      '"{team} must give {player} a better car."',
      '"{player} is the overtaking king!"'
    ]
  },
  reaction: {
    ru: [
      '«Полностью согласен!»',
      '«Это бред, {player} — легенда.»',
      '«Дайте ему шанс!»',
      '«{player} ещё покажет.»',
      '«{team} — позор.»',
      '«Сезон длинный, посмотрим.»',
      '«{player} — будущее F1.»',
      '«Надоело читать этот негатив.»',
      '«{player} заслужил уважение.»',
      '«{rival} лучше, признайте.»'
    ],
    en: [
      '"Totally agree!"',
      '"Nonsense, {player} is a legend."',
      '"Give him a chance!"',
      '"{player} will show them."',
      '"{team} is a disgrace."',
      '"The season is long, we will see."',
      '"{player} is the future of F1."',
      '"Tired of this negativity."',
      '"{player} has earned respect."',
      '"{rival} is better, admit it."'
    ]
  },
  outro: {
    ru: [
      '«Ждём следующую гонку!»',
      '«{player} — герой!»',
      '«Сезон обещает быть жарким.»',
      '«{player}, мы с тобой!»',
      '«{team}, одумайтесь!»',
      '«Всё решится на трассе.»',
      '«{player} — мой кумир.»',
      '«Слухи подтвердятся? Ждём.»'
    ],
    en: [
      '"Waiting for the next race!"',
      '"{player} is a hero!"',
      '"The season promises to be hot."',
      '"{player}, we are with you!"',
      '"{team}, wake up!"',
      '"It will all be decided on track."',
      '"{player} is my idol."',
      '"Will the rumors be confirmed? Waiting."'
    ]
  }
};

/* ================== ГЕНЕРАТОРЫ ================== */

function _compose(category, vars) {
  const intro = _fill(_pick(category.intro[LANG] || category.intro.en), vars);
  const body = _fill(_pick(category.body[LANG] || category.body.en), vars);
  const reaction = _fill(_pick(category.reaction[LANG] || category.reaction.en), vars);
  const outro = _fill(_pick(category.outro[LANG] || category.outro.en), vars);
  return { intro, body, reaction, outro };
}

/* Публичные функции */
function genFIA(vars = {})       { return _compose(FIA_DIALOG, vars); }
function genBoss(vars = {})      { return _compose(BOSS_DIALOG, vars); }
function genEngineer(vars = {})  { return _compose(ENGINEER_DIALOG, vars); }
function genRival(vars = {})     { return _compose(RIVAL_DIALOG, vars); }
function genFans(vars = {})      { return _compose(FANS_DIALOG, vars); }

/* Быстрая генерация "одной реплики" (для радио/соцсетей) */
function quickLine(category, vars = {}) {
  const cat = { FIA: FIA_DIALOG, BOSS: BOSS_DIALOG, ENGINEER: ENGINEER_DIALOG, RIVAL: RIVAL_DIALOG, FANS: FANS_DIALOG }[category];
  if (!cat) return '';
  const keys = ['intro', 'body', 'reaction', 'outro'];
  const k = keys[Math.floor(Math.random() * keys.length)];
  return _fill(_pick(cat[k][LANG] || cat[k].en), vars);
}

/* Общее количество комбинаций (для отладки) */
function dialogueCombinations() {
  const count = cat => Object.values(cat).reduce((s, c) => s * (c[LANG]?.length || c.en.length), 1);
  return {
    FIA: count(FIA_DIALOG),
    BOSS: count(BOSS_DIALOG),
    ENGINEER: count(ENGINEER_DIALOG),
    RIVAL: count(RIVAL_DIALOG),
    FANS: count(FANS_DIALOG)
  };
}
