// «В музее говорящей рыбы» — браузерный детектив без сборки и внешних
// зависимостей. Интерфейс, иллюстрации и вся логика расследования написаны
// на обычных ES-модулях, HTML, CSS и SVG.

import {
  ROOMS,
  ROOM_ORDER,
  EVIDENCE,
  ITEMS,
  PAIRS,
  QUESTIONS,
  QUESTION_ORDER,
  REQUIRED_FOR_FINAL,
  FINAL
} from './story.js';
import { coverArt, roomArt, robotAvatar } from './illustrations.js';
import { icon, roomGlyph } from './ui-icons.js';

const SAVE_KEY = 'museum-fish-save-v2';
const SAVE_VERSION = 2;
const ORDER_FEEDBACK =
  'Проверьте по времени. В 23:52 11 марта iZec 2 уничтожил коммуникатор «Лира» по приказу профессора. Сразу после этого профессор взял флакон и прошёл в кабинет, где выпустил Джиби через скрытый проход. Затем анестетик попал в порез на его ладони. В 07:04 12 марта iZec 2 нашёл тело. Уничтожение оборудования не могло произойти после смерти.';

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
    order: [],
    orderFeedback: null,
    cause: null,
    causeFeedback: null,
    support: [],
    supportFeedback: null,
    solved: false
  };
}

function defaultState() {
  return {
    version: SAVE_VERSION,
    started: false,
    room: 'hall',
    evidence: [],
    inspected: {},
    asked: {},
    solvedPairs: [],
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
    selected: [],
    pairResult: null,
    expandedEvidence: {}
  };
}

let state = defaultState();
let hasSave = false;
let ui = defaultUi();
let toastTimer = null;

function loadState() {
  try {
    const rawText = localStorage.getItem(SAVE_KEY);
    if (!rawText) return null;
    const raw = JSON.parse(rawText);
    if (!raw || raw.version !== SAVE_VERSION || !raw.started) return null;

    const base = defaultState();
    base.started = true;
    base.room = ROOMS[raw.room] ? raw.room : 'hall';
    base.evidence = Array.isArray(raw.evidence)
      ? Array.from(new Set(raw.evidence.filter((id) => Boolean(EVIDENCE[id]))))
      : [];

    base.inspected = {};
    if (raw.inspected && typeof raw.inspected === 'object') {
      Object.keys(raw.inspected).forEach((id) => {
        if (ITEMS[id] && raw.inspected[id]) base.inspected[id] = true;
      });
    }

    base.asked = {};
    if (raw.asked && typeof raw.asked === 'object') {
      Object.keys(raw.asked).forEach((id) => {
        if (QUESTIONS[id] && raw.asked[id]) base.asked[id] = true;
      });
    }

    base.solvedPairs = Array.isArray(raw.solvedPairs)
      ? raw.solvedPairs.filter((key) => PAIRS.some((pair) => pair.key === key))
      : [];

    const rf = raw.final && typeof raw.final === 'object' ? raw.final : {};
    const solved = Boolean(rf.solved);
    const rawStep = [1, 2, 3, 4].includes(rf.step) ? rf.step : 1;
    base.final = {
      step: solved ? 4 : Math.min(rawStep, 3),
      order: Array.isArray(rf.order)
        ? rf.order.filter((id) => FINAL.correctOrder.includes(id))
        : [],
      orderFeedback: rf.orderFeedback && typeof rf.orderFeedback === 'object' ? rf.orderFeedback : null,
      cause: FINAL.causes.some((cause) => cause.id === rf.cause) ? rf.cause : null,
      causeFeedback: rf.causeFeedback && typeof rf.causeFeedback === 'object' ? rf.causeFeedback : null,
      support: Array.isArray(rf.support)
        ? rf.support.filter((id) => base.evidence.includes(id)).slice(0, 2)
        : [],
      supportFeedback:
        rf.supportFeedback && typeof rf.supportFeedback === 'object' ? rf.supportFeedback : null,
      solved
    };

    base.createdAt = Number(raw.createdAt) || Date.now();
    base.updatedAt = Number(raw.updatedAt) || Date.now();
    return base;
  } catch (error) {
    return null;
  }
}

function saveState() {
  if (!state.started) return;
  state.updatedAt = Date.now();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    hasSave = true;
  } catch (error) {
    // Если хранилище недоступно, игра продолжает работать в памяти.
  }
}

function hasEvidence(id) {
  return Boolean(id) && state.evidence.includes(id);
}

function addEvidence(id) {
  if (!id || !EVIDENCE[id]) return 'none';
  if (state.evidence.includes(id)) return 'already';
  state.evidence.push(id);
  return 'new';
}

function finalReady() {
  return REQUIRED_FOR_FINAL.every((id) => state.evidence.includes(id));
}

function isQuestionUnlocked(question) {
  const requires = question.requires || {};
  if (requires.always) return true;
  if (requires.evidence) return hasEvidence(requires.evidence);
  if (requires.pair) return state.solvedPairs.includes(requires.pair);
  return false;
}

function availableQuestions() {
  return QUESTION_ORDER.map((id) => QUESTIONS[id]).filter(isQuestionUnlocked);
}

function unreadQuestionCount() {
  return availableQuestions().filter((question) => !state.asked[question.id]).length;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  if (!message) {
    toast.classList.remove('is-visible');
    return;
  }
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 3600);
}

/* ------------------------------------------------------------------ */
/* Разметка стартового экрана и комнаты                                */
/* ------------------------------------------------------------------ */

function startMarkup() {
  const saved = hasSave && state.started;
  const solved = saved && state.final.solved;
  const saveNote = saved
    ? `<p class="start-save-note">${
        solved
          ? 'Дело закрыто · можно вернуться в музей'
          : `${esc(ROOMS[state.room].name)} · свидетельств в блокноте: ${state.evidence.length}`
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
    ? 'Вы уже восстановили события этой ночи. Можно вернуться в музей, перечитать итог или начать всё заново.'
    : 'Дом-музей на берегу Атлантики. Профессор мёртв, его говорящая рыба исчезла, а вежливый экскурсовод отвечает только на заданные вопросы.';

  return `<main class="start-screen">
    <div class="start-art">${coverArt()}</div>
    <div class="start-stamp">Мыс Соляной · март 2030</div>
    <div class="start-content">
      <p class="start-kicker">${solved ? 'Дело закрыто' : 'Камерный детектив'}</p>
      <h1 class="start-title">В музее<br><em>говорящей</em><br>рыбы</h1>
      <p class="start-lead">${esc(lead)}</p>
      ${saveNote}
      <div class="start-actions">
        <button class="btn btn-primary btn-block" data-action="${primaryAction}">${primaryLabel}</button>
        ${secondary}
      </div>
      <p class="start-foot">Расследование на 10–15 минут · прогресс сохраняется</p>
    </div>
  </main>`;
}

function hotspotMarkup(item) {
  const found = Boolean(state.inspected[item.id]);
  return `<button class="hotspot ${found ? 'is-found' : ''}" style="left:${item.x}%;top:${item.y}%" data-action="inspect" data-item="${item.id}" aria-label="Осмотреть: ${esc(item.title)}">
    <span class="hotspot-pin">${found ? icon('check', 13, 2.2) : ''}</span>
    <span class="hotspot-label">${esc(item.label)}</span>
  </button>`;
}

function gameMarkup() {
  const room = ROOMS[state.room] || ROOMS.hall;
  const roomNumber = ROOM_ORDER.indexOf(room.id) + 1;
  const unread = unreadQuestionCount();
  const readyDot = finalReady() && !state.final.solved;
  const activeType = ui.sheet ? ui.sheet.type : null;
  const items = room.items.map((id) => hotspotMarkup(ITEMS[id])).join('');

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
        ${roomArt(room.id)}
        <div class="art-caption">
          <span class="art-caption-index">Комната ${roomNumber} из ${ROOM_ORDER.length}</span>
          <span class="art-caption-title">${esc(room.subtitle)}</span>
        </div>
        <div class="hotspots">${items}</div>
      </section>

      <section class="guide-card" aria-label="Комментарий экскурсовода">
        ${robotAvatar(46)}
        <div class="guide-main">
          <p class="guide-name">iZec 2 · экскурсовод</p>
          <p class="guide-text">${esc(room.intro)}</p>
        </div>
      </section>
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
        ${readyDot ? '<span class="nav-dot is-final">итог</span>' : ''}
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
  return `<div class="speech-block">
    <p class="speech-kicker">${esc(speech.title)}</p>
    <p class="speech-text">${esc(speech.text)}</p>
    <p class="speech-note">${esc(speech.note)}</p>
  </div>`;
}

function rewardMarkup(evidence, result) {
  if (!evidence) return '';
  const isNew = result === 'new';
  return `<div class="reward-card">
    <div class="reward-icon">${icon(isNew ? 'check' : 'notebook', 18, 2)}</div>
    <div class="reward-main">
      <p class="reward-kicker">${isNew ? 'Свидетельство добавлено в блокнот' : 'Свидетельство уже в блокноте'}</p>
      <p class="reward-title">${esc(evidence.title)}</p>
      <p class="reward-excerpt">${esc(evidence.excerpt)}</p>
    </div>
  </div>`;
}

/* ------------------------------------------------------------------ */
/* Панель предмета                                                     */
/* ------------------------------------------------------------------ */

function itemMarkup(sheet) {
  const item = ITEMS[sheet.itemId];
  if (!item) return '';
  const evidence = item.evidence ? EVIDENCE[item.evidence] : null;
  let extra = '';
  if (item.speech) extra += speechMarkup(item.speech);
  if (evidence) {
    extra += rewardMarkup(evidence, sheet.evResult);
  } else {
    extra += '<p class="item-source-note">Вы запоминаете эту деталь. Отдельного свидетельства в блокноте она не образует.</p>';
  }
  const body = `<p class="item-prose">${esc(item.description)}</p>${extra}`;
  const footer = '<button class="btn btn-primary btn-block" data-action="close-sheet">Понятно</button>';
  return sheetFrame({
    kicker: `${ROOMS[item.room].name} · осмотр предмета`,
    title: item.title,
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

  const body = `<p class="sheet-lead">Вы можете вернуться в любую комнату. Осмотренные предметы и найденные свидетельства сохраняются.</p><div class="room-list">${cards}</div>`;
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
    ? 'Новые вопросы появятся, когда два свидетельства в блокноте сложатся в один вопрос.'
    : 'Других вопросов, которые можно открыть, пока нет.';
  const body = `<p class="sheet-lead">iZec 2 вежлив и точен, но отвечает только в пределах заданного вопроса. Новые вопросы открываются по мере того, как вы сопоставляете свидетельства.</p>
    <div class="question-list">${list}</div>
    <p class="question-empty">${note}</p>`;
  return sheetFrame({ kicker: 'Экскурсовод', title: 'Спросить iZec 2', body });
}

function askAnswerMarkup(sheet) {
  const question = QUESTIONS[sheet.questionId];
  if (!question) return askListMarkup();
  const evidence = question.evidence ? EVIDENCE[question.evidence] : null;
  const reward = rewardMarkup(evidence, sheet.evResult);
  const paragraphs = question.answer.map((line) => `<p>${esc(line)}</p>`).join('');
  const body = `<div class="answer-top">
      <button class="answer-back" data-action="ask-back">${icon('chevron-left', 16)} К вопросам</button>
    </div>
    <h3 class="answer-question">${esc(question.text)}</h3>
    <div class="dialogue">
      ${robotAvatar(46)}
      <div class="dialogue-main">
        <p class="dialogue-name">iZec 2 отвечает</p>
        <div class="dialogue-text">${paragraphs}</div>
      </div>
    </div>
    ${reward}`;
  const footer = `<div class="confirm-actions">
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
  if (!finalReady() && !state.final.solved) return '';
  if (state.final.solved) {
    return `<div class="final-cta is-solved">
      <div class="final-cta-icon">${icon('scale', 24)}</div>
      <div class="final-cta-main">
        <p class="final-cta-title">События восстановлены</p>
        <p class="final-cta-text">Вы можете перечитать итог или продолжить осмотр музея.</p>
        <button class="btn btn-secondary btn-small" data-action="open-final">Открыть итог</button>
      </div>
    </div>`;
  }
  return `<div class="final-cta">
    <div class="final-cta-icon">${icon('scale', 24)}</div>
    <div class="final-cta-main">
      <p class="final-cta-title">Материалов достаточно</p>
      <p class="final-cta-text">Пора восстановить последовательность событий, назвать причину смерти и выбрать два свидетельства.</p>
      <button class="btn btn-primary btn-small" data-action="open-final">Восстановить события</button>
    </div>
  </div>`;
}

function deductionMarkup() {
  const result = ui.pairResult;
  if (!result) return '';
  if (!result.ok) {
    return `<div class="deduction is-neutral">
      <div class="deduction-icon">${icon('info', 18)}</div>
      <div class="deduction-main">
        <p class="deduction-kicker">Связи не видно</p>
        <h3 class="deduction-title">${esc(result.title)}</h3>
        <p class="deduction-text">${esc(result.text)}</p>
      </div>
    </div>`;
  }

  const question = QUESTIONS[result.questionId];
  const asked = question && state.asked[question.id];
  const button = question
    ? `<button class="btn btn-secondary btn-small" data-action="ask-from-notebook" data-question="${question.id}">
        ${icon(asked ? 'eye' : 'ask', 18)}
        ${asked ? 'Перечитать ответ: ' : 'Спросить iZec: '}«${esc(question.text)}»
      </button>`
    : '';
  return `<div class="deduction">
    <div class="deduction-icon">${icon('link', 18)}</div>
    <div class="deduction-main">
      <p class="deduction-kicker">${result.alreadySolved ? 'Пара уже сопоставлена' : 'Связь найдена'}</p>
      <h3 class="deduction-title">${esc(result.title)}</h3>
      <p class="deduction-text">${esc(result.text)}</p>
      ${button}
    </div>
  </div>`;
}

function evidenceCardMarkup(evidence) {
  const selectedIndex = ui.selected.indexOf(evidence.id);
  const selected = selectedIndex >= 0;
  const foundIndex = state.evidence.indexOf(evidence.id);
  const number = selected ? String(selectedIndex + 1) : String(foundIndex + 1).padStart(2, '0');
  const expanded = Boolean(ui.expandedEvidence[evidence.id]);
  const isSpeech = evidence.kind === 'speech';
  const sourceText = isSpeech ? `Речь Джиби · ${evidence.sourceName}` : evidence.sourceName;

  return `<article class="ev-card ${selected ? 'is-selected' : ''}">
    <button class="ev-select" data-action="toggle-select" data-evidence="${evidence.id}" aria-pressed="${selected}" aria-label="Выбрать свидетельство: ${esc(evidence.title)}">
      <span class="ev-num">${number}</span>
      <span class="ev-title">${esc(evidence.title)}</span>
      <span class="ev-excerpt">${esc(evidence.excerpt)}</span>
    </button>
    <div class="ev-meta">
      <span class="ev-source ${isSpeech ? 'is-speech' : ''}">${esc(sourceText)}</span>
      <button class="ev-more" data-action="toggle-detail" data-evidence="${evidence.id}" aria-expanded="${expanded}">${expanded ? 'Свернуть' : 'Подробнее'}</button>
    </div>
    ${expanded ? `<div class="ev-detail">${esc(evidence.detail)}</div>` : ''}
  </article>`;
}

function notebookMarkup() {
  const evidenceCount = state.evidence.length;
  const unlocked = availableQuestions();
  const tab = ui.notebookTab === 'questions' ? 'questions' : 'evidence';

  let body = `<div class="nb-tabs" role="tablist" aria-label="Разделы блокнота">
    <button class="nb-tab ${tab === 'evidence' ? 'is-active' : ''}" data-action="nb-tab" data-tab="evidence" role="tab" aria-selected="${tab === 'evidence'}">Свидетельства · ${evidenceCount}</button>
    <button class="nb-tab ${tab === 'questions' ? 'is-active' : ''}" data-action="nb-tab" data-tab="questions" role="tab" aria-selected="${tab === 'questions'}">Вопросы · ${unlocked.length}</button>
  </div>`;

  body += finalCtaMarkup();

  if (tab === 'evidence') {
    body += deductionMarkup();
    body += '<p class="nb-hint">Выберите два свидетельства и нажмите «Сопоставить». Если между ними есть связь, откроется новый вопрос для iZec 2. Неудачная пара ничего не портит.</p>';
    if (evidenceCount === 0) {
      body += '<div class="nb-empty">Свидетельств пока нет. Осмотрите предметы в комнатах: подписанные точки на иллюстрациях открывают описание.</div>';
    } else {
      body += `<div class="ev-list">${state.evidence.map((id) => evidenceCardMarkup(EVIDENCE[id])).join('')}</div>`;
    }
  } else {
    body += '<p class="nb-hint">Здесь собраны вопросы, которые вы уже можете задать iZec 2. Новые появляются после значимых сопоставлений.</p>';
    if (unlocked.length === 0) {
      body += '<div class="nb-empty">Открытых вопросов пока нет.</div>';
    } else {
      body += `<div class="question-list">${unlocked.map((question) => questionCardMarkup(question, 'ask-from-notebook')).join('')}</div>`;
    }
    const remaining = QUESTION_ORDER.length - unlocked.length;
    body += `<p class="question-empty">${remaining > 0 ? 'Новые вопросы появятся, когда два свидетельства сложатся в один вопрос.' : 'Все вопросы, которые можно открыть, уже доступны.'}</p>`;
  }

  let footer = '';
  if (tab === 'evidence') {
    const count = ui.selected.length;
    footer = `<div class="nb-footer">
      <div class="nb-selection">Выбрано: <strong>${count}</strong> из 2</div>
      <button class="btn btn-primary" data-action="compare" ${count === 2 ? '' : 'disabled'}>Сопоставить</button>
    </div>`;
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
  <p class="menu-note">Прогресс сохраняется на устройстве автоматически. Новая игра начинается только после подтверждения.</p>`;
  return sheetFrame({ kicker: 'Пауза', title: 'Меню', body });
}

function helpMarkup() {
  const steps = [
    'Нажимайте на подписанные предметы в комнатах. Каждый осмотренный предмет может добавить свидетельство в блокнот.',
    'В блокноте выберите два свидетельства и нажмите «Сопоставить». Если между ними есть связь, откроется новый вопрос для iZec 2. Неудачная пара ничего не портит.',
    'В разделе «Спросить iZec» задавайте открытые вопросы. iZec 2 отвечает только в пределах вопроса, поэтому формулировка важна.',
    'Когда материалов станет достаточно, в блокноте появится возможность восстановить события. После ошибки расследование можно продолжить.'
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

function feedbackMarkup(title, text, ok) {
  return `<div class="feedback ${ok ? 'is-ok' : 'is-bad'}" role="status">
    <p class="feedback-title">${esc(title)}</p>
    <p>${esc(text)}</p>
  </div>`;
}

function finalStepsMarkup(step) {
  const labels = ['Ход', 'Причина', 'Доказательства'];
  return `<div class="final-steps" aria-hidden="true">${labels
    .map((label, index) => {
      const number = index + 1;
      const cls = number < step ? 'is-done' : number === step ? 'is-active' : '';
      return `<div class="final-step ${cls}">${number}. ${label}</div>`;
    })
    .join('')}</div>`;
}

function finalOrderMarkup(final) {
  const cards = FINAL.displayOrder
    .map((id) => {
      const card = FINAL.orderCards.find((entry) => entry.id === id);
      const index = final.order.indexOf(id);
      const picked = index >= 0;
      return `<button class="order-card ${picked ? 'is-picked' : ''}" data-action="order-pick" data-order="${id}" aria-pressed="${picked}">
        <span class="order-num">${picked ? index + 1 : ''}</span>
        ${esc(card.text)}
      </button>`;
    })
    .join('');

  const feedback = final.orderFeedback
    ? feedbackMarkup(
        final.orderFeedback.ok ? 'Ход восстановлен' : 'Пока не сходится',
        final.orderFeedback.text,
        final.orderFeedback.ok
      )
    : '';

  return `<div class="final-panel">
    <p class="final-panel-kicker">Шаг 1 из 3</p>
    <h3 class="final-panel-title">Что произошло в ночь на 12 марта?</h3>
    <p class="final-panel-text">Расположите четыре события в том порядке, в котором они происходили. Нажимайте на карточки по очереди; повторное нажатие снимает выбор.</p>
    <div class="order-list">${cards}</div>
    <div class="order-actions">
      <button class="btn btn-primary btn-block" data-action="order-check" ${final.order.length === 4 ? '' : 'disabled'}>Проверить ход событий</button>
      ${final.order.length > 0 ? '<button class="btn btn-ghost btn-block" data-action="order-clear">Сбросить порядок</button>' : ''}
    </div>
    ${feedback}
  </div>`;
}

function finalCauseMarkup(final) {
  const cards = FINAL.causes
    .map((cause) => {
      const picked = final.cause === cause.id;
      return `<button class="choice-card ${picked ? 'is-picked' : ''}" data-action="cause-pick" data-cause="${cause.id}" aria-pressed="${picked}">
        <span class="choice-num">${picked ? icon('check', 15, 2.4) : ''}</span>
        ${esc(cause.text)}
      </button>`;
    })
    .join('');

  const feedback = final.causeFeedback
    ? feedbackMarkup(
        final.causeFeedback.ok ? 'Причина установлена' : 'Это не сходится со свидетельствами',
        final.causeFeedback.text,
        final.causeFeedback.ok
      )
    : '';

  return `<div class="final-panel">
    <p class="final-panel-kicker">Шаг 2 из 3</p>
    <h3 class="final-panel-title">От чего умер профессор?</h3>
    <p class="final-panel-text">Выберите причину, которая не противоречит собранным свидетельствам. Если сомневаетесь, закройте восстановление и загляните в блокнот: прогресс сохранится.</p>
    <div class="choice-list">${cards}</div>
    <div class="order-actions">
      <button class="btn btn-primary btn-block" data-action="cause-check" ${final.cause ? '' : 'disabled'}>Подтвердить причину</button>
    </div>
    ${feedback}
  </div>`;
}

function finalSupportMarkup(final) {
  const cards = state.evidence
    .map((id) => {
      const evidence = EVIDENCE[id];
      const index = final.support.indexOf(id);
      const picked = index >= 0;
      return `<article class="ev-card ${picked ? 'is-selected' : ''}">
        <button class="support-card-btn" data-action="support-pick" data-evidence="${id}" aria-pressed="${picked}">
          <span class="ev-num">${picked ? index + 1 : ''}</span>
          <span class="ev-title">${esc(evidence.title)}</span>
          <span class="ev-excerpt">${esc(evidence.excerpt)}</span>
        </button>
      </article>`;
    })
    .join('');

  let feedback = '';
  if (final.supportFeedback && !final.supportFeedback.ok) {
    const items = Array.isArray(final.supportFeedback.items) ? final.supportFeedback.items : [];
    feedback = `<div class="feedback is-bad" role="status">
      <p class="feedback-title">Вывод пока не подкреплён</p>
      <p>${esc(final.supportFeedback.summary)}</p>
      ${items
        .map((item) => `<p><strong>${esc(EVIDENCE[item.id] ? EVIDENCE[item.id].title : 'Свидетельство')}:</strong> ${esc(item.note)}</p>`)
        .join('')}
    </div>`;
  }

  return `<div class="final-panel">
    <p class="final-panel-kicker">Шаг 3 из 3</p>
    <h3 class="final-panel-title">Подтвердите вывод двумя свидетельствами</h3>
    <p class="final-panel-text">Выберите два свидетельства, которые прямо объясняют, как яд попал в организм профессора. Остальные помогают восстановить обстановку, но не заменяют доказательство.</p>
    <div class="support-list">${cards}</div>
    ${feedback}
  </div>`;
}

function verdictMarkup() {
  return `<div class="verdict">
    <p class="verdict-kicker">12 марта 2030 · мыс Соляной</p>
    <h2 class="verdict-title">Профессор отпустил Джиби.<br><em>Цена оказалась его жизнью.</em></h2>
    <div class="verdict-rule">${icon('scale', 22)}</div>
    ${FINAL.verdict.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('')}
    <div class="verdict-epilogue">${FINAL.epilogue.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('')}</div>
    <div class="verdict-actions">
      <button class="btn btn-primary btn-block" data-action="verdict-return">Вернуться в музей</button>
      <button class="btn btn-ghost btn-block" data-action="confirm-new-game">Начать новую игру</button>
    </div>
  </div>`;
}

function finalMarkup() {
  const final = state.final;
  const solved = Boolean(final.solved);
  const step = solved ? 4 : Math.min(3, Math.max(1, final.step || 1));
  const title = solved ? 'Итог расследования' : ['', 'Ход событий', 'Причина смерти', 'Доказательства'][step];

  let body = '';
  let footer = '';
  if (solved) {
    body = verdictMarkup();
  } else {
    body += finalStepsMarkup(step);
    if (step === 1) {
      body += finalOrderMarkup(final);
    } else if (step === 2) {
      body += finalCauseMarkup(final);
    } else {
      body += finalSupportMarkup(final);
      const count = final.support.length;
      footer = `<div class="nb-footer">
        <div class="nb-selection">Выбрано: <strong>${count}</strong> из 2</div>
        <button class="btn btn-primary" data-action="support-check" ${count === 2 ? '' : 'disabled'}>Завершить расследование</button>
      </div>`;
    }
  }

  return `<div class="final-layer" role="dialog" aria-modal="true" aria-label="Восстановление событий">
    <div class="final-shell">
      <header class="final-head">
        <div class="final-head-main">
          <p class="final-kicker">${solved ? 'Дело закрыто' : 'Восстановление событий'}</p>
          <h2 class="final-title">${title}</h2>
        </div>
        <button class="icon-btn" data-action="final-close" aria-label="Закрыть восстановление событий">${icon('close', 20)}</button>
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
      <p class="confirm-text">Все найденные свидетельства, открытые вопросы и выводы будут потеряны. Сохранение начнётся с холла.</p>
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
  state = defaultState();
  state.started = true;
  state.room = 'hall';
  state.createdAt = Date.now();
  saveState();
  ui = defaultUi();
  ui.screen = 'game';
  render();
  if (withToast) showToast('Новая игра начата. Осмотрите холл.');
}

function inspectItem(itemId) {
  const item = ITEMS[itemId];
  if (!item) return;
  const wasReady = finalReady();
  state.inspected[itemId] = true;
  const evResult = addEvidence(item.evidence);
  saveState();
  ui.sheet = { type: 'item', itemId, evResult };
  render();
  if (!wasReady && finalReady()) {
    showToast('Материалов достаточно, чтобы восстановить события. Откройте блокнот.');
  } else if (evResult === 'new') {
    showToast('Свидетельство добавлено в блокнот.');
  }
}

function askQuestion(questionId) {
  const question = QUESTIONS[questionId];
  if (!question || !isQuestionUnlocked(question)) return;
  const wasReady = finalReady();
  state.asked[questionId] = true;
  const evResult = addEvidence(question.evidence);
  saveState();
  ui.sheet = { type: 'ask', view: 'answer', questionId, evResult };
  render();
  scrollTopOf('.sheet-body');
  if (!wasReady && finalReady()) {
    showToast('Материалов достаточно, чтобы восстановить события. Откройте блокнот.');
  } else if (evResult === 'new') {
    showToast('Свидетельство добавлено в блокнот.');
  }
}

function compareSelected() {
  if (ui.selected.length !== 2) return;
  const [first, second] = ui.selected;
  const pair = PAIRS.find(
    (entry) =>
      (entry.a === first && entry.b === second) || (entry.a === second && entry.b === first)
  );

  if (!pair) {
    ui.pairResult = {
      ok: false,
      title: 'Прямой связи нет',
      text: 'Эти два факта не складываются в один вопрос. Это не ошибка: выберите другие свидетельства. Неудачное сопоставление ничего не портит.'
    };
    ui.selected = [];
    render();
    scrollTopOf('.sheet-body');
    return;
  }

  const alreadySolved = state.solvedPairs.includes(pair.key);
  if (!alreadySolved) state.solvedPairs.push(pair.key);
  saveState();
  ui.pairResult = {
    ok: true,
    title: pair.title,
    text: pair.deduction,
    questionId: pair.question,
    alreadySolved
  };
  ui.selected = [];
  render();
  scrollTopOf('.sheet-body');
  if (!alreadySolved) showToast('Открыт новый вопрос для iZec 2.');
}

function pickOrder(orderId) {
  if (state.final.solved || state.final.step !== 1) return;
  if (!FINAL.correctOrder.includes(orderId)) return;
  const index = state.final.order.indexOf(orderId);
  if (index >= 0) state.final.order.splice(index, 1);
  else state.final.order.push(orderId);
  state.final.orderFeedback = null;
  saveState();
  renderPreservingScroll();
}

function checkOrder() {
  const final = state.final;
  if (final.solved || final.step !== 1 || final.order.length !== 4) return;
  const correct = FINAL.correctOrder.every((id, index) => final.order[index] === id);
  if (correct) {
    final.step = 2;
    final.orderFeedback = {
      ok: true,
      text: 'Ход восстановлен. Коммуникатор замолчал в 23:52, после чего профессор выпустил Джиби, а тело iZec нашёл в 07:04.'
    };
    saveState();
    render();
    scrollTopOf('.final-body');
  } else {
    final.orderFeedback = { ok: false, text: ORDER_FEEDBACK };
    saveState();
    renderPreservingScroll({ toBottom: true });
  }
}

function pickCause(causeId) {
  const final = state.final;
  if (final.solved || final.step !== 2) return;
  if (!FINAL.causes.some((cause) => cause.id === causeId)) return;
  final.cause = causeId;
  final.causeFeedback = null;
  saveState();
  renderPreservingScroll();
}

function checkCause() {
  const final = state.final;
  if (final.solved || final.step !== 2 || !final.cause) return;
  const ok = final.cause === FINAL.correctCause;
  const text = FINAL.causeFeedback[final.cause] || 'Проверьте причину по собранным свидетельствам.';
  if (ok) {
    final.step = 3;
    final.causeFeedback = { ok: true, text };
    saveState();
    render();
    scrollTopOf('.final-body');
  } else {
    final.causeFeedback = { ok: false, text };
    saveState();
    renderPreservingScroll({ toBottom: true });
  }
}

function pickSupport(evidenceId) {
  const final = state.final;
  if (final.solved || final.step !== 3) return;
  if (!hasEvidence(evidenceId)) return;
  const index = final.support.indexOf(evidenceId);
  if (index >= 0) {
    final.support.splice(index, 1);
  } else if (final.support.length < 2) {
    final.support.push(evidenceId);
  } else {
    showToast('Можно выбрать только два свидетельства. Снимите выбор с одного из них.');
    return;
  }
  final.supportFeedback = null;
  saveState();
  renderPreservingScroll();
}

function checkSupport() {
  const final = state.final;
  if (final.solved || final.step !== 3 || final.support.length !== 2) return;
  const items = final.support.map((id) => {
    const ok = FINAL.supportIds.includes(id);
    const note = ok
      ? FINAL.supportNotes[id]
      : EVIDENCE[id]
        ? EVIDENCE[id].finalNote
        : 'Это свидетельство не объясняет, как яд попал в кровь.';
    return { id, ok, note };
  });
  const validCount = items.filter((item) => item.ok).length;

  if (validCount === 2) {
    final.supportFeedback = { ok: true, summary: 'Оба свидетельства прямо поддерживают вывод.', items };
    final.step = 4;
    final.solved = true;
    saveState();
    render();
    scrollTopOf('.final-body');
    showToast('События восстановлены. Дело закрыто.');
  } else {
    final.supportFeedback = {
      ok: false,
      summary: 'Нужны два свидетельства, которые прямо объясняют, как яд попал в кровь. Проверьте, что подтверждает каждое из выбранных.',
      items
    };
    saveState();
    renderPreservingScroll({ toBottom: true });
  }
}

function closeSheet() {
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
      ui.notebookTab = 'evidence';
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
      ui.pairResult = null;
      ui.selected = [];
      saveState();
      render();
      return;

    case 'inspect':
      inspectItem(data.item);
      return;

    case 'open-ask':
      ui.sheet = { type: 'ask', view: 'list', questionId: null };
      ui.confirm = null;
      ui.selected = [];
      ui.pairResult = null;
      render();
      return;

    case 'ask-question':
    case 'ask-from-notebook':
      askQuestion(data.question);
      return;

    case 'ask-back':
      ui.sheet = { type: 'ask', view: 'list', questionId: null };
      render();
      scrollTopOf('.sheet-body');
      return;

    case 'open-notebook':
      ui.sheet = { type: 'notebook' };
      ui.confirm = null;
      ui.notebookTab = 'evidence';
      ui.selected = [];
      ui.pairResult = null;
      render();
      return;

    case 'nb-tab':
      ui.notebookTab = data.tab === 'questions' ? 'questions' : 'evidence';
      ui.pairResult = null;
      render();
      scrollTopOf('.sheet-body');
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
        showToast('В блокноте можно выбрать только два свидетельства. Снимите выбор с одного из них.');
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

    case 'open-final':
      if (!finalReady() && !state.final.solved) return;
      ui.sheet = { type: 'final' };
      ui.confirm = null;
      ui.pairResult = null;
      saveState();
      render();
      return;

    case 'final-close':
      ui.sheet = null;
      ui.confirm = null;
      saveState();
      render();
      return;

    case 'order-pick':
      pickOrder(data.order);
      return;

    case 'order-clear':
      if (state.final.solved || state.final.step !== 1) return;
      state.final.order = [];
      state.final.orderFeedback = null;
      saveState();
      renderPreservingScroll();
      return;

    case 'order-check':
      checkOrder();
      return;

    case 'cause-pick':
      pickCause(data.cause);
      return;

    case 'cause-check':
      checkCause();
      return;

    case 'support-pick':
      pickSupport(data.evidence);
      return;

    case 'support-check':
      checkSupport();
      return;

    case 'verdict-return':
      ui.sheet = null;
      ui.confirm = null;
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

function init() {
  const loaded = loadState();
  if (loaded) {
    state = loaded;
    hasSave = true;
  } else {
    state = defaultState();
    hasSave = false;
  }
  ui = defaultUi();
  render();
}

init();
