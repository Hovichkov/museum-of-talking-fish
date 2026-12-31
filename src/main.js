// «В музее говорящей рыбы» — браузерный детектив без сборки и внешних
// зависимостей. Интерфейс, иллюстрации и вся логика расследования написаны
// на обычных ES-модулях, HTML, CSS и SVG.

import {
  VERSION,
  ROOMS,
  ROOM_ORDER,
  EVIDENCE,
  ITEMS,
  PAIRS,
  QUESTIONS,
  QUESTION_ORDER,
  FINAL
} from './story.js?v=0.6.7';
import { coverArt, roomArt, robotAvatar } from './illustrations.js?v=0.6.7';
import { icon, roomGlyph } from './ui-icons.js?v=0.6.7';

const SAVE_KEY = 'museum-fish-save-v6';
const SAVE_VERSION = 6;
const LEGACY_SAVE_KEYS = ['museum-fish-save-v5', 'museum-fish-save-v4', 'museum-fish-save-v3'];
const OLD_SAVE_KEYS = ['museum-fish-save-v2', 'museum-fish-save-v1'];
const STORAGE_FAIL_MESSAGE = 'Не удалось сохранить прогресс. Пока эта вкладка открыта, можно продолжать';
const CORE_MATERIALS = ['death', 'news', 'museum', 'coffee', 'robots', 'izec'];
const CLOSING_GUIDE_LINE =
  'Благодарю вас за посещение музея Говорящей рыбы. Если у вас остались вопросы, я готов продолжить экскурсию';
const AQUARIUM_SCENE_PROSE =
  'Свет проходит через стекло и ложится на дно аквариума. В глубине приоткрыта створка тоннеля. На табличке осталось имя Джиби.';
const DIBI_FRAGMENT =
  'Jibi одиноко. Jibi хочет домой. [Но] Jibi не может оставить Professor_ страдать';

const KIND_LABELS = {
  exam: 'Осмотр и экспертиза',
  document: 'Документ и показание',
  speech: 'Документ, приписываемый Джиби',
  answer: 'Показание iZec 2'
};

const VERSION_DISPLAY_ORDER = [
  'version_dzhbi',
  'version_robot_help',
  'version_unknown',
  'version_izec',
  'version_izec_history'
];

const SUPPORT_RULES = {
  version_izec: {
    min: 3,
    max: 4,
    pool: [
      'robots',
      'izec',
      'manager',
      'cook',
      'coffee',
      'butler',
      'equipment',
      'computer_access',
      'death',
      'news',
      'jibi_final'
    ],
    okSummary:
      'Каждый выбранный материал поддерживает версию: есть отдельные аргументы о доступе, личном интересе и обстоятельствах смерти или дополнительном мотиве. Точный способ отравления остаётся реконструкцией.'
  },
  version_izec_history: {
    min: 3,
    max: 4,
    pool: [
      'robots',
      'izec',
      'manager',
      'cook',
      'coffee',
      'butler',
      'equipment',
      'computer_access',
      'death',
      'news',
      'jibi_final',
      'gaps'
    ],
    okSummary:
      'Каждый выбранный материал поддерживает версию: есть отдельные аргументы о доступе, возможном мотиве и основаниях подозревать вмешательство в историю Джиби. Конкретная правка документа не доказана.'
  },
  version_robot_help: {
    min: 3,
    max: 4,
    pool: ['jibi_final', 'jibi_dreams', 'robots', 'izec', 'equipment'],
    require: ['jibi_final'],
    requireMessage: 'Без документа, приписываемого Джиби, версия о помощи рыбе не опирается на её решение.',
    group: { ids: ['jibi_dreams', 'robots', 'izec', 'equipment'], minCount: 2 },
    groupMessage:
      'Для версии с участием робота нужны документ, приписываемый Джиби, и ещё два материала о её отношении к роботу, роли робота или аппаратуре.',
    okSummary: 'Каждый выбранный материал поддерживает версию, и она не выдаёт предположение за доказанный факт.'
  },
  version_dzhbi: {
    min: 2,
    max: 4,
    pool: ['jibi_final', 'passage', 'tox', 'death'],
    require: ['jibi_final'],
    requireMessage: 'Без документа, приписываемого Джиби, версия не опирается на приписанное ей решение.',
    group: { ids: ['passage', 'tox'], minCount: 1 },
    groupMessage:
      'Для этой версии нужны документ, приписываемый Джиби, и хотя бы один материал о возможном пути: тоннель в океан или яд не из домашних аквариумов.',
    okSummary: 'Каждый выбранный материал поддерживает версию, и она не выдаёт предположение за доказанный факт.'
  },
  version_unknown: {
    min: 2,
    max: 4,
    pool: [
      'jibi_final',
      'passage',
      'tox',
      'sleeves',
      'equipment',
      'izec',
      'robots',
      'gaps',
      'computer_access',
      'death'
    ],
    okSummary:
      'Каждый выбранный материал оставляет способ или исполнителя неопределёнными; версия не выдаёт предположение за доказанный факт.'
  }
};

function supportLimits(versionId) {
  const rule = SUPPORT_RULES[versionId];
  return rule ? { min: rule.min, max: rule.max } : { min: 2, max: 4 };
}

function versionNeedsDocument(versionId) {
  const rule = SUPPORT_RULES[versionId];
  return Boolean(rule && Array.isArray(rule.require) && rule.require.includes('jibi_final'));
}

function versionAvailable(version) {
  if (!version) return false;
  if (!Array.isArray(version.requires) || version.requires.length === 0) return true;
  return version.requires.every((id) => hasEvidence(id));
}

function knowsCurrentManagement() {
  return Boolean(
    (state.asked && state.asked.q_decisions) ||
    hasEvidence('manager') ||
    (state.discoveries && state.discoveries.powerShift)
  );
}

function versionCardText(version) {
  if (!version) return '';
  switch (version.id) {
    case 'version_izec':
      return knowsCurrentManagement()
        ? 'Дворецкий мог убить профессора и занять место распорядителя дома.'
        : 'Дворецкий мог убить профессора.';
    case 'version_izec_history':
      return knowsCurrentManagement()
        ? 'Убийство, управление домом и возможное вмешательство в документ, приписываемый Джиби.'
        : 'Убийство и возможное вмешательство в документ, приписываемый Джиби.';
    case 'version_robot_help':
      return 'Робот мог помочь Джиби выполнить решение, приписанное ей документом.';
    case 'version_dzhbi':
      return 'Рыба могла сама исполнить решение, приписанное ей документом.';
    case 'version_unknown':
      return hasEvidence('jibi_final')
        ? 'Документ, приписываемый Джиби, приписывает ей решение о смерти, но способ и исполнитель не установлены.'
        : 'Собранные материалы не позволяют уверенно назвать исполнителя и способ отравления.';
    default:
      return version.text || '';
  }
}

function accessSentences(support) {
  const has = (id) => support.includes(id);
  const parts = [];
  if (has('butler')) parts.push('Прежде он служил в доме дворецким и подавал профессору еду и кофе.');
  if (has('coffee')) parts.push('Он приносил профессору утренний кофе; выпил ли профессор именно эту чашку, не установлено.');
  if (parts.length === 0) {
    if (hasEvidence('butler')) parts.push('Прежде он служил в доме дворецким.');
    if (hasEvidence('coffee')) parts.push('Он приносил профессору утренний кофе.');
  }
  return parts;
}

function motiveSentences(support) {
  const has = (id) => support.includes(id);
  const parts = [];
  if (has('robots')) {
    parts.push('Профессор стёр первого iZec; возможный мотив — опасение повторить судьбу предшественника.');
  }
  if (knowsCurrentManagement()) {
    parts.push('После смерти профессора iZec 2 распоряжается обслуживанием и порядком экскурсий.');
  }
  if (has('cook')) {
    parts.push('По словам iZec 2, робот-повар отключён после смерти профессора.');
  }
  return parts;
}

function verdictTexts(versionId, final) {
  const support = Array.isArray(final.support) ? final.support : [];
  const has = (id) => support.includes(id);
  if (versionId === 'version_izec') {
    const parts = ['Вы склоняетесь к тому, что профессора убил iZec 2.'];
    parts.push(...accessSentences(support));
    parts.push(...motiveSentences(support));
    if (hasEvidence('death') || has('death')) parts.push('Установлено отравление ядом животного происхождения.');
    parts.push('Убийство могло освободить iZec 2 от подчинения.');
    const gap =
      hasEvidence('coffee') || has('coffee')
        ? 'Способ отравления остаётся недоказанным: экспертизы кофе нет, и неизвестно, когда и с чем яд попал в организм.'
        : 'Способ отравления остаётся недоказанным: неизвестно, когда и с чем яд попал в организм.';
    return { summary: parts.join(' '), gap };
  }
  if (versionId === 'version_izec_history') {
    const parts = ['Вы склоняетесь к тому, что iZec 2 убил профессора и мог повлиять на историю, приписываемую Джиби.'];
    parts.push(...accessSentences(support));
    parts.push(...motiveSentences(support));
    const knowsGaps = has('gaps') || hasEvidence('gaps');
    if (state.asked && state.asked.q_textprep) {
      parts.push('По словам iZec 2, он передал музею готовые фрагменты документа и помог расположить их в экспозиции.');
      parts.push(
        knowsGaps
          ? 'Доступ к компьютеру и пропуски в документе оставляют открытым вопрос, правился ли текст.'
          : 'Доступ к компьютеру оставляет открытым вопрос, правился ли текст.'
      );
    } else if (state.asked && state.asked.q_files) {
      parts.push('По словам iZec 2, доступ к компьютеру у него был; что сохранилось на диске после смерти профессора, он не проверял.');
      parts.push(
        knowsGaps
          ? 'Пропуски в документе дают повод подозревать вмешательство, но не показывают, что именно изменено.'
          : 'Доступ к компьютеру даёт повод подозревать вмешательство, но не показывает, что именно изменено.'
      );
    } else {
      parts.push(
        knowsGaps
          ? 'Доступ к компьютеру и пропуски в документе дают повод подозревать вмешательство, но не показывают, что именно изменено.'
          : 'Доступ к компьютеру даёт повод подозревать вмешательство, но не показывает, что именно изменено.'
      );
    }
    parts.push('Документ, приписываемый Джиби, мог направить внимание на рыбу.');
    if (hasEvidence('death') || has('death')) parts.push('Установлено отравление ядом животного происхождения.');
    parts.push('Убийство могло освободить iZec 2 от подчинения.');
    return {
      summary: parts.join(' '),
      gap: 'Не подтверждено, что именно было изменено в документе: пропуски не называют ни слов, ни объёма правки.'
    };
  }
  if (versionId === 'version_robot_help') {
    const parts = ['Вы склоняетесь к тому, что iZec 2 помог Джиби выполнить решение, приписанное ей документом.'];
    parts.push('В документе сказано, что Джиби считала профессора достойным смерти; это приписанное ей решение, а не доказанная просьба к роботу.');
    if (has('jibi_dreams')) {
      parts.push('Слова о домашнем роботе, похожем на Джиби, говорят о её отношении к нему, но не о просьбе убить профессора.');
    }
    if (has('robots')) {
      parts.push('Возможный мотив робота — опасение повторить судьбу стёртого предшественника.');
    }
    if (has('izec')) parts.push('Программа iZec 2 не обновлялась.');
    if (has('equipment')) {
      parts.push('Уничтоженная аппаратура относится к обстоятельствам дома, но не показывает, как было исполнено решение.');
    }
    return {
      summary: parts.join(' '),
      gap: 'Не доказано, что Джиби просила iZec 2 убить профессора: документ лишь приписывает ей решение.'
    };
  }
  if (versionId === 'version_dzhbi') {
    const parts = ['Вы склоняетесь к тому, что профессора убила Джиби.'];
    parts.push('В документе сказано, что она считала профессора достойным смерти; это суждение, а не признание в убийстве.');
    if (has('passage')) parts.push('Тоннель соединяет аквариум кабинета с океаном.');
    if (has('tox')) parts.push('Яд не из домашних аквариумов допускает океанское происхождение.');
    if (has('death')) parts.push('Установлено отравление ядом животного происхождения.');
    return {
      summary: parts.join(' '),
      gap: 'Не доказано, что Джиби действительно совершила убийство: документ приписывает ей решение, но не описывает исполнение.'
    };
  }
  if (versionId === 'version_unknown') {
    const hasDoc = hasEvidence('jibi_final');
    if (!hasDoc) {
      const bodyFoundKnown = hasEvidence('news') || hasEvidence('coffee') || Boolean(state.asked && state.asked.q_who);
      return {
        summary: bodyFoundKnown
          ? 'Собранные материалы не позволяют уверенно назвать исполнителя. Можно установить, кто нашёл тело.'
          : 'Собранные материалы не позволяют уверенно назвать исполнителя.',
        gap: 'Кто и когда дал профессору яд, установить не удалось.'
      };
    }
    const parts = ['Документ, приписываемый Джиби, приписывает ей решение о смерти, но исполнитель и способ не установлены.'];
    const reliability = [];
    if (has('gaps')) reliability.push('в тексте есть пропуски');
    if (has('computer_access')) reliability.push('доступ к компьютеру был у iZec 2');
    if (reliability.length > 0) {
      parts.push(`Надёжность документа не подтверждена: ${reliability.join(', ')}.`);
    }
    if (has('passage')) parts.push('Тоннель в океан делает путь возможным, но не называет исполнителя.');
    else if (has('tox')) parts.push('Яд не из домашних аквариумов допускает океанское происхождение, но не называет исполнителя.');
    else if (has('sleeves')) parts.push('Мокрые от солёной воды рукава остаются без объяснения.');
    else if (has('equipment')) parts.push('Уничтоженная аппаратура не называет того, кто действовал.');
    else if (has('izec')) parts.push('Старая программа iZec 2 не указывает на виновного.');
    else if (has('robots')) parts.push('Сведения о роботе не доказывают его участия.');
    return {
      summary: parts.join(' '),
      gap: 'Кто и когда дал профессору яд, установить не удалось.'
    };
  }
  return { summary: '', gap: '' };
}

function orderedFinalVersions() {
  const ordered = [];
  VERSION_DISPLAY_ORDER.forEach((id) => {
    const version = FINAL.versions.find((entry) => entry.id === id);
    if (version) ordered.push(version);
  });
  FINAL.versions.forEach((version) => {
    if (!VERSION_DISPLAY_ORDER.includes(version.id)) ordered.push(version);
  });
  return ordered;
}

const DOCUMENT_ITEM_IDS = ['hall_news', 'office_doc'];

function sourceTargets(evidenceId) {
  const evidence = EVIDENCE[evidenceId];
  if (!evidence) return [];
  const targets = [];
  Object.keys(ITEMS).forEach((itemId) => {
    const item = ITEMS[itemId];
    if (!evidenceList(item.evidence).includes(evidenceId)) return;
    const isDocument = DOCUMENT_ITEM_IDS.includes(itemId) || evidence.kind === 'speech';
    targets.push({
      key: `item:${itemId}`,
      label: isDocument ? 'К документу' : 'К предмету'
    });
  });
  const askedQuestionId = QUESTION_ORDER.find(
    (qid) => Boolean(state.asked[qid]) && evidenceList(QUESTIONS[qid].evidence).includes(evidenceId)
  );
  if (askedQuestionId) {
    targets.push({ key: `answer:${askedQuestionId}`, label: 'К ответу iZec 2' });
  }
  return targets;
}

function sourceButtonsMarkup(evidenceId, extraClass = '') {
  return sourceTargets(evidenceId)
    .map((target) => `<button class="ev-more ${extraClass}" data-action="go-source" data-evidence="${esc(evidenceId)}" data-source="${esc(target.key)}">${esc(target.label)}</button>`)
    .join('');
}

function evidenceSpeechParts(evidenceId) {
  const evidence = EVIDENCE[evidenceId];
  if (!evidence || evidence.kind !== 'speech') return null;
  for (const itemId of Object.keys(ITEMS)) {
    const item = ITEMS[itemId];
    if (!item.speech || !Array.isArray(item.speech.parts)) continue;
    if (!evidenceList(item.evidence).includes(evidenceId)) continue;
    return { parts: item.speech.parts, note: item.speech.note || '' };
  }
  return null;
}

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      default: return '&#39;';
    }
  });
}

function freshFinal() {
  return {
    step: 1,
    established: [],
    establishedFeedback: null,
    versionId: null,
    support: [],
    supportFeedback: null,
    gate: false,
    solved: false
  };
}

function defaultDiscoveries() {
  return { dates: false, deathLink: false, historyDoubt: false, powerShift: false };
}

function defaultState() {
  return {
    version: SAVE_VERSION,
    gameVersion: VERSION,
    started: false,
    room: 'hall',
    evidence: [],
    important: [],
    inspected: {},
    asked: {},
    solvedPairs: [],
    discoveries: defaultDiscoveries(),
    final: freshFinal(),
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}

function defaultUi() {
  return {
    screen: 'start',
    sheet: null,
    confirm: null,
    notebookTab: 'evidence',
    notebookMode: 'collection',
    evidenceFilter: 'all',
    notebookScroll: 0,
    notebookVisited: false,
    markHint: true,
    aquariumScene: false,
    aquariumReread: false,
    aquariumFragmentSeen: false,
    finalSupportAll: false,
    selected: [],
    pairResult: null,
    compareScroll: null,
    expandedEvidence: {},
    hint: null,
    notice: null
  };
}

let state = defaultState();
let hasSave = false;
let ui = defaultUi();
let toastTimer = null;
let storageFailed = false;
let storageNoticeShown = false;
let storageNoticeUntil = 0;
let pendingLegacyCleanup = false;

function pairLogicalKey(pair) {
  return pair ? pair.logicalKey || pair.key : '';
}

function canonicalPairKey(key) {
  const pair = PAIRS.find((entry) => entry.key === key || pairLogicalKey(entry) === key);
  return pair ? pairLogicalKey(pair) : '';
}

function canonicalSolvedPairs(list) {
  const keys = [];
  (Array.isArray(list) ? list : []).forEach((key) => {
    const canonical = canonicalPairKey(key);
    if (canonical && !keys.includes(canonical)) keys.push(canonical);
  });
  return keys;
}

function computeDiscoveries(source) {
  const solved = new Set(canonicalSolvedPairs(source.solvedPairs));
  const asked = source.asked && typeof source.asked === 'object' ? source.asked : {};
  return {
    dates: solved.has('time-gap') && Boolean(asked.q_date),
    deathLink:
      (solved.has('salt-water') && Boolean(asked.q_sleeves)) ||
      solved.has('ocean-poison') ||
      solved.has('coffee-death') ||
      (solved.has('who-broke') && Boolean(asked.q_equipment)),
    historyDoubt:
      (solved.has('access-document') && Boolean(asked.q_textprep)) ||
      (solved.has('access-gaps') && Boolean(asked.q_files)),
    powerShift: ['cook-manager', 'butler-manager', 'robots-manager'].some((key) => solved.has(key))
  };
}

function migrateLegacyEvidence(list) {
  const ids = Array.isArray(list) ? list.filter((id) => Boolean(EVIDENCE[id])) : [];
  const next = new Set(ids);
  if (next.has('news')) {
    next.add('computer_access');
    next.add('coffee');
  }
  if (next.has('izec')) next.add('butler');
  if (next.has('jibi_final')) next.add('gaps');
  return Array.from(next);
}

function mapLegacyVersionId(versionId) {
  if (versionId === 'version_alone') return 'version_dzhbi';
  if (versionId === 'version_robot') return 'version_robot_help';
  return FINAL.versions.some((version) => version.id === versionId) ? versionId : null;
}

function normalizeFeedback(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  if (typeof value.ok !== 'boolean') return null;
  if (!Array.isArray(value.items)) return null;
  const items = [];
  for (const item of value.items) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
    items.push({
      ...(typeof item.id === 'string' ? { id: item.id } : {}),
      ...(typeof item.kind === 'string' ? { kind: item.kind } : {}),
      ...(typeof item.ok === 'boolean' ? { ok: item.ok } : {}),
      ...(typeof item.itemId === 'string' ? { itemId: item.itemId } : {}),
      ...(typeof item.button === 'string' ? { button: item.button } : {}),
      text: typeof item.text === 'string' ? item.text : '',
      note: typeof item.note === 'string' ? item.note : ''
    });
  }
  return {
    ok: value.ok,
    summary: typeof value.summary === 'string' ? value.summary : '',
    items
  };
}

function normalizeState(raw, options = {}) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !raw.started) return null;
  const legacy = Boolean(options.legacy);
  const base = defaultState();
  base.started = true;
  base.room = ROOMS[raw.room] ? raw.room : 'hall';
  const rawEvidence = Array.isArray(raw.evidence) ? raw.evidence : [];
  base.evidence = legacy
    ? migrateLegacyEvidence(rawEvidence)
    : Array.from(new Set(rawEvidence.filter((id) => Boolean(EVIDENCE[id]))));
  base.important = Array.isArray(raw.important)
    ? Array.from(new Set(raw.important.filter((id) => base.evidence.includes(id))))
    : [];

  base.inspected = {};
  if (raw.inspected && typeof raw.inspected === 'object' && !Array.isArray(raw.inspected)) {
    Object.keys(raw.inspected).forEach((id) => {
      if (ITEMS[id] && raw.inspected[id]) base.inspected[id] = true;
    });
  }

  base.asked = {};
  if (raw.asked && typeof raw.asked === 'object' && !Array.isArray(raw.asked)) {
    Object.keys(raw.asked).forEach((id) => {
      if (QUESTIONS[id] && raw.asked[id]) base.asked[id] = true;
    });
  }

  base.solvedPairs = canonicalSolvedPairs(raw.solvedPairs);

  const rf = raw.final && typeof raw.final === 'object' && !Array.isArray(raw.final) ? raw.final : {};
  const rawVersionId = typeof rf.versionId === 'string' ? rf.versionId : null;
  const versionId = legacy
    ? mapLegacyVersionId(rawVersionId)
    : FINAL.versions.some((version) => version.id === rawVersionId)
      ? rawVersionId
      : null;
  const versionKnown = Boolean(versionId);
  const established = Array.isArray(rf.established)
    ? Array.from(new Set(rf.established.filter(
      (id) => typeof id === 'string' && FINAL.established.some((option) => option.id === id)
    )))
    : [];
  const rawSupport = Array.isArray(rf.support)
    ? Array.from(new Set(rf.support.filter((id) => typeof id === 'string' && base.evidence.includes(id)))).slice(0, 4)
    : [];
  let establishedFeedback = normalizeFeedback(rf.establishedFeedback);
  if (
    establishedFeedback &&
    establishedFeedback.ok === true &&
    established.length >= 2 &&
    !evaluateEstablished(established, base).ok
  ) {
    establishedFeedback = null;
  }
  let supportFeedback = versionKnown ? normalizeFeedback(rf.supportFeedback) : null;
  const rawSolved = rf.solved === true;
  const rawStep = [1, 2, 3, 4].includes(rf.step) ? rf.step : (rawSolved ? 4 : 1);
  const factsConfirmed = Boolean(
    establishedFeedback &&
    establishedFeedback.ok === true &&
    established.length >= 2 &&
    evaluateEstablished(established, base).ok
  );
  let solved = rawSolved && versionKnown;
  let support = versionKnown ? rawSupport : [];
  let step;

  if (solved) {
    step = 4;
  } else if (!versionKnown) {
    support = [];
    supportFeedback = null;
    solved = false;
    const reachedVersionStage = rawStep >= 2 || rawSolved;
    step = reachedVersionStage && factsConfirmed ? 2 : 1;
  } else {
    step = Math.min(Math.max(1, rawStep), 3);
  }

  const gate = !legacy && !solved && step >= 2 && versionKnown && rf.gate === true;
  base.final = {
    step,
    established,
    establishedFeedback,
    versionId: versionKnown ? versionId : null,
    support,
    supportFeedback,
    gate,
    solved
  };

  const computedDiscoveries = computeDiscoveries(base);
  const storedDiscoveries =
    raw.discoveries && typeof raw.discoveries === 'object' && !Array.isArray(raw.discoveries)
      ? raw.discoveries
      : {};
  base.discoveries = {
    dates: computedDiscoveries.dates || storedDiscoveries.dates === true,
    deathLink: computedDiscoveries.deathLink || storedDiscoveries.deathLink === true,
    historyDoubt: computedDiscoveries.historyDoubt || storedDiscoveries.historyDoubt === true,
    powerShift: computedDiscoveries.powerShift || storedDiscoveries.powerShift === true
  };
  base.createdAt = Number(raw.createdAt) || Date.now();
  base.updatedAt = Number(raw.updatedAt) || Date.now();
  return base;
}

function loadCurrentState() {
  try {
    const rawText = localStorage.getItem(SAVE_KEY);
    if (!rawText) return null;
    const raw = JSON.parse(rawText);
    if (!raw || raw.version !== SAVE_VERSION) return null;
    return normalizeState(raw);
  } catch (error) {
    return null;
  }
}

function loadLegacyState() {
  for (const key of LEGACY_SAVE_KEYS) {
    try {
      const rawText = localStorage.getItem(key);
      if (!rawText) continue;
      const raw = JSON.parse(rawText);
      if (!raw || ![3, 4, 5].includes(raw.version)) continue;
      const normalized = normalizeState(raw, { legacy: raw.version < 5 });
      if (normalized) return { state: normalized, version: raw.version, key };
    } catch (error) {
      // Пробуем следующее старое сохранение.
    }
  }
  return null;
}

function saveState(options = {}) {
  if (!state.started) return true;
  state.gameVersion = VERSION;
  state.updatedAt = Date.now();
  hasSave = true;
  let saved = false;
  try {
    const serialized = JSON.stringify(state);
    localStorage.setItem(SAVE_KEY, serialized);
    const stored = localStorage.getItem(SAVE_KEY);
    saved = typeof stored === 'string' && stored === serialized;
  } catch (error) {
    saved = false;
  }
  storageFailed = !saved;
  if (saved) {
    if (pendingLegacyCleanup) {
      try {
        LEGACY_SAVE_KEYS.forEach((key) => localStorage.removeItem(key));
        OLD_SAVE_KEYS.forEach((key) => localStorage.removeItem(key));
        pendingLegacyCleanup = false;
      } catch (error) {
        // Старые ключи уберём при следующей успешной записи.
      }
    }
  } else {
    notifyStorageFailure({ silent: Boolean(options.silent) });
  }
  return saved;
}

function hasEvidence(id) {
  return Boolean(id) && state.evidence.includes(id);
}

function addEvidence(id) {
  if (!id || !EVIDENCE[id]) return 'none';
  if (state.evidence.includes(id)) return 'already';
  state.evidence.push(id);
  if (state.final && state.final.establishedFeedback) state.final.establishedFeedback = null;
  return 'new';
}

function evidenceList(value) {
  if (Array.isArray(value)) return value.filter((id) => Boolean(EVIDENCE[id]));
  return value && EVIDENCE[value] ? [value] : [];
}

function addEvidenceSet(value) {
  const results = {};
  evidenceList(value).forEach((id) => {
    results[id] = addEvidence(id);
  });
  return results;
}

function isImportant(id) {
  return state.important.includes(id);
}

function toggleImportant(evidenceId) {
  if (!hasEvidence(evidenceId)) return;
  const index = state.important.indexOf(evidenceId);
  if (index >= 0) state.important.splice(index, 1);
  else state.important.push(evidenceId);
  saveState();
  renderPreservingScroll();
}

function markButtonMarkup(evidenceId, extraClass = '') {
  const evidence = EVIDENCE[evidenceId];
  if (!evidence) return '';
  const marked = isImportant(evidenceId);
  return `<button class="mark-btn ${marked ? 'is-on' : ''} ${extraClass}" data-action="toggle-important" data-evidence="${evidenceId}" aria-pressed="${marked}" aria-label="${marked ? 'Убрать отметку важности' : 'Отметить как важное'}: ${esc(evidence.title)}">
    ${icon('star', 15, 1.9)}
    <span>${marked ? 'Убрать отметку' : 'Отметить как важное'}</span>
  </button>`;
}

function baseDiscoveriesReady() {
  const discoveries = state.discoveries || defaultDiscoveries();
  return Boolean(discoveries.dates && discoveries.deathLink);
}

function establishedSourcesKnown(option, context = state) {
  if (!Array.isArray(option.sources) || option.sources.length === 0) return true;
  const evidence = context && Array.isArray(context.evidence) ? context.evidence : [];
  return option.sources.every((id) => evidence.includes(id));
}

function establishedTestimonyKnown(option, context = state) {
  return Boolean(option.testimony && context && context.asked && context.asked[option.testimony]);
}

function establishedOptionVisible(option, context = state) {
  const evidence = context && Array.isArray(context.evidence) ? context.evidence : [];
  if (Array.isArray(option.requires) && option.requires.length > 0) {
    return option.requires.every((id) => evidence.includes(id));
  }
  if (Array.isArray(option.sources) && option.sources.length > 0) {
    return establishedSourcesKnown(option, context) || establishedTestimonyKnown(option, context);
  }
  return true;
}

function evidenceSourceItem(evidenceId) {
  for (const itemId of Object.keys(ITEMS)) {
    if (evidenceList(ITEMS[itemId].evidence).includes(evidenceId)) return itemId;
  }
  return null;
}

function missingOptionItems(option, context = state) {
  const pref = Array.isArray(option.sourceItems) ? option.sourceItems.filter((id) => ITEMS[id]) : [];
  const evidence = context && Array.isArray(context.evidence) ? context.evidence : [];
  const inspected = context && context.inspected ? context.inspected : {};
  const missingSources = Array.isArray(option.sources)
    ? option.sources.filter((id) => !evidence.includes(id))
    : [];
  const covered = new Set();
  pref.forEach((itemId) => {
    evidenceList(ITEMS[itemId].evidence).forEach((evidenceId) => covered.add(evidenceId));
  });
  const ids = pref.filter((itemId) => !inspected[itemId]);
  missingSources.forEach((evidenceId) => {
    if (covered.has(evidenceId)) return;
    const itemId = evidenceSourceItem(evidenceId);
    if (itemId && !ids.includes(itemId)) ids.push(itemId);
  });
  if (ids.length === 0) {
    pref.forEach((itemId) => {
      if (!ids.includes(itemId)) ids.push(itemId);
    });
  }
  return ids;
}

function versionGatesReady(versionId) {
  if (!baseDiscoveriesReady()) return false;
  const discoveries = state.discoveries || defaultDiscoveries();
  if (versionId === 'version_izec_history') {
    return Boolean(discoveries.historyDoubt && discoveries.powerShift);
  }
  return true;
}

function draftReady() {
  return CORE_MATERIALS.every((id) => state.evidence.includes(id));
}

function completionReady() {
  return draftReady() && versionGatesReady(state.final.versionId);
}

function syncDiscoveries() {
  const before = state.discoveries || defaultDiscoveries();
  const next = computeDiscoveries(state);
  state.discoveries = next;
  const newly = [];
  if (!before.dates && next.dates) newly.push('dates');
  if (!before.deathLink && next.deathLink) newly.push('deathLink');
  if (!before.historyDoubt && next.historyDoubt) newly.push('historyDoubt');
  if (!before.powerShift && next.powerShift) newly.push('powerShift');
  return newly;
}

function discoveryToast(newly) {
  if (!newly || newly.length === 0) return '';
  switch (newly[0]) {
    case 'dates':
      return 'Открытие: даты исчезновения Джиби сверены, и iZec 2 объяснил сообщение газеты.';
    case 'deathLink':
      return 'Открытие: обстоятельства смерти связываются с возможным путём яда, кофе или ролью iZec 2.';
    case 'historyDoubt':
      return 'Открытие: документ, приписываемый Джиби, не независим от iZec 2 — доступ и пропуски позволяют спросить о правке.';
    case 'powerShift':
      return 'Открытие: iZec 2 распоряжается обслуживанием дома; прежняя роль дворецкого изменилась.';
    default:
      return 'Новое открытие сохранено в блокноте.';
  }
}

function isQuestionUnlocked(question) {
  const requires = question.requires || {};
  if (requires.always) return true;
  if (requires.evidence) return hasEvidence(requires.evidence);
  if (requires.pair) return state.solvedPairs.includes(canonicalPairKey(requires.pair));
  return false;
}

function availableQuestions() {
  return QUESTION_ORDER.map((id) => QUESTIONS[id]).filter(isQuestionUnlocked);
}

function unreadQuestionCount() {
  return availableQuestions().filter((question) => !state.asked[question.id]).length;
}

function showToast(message, options = {}) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  if (!message) {
    toast.classList.remove('is-visible');
    return;
  }
  if (!options.priority && Date.now() < storageNoticeUntil && toast.textContent === STORAGE_FAIL_MESSAGE) {
    return;
  }
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  const duration = options.priority ? 6000 : 3600;
  if (options.priority) storageNoticeUntil = Date.now() + duration;
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, duration);
}

function notifyStorageFailure({ silent = false } = {}) {
  if (storageNoticeShown) return;
  storageNoticeShown = true;
  if (!silent) showToast(STORAGE_FAIL_MESSAGE, { priority: true });
}

function progressKey() {
  const discoveries = state.discoveries || defaultDiscoveries();
  return [
    state.evidence.length,
    state.solvedPairs.length,
    Object.keys(state.asked).length,
    state.final.solved ? 1 : 0,
    state.final.gate ? 1 : 0,
    Object.keys(state.inspected).length,
    discoveries.dates ? 1 : 0,
    discoveries.deathLink ? 1 : 0,
    discoveries.historyDoubt ? 1 : 0,
    discoveries.powerShift ? 1 : 0
  ].join(':');
}

function getHint() {
  if (!state.final.solved) {
    const gates = missingGates();
    if (gates.length > 0) {
      return {
        direction: gates.map((gate) => gate.direction).join(' '),
        specific: gates
          .map((gate) => [gate.hint, gate.specific].filter(Boolean).join(' '))
          .filter(Boolean)
          .join(' ')
      };
    }
    if (!draftReady()) {
      return {
        direction: 'Осталось осмотреть оставшиеся предметы в музее.',
        specific: 'Проверьте комнаты, где ещё не все предметы осмотрены.'
      };
    }
    return {
      direction: 'Основные материалы собраны, ключевые проверки сделаны. Можно переходить к реконструкции.',
      specific: 'В блокноте нажмите «Открыть реконструкцию»: отметьте установленное, выберите версию и укажите её опору.'
    };
  }

  return {
    direction: 'Реконструкция завершена. Можно перечитать её, пересмотреть вывод или продолжить осмотр музея.',
    specific: 'В блокноте откройте вкладку «Материалы» и нажмите «Открыть реконструкцию» или «Пересмотреть реконструкцию».'
  };
}

/* ------------------------------------------------------------------ */
/* Стартовый экран и комната                                           */
/* ------------------------------------------------------------------ */

function startMarkup() {
  const saved = hasSave && state.started;
  const solved = saved && state.final.solved;
  const saveNote = saved
    ? `<p class="start-save-note">${
        solved
          ? `${storageFailed ? 'Реконструкция готова' : 'Реконструкция сохранена'} · можно вернуться в музей`
          : `${esc(ROOMS[state.room].name)} · материалов в блокноте: ${state.evidence.length}`
      }</p>`
    : '';
  const primaryLabel = saved
    ? solved
      ? 'Вернуться в музей'
      : 'Продолжить расследование'
    : 'Начать расследование';
  const primaryAction = saved ? 'continue-game' : 'start-new-game';
  const secondary = saved
    ? '<button class="btn btn-secondary btn-block" data-action="confirm-new-game">Начать заново</button>'
    : '';
  const lead = solved
    ? 'Вы уже завершили реконструкцию. Можно вернуться в музей, перечитать или пересмотреть выводы, начать расследование заново.'
    : 'Дом-музей на берегу Атлантики. Профессор мёртв, его говорящая рыба исчезла, а вежливый робот-экскурсовод отвечает только на заданные вопросы.';
  const notice = ui.notice
    ? `<div class="update-note" role="note"><strong>${esc(ui.notice.title)}</strong><span>${esc(ui.notice.text)}</span></div>`
    : '';

  return `<main class="start-screen">
    <div class="start-art">${coverArt()}</div>
    <div class="start-stamp">Атлантическое побережье Флориды · сентябрь 2030</div>
    <div class="start-content">
      <p class="start-kicker">${solved ? 'Расследование завершено' : 'Камерный детектив'}</p>
      <h1 class="start-title">В музее<br><em>говорящей</em><br>рыбы</h1>
      <p class="start-lead">${esc(lead)}</p>
      ${notice}
      ${saveNote}
      <div class="start-actions">
        <button class="btn btn-primary btn-block" data-action="${primaryAction}">${primaryLabel}</button>
        ${secondary}
      </div>
      <p class="start-foot">Расследование на 15–25 минут${storageFailed ? '' : ' · прогресс сохраняется'} · версия ${esc(VERSION)}</p>
    </div>
  </main>`;
}

function roomMarkerMarkup(item, number) {
  const found = Boolean(state.inspected[item.id]);
  return `<button class="room-marker ${found ? 'is-found' : ''}" style="left:${item.x}%;top:${item.y}%" data-action="inspect" data-item="${item.id}" aria-label="Предмет ${number}: ${esc(item.title)}${found ? ', осмотрено' : ''}">
    <span class="room-marker-num">${number}</span>
    <span class="room-marker-check" aria-hidden="true">${icon('check', 11, 2.8)}</span>
  </button>`;
}

function roomItemsMarkup(room) {
  const rows = room.items
    .map((id, index) => {
      const item = ITEMS[id];
      const found = Boolean(state.inspected[item.id]);
      return `<button class="room-item ${found ? 'is-found' : ''}" data-action="inspect" data-item="${item.id}">
        <span class="room-item-num">${index + 1}</span>
        <span class="room-item-main">
          <span class="room-item-name">${esc(item.title)}</span>
          <span class="room-item-state">${found ? 'Осмотрено' : 'Не осмотрено'}</span>
        </span>
        <span class="room-item-check" aria-hidden="true">${icon('check', 15, 2.4)}</span>
      </button>`;
    })
    .join('');
  return `<section class="room-items" aria-label="Предметы комнаты">
    <p class="room-items-title">Предметы комнаты</p>
    <div class="room-items-list">${rows}</div>
  </section>`;
}

function aquariumSceneMarkup() {
  const reread = Boolean(ui.aquariumReread);
  const fragmentKnown = Boolean(
    ui.aquariumFragmentSeen || hasEvidence('jibi_dreams') || state.inspected.bedroom_notebook
  );
  const fragmentButtonLabel = reread
    ? 'Скрыть фрагмент'
    : fragmentKnown
      ? 'Перечитать фрагмент'
      : 'Прочитать фрагмент';
  return `<section class="aquarium-scene" aria-label="Кабинет · у пустого аквариума">
    <div class="aquarium-copy">
      <p class="aquarium-kicker">Кабинет · пустой аквариум</p>
      <p class="aquarium-prose">${esc(AQUARIUM_SCENE_PROSE)}</p>
    </div>
    <div class="aquarium-fragment-area">
      <button class="btn btn-secondary btn-small btn-block aquarium-reread" data-action="aquarium-reread" aria-expanded="${reread}">${fragmentButtonLabel}</button>
      ${reread ? `<div class="aquarium-fragment" role="note">
        <p class="aquarium-fragment-kicker">Документ, приписываемый Джиби · фрагмент</p>
        <p class="aquarium-fragment-text">${esc(DIBI_FRAGMENT)}</p>
      </div>` : ''}
    </div>
    <div class="aquarium-guide" aria-label="Комментарий экскурсовода">
      ${robotAvatar(40)}
      <div class="guide-main">
        <p class="guide-name">iZec 2 · экскурсовод</p>
        <p class="guide-text">${esc(CLOSING_GUIDE_LINE)}</p>
      </div>
    </div>
    <div class="aquarium-nav">
      <button class="btn btn-primary btn-block" data-action="aquarium-continue">Продолжить осмотр музея</button>
      <button class="btn btn-secondary btn-block" data-action="aquarium-reconstruction">Вернуться к реконструкции</button>
    </div>
  </section>`;
}

function gameMarkup() {
  const room = ROOMS[state.room] || ROOMS.hall;
  const roomNumber = ROOM_ORDER.indexOf(room.id) + 1;
  const unread = unreadQuestionCount();
  const readyDot = draftReady() && !state.final.solved;
  const dotLabel = completionReady() ? 'итог' : '';
  const dotMarkup = readyDot
    ? dotLabel
      ? `<span class="nav-dot is-final">${dotLabel}</span>`
      : '<span class="nav-dot"></span>'
    : '';
  const activeType = ui.sheet ? ui.sheet.type : null;
  const markers = room.items
    .map((id, index) => roomMarkerMarkup(ITEMS[id], index + 1))
    .join('');
  const aquariumScene = room.id === 'office' && Boolean(ui.aquariumScene);

  const guideText =
    state.final.solved && room.id === 'hall' ? CLOSING_GUIDE_LINE : room.intro;

  const roomBody = aquariumScene
    ? aquariumSceneMarkup()
    : `${roomItemsMarkup(room)}
      <section class="guide-card" aria-label="Комментарий экскурсовода">
        ${robotAvatar(46)}
        <div class="guide-main">
          <p class="guide-name">iZec 2 · экскурсовод</p>
          <p class="guide-text">${esc(guideText)}</p>
        </div>
      </section>`;

  return `<div class="game">
    <header class="topbar">
      <div class="topbar-brand">
        <span class="topbar-kicker">Дом-музей Джонатана Айза</span>
        <h1 class="topbar-room">${esc(room.name)}</h1>
      </div>
      <button class="icon-btn" data-action="open-menu" aria-label="Открыть меню">${icon('menu', 22)}</button>
    </header>

    <main class="room-view" id="room-view">
      <section class="room-art-wrap" aria-label="${esc(room.name)}: ${esc(room.subtitle)}">
        <div class="room-art-frame">
          ${roomArt(room.id)}
          ${aquariumScene ? '' : `<div class="hotspots">${markers}</div>`}
        </div>
        <div class="art-caption">
          <span class="art-caption-index">Комната ${roomNumber} из ${ROOM_ORDER.length}</span>
          <span class="art-caption-title">${esc(room.subtitle)}</span>
        </div>
      </section>

      ${roomBody}
    </main>

    <nav class="bottom-nav" aria-label="Основные действия">
      <button class="nav-btn ${activeType === 'rooms' ? 'is-active' : ''}" data-action="open-rooms">
        ${icon('rooms', 22)}
        <span>Комнаты</span>
      </button>
      <button class="nav-btn ${activeType === 'ask' ? 'is-active' : ''}" data-action="open-ask">
        ${icon('ask', 22)}
        <span>Спросить iZec</span>
        ${unread > 0 ? `<span class="nav-badge" aria-label="Новых вопросов: ${unread}">${unread}</span>` : ''}
      </button>
      <button class="nav-btn ${activeType === 'notebook' ? 'is-active' : ''}" data-action="open-notebook">
        ${icon('notebook', 22)}
        <span>Блокнот</span>
        ${dotMarkup}
      </button>
    </nav>
  </div>`;
}

/* ------------------------------------------------------------------ */
/* Каркас шторок                                                       */
/* ------------------------------------------------------------------ */

function sheetFrame({ kicker, title, body, footer = '', ariaLabel = '' }) {
  return `<div class="overlay">
    <section class="sheet" role="dialog" aria-modal="true" aria-label="${esc(ariaLabel || title)}">
      <header class="sheet-head">
        <div class="sheet-head-main">
          <p class="sheet-kicker">${esc(kicker)}</p>
          <h2 class="sheet-title">${esc(title)}</h2>
        </div>
        <button class="icon-btn sheet-close" data-action="close-sheet" aria-label="Закрыть">${icon('close', 20)}</button>
      </header>
      <div class="sheet-body">${body}</div>
      ${footer ? `<footer class="sheet-footer">${footer}</footer>` : ''}
    </section>
  </div>`;
}

function speechMarkup(speech) {
  const parts = Array.isArray(speech.parts)
    ? speech.parts
    : [{ title: 'Документ, приписываемый Джиби', text: speech.text || '' }];
  const blocks = parts
    .map(
      (part, index) => `<div class="speech-block ${index > 0 ? 'speech-part' : ''}">
        <p class="speech-kicker">${esc(part.title)}</p>
        <p class="speech-text">${esc(part.text)}</p>
      </div>`
    )
    .join('');
  return `${blocks}${speech.note ? `<p class="speech-note">${esc(speech.note)}</p>` : ''}`;
}

function extendedMarkup(extended) {
  if (!extended) return '';
  return `<details class="extended">
    <summary>${esc(extended.summary)}</summary>
    <div class="extended-body">
      <p class="extended-title">${esc(extended.title)}</p>
      <p class="extended-text">${esc(extended.text)}</p>
    </div>
  </details>`;
}

function rewardMarkup(evidence, result) {
  if (!evidence) return '';
  const isNew = result === 'new';
  return `<div class="reward-card">
    <div class="reward-icon">${icon(isNew ? 'check' : 'notebook', 18, 2)}</div>
    <div class="reward-main">
      <p class="reward-kicker">${isNew ? 'Материал добавлен в блокнот' : 'Материал уже в блокноте'}</p>
      <p class="reward-title">${esc(evidence.title)}</p>
      <p class="reward-excerpt">${esc(evidence.excerpt)}</p>
      ${markButtonMarkup(evidence.id, 'mark-btn-reward')}
    </div>
  </div>`;
}

function rewardsMarkup(ids, results) {
  return ids
    .map((id) => {
      const evidence = EVIDENCE[id];
      if (!evidence) return '';
      const result = results && results[id] ? results[id] : 'already';
      return rewardMarkup(evidence, result);
    })
    .join('');
}

/* ------------------------------------------------------------------ */
/* Панель предмета                                                     */
/* ------------------------------------------------------------------ */

function itemMarkup(sheet) {
  const item = ITEMS[sheet.itemId];
  if (!item) return '';
  const evIds = evidenceList(item.evidence);
  let extra = '';
  if (item.speech) extra += speechMarkup(item.speech);
  if (item.extended) extra += extendedMarkup(item.extended);
  if (evIds.length > 0) {
    extra += rewardsMarkup(evIds, sheet.evResults);
  } else {
    extra += '<p class="item-source-note">Вы запоминаете эту деталь. Отдельного материала в блокноте она не образует.</p>';
  }
  const body = `<p class="item-prose">${esc(item.description)}</p>${extra}`;
  const footer = sheet.fromNotebook
    ? '<button class="btn btn-primary btn-block" data-action="close-sheet">Вернуться в блокнот</button>'
    : '<button class="btn btn-primary btn-block" data-action="close-sheet">Понятно</button>';
  return sheetFrame({
    kicker: `${ROOMS[item.room].name} · осмотр предмета`,
    title: item.title,
    body,
    footer
  });
}

function evidenceSheetMarkup(sheet) {
  const evidence = EVIDENCE[sheet.evidenceId];
  if (!evidence) return '';
  const speech = evidenceSpeechParts(evidence.id);
  const body = `<p class="item-prose">${esc(evidence.excerpt)}</p>
    <div class="ev-detail is-sheet">${esc(evidence.detail)}</div>
    ${speech ? `<div class="ev-speech-full">${speechMarkup(speech)}</div>` : ''}
    <div class="evidence-sheet-actions">
      ${markButtonMarkup(evidence.id)}
      ${sourceButtonsMarkup(evidence.id, 'ev-more-wide')}
    </div>`;
  const footer = sheet.fromNotebook
    ? '<button class="btn btn-primary btn-block" data-action="close-sheet">Назад к блокноту</button>'
    : '<button class="btn btn-primary btn-block" data-action="close-sheet">Понятно</button>';
  return sheetFrame({
    kicker: `Материал · ${evidence.sourceName}`,
    title: evidence.title,
    body,
    footer
  });
}

/* ------------------------------------------------------------------ */
/* Комнаты                                                             */
/* ------------------------------------------------------------------ */

function roomsMarkup() {
  const cards = ROOM_ORDER.map((id) => {
    const room = ROOMS[id];
    const current = state.room === id;
    const total = room.items.length;
    const done = room.items.filter((itemId) => state.inspected[itemId]).length;
    const meta = done === total ? 'Все предметы осмотрены' : `Осмотрено ${done} из ${total}`;
    const status = current
      ? '<span class="room-card-status is-here">Вы здесь</span>'
      : `<span class="room-card-status" aria-hidden="true">${icon('chevron-right', 22)}</span>`;
    return `<button class="room-card ${current ? 'is-current' : ''}" data-action="go-room" data-room="${id}">
      <span class="room-glyph">${roomGlyph(id, 26)}</span>
      <span class="room-card-main">
        <span class="room-card-title">${esc(room.name)}</span>
        <span class="room-card-desc">${esc(room.short)}</span>
        <span class="room-card-meta">${esc(meta)}</span>
      </span>
      ${status}
    </button>`;
  }).join('');

  const body = `<p class="sheet-lead">Вы можете вернуться в любую комнату. Осмотренные предметы и найденные материалы сохраняются.</p><div class="room-list">${cards}</div>`;
  return sheetFrame({ kicker: 'Дом-музей', title: 'Комнаты', body });
}

/* ------------------------------------------------------------------ */
/* Вопросы iZec                                                        */
/* ------------------------------------------------------------------ */

function questionCardMarkup(question, action = 'ask-question') {
  const unread = !state.asked[question.id];
  const stateText = unread ? 'Новый вопрос · нажмите, чтобы спросить' : 'Ответ получен · можно перечитать';
  return `<button class="question-card ${unread ? 'is-unread' : ''}" data-action="${action}" data-question="${question.id}">
    <span class="question-mark" aria-hidden="true">?</span>
    <span class="question-main">
      <span class="question-text">${esc(question.text)}</span>
      <span class="question-state">${stateText}</span>
    </span>
    <span class="question-chevron" aria-hidden="true">${icon('chevron-right', 18)}</span>
  </button>`;
}

function askListMarkup() {
  const unlocked = availableQuestions();
  const remaining = QUESTION_ORDER.length - unlocked.length;
  const list = unlocked.map((question) => questionCardMarkup(question)).join('');
  const note = remaining > 0
    ? 'Новые вопросы появятся, когда материалы в блокноте сложатся в вопрос или откроется новый документ.'
    : 'Других вопросов, которые можно открыть, пока нет.';
  const body = `<p class="sheet-lead">iZec 2 вежлив и точен, но отвечает только в пределах заданного вопроса. Он не свидетельствует о том, чего не видел, и не заменяет экспертизу.</p>
    <div class="question-list">${list}</div>
    <p class="question-empty">${note}</p>`;
  return sheetFrame({ kicker: 'Экскурсовод', title: 'Спросить iZec 2', body });
}

function askAnswerMarkup(sheet) {
  const question = QUESTIONS[sheet.questionId];
  if (!question) return askListMarkup();
  const fromNotebook = Boolean(sheet.fromNotebook);
  const evIds = evidenceList(question.evidence);
  const reward = sheet.evResults ? rewardsMarkup(evIds, sheet.evResults) : '';
  const paragraphs = question.answer.map((line) => `<p>${esc(line)}</p>`).join('');
  const top = fromNotebook
    ? ''
    : `<div class="answer-top">
        <button class="answer-back" data-action="ask-back">${icon('chevron-left', 16)} К вопросам</button>
      </div>`;
  const body = `${top}
    <h3 class="answer-question">${esc(question.text)}</h3>
    <div class="dialogue">
      ${robotAvatar(46)}
      <div class="dialogue-main">
        <p class="dialogue-name">iZec 2 отвечает</p>
        <div class="dialogue-text">${paragraphs}</div>
      </div>
    </div>
    ${reward}`;
  const footer = fromNotebook
    ? '<button class="btn btn-primary btn-block" data-action="close-sheet">Вернуться в блокнот</button>'
    : `<div class="confirm-actions">
        <button class="btn btn-secondary" data-action="ask-back">К вопросам</button>
        <button class="btn btn-primary" data-action="close-sheet">Понятно</button>
      </div>`;
  return sheetFrame({
    kicker: 'Ответ iZec 2',
    title: question.short,
    body,
    footer
  });
}

/* ------------------------------------------------------------------ */
/* Блокнот                                                             */
/* ------------------------------------------------------------------ */

function finalCtaMarkup() {
  if (!draftReady() && !state.final.solved) return '';
  if (state.final.solved) {
    return `<div class="final-cta is-solved">
      <div class="final-cta-icon">${icon('scale', 24)}</div>
      <div class="final-cta-main">
        <p class="final-cta-title">Реконструкция завершена</p>
        <p class="final-cta-text">Вы можете перечитать выводы, пересмотреть их или продолжить осмотр музея.</p>
        <button class="btn btn-secondary btn-small" data-action="open-final">Открыть реконструкцию</button>
      </div>
    </div>`;
  }
  const complete = completionReady();
  const inProgress =
    state.final.step > 1 ||
    state.final.established.length > 0 ||
    state.final.gate ||
    Boolean(state.final.versionId);
  const title = complete ? 'Можно завершить реконструкцию' : 'Основные материалы собраны';
  const text = complete
    ? 'Ключевые расхождения проверены. Осталось свести установленное, версию и её опору в финале.'
    : 'Можно открыть черновик реконструкции. Часть выводов ещё требует проверки в блокноте и вопросах.';
  const buttonLabel = complete
    ? inProgress
      ? 'Продолжить реконструкцию'
      : 'Открыть реконструкцию'
    : inProgress
      ? 'Продолжить черновик'
      : 'Открыть черновик';
  return `<div class="final-cta">
    <div class="final-cta-icon">${icon('scale', 24)}</div>
    <div class="final-cta-main">
      <p class="final-cta-title">${title}</p>
      <p class="final-cta-text">${text}</p>
      <button class="btn btn-primary btn-small" data-action="open-final">${buttonLabel}</button>
    </div>
  </div>`;
}

function pairNamesMarkup(result) {
  const ids = [result.a, result.b].filter((id) => id && EVIDENCE[id]);
  if (ids.length === 0) return '';
  const parts = ids.map((id, index) => {
    const evidence = EVIDENCE[id];
    return `<button class="pair-result-name" data-action="pair-open" data-evidence="${esc(id)}">
      <span class="pair-result-num">${index + 1}</span>
      <span class="pair-result-name-text">${esc(evidence.title)}</span>
      ${icon('eye', 13)}
    </button>`;
  });
  return `<div class="pair-result-names" aria-label="Сопоставленные материалы">${parts.join('')}</div>`;
}

function deductionMarkup() {
  const result = ui.pairResult;
  if (!result) return '';
  const ok = Boolean(result.ok);
  const question = ok && result.questionId ? QUESTIONS[result.questionId] : null;
  const asked = question && state.asked[question.id];
  let inside = '';
  if (question) {
    inside = `<button class="btn btn-secondary btn-small deduction-question" data-action="ask-from-notebook" data-question="${question.id}">
      ${icon(asked ? 'eye' : 'ask', 18)}
      ${asked ? 'Перечитать ответ: ' : 'Спросить iZec: '}«${esc(question.text)}»
    </button>`;
  } else if (ok) {
    inside = '<p class="deduction-note">Наблюдение сохранено во вкладке «Выводы».</p>';
  }
  const kicker = !ok ? 'Наблюдение без вывода' : result.alreadySolved ? 'Пара уже сопоставлена' : 'Вывод посетителя';
  return `<div class="deduction pair-result ${ok ? '' : 'is-neutral'}">
    <div class="pair-result-head">
      <div class="deduction-icon">${icon(ok ? 'link' : 'info', 18)}</div>
      <div class="pair-result-head-main">
        <p class="deduction-kicker">${kicker}</p>
        ${pairNamesMarkup(result)}
      </div>
    </div>
    <h3 class="deduction-title">${esc(result.title)}</h3>
    <div class="pair-result-scroll">
      <p class="deduction-text">${esc(result.text)}</p>
      ${inside}
    </div>
    <button class="btn btn-primary btn-block pair-continue" data-action="pair-continue">Продолжить сопоставление</button>
  </div>`;
}

function evidenceCardMarkup(evidence) {
  const selectedIndex = ui.selected.indexOf(evidence.id);
  const selected = selectedIndex >= 0;
  const marked = isImportant(evidence.id);
  const expanded = Boolean(ui.expandedEvidence[evidence.id]);
  const compareMode = ui.notebookMode === 'compare';
  const speech = expanded ? evidenceSpeechParts(evidence.id) : null;

  return `<article class="ev-card ev-compact kind-${evidence.kind} ${selected ? 'is-selected' : ''} ${marked ? 'is-important' : ''} ${expanded ? 'is-expanded' : ''}">
    <div class="ev-compact-main">
      <p class="ev-title">${esc(evidence.title)}</p>
      <p class="ev-source">${esc(evidence.sourceName)}</p>
      <p class="ev-excerpt">${esc(evidence.excerpt)}</p>
    </div>
    <div class="ev-controls">
      ${markButtonMarkup(evidence.id, 'ev-mark')}
      ${compareMode ? `<button class="ev-choose ${selected ? 'is-picked' : ''}" data-action="toggle-select" data-evidence="${evidence.id}" aria-pressed="${selected}">
        <span class="ev-choose-num">${selected ? selectedIndex + 1 : ''}</span>
        <span>${selected ? `Выбрано: ${selectedIndex + 1}` : 'Выбрать для сравнения'}</span>
      </button>` : ''}
      <button class="ev-more" data-action="toggle-detail" data-evidence="${evidence.id}" aria-expanded="${expanded}">${expanded ? 'Свернуть текст' : 'Полный текст'}</button>
      ${sourceButtonsMarkup(evidence.id)}
    </div>
    ${expanded ? `<div class="ev-detail">${esc(evidence.detail)}</div>${speech ? `<div class="ev-speech-full">${speechMarkup(speech)}</div>` : ''}` : ''}
  </article>`;
}

function evidenceToolbarMarkup() {
  const mode = ui.notebookMode === 'compare' ? 'compare' : 'collection';
  const filter = ui.evidenceFilter === 'important' ? 'important' : 'all';
  const importantCount = state.important.length;
  const total = state.evidence.length;
  return `<div class="ev-toolbar">
    <div class="ev-modes" role="tablist" aria-label="Режим работы с материалами">
      <button class="ev-mode ${mode === 'collection' ? 'is-active' : ''}" data-action="ev-mode" data-mode="collection" role="tab" aria-selected="${mode === 'collection'}">Подборка</button>
      <button class="ev-mode ${mode === 'compare' ? 'is-active' : ''}" data-action="ev-mode" data-mode="compare" role="tab" aria-selected="${mode === 'compare'}">Сопоставление</button>
    </div>
    <div class="ev-filters" role="tablist" aria-label="Какие материалы показывать">
      <button class="ev-filter ${filter === 'important' ? 'is-active' : ''}" data-action="ev-filter" data-filter="important" role="tab" aria-selected="${filter === 'important'}">Важное <span class="ev-filter-count">${importantCount}</span></button>
      <button class="ev-filter ${filter === 'all' ? 'is-active' : ''}" data-action="ev-filter" data-filter="all" role="tab" aria-selected="${filter === 'all'}">Все материалы <span class="ev-filter-count">${total}</span></button>
    </div>
  </div>`;
}

function pairFooterMarkup() {
  if (ui.pairResult) return deductionMarkup();
  const count = ui.selected.length;
  const filter = ui.evidenceFilter === 'important' ? 'important' : 'all';
  const nextEmpty = count;
  const slots = [0, 1]
    .map((index) => {
      const id = ui.selected[index];
      const evidence = id ? EVIDENCE[id] : null;
      if (evidence) {
        return `<div class="pair-slot is-filled">
          <span class="pair-slot-num">${index + 1}</span>
          <button class="pair-slot-title" data-action="pair-open" data-evidence="${evidence.id}"><span>${esc(evidence.title)}</span>${icon('eye', 14)}</button>
          <button class="pair-slot-remove" data-action="pair-remove" data-index="${index}" aria-label="Убрать из пары: ${esc(evidence.title)}">${icon('close', 14)}</button>
        </div>`;
      }
      if (filter === 'important' && index === nextEmpty) {
        return `<div class="pair-slot is-empty">
          <span class="pair-slot-num">${index + 1}</span>
          <button class="pair-slot-all" data-action="ev-filter" data-filter="all">Открыть все материалы</button>
        </div>`;
      }
      return `<div class="pair-slot is-empty">
        <span class="pair-slot-num">${index + 1}</span>
        <span class="pair-slot-empty">${index === 0 ? 'Первый материал' : 'Второй материал'}</span>
      </div>`;
    })
    .join('');

  return `<div class="pair-footer">
    <div class="pair-tray" aria-label="Выбранная пара">${slots}</div>
    <div class="nb-footer pair-actions">
      <div class="nb-selection">Выбрано: <strong>${count}</strong> из 2</div>
      <button class="btn btn-primary" data-action="compare" ${count === 2 ? '' : 'disabled'}>Сопоставить</button>
    </div>
  </div>`;
}

function hintMarkup() {
  const key = progressKey();
  const active = ui.hint && ui.hint.key === key ? ui.hint.stage : 0;
  const hint = getHint();
  const buttonLabel = active === 0 ? 'Подсказка' : active === 1 ? 'Ещё подсказка' : 'Скрыть подсказку';
  let box = '';
  if (active > 0) {
    box = `<div class="hint-box" role="note">
      <p class="hint-kicker">Направление внимания</p>
      <p class="hint-text">${esc(hint.direction)}</p>
      ${active > 1 ? `<p class="hint-kicker hint-kicker-second">Конкретнее</p><p class="hint-text">${esc(hint.specific)}</p>` : ''}
    </div>`;
  }
  return `<div class="nb-hint-row">
    <button class="hint-toggle" data-action="toggle-hint">${buttonLabel}</button>
  </div>${box}`;
}

function observationsMarkup() {
  const seen = new Set();
  const solved = [];
  PAIRS.forEach((pair) => {
    const key = pairLogicalKey(pair);
    if (!state.solvedPairs.includes(key) || seen.has(key)) return;
    seen.add(key);
    solved.push(pair);
  });
  if (solved.length === 0) {
    return '<div class="nb-empty">Выводов пока нет. Сопоставьте два материала в первой вкладке — наблюдение сохранится здесь.</div>';
  }
  const cards = solved
    .map((pair) => {
      const question = pair.question ? QUESTIONS[pair.question] : null;
      const asked = question && state.asked[question.id];
      const basis = [EVIDENCE[pair.a], EVIDENCE[pair.b]]
        .filter(Boolean)
        .map((evidence) => evidence.title)
        .join(' + ');
      const button = question
        ? `<button class="btn btn-secondary btn-small observation-question" data-action="ask-from-notebook" data-question="${question.id}">
            ${icon(asked ? 'eye' : 'ask', 18)}
            ${asked ? 'Перечитать ответ' : 'Открыть вопрос'}
          </button>`
        : '';
      return `<article class="observation-card">
        <p class="observation-kicker">Вывод посетителя</p>
        <h3 class="observation-title">${esc(pair.title)}</h3>
        <p class="observation-text">${esc(pair.deduction)}</p>
        <p class="observation-basis">Материалы: ${esc(basis)}</p>
        ${button}
      </article>`;
    })
    .join('');
  return `<p class="nb-hint">Здесь хранятся ваши выводы из сопоставлений. Они помогают думать, но не заменяют материалы и не выбираются в финале.</p><div class="observation-list">${cards}</div>`;
}

function notebookMarkup() {
  const evidenceCount = state.evidence.length;
  const unlocked = availableQuestions();
  const tab = ['questions', 'observations'].includes(ui.notebookTab) ? ui.notebookTab : 'evidence';
  const mode = ui.notebookMode === 'compare' ? 'compare' : 'collection';
  const filter = ui.evidenceFilter === 'important' ? 'important' : 'all';

  let body = `<div class="nb-tabs" role="tablist" aria-label="Разделы блокнота">
    <button class="nb-tab ${tab === 'evidence' ? 'is-active' : ''}" data-action="nb-tab" data-tab="evidence" role="tab" aria-selected="${tab === 'evidence'}">Материалы</button>
    <button class="nb-tab ${tab === 'questions' ? 'is-active' : ''}" data-action="nb-tab" data-tab="questions" role="tab" aria-selected="${tab === 'questions'}">Вопросы</button>
    <button class="nb-tab ${tab === 'observations' ? 'is-active' : ''}" data-action="nb-tab" data-tab="observations" role="tab" aria-selected="${tab === 'observations'}">Выводы</button>
  </div>`;

  body += finalCtaMarkup();

  if (tab === 'evidence') {
    if (evidenceCount === 0) {
      body += '<div class="nb-empty">Материалов пока нет. Осмотрите предметы в комнатах: маркеры на иллюстрациях и список под ней открывают описание и источник.</div>';
    } else {
      body += evidenceToolbarMarkup();
      body += hintMarkup();
      const visibleIds = filter === 'important'
        ? state.evidence.filter((id) => state.important.includes(id) || ui.selected.includes(id))
        : state.evidence.slice();
      const importantCount = state.important.length;
      if (visibleIds.length === 0) {
        const showAllButton = filter === 'important'
          ? '<button class="btn btn-secondary btn-small" data-action="ev-filter" data-filter="all">Открыть все материалы</button>'
          : '';
        body += `<div class="nb-empty nb-empty-action"><p>${filter === 'important' ? 'В подборке пока пусто.' : 'Материалов пока нет.'}</p>${showAllButton}</div>`;
      } else {
        if (filter === 'important' && importantCount < 2) {
          const action = mode === 'collection'
            ? '<button class="btn btn-secondary btn-small" data-action="ev-filter" data-filter="all">Открыть все материалы</button>'
            : '';
          body += `<div class="ev-note ev-note-action"><p>В подборке пока один материал.</p>${action}</div>`;
        } else if (ui.markHint && filter === 'all') {
          body += '<p class="ev-note">Отмечайте важное звёздочкой — оно останется в «Важном».</p>';
        }
        body += `<div class="ev-list">${visibleIds.map((id) => evidenceCardMarkup(EVIDENCE[id])).join('')}</div>`;
      }
    }
  } else if (tab === 'questions') {
    body += '<p class="nb-hint">Здесь собраны вопросы, которые вы уже можете задать iZec 2. Новые появляются после значимых сопоставлений и находок.</p>';
    if (unlocked.length === 0) {
      body += '<div class="nb-empty">Открытых вопросов пока нет.</div>';
    } else {
      body += `<div class="question-list">${unlocked.map((question) => questionCardMarkup(question, 'ask-from-notebook')).join('')}</div>`;
    }
    const remaining = QUESTION_ORDER.length - unlocked.length;
    body += `<p class="question-empty">${remaining > 0 ? 'Новые вопросы появятся, когда материалы сложатся в вопрос или откроется новый документ.' : 'Все вопросы, которые можно открыть, уже доступны.'}</p>`;
  } else {
    body += observationsMarkup();
  }

  let footer = '';
  if (tab === 'evidence' && evidenceCount > 0 && mode === 'compare') {
    footer = pairFooterMarkup();
  }

  return sheetFrame({ kicker: 'Материалы дела', title: 'Блокнот', body, footer });
}

/* ------------------------------------------------------------------ */
/* Меню и справка                                                      */
/* ------------------------------------------------------------------ */

function menuMarkup() {
  const body = `<div class="menu-list">
    <button class="menu-item" data-action="open-help">${icon('info', 22)}<span>Как играть</span></button>
    <button class="menu-item" data-action="go-start">${icon('rooms', 22)}<span>На стартовый экран</span></button>
    <button class="menu-item" data-action="confirm-new-game">${icon('restart', 22)}<span>Начать новую игру</span></button>
    <button class="menu-item" data-action="close-sheet">${icon('chevron-left', 22)}<span>Вернуться в музей</span></button>
  </div>
  <p class="menu-note">${storageFailed ? 'Запись прогресса сейчас недоступна. Пока вкладка открыта, можно продолжать.' : 'Прогресс сохраняется на устройстве автоматически. Новая игра начинается только после подтверждения.'}</p>
  <p class="menu-version">Версия ${esc(VERSION)} · сюжетное обновление</p>`;
  return sheetFrame({ kicker: 'Пауза', title: 'Меню', body });
}

function helpMarkup() {
  const steps = [
    'Нажимайте на номерные маркеры на иллюстрации или на строки списка предметов — они открывают один и тот же экран осмотра. Каждый осмотренный предмет добавляет материал в блокнот.',
    'В блокноте отмечайте важное для себя в «Подборке». Это личная отметка: она помогает держать нужное под рукой и не влияет на проверку версий.',
    'В режиме «Сопоставление» выберите два материала — из подборки или из всех материалов — и нажмите «Сопоставить». Значимая связь сохраняется во вкладке «Выводы» и может открыть уточняющий вопрос.',
    'В разделе «Спросить iZec» задавайте открытые вопросы. iZec 2 отвечает только в пределах вопроса и не заменяет экспертизу.',
    'Когда собраны основные материалы, в блокноте появляется реконструкция. Сначала отметьте установленное, затем выберите версию и материалы, которые её поддерживают. Завершённую реконструкцию можно пересмотреть.'
  ];
  const body = `<div class="help-list">${steps
    .map((text, index) => `<div class="help-step"><div class="help-num">${index + 1}</div><p class="help-text">${esc(text)}</p></div>`)
    .join('')}</div>`;
  const footer = '<button class="btn btn-secondary btn-block" data-action="open-menu">Назад в меню</button>';
  return sheetFrame({ kicker: 'Как играть', title: 'Правила осмотра', body, footer });
}

/* ------------------------------------------------------------------ */
/* Финал                                                               */
/* ------------------------------------------------------------------ */

function feedbackMarkup(title, text, items = [], ok = false) {
  const list = items
    .map((item) => {
      const body = `<p><strong>${esc(item.label)}:</strong> ${esc(item.text)}${item.note ? ` ${esc(item.note)}` : ''}</p>`;
      if (!item.itemId) return body;
      return `<div class="feedback-item">${body}<button class="btn btn-secondary btn-small feedback-action" data-action="gate-inspect" data-item="${esc(item.itemId)}">${esc(item.button || 'Осмотреть предмет')}</button></div>`;
    })
    .join('');
  return `<div class="feedback ${ok ? 'is-ok' : 'is-bad'}" role="status">
    <p class="feedback-title">${esc(title)}</p>
    ${text ? `<p>${esc(text)}</p>` : ''}
    ${list}
  </div>`;
}

function finalStepsMarkup(step) {
  const labels = ['Установлено', 'Версия', 'Опора'];
  return `<div class="final-steps" aria-hidden="true">${labels
    .map((label, index) => {
      const number = index + 1;
      const cls = number < step ? 'is-done' : number === step ? 'is-active' : '';
      return `<div class="final-step ${cls}">${number}. ${label}</div>`;
    })
    .join('')}</div>`;
}

function boundFeedback(result, kind) {
  if (!result || typeof result !== 'object') return '';
  const items = Array.isArray(result.items)
    ? result.items.filter((item) => item && typeof item === 'object' && !Array.isArray(item))
    : [];
  return feedbackMarkup(
    result.ok === true ? 'Верно' : 'Пока не сходится',
    typeof result.summary === 'string' ? result.summary : '',
    items.map((item) => {
      let label = 'Верно';
      if (kind === 'established') {
        if (item.kind === 'wrong') label = 'Не подтверждено';
        else if (item.kind === 'missing') label = 'Не отмечено';
        else if (item.kind === 'source') label = 'Не проверено';
        else label = 'Верно';
      } else {
        label = item.ok === true ? 'Поддерживает версию' : 'Не опора';
      }
      return {
        label,
        text: typeof item.text === 'string' ? item.text : '',
        note: typeof item.note === 'string' ? item.note : '',
        itemId: typeof item.itemId === 'string' ? item.itemId : '',
        button: typeof item.button === 'string' ? item.button : ''
      };
    }),
    result.ok === true
  );
}

function evaluateEstablished(selectedIds, context = state) {
  const selected = new Set(selectedIds);
  const selectedOptions = FINAL.established.filter((option) => selected.has(option.id));
  const truthOptions = FINAL.established.filter((option) => option.truth);
  const wrongSelected = selectedOptions.filter((option) => !option.truth);
  const knownTruths = truthOptions.filter((option) => establishedSourcesKnown(option, context));
  const unknownTruths = truthOptions.filter((option) => !establishedSourcesKnown(option, context));
  const missingKnown = knownTruths.filter((option) => !selected.has(option.id));
  const ok =
    selected.size > 0 &&
    wrongSelected.length === 0 &&
    missingKnown.length === 0 &&
    unknownTruths.length === 0;

  if (ok) {
    return {
      ok: true,
      summary: 'Отмеченные обстоятельства подтверждены материалами, и среди них нет недоказанных утверждений.',
      items: knownTruths.map((option) => ({
        id: option.id,
        kind: 'right',
        ok: true,
        text: option.text,
        note: option.note || ''
      }))
    };
  }

  const items = [];
  const summary = [];

  if (wrongSelected.length > 0) {
    summary.push(
      wrongSelected.length === 1
        ? 'Одно из отмеченных утверждений не подтверждено известными материалами.'
        : 'Часть отмеченных утверждений не подтверждена известными материалами.'
    );
    wrongSelected.forEach((option) => {
      items.push({
        id: option.id,
        kind: 'wrong',
        ok: false,
        text: option.text,
        note: option.note || ''
      });
    });
  }

  if (missingKnown.length > 0) {
    summary.push(
      missingKnown.length === 1
        ? 'Осталось отметить подтверждённое обстоятельство, которое уже можно установить по известным материалам.'
        : 'Отмечены не все обстоятельства, которые уже можно установить по известным материалам.'
    );
    items.push({
      kind: 'missing',
      ok: false,
      text: 'Сверьтесь с уже известными материалами: часть подтверждённых обстоятельств не отмечена.',
      note: ''
    });
  }

  if (unknownTruths.length > 0) {
    summary.push('Часть обстоятельств ещё не проверена по материалам следствия.');
    const itemIds = [];
    unknownTruths.forEach((option) => {
      missingOptionItems(option, context).forEach((itemId) => {
        if (!itemIds.includes(itemId)) itemIds.push(itemId);
      });
    });
    itemIds.forEach((itemId) => {
      const item = ITEMS[itemId];
      if (!item) return;
      const room = ROOMS[item.room];
      items.push({
        kind: 'source',
        ok: false,
        text: `Проверьте материал следствия: ${item.title}${room ? ` (${room.name.toLowerCase()})` : ''}.`,
        note: '',
        itemId,
        button: 'Осмотреть предмет'
      });
    });
    if (unknownTruths.some((option) => establishedTestimonyKnown(option, context))) {
      summary.push('Показание iZec 2 помогает размышлять, но для установления факта сверьте его с материалами следствия.');
    }
  }

  if (summary.length === 0) {
    summary.push('Отметьте обстоятельства, которые подтверждены материалами.');
  }

  return { ok: false, summary: summary.join(' '), items };
}

function supportRoleDefinitions(versionId) {
  const powerShift = Boolean(state.discoveries && state.discoveries.powerShift);
  if (versionId === 'version_izec') {
    const circumstances = ['death', 'robots', 'manager'];
    if (powerShift) circumstances.push('cook');
    return [
      { key: 'access', missingLabel: 'возможного доступа к профессору', ids: ['coffee', 'butler'] },
      { key: 'motive', missingLabel: 'возможного личного интереса', ids: ['robots', 'manager'] },
      {
        key: 'circumstances',
        missingLabel: 'обстоятельств смерти или дополнительного свидетельства о мотиве',
        ids: circumstances
      }
    ];
  }
  if (versionId === 'version_izec_history') {
    const motive = ['robots', 'manager'];
    if (powerShift) motive.push('cook');
    return [
      { key: 'access', missingLabel: 'возможного доступа к профессору', ids: ['coffee', 'butler'] },
      { key: 'motive', missingLabel: 'возможного мотива', ids: motive },
      {
        key: 'history',
        missingLabel: 'оснований подозревать вмешательство в историю Джиби',
        ids: ['computer_access', 'jibi_final', 'gaps']
      }
    ];
  }
  return [];
}

function rolesCanBeAssigned(selectedSet, roles) {
  const candidates = roles.map((role) => role.ids.filter((id) => selectedSet.has(id)));
  if (candidates.some((list) => list.length === 0)) return false;
  const order = roles
    .map((role, index) => ({ index, list: candidates[index] }))
    .sort((a, b) => a.list.length - b.list.length);
  const used = new Set();
  function assign(position) {
    if (position === order.length) return true;
    for (const id of order[position].list) {
      if (used.has(id)) continue;
      used.add(id);
      if (assign(position + 1)) return true;
      used.delete(id);
    }
    return false;
  }
  return assign(0);
}

function evaluateSupport(versionId, selectedIds) {
  const version = FINAL.versions.find((entry) => entry.id === versionId);
  const rule = SUPPORT_RULES[versionId];
  if (!version || !rule) {
    return { ok: false, summary: 'Версия не выбрана.', items: [] };
  }
  const pool = new Set(rule.pool || version.supports || []);
  const selectedSet = new Set(selectedIds);
  const count = selectedIds.length;
  const powerShift = Boolean(state.discoveries && state.discoveries.powerShift);
  const items = selectedIds.map((id) => {
    const evidence = EVIDENCE[id];
    const ok = pool.has(id);
    let note = ok
      ? version.supportNotes[id] || 'Поддерживает выбранную версию.'
      : evidence
        ? `${evidence.finalNote} Этот материал помогает понять обстановку, но не входит в опору выбранной версии.`
        : 'Материал не относится к опоре выбранной версии.';
    if (
      ok &&
      id === 'cook' &&
      !powerShift &&
      (versionId === 'version_izec' || versionId === 'version_izec_history')
    ) {
      note += ' Как отдельное звено учитывается после открытия смены власти в доме.';
    }
    return { id, ok, text: evidence ? evidence.title : 'Материал', note };
  });
  const allInPool = selectedIds.every((id) => pool.has(id));
  const countOk = count >= rule.min && count <= rule.max;
  const missingRequired = (rule.require || []).filter((id) => !selectedSet.has(id));
  const roles = supportRoleDefinitions(versionId);
  const matched = roles.length === 0 ? true : rolesCanBeAssigned(selectedSet, roles);
  const roleMissing = roles.filter((role) => !role.ids.some((id) => selectedSet.has(id)));
  const groupOk = rule.group
    ? rule.group.ids.filter((id) => selectedSet.has(id)).length >= rule.group.minCount
    : true;
  const ok = count > 0 && allInPool && countOk && missingRequired.length === 0 && matched && groupOk;

  let summary = '';
  if (ok) {
    summary = rule.okSummary;
  } else {
    const parts = [];
    if (!allInPool) parts.push('Среди выбранных материалов есть не относящиеся к этой версии.');
    if (count < rule.min) parts.push(`Для этой версии нужно не меньше ${rule.min} материалов.`);
    else if (count > rule.max) parts.push(`Для этой версии можно выбрать не больше ${rule.max} материалов.`);
    if (missingRequired.length > 0) {
      parts.push(rule.requireMessage || 'В опоре не хватает обязательного материала.');
    }
    if (!matched) {
      if (roleMissing.length > 0) {
        parts.push(`Не хватает отдельного аргумента: ${roleMissing.map((role) => role.missingLabel).join(', ')}.`);
      } else {
        parts.push('Три звена должны опираться на разные материалы: одна карточка не может закрывать несколько звеньев.');
      }
      if (
        !powerShift &&
        selectedSet.has('cook') &&
        (versionId === 'version_izec' || versionId === 'version_izec_history')
      ) {
        parts.push('Материал о поваре учитывается как отдельное звено после открытия смены власти в доме.');
      }
    }
    if (!groupOk) parts.push(rule.groupMessage || 'Не хватает материала для опоры выбранной версии.');
    if (parts.length === 0) parts.push('Опора версии пока недостаточна.');
    summary = parts.join(' ');
  }
  return { ok, summary, items };
}

function finalEstablishedMarkup(final) {
  const selected = new Set(final.established);
  const options = FINAL.established.filter((option) => establishedOptionVisible(option) || selected.has(option.id));
  const cards = options
    .map((option) => {
      const picked = final.established.includes(option.id);
      return `<button class="choice-card established-card ${picked ? 'is-picked' : ''}" data-action="toggle-established" data-option="${option.id}" aria-pressed="${picked}">
        <span class="choice-num">${picked ? icon('check', 15, 2.4) : ''}</span>
        ${esc(option.text)}
      </button>`;
    })
    .join('');
  const feedback = final.establishedFeedback
    ? boundFeedback(final.establishedFeedback, 'established')
    : '';
  const factsConfirmed = Boolean(final.establishedFeedback && final.establishedFeedback.ok);
  const missing = factsConfirmed ? missingGates() : [];
  const next =
    factsConfirmed && missing.length > 0
      ? `<div class="draft-next">
          <p class="draft-next-title">Осталось проверить перед выбором версии</p>
          ${gateListMarkup(missing)}
          ${gateHintMarkup(missing)}
        </div>`
      : '';
  const buttonLabel = factsConfirmed && missing.length === 0 ? 'Продолжить к выбору версии' : 'Проверить установленное';
  return `<div class="final-panel">
    <p class="final-panel-kicker">Шаг 1 из 3</p>
    <h3 class="final-panel-title">Что действительно установлено?</h3>
    <p class="final-panel-text">Отметьте только утверждения, подтверждённые найденными материалами. Правдоподобные, но недоказанные утверждения отмечать не нужно: в них уже содержится версия.</p>
    <div class="choice-list">${cards}</div>
    <div class="order-actions">
      <button class="btn btn-primary btn-block" data-action="check-established" ${final.established.length >= 2 ? '' : 'disabled'}>${buttonLabel}</button>
    </div>
    ${feedback}
    ${next}
  </div>`;
}

function finalVersionMarkup(final) {
  const versions = orderedFinalVersions().filter(
    (version) => versionAvailable(version) || final.versionId === version.id
  );
  const cards = versions
    .map((version) => {
      const picked = final.versionId === version.id;
      return `<button class="choice-card version-card ${picked ? 'is-picked' : ''}" data-action="pick-version" data-version="${version.id}" aria-pressed="${picked}">
        <span class="choice-num">${picked ? icon('check', 15, 2.4) : ''}</span>
        <span class="version-title">${esc(version.title)}</span>
        <span class="version-text">${esc(versionCardText(version))}</span>
      </button>`;
    })
    .join('');
  return `<div class="final-panel">
    <p class="final-panel-kicker">Шаг 2 из 3</p>
    <h3 class="final-panel-title">Какую версию вы считаете наиболее обоснованной?</h3>
    <div class="final-back-row">
      <button class="btn btn-ghost btn-small btn-block" data-action="final-back-facts">Вернуться к фактам</button>
    </div>
    <p class="final-panel-text">Ни одна из версий не является доказанным приговором. Выберите ту, которая лучше всего объясняет собранные материалы; на следующем шаге вы укажете её опору.</p>
    <div class="choice-list">${cards}</div>
    <div class="order-actions">
      <button class="btn btn-primary btn-block" data-action="check-version" ${final.versionId ? '' : 'disabled'}>Продолжить к опоре</button>
    </div>
  </div>`;
}

function finalSupportMarkup(final) {
  const version = FINAL.versions.find((entry) => entry.id === final.versionId);
  const limits = supportLimits(final.versionId);
  const importantIds = state.evidence.filter((id) => state.important.includes(id));
  const hasImportant = importantIds.length > 0;
  const showAll = !hasImportant || Boolean(ui.finalSupportAll);
  const selectedIds = final.support.filter((id) => EVIDENCE[id] && hasEvidence(id));
  const selectedSet = new Set(selectedIds);
  const markedRemaining = importantIds.filter((id) => !selectedSet.has(id));
  const unmarkedRemaining = state.evidence.filter(
    (id) => !state.important.includes(id) && !selectedSet.has(id)
  );

  const renderCard = (id) => {
    const evidence = EVIDENCE[id];
    if (!evidence) return '';
    const index = final.support.indexOf(id);
    const picked = index >= 0;
    const kindLabel = KIND_LABELS[evidence.kind] || 'Материал';
    return `<article class="ev-card kind-${evidence.kind} ${picked ? 'is-selected' : ''}">
      <button class="support-card-btn" data-action="support-pick" data-evidence="${id}" aria-pressed="${picked}">
        <span class="ev-num">${picked ? index + 1 : ''}</span>
        <span class="ev-kind kind-${evidence.kind}">${esc(kindLabel)}</span>
        <span class="ev-title">${esc(evidence.title)}</span>
        <span class="ev-excerpt">${esc(evidence.excerpt)}</span>
      </button>
    </article>`;
  };

  const selectedCards = selectedIds.map(renderCard).join('');
  const markedCards = markedRemaining.map(renderCard).join('');
  const allCards = showAll ? unmarkedRemaining.map(renderCard).join('') : '';
  const totalShown = selectedIds.length + markedRemaining.length + (showAll ? unmarkedRemaining.length : 0);

  let sourceNote;
  if (!hasImportant) {
    sourceNote = `<div class="support-source">
        <p>Показаны все материалы.</p>
      </div>`;
  } else if (showAll) {
    sourceNote = `<div class="support-source">
        <p>Показаны все материалы.</p>
        <button class="hint-toggle" data-action="final-support-important">Показать только важное</button>
      </div>`;
  } else {
    sourceNote = `<div class="support-source">
        <p>Сначала — отмеченные вами материалы.</p>
        <button class="hint-toggle" data-action="final-support-all">Добавить из всех материалов</button>
      </div>`;
  }

  const needsDocument =
    (versionNeedsDocument(final.versionId) || final.versionId === 'version_izec_history') &&
    !hasEvidence('jibi_final');
  const docNotice = needsDocument
    ? `<div class="support-doc-note">
        <p>Для этой версии не хватает документа, приписываемого Джиби. Он находится в кабинете.</p>
        <button class="btn btn-secondary btn-small" data-action="gate-inspect" data-item="office_doc">Перейти к документу</button>
      </div>`
    : '';

  const selectedGroup = selectedCards
    ? `<div class="support-selected-group">
        <p class="support-group-label">Выбранные материалы</p>
        <div class="support-list">${selectedCards}</div>
      </div>`
    : '';
  const markedGroup = markedCards ? `<div class="support-list">${markedCards}</div>` : '';
  const allGroup = allCards ? `<div class="support-list">${allCards}</div>` : '';

  let feedback = '';
  if (final.supportFeedback && !final.supportFeedback.ok) {
    feedback = boundFeedback(final.supportFeedback, 'support');
  }

  return `<div class="final-panel">
    <p class="final-panel-kicker">Шаг 3 из 3</p>
    <h3 class="final-panel-title">На что опирается ваша версия?</h3>
    <div class="final-back-row">
      <button class="btn btn-ghost btn-small btn-block" data-action="final-change-version">Изменить версию</button>
    </div>
    ${version ? `<div class="final-choice-summary"><span>Ваша версия</span><strong>${esc(version.title)}</strong></div>` : ''}
    <p class="final-panel-text">Выберите от ${limits.min} до ${limits.max} материалов. Отметка важного не считается доказательством.</p>
    ${docNotice}
    ${sourceNote}
    ${selectedGroup}
    ${markedGroup}
    ${allGroup}
    ${totalShown === 0 ? '<div class="nb-empty">Материалы пока не найдены.</div>' : ''}
    ${feedback}
  </div>`;
}

function missingGates() {
  const missing = [];
  const discoveries = state.discoveries || defaultDiscoveries();
  const versionId = state.final.versionId;

  if (state.final.step >= 2 && !evaluateEstablished(state.final.established).ok) {
    missing.push({
      id: 'facts',
      direction: 'Осталось проверить установленные факты.',
      hint: 'Вернитесь к шагу «Установлено» и проверьте, на что опираются отмеченные утверждения.',
      specific: 'На шаге «Установлено» отметьте только то, что подтверждено известными материалами, и снимите неподтверждённые утверждения.',
      action: 'final-back-facts',
      button: 'К фактам'
    });
  }

  if (!discoveries.dates) {
    if (!state.solvedPairs.includes('time-gap')) {
      missing.push({
        id: 'dates',
        direction: 'Осталось проверить даты исчезновения Джиби.',
        hint: 'Сверьте официальную версию музея с газетной публикацией.',
        specific: 'Сопоставьте в блокноте музейную справку о Джиби и заметку Miami Herald.',
        action: 'gate-notebook',
        button: 'К материалам'
      });
    } else {
      missing.push({
        id: 'dates',
        direction: 'Осталось уточнить источник сообщения о дате исчезновения Джиби.',
        hint: 'Спросите экскурсовода, откуда взялось сообщение газеты.',
        specific: 'Спросите iZec 2, почему даты исчезновения Джиби расходятся; вопрос уже открыт в блокноте.',
        action: 'gate-ask',
        question: 'q_date',
        button: 'Спросить iZec 2'
      });
    }
  }

  if (!discoveries.deathLink) {
    const saltPair = state.solvedPairs.includes('salt-water');
    const brokePair = state.solvedPairs.includes('who-broke');
    if (saltPair && !state.asked.q_sleeves) {
      missing.push({
        id: 'deathLink',
        direction: 'Осталось уточнить у iZec 2 обстоятельства, связанные с солёной водой.',
        hint: 'Вопрос уже открыт после сопоставления материалов о солёной воде и проходе.',
        specific: 'Спросите iZec 2, где в доме мог намокнуть рукав.',
        action: 'gate-ask',
        question: 'q_sleeves',
        button: 'Спросить iZec 2'
      });
    } else if (brokePair && !state.asked.q_equipment) {
      missing.push({
        id: 'deathLink',
        direction: 'Осталось уточнить у iZec 2 обстоятельства, связанные с аппаратурой.',
        hint: 'Вопрос уже открыт после сопоставления аппаратуры с ролью дворецкого или старой программой iZec 2.',
        specific: 'Спросите iZec 2, что ему известно об уничтожении аппаратуры.',
        action: 'gate-ask',
        question: 'q_equipment',
        button: 'Спросить iZec 2'
      });
    } else {
      missing.push({
        id: 'deathLink',
        direction: 'Осталось проверить обстоятельства смерти профессора.',
        hint: 'Посмотрите, как обстоятельства смерти связаны с возможным путём яда или участником событий.',
        specific: 'Сопоставьте яд с проходом в океан, кофе — с обстоятельствами смерти, солёную воду — с проходом или уничтоженную аппаратуру — с ролью дворецкого или старой программой iZec 2 в доме. Достаточно одной связи.',
        action: 'gate-notebook',
        button: 'К материалам'
      });
    }
  }

  if (versionNeedsDocument(versionId) && !hasEvidence('jibi_final')) {
    missing.push({
      id: 'document',
      direction: 'Для выбранной версии осталось познакомиться с документом, приписываемым Джиби.',
      hint: 'Документ находится в кабинете.',
      specific: 'Осмотрите в кабинете предмет «Документ, приписываемый Джиби».',
      action: 'gate-inspect',
      item: 'office_doc',
      button: 'Открыть документ'
    });
  }

  if (versionId === 'version_izec_history') {
    if (!discoveries.historyDoubt) {
      if (!hasEvidence('jibi_final') && !hasEvidence('gaps')) {
        missing.push({
          id: 'historyDoubt',
          direction: 'Осталось познакомиться с документом, приписываемым Джиби, и его пропусками.',
          hint: 'Документ и пропуски находятся в кабинете.',
          specific: 'Осмотрите в кабинете предмет «Документ, приписываемый Джиби».',
          action: 'gate-inspect',
          item: 'office_doc',
          button: 'Открыть документ'
        });
      } else if (state.solvedPairs.includes('access-document') && !state.asked.q_textprep) {
        missing.push({
          id: 'historyDoubt',
          direction: 'Осталось уточнить у iZec 2, кто готовил текст документа.',
          hint: 'Вопрос уже открыт после сопоставления доступа к компьютеру и документа.',
          specific: 'Спросите iZec 2, кто подготовил текст, который показывает музей.',
          action: 'gate-ask',
          question: 'q_textprep',
          button: 'Спросить iZec 2'
        });
      } else if (state.solvedPairs.includes('access-gaps') && !state.asked.q_files) {
        missing.push({
          id: 'historyDoubt',
          direction: 'Осталось уточнить у iZec 2, мог ли он изменять файлы профессора.',
          hint: 'Вопрос уже открыт после сопоставления доступа к компьютеру и пропусков.',
          specific: 'Спросите iZec 2, мог ли он изменять файлы профессора.',
          action: 'gate-ask',
          question: 'q_files',
          button: 'Спросить iZec 2'
        });
      } else {
        missing.push({
          id: 'historyDoubt',
          direction: 'Осталось проверить, насколько независим документ, приписываемый Джиби.',
          hint: 'Свяжите доступ к компьютеру с документом или пропусками в нём.',
          specific: 'Сопоставьте в блокноте доступ к компьютеру с документом, приписываемым Джиби, или с пропусками в нём.',
          action: 'gate-notebook',
          button: 'К материалам'
        });
      }
    }

    if (!discoveries.powerShift) {
      if (!hasEvidence('manager') && isQuestionUnlocked(QUESTIONS.q_decisions) && !state.asked.q_decisions) {
        missing.push({
          id: 'powerShift',
          direction: 'Осталось уточнить у iZec 2, кто теперь принимает решения в доме.',
          hint: 'Спросите экскурсовода о нынешнем порядке в доме.',
          specific: 'Спросите iZec 2, кто теперь принимает решения в доме: это покажет, как изменилась его роль.',
          action: 'gate-ask',
          question: 'q_decisions',
          button: 'Спросить iZec 2'
        });
      } else {
        missing.push({
          id: 'powerShift',
          direction: 'Осталось проверить, как изменилась роль iZec 2 в доме.',
          hint: 'Свяжите прежнюю роль дворецкого, отключённого повара или историю роботов с нынешним управлением домом.',
          specific: 'Сопоставьте прежнюю роль дворецкого, отключённого повара или историю роботов с тем, кто теперь распоряжается домом.',
          action: 'gate-notebook',
          button: 'К материалам'
        });
      }
    }
  }

  return missing;
}

function gateButtonMarkup(gate) {
  const attributes = [`data-action="${gate.action}"`];
  if (gate.question) attributes.push(`data-question="${gate.question}"`);
  if (gate.item) attributes.push(`data-item="${gate.item}"`);
  return `<button class="btn btn-secondary btn-small gate-action" ${attributes.join(' ')}>${esc(gate.button)}</button>`;
}

function gateListMarkup(gates) {
  return `<div class="gate-list">${gates
    .map((gate) => `<div class="gate-item"><p>${esc(gate.direction)}</p>${gateButtonMarkup(gate)}</div>`)
    .join('')}</div>`;
}

function gateHintMarkup(gates) {
  if (!gates || gates.length === 0) return '';
  const key = progressKey();
  const active = ui.hint && ui.hint.key === key ? ui.hint.stage : 0;
  const buttonLabel = active === 0 ? 'Подсказка' : active === 1 ? 'Ещё подсказка' : 'Скрыть подсказку';
  let box = '';
  if (active > 0) {
    const hintText = gates
      .map((gate) => gate.hint || gate.direction)
      .filter(Boolean)
      .join(' ');
    const specific = gates
      .map((gate) => gate.specific)
      .filter(Boolean)
      .join(' ');
    box = `<div class="hint-box gate-hint-box" role="note">
      <p class="hint-kicker">Направление внимания</p>
      <p class="hint-text">${esc(hintText)}</p>
      ${active > 1 && specific ? `<p class="hint-kicker hint-kicker-second">Конкретнее</p><p class="hint-text">${esc(specific)}</p>` : ''}
    </div>`;
  }
  return `<div class="gate-hint">
    <div class="nb-hint-row"><button class="hint-toggle" data-action="toggle-hint">${buttonLabel}</button></div>
    ${box}
  </div>`;
}

function draftBannerMarkup() {
  if (missingGates().length === 0) return '';
  return `<div class="draft-banner">
    <p><strong>Черновик.</strong> Часть исследований ещё впереди.</p>
    <button class="hint-toggle" data-action="open-gate">Что ещё нужно</button>
  </div>`;
}

function finalGateMarkup(final) {
  const missing = missingGates();
  const limits = supportLimits(final.versionId);
  const supportReady =
    final.step === 3 &&
    final.versionId &&
    final.support.length >= limits.min &&
    final.support.length <= limits.max &&
    evaluateSupport(final.versionId, final.support).ok;

  if (missing.length === 0) {
    return `<div class="final-panel gate-panel">
      <p class="final-panel-kicker">Черновик реконструкции</p>
      <h3 class="final-panel-title">${supportReady ? 'Можно завершить реконструкцию' : 'Ключевые открытия сделаны'}</h3>
      <div class="final-back-row">
        <button class="btn btn-ghost btn-small btn-block" data-action="final-change-version">Изменить версию</button>
      </div>
      <p class="final-panel-text">${
        supportReady
          ? 'Вы проверили расхождения и собрали опору версии. Осталось завершить реконструкцию.'
          : 'Необходимые выводы и материалы у вас есть. Вернитесь к шагам, чтобы завершить реконструкцию.'
      }</p>
      <div class="order-actions">
        ${supportReady ? '<button class="btn btn-primary btn-block" data-action="support-check">Завершить реконструкцию</button>' : ''}
        <button class="btn btn-ghost btn-block" data-action="gate-edit">Вернуться к шагам</button>
      </div>
    </div>`;
  }

  return `<div class="final-panel gate-panel">
    <p class="final-panel-kicker">Черновик реконструкции</p>
    <h3 class="final-panel-title">Что ещё нужно для завершения</h3>
    <div class="final-back-row">
      <button class="btn btn-ghost btn-small btn-block" data-action="final-change-version">Изменить версию</button>
    </div>
    <p class="final-panel-text">Вернитесь к недостающему исследованию. Сделанные выводы и выбранная версия сохранятся.</p>
    ${gateListMarkup(missing)}
    ${gateHintMarkup(missing)}
    <div class="order-actions">
      <button class="btn btn-ghost btn-block" data-action="gate-edit">Вернуться к шагам</button>
    </div>
  </div>`;
}

function verdictMarkup() {
  const final = state.final;
  const version = FINAL.versions.find((entry) => entry.id === final.versionId);
  if (!version) {
    return `<div class="verdict">
      <p class="verdict-kicker">Ваша реконструкция</p>
      <h2 class="verdict-title">Версия не выбрана</h2>
      <p class="verdict-summary">Вернитесь к шагам реконструкции и выберите версию.</p>
      <div class="verdict-actions">
        <button class="btn btn-primary btn-block" data-action="verdict-return">Вернуться в музей</button>
      </div>
    </div>`;
  }
  const texts = verdictTexts(final.versionId, final);
  const confirmedTruths = FINAL.established.filter(
    (option) => option.truth && final.established.includes(option.id) && establishedSourcesKnown(option)
  );
  const knownTruths = FINAL.established.filter(
    (option) => option.truth && establishedSourcesKnown(option)
  );
  const facts = confirmedTruths.length > 0 ? confirmedTruths : knownTruths;
  const supportTitles = final.support
    .map((id) => EVIDENCE[id])
    .filter(Boolean)
    .map((evidence) => evidence.title);
  const factsBlock =
    facts.length > 0
      ? `<details class="verdict-facts">
      <summary>Установленные факты</summary>
      <ul class="verdict-list">${facts.map((option) => `<li>${esc(option.text)}</li>`).join('')}</ul>
    </details>`
      : '';

  return `<div class="verdict">
    <p class="verdict-kicker">Ваша реконструкция</p>
    <h2 class="verdict-title">${esc(version.title)}</h2>
    <div class="verdict-rule">${icon('scale', 22)}</div>
    <p class="verdict-summary">${esc(texts.summary)}</p>
    <div class="verdict-support-block">
      <span class="verdict-label">Опора версии</span>
      <p class="verdict-support-names">${esc(supportTitles.join(' · '))}</p>
    </div>
    <div class="verdict-gap">
      <h3 class="verdict-gap-title">Чего не хватает для доказательства</h3>
      <p>${esc(texts.gap)}</p>
    </div>
    ${factsBlock}
    <div class="verdict-actions">
      <button class="btn btn-primary btn-block" data-action="aquarium-start">Вернуться к аквариуму</button>
      <button class="btn btn-secondary btn-block" data-action="verdict-return">Вернуться в музей</button>
      <button class="btn btn-ghost btn-block" data-action="final-revise">Пересмотреть реконструкцию</button>
    </div>
  </div>`;
}

function finalMarkup() {
  const final = state.final;
  const solved = Boolean(final.solved);
  const gateView = !solved && Boolean(final.gate);
  const step = solved ? 4 : Math.min(3, Math.max(1, final.step || 1));
  const title = solved
    ? 'Ваша реконструкция'
    : gateView
      ? 'Чего не хватает'
      : ['', 'Что установлено', 'Ваша версия', 'На что опора'][step];

  let body = '';
  let footer = '';
  if (solved) {
    body = verdictMarkup();
  } else if (gateView) {
    body = finalGateMarkup(final);
  } else {
    body += finalStepsMarkup(step);
    body += draftBannerMarkup();
    if (step === 1) {
      body += finalEstablishedMarkup(final);
    } else if (step === 2) {
      body += finalVersionMarkup(final);
    } else {
      body += finalSupportMarkup(final);
      const count = final.support.length;
      const limits = supportLimits(final.versionId);
      footer = `<div class="nb-footer">
        <div class="nb-selection">Выбрано: <strong>${count}</strong> из ${limits.max}</div>
        <button class="btn btn-primary" data-action="support-check" ${count >= limits.min && count <= limits.max ? '' : 'disabled'}>Завершить реконструкцию</button>
      </div>`;
    }
  }

  return `<div class="final-layer" role="dialog" aria-modal="true" aria-label="Реконструкция событий">
    <div class="final-shell">
      <header class="final-head">
        <div class="final-head-main">
          <p class="final-kicker">${solved ? 'Расследование завершено' : gateView ? 'Черновик' : 'Реконструкция'}</p>
          <h2 class="final-title">${title}</h2>
        </div>
        <button class="icon-btn" data-action="final-close" aria-label="Закрыть реконструкцию">${icon('close', 20)}</button>
      </header>
      <div class="final-body">${body}</div>
      ${footer ? `<footer class="final-footer">${footer}</footer>` : ''}
    </div>
  </div>`;
}

function confirmMarkup() {
  return `<div class="confirm-layer" role="dialog" aria-modal="true" aria-label="Подтверждение новой игры">
    <div class="confirm-box">
      <p class="confirm-kicker">Новая игра</p>
      <h2 class="confirm-title">Начать расследование заново?</h2>
      <p class="confirm-text">Все найденные материалы, выводы и реконструкция будут потеряны. Сохранение начнётся с холла.</p>
      <div class="confirm-actions">
        <button class="btn btn-ghost" data-action="confirm-cancel">Отмена</button>
        <button class="btn btn-primary" data-action="confirm-accept">Начать заново</button>
      </div>
    </div>
  </div>`;
}

/* ------------------------------------------------------------------ */
/* Отрисовка                                                           */
/* ------------------------------------------------------------------ */

function renderStart() {
  const app = document.getElementById('app');
  if (app) app.innerHTML = startMarkup();
}

function renderGame() {
  const app = document.getElementById('app');
  if (!app) return;
  app.innerHTML = gameMarkup();
  const roomView = document.getElementById('room-view');
  if (roomView) roomView.scrollTop = 0;
}

function render() {
  if (ui.screen === 'start') renderStart();
  else renderGame();
  renderOverlay();
}

function overlayHtml() {
  let html = '';
  if (ui.sheet) {
    const sheet = ui.sheet;
    if (sheet.type === 'rooms') html += roomsMarkup();
    else if (sheet.type === 'ask') html += sheet.view === 'answer' ? askAnswerMarkup(sheet) : askListMarkup();
    else if (sheet.type === 'notebook') html += notebookMarkup();
    else if (sheet.type === 'item') html += itemMarkup(sheet);
    else if (sheet.type === 'evidence') html += evidenceSheetMarkup(sheet);
    else if (sheet.type === 'menu') html += menuMarkup();
    else if (sheet.type === 'help') html += helpMarkup();
    else if (sheet.type === 'final') html += finalMarkup();
  }
  if (ui.confirm) html += confirmMarkup();
  return html;
}

function renderOverlay() {
  const root = document.getElementById('overlay-root');
  if (!root) return;
  const hadOverlay = Boolean(root.querySelector('.overlay, .final-layer'));
  root.innerHTML = overlayHtml();
  if (hadOverlay) {
    root
      .querySelectorAll('.overlay, .sheet, .final-layer, .final-shell, .confirm-layer, .confirm-box')
      .forEach((element) => element.classList.add('is-instant'));
  }
  if (document.body) document.body.classList.toggle('panel-open', Boolean(ui.sheet));
}

function rememberNotebookScroll() {
  if (ui.sheet && ui.sheet.type === 'notebook') {
    const body = document.querySelector('.sheet-body');
    if (body) ui.notebookScroll = body.scrollTop;
  }
}

function renderPreservingScroll({ toTop = false, toBottom = false } = {}) {
  const active = document.querySelector('.sheet-body, .final-body');
  const previous = active ? active.scrollTop : 0;
  render();
  const next = document.querySelector('.sheet-body, .final-body');
  if (!next) return;
  if (toTop) next.scrollTop = 0;
  else if (toBottom) next.scrollTop = next.scrollHeight;
  else next.scrollTop = previous;
}

function renderOverlayPreservingScroll() {
  const active = document.querySelector('.sheet-body, .final-body');
  const previous = active ? active.scrollTop : 0;
  renderOverlay();
  const next = document.querySelector('.sheet-body, .final-body');
  if (next) next.scrollTop = previous;
}

function scrollTopOf(selector) {
  const element = document.querySelector(selector);
  if (element) element.scrollTop = 0;
}

/* ------------------------------------------------------------------ */
/* Действия расследования                                              */
/* ------------------------------------------------------------------ */

function startNewGame({ withToast = false } = {}) {
  const hadNotice = Boolean(ui.notice);
  state = defaultState();
  state.started = true;
  state.room = 'hall';
  state.createdAt = Date.now();
  saveState();
  ui = defaultUi();
  ui.screen = 'game';
  render();
  if (withToast) showToast('Новая игра начата. Осмотрите холл.');
  else if (hadNotice) showToast(`Версия ${VERSION}: расследование начато заново.`);
}

function inspectItem(itemId) {
  const item = ITEMS[itemId];
  if (!item) return;
  const wasDraft = draftReady();
  state.inspected[itemId] = true;
  const evResults = addEvidenceSet(item.evidence);
  saveState();
  ui.sheet = { type: 'item', itemId, evResults };
  render();
  const added = Object.values(evResults).filter((result) => result === 'new').length;
  if (!wasDraft && draftReady()) {
    showToast('Основные материалы собраны. В блокноте можно открыть черновик реконструкции.');
  } else if (added > 0) {
    showToast(added > 1 ? 'Материалы добавлены в блокнот.' : 'Материал добавлен в блокнот.');
  }
}

function askQuestion(questionId, { fromNotebook = false } = {}) {
  const question = QUESTIONS[questionId];
  if (!question || !isQuestionUnlocked(question)) return;
  rememberNotebookScroll();
  const wasAsked = Boolean(state.asked[questionId]);
  const wasDraft = draftReady();
  state.asked[questionId] = true;
  if (state.final && state.final.establishedFeedback) state.final.establishedFeedback = null;
  const evResults = addEvidenceSet(question.evidence);
  const newly = syncDiscoveries();
  saveState();
  const showResults = !(fromNotebook && wasAsked);
  ui.sheet = {
    type: 'ask',
    view: 'answer',
    questionId,
    fromNotebook,
    evResults: showResults ? evResults : null
  };
  render();
  scrollTopOf('.sheet-body');
  const discoveryMessage = discoveryToast(newly);
  const added = showResults ? Object.values(evResults).filter((result) => result === 'new').length : 0;
  if (discoveryMessage) {
    showToast(discoveryMessage);
  } else if (!wasDraft && draftReady()) {
    showToast('Основные материалы собраны. В блокноте можно открыть черновик реконструкции.');
  } else if (added > 0) {
    showToast(added > 1 ? 'Материалы добавлены в блокнот.' : 'Материал добавлен в блокнот.');
  }
}

function rememberCompareScroll() {
  const body = document.querySelector('.sheet-body');
  ui.compareScroll = body ? body.scrollTop : (ui.notebookScroll || 0);
  ui.notebookScroll = ui.compareScroll;
}

function compareSelected() {
  if (ui.selected.length !== 2) return;
  const [first, second] = ui.selected;
  const firstEvidence = EVIDENCE[first];
  const secondEvidence = EVIDENCE[second];
  if (!firstEvidence || !secondEvidence) return;
  rememberCompareScroll();
  const pair = PAIRS.find(
    (entry) =>
      (entry.a === first && entry.b === second) || (entry.a === second && entry.b === first)
  );

  if (!pair) {
    ui.pairResult = {
      ok: false,
      a: first,
      b: second,
      title: 'Пока без отдельного вывода',
      text: `«${firstEvidence.title}» и «${secondEvidence.title}» пока не складываются в отдельное наблюдение. Это не ошибка: материалы остаются в блокноте, и к ним можно вернуться.`
    };
    ui.selected = [];
    renderPreservingScroll();
    return;
  }

  const logicalKey = pairLogicalKey(pair);
  const alreadySolved = state.solvedPairs.includes(logicalKey);
  if (!alreadySolved) state.solvedPairs.push(logicalKey);
  const newly = syncDiscoveries();
  saveState();
  ui.pairResult = {
    ok: true,
    a: first,
    b: second,
    title: pair.title,
    text: pair.deduction,
    questionId: pair.question || null,
    alreadySolved
  };
  ui.selected = [];
  renderPreservingScroll();
  if (!alreadySolved) {
    const discoveryMessage = discoveryToast(newly);
    if (discoveryMessage) showToast(discoveryMessage);
    else showToast(pair.question ? 'Вывод сохранён. Открыт новый вопрос для iZec 2.' : 'Наблюдение сохранено во вкладке «Выводы».');
  }
}

function continueAfterPairResult() {
  const target = typeof ui.compareScroll === 'number' ? ui.compareScroll : null;
  ui.pairResult = null;
  render();
  const body = document.querySelector('.sheet-body');
  if (body && target !== null) body.scrollTop = target;
  if (target !== null) ui.notebookScroll = target;
}

function initNotebookDefaults() {
  ui.notebookTab = 'evidence';
  ui.notebookMode = 'collection';
  ui.evidenceFilter = state.important.length > 0 ? 'important' : 'all';
  ui.markHint = state.important.length === 0;
  ui.notebookScroll = 0;
  ui.selected = [];
  ui.pairResult = null;
  ui.compareScroll = null;
}

function openNotebookSheet({ tab = null, saveAfter = false } = {}) {
  const firstOpen = !ui.notebookVisited;
  rememberNotebookScroll();
  ui.sheet = { type: 'notebook' };
  ui.confirm = null;
  if (firstOpen) initNotebookDefaults();
  if (tab) ui.notebookTab = tab;
  ui.notebookVisited = true;
  if (saveAfter) saveState();
  render();
  if (ui.notebookTab === 'evidence') {
    const body = document.querySelector('.sheet-body');
    if (body) body.scrollTop = ui.notebookScroll || 0;
  } else {
    scrollTopOf('.sheet-body');
  }
}

function toggleHint() {
  const key = progressKey();
  if (!ui.hint || ui.hint.key !== key) {
    ui.hint = { key, stage: 1 };
  } else if (ui.hint.stage === 1) {
    ui.hint = { key, stage: 2 };
  } else {
    ui.hint = null;
  }
  renderPreservingScroll();
}

function toggleEstablished(optionId) {
  const final = state.final;
  if (final.solved || final.step !== 1) return;
  if (!FINAL.established.some((option) => option.id === optionId)) return;
  const index = final.established.indexOf(optionId);
  if (index >= 0) final.established.splice(index, 1);
  else final.established.push(optionId);
  final.establishedFeedback = null;
  saveState();
  renderPreservingScroll();
}

function checkEstablished() {
  const final = state.final;
  if (final.solved || final.step !== 1 || final.established.length < 2) return;
  const result = evaluateEstablished(final.established);
  final.establishedFeedback = result;
  if (result.ok && baseDiscoveriesReady()) {
    final.step = 2;
    saveState();
    render();
    scrollTopOf('.final-body');
  } else {
    saveState();
    renderPreservingScroll({ toBottom: true });
  }
}

function pickVersion(versionId) {
  const final = state.final;
  if (final.solved || final.step !== 2) return;
  const version = FINAL.versions.find((entry) => entry.id === versionId);
  if (!version) return;
  if (!versionAvailable(version) && final.versionId !== versionId) return;
  if (final.versionId !== versionId) {
    final.versionId = versionId;
    final.support = [];
    final.supportFeedback = null;
  }
  final.gate = false;
  saveState();
  renderPreservingScroll();
}

function checkVersion() {
  const final = state.final;
  if (final.solved || final.step !== 2 || !final.versionId) return;
  if (!baseDiscoveriesReady() || !evaluateEstablished(final.established).ok) {
    final.gate = true;
    saveState();
    render();
    scrollTopOf('.final-body');
    return;
  }
  final.step = 3;
  final.support = final.support.filter((id) => hasEvidence(id)).slice(0, 4);
  final.supportFeedback = null;
  ui.finalSupportAll = false;
  saveState();
  render();
  scrollTopOf('.final-body');
}

function pickSupport(evidenceId) {
  const final = state.final;
  if (final.solved || final.step !== 3) return;
  if (!hasEvidence(evidenceId)) return;
  const index = final.support.indexOf(evidenceId);
  if (index >= 0) {
    final.support.splice(index, 1);
  } else if (final.support.length < 4) {
    final.support.push(evidenceId);
  } else {
    showToast('Можно выбрать не больше четырёх материалов. Снимите выбор с одного из них.');
    return;
  }
  final.supportFeedback = null;
  saveState();
  renderPreservingScroll();
}

function checkSupport() {
  const final = state.final;
  if (final.solved || final.step !== 3 || !final.versionId) return;
  const limits = supportLimits(final.versionId);
  if (final.support.length < limits.min || final.support.length > limits.max) return;
  const result = evaluateSupport(final.versionId, final.support);
  final.supportFeedback = result;
  if (result.ok) {
    if (missingGates().length === 0) {
      final.step = 4;
      final.solved = true;
      final.gate = false;
      saveState();
      render();
      scrollTopOf('.final-body');
      showToast('Реконструкция завершена. Вы можете вернуться в музей.');
    } else {
      final.gate = true;
      saveState();
      render();
      scrollTopOf('.final-body');
    }
  } else {
    final.gate = false;
    saveState();
    renderPreservingScroll({ toBottom: true });
  }
}

function closeSheet() {
  if (ui.sheet && ui.sheet.type === 'notebook') rememberNotebookScroll();
  if (ui.sheet && ui.sheet.fromNotebook) {
    ui.sheet = { type: 'notebook' };
    render();
    const body = document.querySelector('.sheet-body');
    if (body && typeof ui.notebookScroll === 'number') body.scrollTop = ui.notebookScroll;
    return;
  }
  ui.sheet = null;
  ui.confirm = null;
  saveState();
  render();
}

function closeConfirm() {
  ui.confirm = null;
  renderOverlayPreservingScroll();
}

function handleAction(action, element) {
  const data = element.dataset || {};

  switch (action) {
    case 'start-new-game':
      startNewGame();
      return;

    case 'continue-game':
      if (!hasSave || !state.started) return;
      ui.screen = 'game';
      ui.sheet = null;
      ui.confirm = null;
      ui.notice = null;
      render();
      return;

    case 'confirm-new-game':
      ui.confirm = { kind: 'new-game' };
      renderOverlayPreservingScroll();
      return;

    case 'confirm-cancel':
      closeConfirm();
      return;

    case 'confirm-accept':
      startNewGame({ withToast: true });
      return;

    case 'open-menu':
      ui.sheet = { type: 'menu' };
      ui.confirm = null;
      render();
      return;

    case 'open-help':
      ui.sheet = { type: 'help' };
      render();
      return;

    case 'go-start':
      saveState();
      ui.screen = 'start';
      ui.sheet = null;
      ui.confirm = null;
      ui.selected = [];
      ui.pairResult = null;
      ui.compareScroll = null;
      ui.notebookTab = 'evidence';
      ui.notebookVisited = false;
      ui.aquariumScene = false;
      ui.aquariumReread = false;
      ui.notice = null;
      render();
      return;

    case 'close-sheet':
      closeSheet();
      return;

    case 'open-rooms':
      ui.sheet = { type: 'rooms' };
      ui.confirm = null;
      render();
      return;

    case 'go-room':
      if (!ROOMS[data.room]) return;
      state.room = data.room;
      ui.sheet = null;
      ui.confirm = null;
      ui.aquariumScene = false;
      ui.aquariumReread = false;
      saveState();
      render();
      return;

    case 'inspect':
      inspectItem(data.item);
      return;

    case 'go-source': {
      const evidence = EVIDENCE[data.evidence];
      if (!evidence) return;
      const rawSource = typeof data.source === 'string' ? data.source : '';
      const separator = rawSource.indexOf(':');
      const sourceKind = separator > 0 ? rawSource.slice(0, separator) : '';
      const targetId = separator > 0 ? rawSource.slice(separator + 1) : '';

      if (sourceKind === 'answer') {
        const question = QUESTIONS[targetId];
        if (!question || !state.asked[targetId]) return;
        rememberNotebookScroll();
        ui.sheet = { type: 'ask', view: 'answer', questionId: targetId, fromNotebook: true };
        ui.confirm = null;
        ui.aquariumScene = false;
        ui.aquariumReread = false;
        render();
        scrollTopOf('.sheet-body');
        return;
      }

      if (sourceKind === 'item') {
        const item = ITEMS[targetId];
        if (!item) return;
        rememberNotebookScroll();
        state.room = item.room;
        state.inspected[targetId] = true;
        const evResults = addEvidenceSet(item.evidence);
        ui.sheet = { type: 'item', itemId: targetId, fromNotebook: true, evResults };
        ui.confirm = null;
        ui.aquariumScene = false;
        ui.aquariumReread = false;
        saveState();
        render();
        scrollTopOf('.sheet-body');
        return;
      }
      return;
    }

    case 'open-ask':
      rememberNotebookScroll();
      ui.sheet = { type: 'ask', view: 'list', questionId: null };
      ui.confirm = null;
      render();
      return;

    case 'ask-question':
      askQuestion(data.question);
      return;

    case 'ask-from-notebook':
      askQuestion(data.question, { fromNotebook: true });
      return;

    case 'ask-back':
      ui.sheet = { type: 'ask', view: 'list', questionId: null };
      render();
      scrollTopOf('.sheet-body');
      return;

    case 'open-notebook':
      openNotebookSheet();
      return;

    case 'nb-tab': {
      if (ui.notebookTab === 'evidence') rememberNotebookScroll();
      ui.notebookTab = ['questions', 'observations'].includes(data.tab) ? data.tab : 'evidence';
      render();
      if (ui.notebookTab === 'evidence') {
        const body = document.querySelector('.sheet-body');
        if (body) body.scrollTop = ui.notebookScroll || 0;
      } else {
        scrollTopOf('.sheet-body');
      }
      return;
    }

    case 'toggle-hint':
      toggleHint();
      return;

    case 'ev-mode':
      ui.notebookMode = data.mode === 'compare' ? 'compare' : 'collection';
      renderPreservingScroll();
      return;

    case 'ev-filter':
      ui.evidenceFilter = data.filter === 'important' ? 'important' : 'all';
      renderPreservingScroll();
      return;

    case 'toggle-important':
      toggleImportant(data.evidence);
      return;

    case 'pair-remove': {
      const index = Number(data.index);
      if (!Number.isInteger(index) || index < 0 || index >= ui.selected.length) return;
      ui.selected.splice(index, 1);
      renderPreservingScroll();
      return;
    }

    case 'pair-open': {
      const evidenceId = data.evidence;
      if (!EVIDENCE[evidenceId] || !hasEvidence(evidenceId)) return;
      rememberNotebookScroll();
      ui.sheet = { type: 'evidence', evidenceId, fromNotebook: true };
      render();
      scrollTopOf('.sheet-body');
      return;
    }

    case 'final-support-all':
      if (state.final.solved || state.final.step !== 3) return;
      ui.finalSupportAll = true;
      renderPreservingScroll();
      return;

    case 'final-support-important':
      if (state.final.solved || state.final.step !== 3) return;
      ui.finalSupportAll = false;
      renderPreservingScroll();
      return;

    case 'toggle-select': {
      const evidenceId = data.evidence;
      if (!hasEvidence(evidenceId)) return;
      const index = ui.selected.indexOf(evidenceId);
      if (index >= 0) {
        ui.selected.splice(index, 1);
      } else if (ui.selected.length < 2) {
        ui.selected.push(evidenceId);
      } else {
        showToast('В паре уже два материала. Уберите один из них кнопкой × в выбранной паре.');
        return;
      }
      ui.pairResult = null;
      renderPreservingScroll();
      return;
    }

    case 'toggle-detail': {
      const evidenceId = data.evidence;
      if (!EVIDENCE[evidenceId]) return;
      ui.expandedEvidence[evidenceId] = !ui.expandedEvidence[evidenceId];
      renderPreservingScroll();
      return;
    }

    case 'compare':
      compareSelected();
      return;

    case 'pair-continue':
      continueAfterPairResult();
      return;

    case 'open-final': {
      if (!draftReady() && !state.final.solved) return;
      const fromNotebook = Boolean(ui.sheet && ui.sheet.type === 'notebook');
      rememberNotebookScroll();
      ui.sheet = { type: 'final', fromNotebook };
      ui.confirm = null;
      ui.aquariumScene = false;
      ui.aquariumReread = false;
      saveState();
      render();
      return;
    }

    case 'final-close':
      closeSheet();
      return;

    case 'toggle-established':
      toggleEstablished(data.option);
      return;

    case 'check-established':
      checkEstablished();
      return;

    case 'pick-version':
      pickVersion(data.version);
      return;

    case 'check-version':
      checkVersion();
      return;

    case 'final-back-facts':
      if (state.final.solved || state.final.step < 2) return;
      state.final.step = 1;
      state.final.gate = false;
      state.final.establishedFeedback = null;
      state.final.supportFeedback = null;
      saveState();
      render();
      scrollTopOf('.final-body');
      return;

    case 'final-change-version':
      if (state.final.solved || state.final.step < 2) return;
      state.final.step = 2;
      state.final.gate = false;
      state.final.supportFeedback = null;
      saveState();
      render();
      scrollTopOf('.final-body');
      return;

    case 'support-pick':
      pickSupport(data.evidence);
      return;

    case 'support-check':
      checkSupport();
      return;

    case 'final-revise':
      if (!state.final.solved) return;
      state.final.solved = false;
      state.final.gate = false;
      state.final.step = 1;
      state.final.establishedFeedback = null;
      state.final.supportFeedback = null;
      ui.finalSupportAll = false;
      ui.aquariumScene = false;
      ui.aquariumReread = false;
      saveState();
      render();
      scrollTopOf('.final-body');
      return;

    case 'open-gate':
      if (state.final.solved) return;
      state.final.gate = true;
      saveState();
      render();
      scrollTopOf('.final-body');
      return;

    case 'gate-edit':
      if (state.final.solved) return;
      state.final.gate = false;
      saveState();
      render();
      scrollTopOf('.final-body');
      return;

    case 'gate-notebook':
      openNotebookSheet({ tab: 'evidence', saveAfter: true });
      return;

    case 'gate-ask':
      askQuestion(data.question);
      return;

    case 'gate-inspect': {
      const item = ITEMS[data.item];
      if (!item) return;
      state.room = item.room;
      ui.confirm = null;
      inspectItem(item.id);
      return;
    }

    case 'aquarium-start':
      if (!state.final.solved) return;
      state.room = 'office';
      ui.aquariumScene = true;
      ui.aquariumReread = false;
      ui.sheet = null;
      ui.confirm = null;
      ui.pairResult = null;
      saveState();
      render();
      return;

    case 'aquarium-reread': {
      if (state.room !== 'office' || !ui.aquariumScene) return;
      const roomView = document.getElementById('room-view');
      const previousTop = roomView ? roomView.scrollTop : 0;
      const opening = !ui.aquariumReread;
      ui.aquariumReread = opening;
      if (opening) ui.aquariumFragmentSeen = true;
      render();
      const nextView = document.getElementById('room-view');
      if (nextView) nextView.scrollTop = previousTop;
      return;
    }

    case 'aquarium-continue':
      if (!ui.aquariumScene) return;
      ui.aquariumScene = false;
      ui.aquariumReread = false;
      render();
      return;

    case 'aquarium-reconstruction':
      if (!state.final.solved) return;
      ui.aquariumScene = false;
      ui.aquariumReread = false;
      ui.sheet = { type: 'final' };
      ui.confirm = null;
      render();
      scrollTopOf('.final-body');
      return;

    case 'verdict-return':
      state.room = 'hall';
      ui.sheet = null;
      ui.confirm = null;
      ui.aquariumScene = false;
      ui.aquariumReread = false;
      saveState();
      render();
      return;

    default:
      return;
  }
}

/* ------------------------------------------------------------------ */
/* События и запуск                                                    */
/* ------------------------------------------------------------------ */

document.addEventListener('click', (event) => {
  const target = event.target;
  const actionElement = target && target.closest ? target.closest('[data-action]') : null;

  if (!actionElement) {
    if (target && target.classList && target.classList.contains('overlay')) {
      closeSheet();
    } else if (target && target.classList && target.classList.contains('confirm-layer')) {
      closeConfirm();
    }
    return;
  }

  handleAction(actionElement.dataset.action, actionElement);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (ui.confirm) {
    closeConfirm();
  } else if (ui.sheet) {
    closeSheet();
  }
});

document.addEventListener(
  'scroll',
  (event) => {
    const target = event.target;
    if (!target || !target.classList || !target.classList.contains('sheet-body')) return;
    if (ui.sheet && ui.sheet.type === 'notebook') ui.notebookScroll = target.scrollTop;
  },
  true
);

const wideLayoutQuery = window.matchMedia('(min-width: 760px)');

function restoreNotebookAfterLayoutChange() {
  if (!ui.sheet || ui.sheet.type !== 'notebook' || ui.notebookTab !== 'evidence') return;
  const body = document.querySelector('.sheet-body');
  if (body) body.scrollTop = ui.notebookScroll || 0;
}

if (typeof wideLayoutQuery.addEventListener === 'function') {
  wideLayoutQuery.addEventListener('change', restoreNotebookAfterLayoutChange);
} else if (typeof wideLayoutQuery.addListener === 'function') {
  wideLayoutQuery.addListener(restoreNotebookAfterLayoutChange);
}

function init() {
  let loaded = loadCurrentState();
  let migrated = false;
  let migrationSaved = false;
  let hadObsolete = false;
  let legacyVersion = null;
  try {
    hadObsolete = OLD_SAVE_KEYS.some((key) => Boolean(localStorage.getItem(key)));
  } catch (error) {
    hadObsolete = false;
  }

  if (!loaded) {
    const legacy = loadLegacyState();
    if (legacy) {
      state = legacy.state;
      state.version = SAVE_VERSION;
      state.gameVersion = VERSION;
      hasSave = true;
      loaded = state;
      migrated = true;
      legacyVersion = legacy.version;
      migrationSaved = saveState({ silent: true });
      if (migrationSaved) {
        try {
          LEGACY_SAVE_KEYS.forEach((key) => localStorage.removeItem(key));
          OLD_SAVE_KEYS.forEach((key) => localStorage.removeItem(key));
        } catch (error) {
          // Новое сохранение уже записано и проверено; старые ключи можно убрать позже.
        }
      } else {
        pendingLegacyCleanup = true;
      }
    } else {
      try {
        OLD_SAVE_KEYS.forEach((key) => localStorage.removeItem(key));
      } catch (error) {
        // Хранилище недоступно — продолжаем в памяти.
      }
    }
  } else {
    try {
      LEGACY_SAVE_KEYS.forEach((key) => localStorage.removeItem(key));
      OLD_SAVE_KEYS.forEach((key) => localStorage.removeItem(key));
    } catch (error) {
      // Старые ключи не критичны: актуальное сохранение уже прочитано.
    }
  }

  if (loaded) {
    state = loaded;
    hasSave = true;
  } else {
    state = defaultState();
    hasSave = false;
  }
  ui = defaultUi();
  if (migrated) {
    if (migrationSaved) {
      const sourceVersion = legacyVersion === 3 ? '0.2.0' : legacyVersion === 4 ? '0.2.1–0.2.2' : '0.3.0';
      const collectionNote = state.important.length === 0 ? ' Подборка важного пока пуста.' : '';
      ui.notice = {
        title: `Версия ${VERSION}`,
        text: state.final.solved
          ? `Прогресс сохранён. Прежняя реконструкция осталась в силе; её можно пересмотреть в блокноте.${collectionNote}`
          : `Прогресс версии ${sourceVersion} сохранён. Расследование продолжается с того же места.${collectionNote}`
      };
    } else {
      ui.notice = {
        title: `Версия ${VERSION}`,
        text: STORAGE_FAIL_MESSAGE
      };
    }
  } else if (!hasSave && hadObsolete) {
    ui.notice = {
      title: `Сюжетное обновление ${VERSION}`,
      text: 'Старое сохранение не перенесено — начните заново.'
    };
  }
  render();
}

init();
