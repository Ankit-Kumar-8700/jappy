import {kana, kanji, phrases, toKatakana} from './data.mjs';
import {readings, scanPhoto, translate} from './language.mjs?v=8';
import {levels} from './phrase-library.mjs';
import {searchPhrases} from './phrase-search.mjs';
import {playJapanese, stopJapanesePlayback} from './audio.mjs?v=8';
import {initializeQuiz} from './quiz.mjs?v=8';
import {decodeMicrophoneAudio, microphoneMessage, recordMicrophone, transcribeMicrophone} from './local-microphone.mjs?v=8';

const $ = (id) => document.getElementById(id);
const locale = {en:'en-US', ja:'ja-JP'};
const labels = {en:'English', ja:'Japanese'};
const speechModes = [$('speech-mode'), $('conversation-speech-mode')];
try {
  if (localStorage.getItem('jappy:speech-mode') === 'device') speechModes.forEach((select) => { select.value = 'device'; });
} catch { /* Speech recognition can run without browser storage. */ }
const initialState = {favorites:[], history:[], cards:[]};
let state = initialState;
try {
  const saved = JSON.parse(localStorage.getItem('jappy:v1') || '{}');
  state = {...initialState, ...saved};
} catch { /* The app can run without browser storage. */ }
let direction = 'en';
let mode = 'type';
let recording;
let conversationDirection;
let entries = [];
const phrasePageSize = 24;
let phraseLimit = phrasePageSize;
let studyTab = 'Hiragana';
let flashcardIndex = 0;
let revealed = false;
let noticeTimeout;
let sourceRevision = 0;
let turnRevision = 0;
let latestResult;
const source = $('source');
const submit = $('submit');

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(label, action, pressed) {
  const node = element('button', label);
  node.type = 'button';
  node.addEventListener('click', action);
  if (pressed !== undefined) node.setAttribute('aria-pressed', String(pressed));
  return node;
}

function status(id, message = '', error = false) {
  const node = $(id);
  node.textContent = message;
  node.hidden = !message;
  node.classList.toggle('error', error);
}

function notice(message) {
  clearTimeout(noticeTimeout);
  status('toast', message);
  noticeTimeout = setTimeout(() => status('toast'), 4200);
}

function persist() {
  try { localStorage.setItem('jappy:v1', JSON.stringify(state)); return true; }
  catch { notice('Browser storage is unavailable. Changes last for this visit only.'); return false; }
}

function showJapanese(text) {
  $('display-text').textContent = text;
  $('display').showModal();
}

function play(text, rate = 1) {
  void playJapanese(text, rate, notice);
}

function addActions(container, entry, includeSave = true) {
  const actions = element('div', undefined, 'row');
  actions.append(
    button('Listen', () => play(entry.ja)),
    button('Slow', () => play(entry.ja, .72)),
    button('Show Japanese', () => showJapanese(entry.ja))
  );
  if (includeSave) {
    const isSaved = () => state.favorites.some((item) => item.ja === entry.ja && item.en === entry.en);
    const save = button(isSaved() ? 'Saved' : 'Save', () => {
      if (isSaved()) return notice('This phrase is already saved.');
      state.favorites.unshift(entry);
      if (persist()) notice('Phrase saved.');
      save.textContent = 'Saved';
    });
    actions.append(save);
  }
  container.append(actions);
}

function japaneseText(node, entry) {
  node.lang = 'ja';
  if (!entry.ruby) { node.textContent = entry.ja; return; }
  for (const part of entry.ruby) {
    if (part.reading) {
      const ruby = element('ruby', part.text);
      ruby.append(element('rt', part.reading));
      node.append(ruby);
    } else node.append(document.createTextNode(part.text));
  }
}

function renderReadings(container, entry) {
  container.replaceChildren();
  if (!entry.hiragana) return;
  const list = element('dl');
  for (const [label, text, lang] of [
    ['Hiragana', entry.hiragana, 'ja'], ['Katakana reading', entry.katakana, 'ja'],
    ['Pronunciation (rōmaji)', entry.romaji, 'ja-Latn'], ['Casual Japanese', entry.casual, 'ja']
  ]) {
    if (!text) continue;
    const definition = element('dd', text);
    definition.lang = lang;
    list.append(element('dt', label), definition);
  }
  container.append(list);
  if (entry.incomplete) container.append(element('p', 'Some characters have no dictionary reading. Use the audio to check the pronunciation.', 'muted'));
}

function translationView(entry, sourceLanguage) {
  const view = document.createDocumentFragment();
  if (sourceLanguage === 'ja') view.append(element('p', entry.en, 'translation'));
  const ja = element('p', undefined, 'translation');
  japaneseText(ja, entry);
  view.append(ja);
  if (!entry.ruby && entry.hiragana && /\p{Script=Han}/u.test(entry.ja)) {
    const furigana = button('Show furigana', async () => {
      furigana.disabled = true;
      try {
        const generated = await readings(entry.ja);
        if (generated.ruby) {
          ja.replaceChildren();
          japaneseText(ja, {...entry, ruby: generated.ruby});
          furigana.remove();
        }
      } catch { notice('Furigana couldn’t load. The phrase readings are still available below.'); }
      finally { furigana.disabled = false; }
    });
    view.append(furigana);
  }
  const readingPanel = element('div');
  renderReadings(readingPanel, entry);
  if (entry.readingError) {
    const message = element('p', 'The reading dictionary couldn’t load.', 'muted');
    message.setAttribute('role', 'status');
    const retry = button('Retry pronunciation', async () => {
      retry.disabled = true;
      message.textContent = 'Loading the Japanese reading dictionary…';
      try {
        const generated = await readings(entry.ja);
        Object.assign(entry, generated, {readingError: false});
        ja.replaceChildren();
        japaneseText(ja, entry);
        renderReadings(readingPanel, entry);
      } catch { message.textContent = 'The reading dictionary still couldn’t load. Check your connection and try again.'; }
      finally { retry.disabled = false; }
    });
    readingPanel.append(message, retry);
  }
  if (readingPanel.children.length) view.append(readingPanel);
  const details = sourceLanguage === 'ja' ? [...new Set(entry.ja.match(/(?:\d{1,4}[年／/]\s*\d{1,2}(?:[月／/]\s*\d{1,2}日?)?|\d{1,2}月\s*\d{1,2}日|[\d,，]+円)/gu) || [])] : [];
  if (details.length) view.append(element('p', 'Dates and amounts · ' + details.join(' · '), 'muted'));
  view.append(element('p', entry.provider, 'muted'));
  addActions(view, entry);
  view.append(button('Copy translation', async () => {
    try { await navigator.clipboard.writeText(sourceLanguage === 'en' ? entry.ja : entry.en); notice('Copied.'); }
    catch { notice('Select the translation to copy it.'); }
  }));
  return view;
}

async function getTranslation(text, language, online, update) {
  update('Translating…');
  const entry = await translate(text, language, online, update);
  if (entry.hiragana) return entry;
  update('Preparing Japanese readings…');
  try { return {...entry, ...await readings(entry.ja)}; }
  catch { return {...entry, readingError: true}; }
}

function remember(entry) {
  state.history.unshift(entry);
  state.history = state.history.slice(0, 35);
  persist();
}

function setSource(value) {
  source.value = value.slice(0, 5000);
  sourceRevision += 1;
  $('count').textContent = source.value.length + ' / 5000';
  latestResult = undefined;
  $('result').replaceChildren(element('p', 'Your translation appears here.', 'muted'));
  renderSourceMatches();
}

function usePhrase(phrase) {
  chooseMode('type');
  setSource(phrase[direction]);
  $('translation-form').requestSubmit();
}

function renderSourceMatches() {
  const query = source.value.trim();
  const {results} = query.length >= 2 && query.length <= 200 && /[\p{L}\p{N}]/u.test(query)
    ? searchPhrases(query, {limit: 4})
    : {results: []};
  $('phrase-matches').hidden = !results.length;
  $('match-list').replaceChildren(...results.map((phrase) => {
    const item = element('li');
    const match = button('', () => usePhrase(phrase));
    const primary = element('span', phrase.en);
    const japanese = element('span', phrase.ja);
    japanese.lang = 'ja';
    const pronunciation = element('small', phrase.romaji);
    pronunciation.lang = 'ja-Latn';
    match.append(primary, japanese, pronunciation);
    item.append(match);
    return item;
  }));
}

$('browse-matches').addEventListener('click', () => {
  $('search').value = source.value.trim();
  $('category-filter').value = '';
  $('level-filter').value = '';
  phraseLimit = phrasePageSize;
  location.hash = '#phrases';
});

function updateDirection() {
  $('language').textContent = labels[direction];
  $('target').textContent = labels[direction === 'en' ? 'ja' : 'en'];
  source.lang = direction;
  source.placeholder = direction === 'en' ? 'Type or paste English here…' : 'Type or paste Japanese here…';
  $('vertical-label').hidden = direction !== 'ja';
  const sample = [phrases[5], phrases[9], phrases.find((phrase) => phrase.en === 'How much is this?'), phrases.find((phrase) => phrase.en === 'I’d like to register my address')];
  $('examples').replaceChildren(...sample.map((phrase) => button(phrase[direction], () => {
    usePhrase(phrase);
  })));
}

function chooseMode(next) {
  if (next !== 'voice' && recording?.button === $('speak')) recording.abort();
  mode = next;
  for (const tab of document.querySelectorAll('[data-mode]')) tab.setAttribute('aria-pressed', String(tab.dataset.mode === mode));
  $('scan-tools').hidden = mode !== 'scan';
  $('voice-tools').hidden = mode !== 'voice';
  status('status');
}

for (const tab of document.querySelectorAll('[data-mode]')) tab.addEventListener('click', () => chooseMode(tab.dataset.mode));
source.addEventListener('input', () => {
  sourceRevision += 1;
  $('count').textContent = source.value.length + ' / 5000';
  latestResult = undefined;
  $('result').replaceChildren(element('p', 'Your translation appears here.', 'muted'));
  renderSourceMatches();
  status('status');
});
$('swap').addEventListener('click', () => {
  if (recording?.button === $('speak')) recording.abort();
  direction = direction === 'en' ? 'ja' : 'en';
  const previous = latestResult?.[direction];
  setSource(previous || '');
  $('lines').hidden = true;
  status('status');
  updateDirection();
  source.focus();
});
$('clear').addEventListener('click', () => {
  setSource('');
  $('photo').value = '';
  $('lines').hidden = true;
  status('status');
  source.focus();
});
$('translation-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const text = source.value.trim();
  if (!text || submit.disabled) return;
  const revision = sourceRevision;
  const language = direction;
  const report = (message, error) => { if (revision === sourceRevision) status('status', message, error); };
  submit.disabled = true;
  try {
    const entry = await getTranslation(text, language, $('online').checked, report);
    if (revision !== sourceRevision) return;
    latestResult = entry;
    $('result').replaceChildren(translationView(entry, language));
    remember({...entry, source:language});
    report();
  } catch (error) { report(error.message || 'Translation failed. Try again.', true); }
  finally { submit.disabled = false; }
});

$('photo').addEventListener('change', () => { $('lines').hidden = true; });
$('scan').addEventListener('click', async () => {
  const control = $('scan');
  const photo = $('photo').files[0];
  const revision = sourceRevision;
  const language = direction;
  let fullText;
  const relevant = () => direction === language && mode === 'scan' && $('photo').files[0] === photo;
  const report = (message, error) => { if (relevant()) status('status', message, error); };
  control.disabled = true;
  try {
    const scan = await scanPhoto(photo, language, language === 'ja' && $('vertical').checked, report);
    if (!relevant()) return;
    fullText = scan.text;
    const edited = sourceRevision !== revision;
    if (edited) { report('Photo read. Choose a line below to replace your edits.'); }
    else {
      setSource(fullText);
      report(scan.confidence < 75 ? 'Some text may be unclear. Check the extracted text before translating.' : 'Review or edit the extracted text, then translate.');
    }
    const lines = fullText.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const select = $('line');
    const placeholder = edited ? [new Option('Choose text to insert', 'pending', true, true)] : [];
    if (edited) placeholder[0].disabled = true;
    select.replaceChildren(...placeholder, new Option('Whole image', ''), ...lines.map((line, index) => new Option(line, String(index))));
    select.onchange = () => setSource(select.value === '' ? fullText : lines[Number(select.value)]);
    $('lines').hidden = lines.length < 2 && !edited;
  } catch (error) { report(error.message || 'The photo couldn’t be read. Try a JPEG or PNG.', true); }
  finally { control.disabled = false; }
});

async function startDeviceSpeech(session, language, report, onText) {
  const controller = new AbortController();
  session.abort = () => { report(''); controller.abort(); session.finish(); };
  report('Waiting for microphone access…');
  try {
    const audio = await recordMicrophone(controller.signal, (stop) => {
      session.stop = stop;
      session.button.disabled = false;
      session.button.textContent = 'Stop and transcribe';
      report('Recording… Tap Stop and transcribe when finished.');
    });
    if (controller.signal.aborted) return;
    session.button.disabled = true;
    session.button.textContent = 'Transcribing…';
    report('Preparing the recording…');
    if (!audio.size) throw new Error('No audio was recorded. Try speaking before tapping Stop.');
    const samples = await decodeMicrophoneAudio(audio);
    const text = await transcribeMicrophone(samples, language, controller.signal, report);
    if (!controller.signal.aborted) onText(text);
  } catch (error) {
    if (!controller.signal.aborted) report(microphoneMessage(error), true);
  } finally { session.finish(); }
}

function setSpeechMode(value) {
  for (const select of speechModes) select.value = value;
  try { localStorage.setItem('jappy:speech-mode', value); } catch { /* Keep the preference for this visit. */ }
}

function startSpeech(language, control, statusId, modeControl, onText) {
  if (recording) {
    if (recording.button === control) recording.stop?.();
    else status(statusId, 'Finish or stop the current microphone session first.', true);
    return;
  }
  const label = control.textContent;
  const session = {
    button: control,
    modeControl,
    finish() {
      if (recording !== session) return;
      recording = undefined;
      control.textContent = label;
      control.disabled = false;
    }
  };
  recording = session;
  const report = (message, error) => {
    if (recording === session) status(statusId, message, error);
  };
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (modeControl.value === 'device' || !Recognition) {
    setSpeechMode('device');
    control.disabled = true;
    void startDeviceSpeech(session, language, report, onText);
    return;
  }
  const recognition = new Recognition();
  session.stop = () => recognition.stop();
  session.abort = () => { report(''); session.finish(); recognition.abort(); };
  recognition.lang = locale[language];
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.onresult = (event) => {
    if (recording !== session) return;
    const transcript = [...event.results].map((result) => result[0].transcript).join(' ').trim();
    if (transcript) onText(transcript);
  };
  recognition.onerror = (event) => {
    if (recording !== session) return;
    if (['network', 'service-not-allowed', 'language-not-supported'].includes(event.error)) {
      setSpeechMode('device');
      report('The browser speech service couldn’t connect. Tap the microphone again to use on-device recognition. The first use downloads a speech model.', true);
    } else if (event.error === 'not-allowed') {
      report('Allow microphone access in your browser’s site settings, then try again.', true);
    } else if (event.error === 'audio-capture') {
      report('No microphone was available. Check your device’s audio input and try again.', true);
    } else if (event.error === 'no-speech') {
      report('No words were recognized. Try speaking again.', true);
    } else if (event.error !== 'aborted') {
      report('The browser couldn’t recognize speech. Try again or choose On-device.', true);
    }
    session.finish();
  };
  recognition.onnomatch = () => report('No words were recognized. Try speaking again.', true);
  recognition.onend = () => {
    if (recording !== session) return;
    if ($(statusId).textContent === 'Listening…') report('');
    session.finish();
  };
  try {
    control.textContent = 'Stop microphone';
    report('Listening…');
    recognition.start();
  } catch (error) {
    report(microphoneMessage(error), true);
    session.finish();
  }
}

for (const select of speechModes) {
  select.addEventListener('change', () => {
    if (recording?.modeControl === select) recording.abort();
    setSpeechMode(select.value);
    status(select.id === 'speech-mode' ? 'status' : 'conversation-status');
  });
}

$('speak').addEventListener('click', () => startSpeech(direction, $('speak'), 'status', $('speech-mode'), (text) => {
  setSource(text);
  status('status', 'Review or edit the transcript, then translate.');
}));

for (const language of ['en','ja']) {
  const control = $('talk-' + language);
  control.addEventListener('click', () => {
    if (!recording) {
      if (conversationDirection !== language) $('turn-text').value = '';
      conversationDirection = language;
      turnRevision += 1;
      $('turn-text').lang = language;
      $('turn-form').hidden = false;
    }
    startSpeech(language, control, 'conversation-status', $('conversation-speech-mode'), (text) => {
      turnRevision += 1;
      $('turn-text').value = text;
      status('conversation-status', 'Review the transcript or edit it before translating.');
    });
  });
}

function renderTurns() {
  $('turns').replaceChildren(...entries.map((entry) => {
    const node = element('article', undefined, 'entry');
    node.append(element('strong', labels[entry.source] + ' speaker'));
    node.append(translationView(entry, 'ja'));
    return node;
  }));
}
$('turn-text').addEventListener('input', () => { turnRevision += 1; });
$('turn-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const text = $('turn-text').value.trim();
  if (!text || $('turn-submit').disabled) return;
  const revision = turnRevision;
  const language = conversationDirection;
  const report = (message, error) => { if (revision === turnRevision) status('conversation-status', message, error); };
  $('turn-submit').disabled = true;
  try {
    const entry = await getTranslation(text, language, $('conversation-online').checked, report);
    if (revision !== turnRevision) return;
    entries.unshift({...entry, source:language});
    renderTurns();
    $('turn-form').hidden = true;
    report();
  } catch (error) { report(error.message || 'This turn couldn’t be translated.', true); }
  finally { $('turn-submit').disabled = false; }
});
$('erase-turns').addEventListener('click', () => {
  if (recording?.button !== $('speak')) recording?.abort();
  turnRevision += 1;
  entries = [];
  $('turn-form').hidden = true;
  renderTurns();
  status('conversation-status');
});

function phraseCard(entry) {
  const card = element('article', undefined, 'entry');
  const ja = element('p', undefined, 'japanese');
  japaneseText(ja, entry);
  card.append(element('strong', entry.en), ja);
  if (entry.romaji) card.append(element('p', entry.romaji, 'muted'));
  addActions(card, entry, false);
  return card;
}

function renderPhrases(offset = 0) {
  const {results, total} = searchPhrases($('search').value, {
    category: $('category-filter').value,
    level: $('level-filter').value,
    offset,
    limit: phraseLimit - offset
  });
  const cards = results.map((phrase) => {
    const card = phraseCard(phrase);
    card.classList.add('phrase-entry');
    card.prepend(element('small', phrase.category + ' · ' + phrase.level, 'phrase-topic'));
    const actions = card.querySelector('.row');
    const extraReadings = element('details');
    extraReadings.append(element('summary', 'Hiragana and katakana'));
    const readingsList = element('dl');
    for (const [label, value] of [['Hiragana', phrase.hiragana], ['Katakana reading', toKatakana(phrase.hiragana)]]) {
      const reading = element('dd', value);
      reading.lang = 'ja';
      readingsList.append(element('dt', label), reading);
    }
    extraReadings.append(readingsList);
    card.insertBefore(extraReadings, actions);
    actions.append(button('Use in translator', () => {
      location.hash = '#translate';
      usePhrase(phrase);
    }), button('Save', () => {
      if (state.favorites.some((item) => item.ja === phrase.ja && item.en === phrase.en)) return notice('This phrase is already saved.');
      state.favorites.unshift(phrase);
      if (persist()) notice('Phrase saved.');
    }));
    return card;
  });
  if (offset) $('phrase-list').append(...cards);
  else $('phrase-list').replaceChildren(...cards);
  $('phrase-count').textContent = !total ? 'No phrases match your search.' :
    'Showing ' + Math.min(phraseLimit, total) + ' of ' + total + (total === 1 ? ' phrase' : ' phrases');
  $('more-phrases').hidden = phraseLimit >= total;
  if (offset && cards.length) {
    cards[0].tabIndex = -1;
    cards[0].focus();
  }
}

const resetPhraseResults = () => { phraseLimit = phrasePageSize; renderPhrases(); };
for (const category of [...new Set(phrases.map((phrase) => phrase.category))].sort()) {
  $('category-filter').append(new Option(category, category));
}
for (const level of levels) $('level-filter').append(new Option(level, level));
$('search').addEventListener('input', resetPhraseResults);
$('category-filter').addEventListener('change', resetPhraseResults);
$('level-filter').addEventListener('change', resetPhraseResults);
$('more-phrases').addEventListener('click', () => {
  const previousLimit = phraseLimit;
  phraseLimit += phrasePageSize;
  renderPhrases(previousLimit);
});

const svgNamespace = 'http://www.w3.org/2000/svg';
async function showStrokeOrder(node, glyph) {
  node.textContent = 'Loading stroke order…';
  try {
    const code = glyph.codePointAt(0).toString(16).padStart(5, '0');
    const version = 'r20250816';
    const url = 'https://cdn.jsdelivr.net/gh/KanjiVG/kanjivg@' + version + '/kanji/' + code + '.svg';
    const response = await fetch(url);
    if (!response.ok) throw new Error();
    const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
    const paths = [...svg.querySelectorAll('path')].map((path) => path.getAttribute('d')).filter(Boolean);
    if (!paths.length) throw new Error();
    const diagrams = element('div', undefined, 'row stroke');
    paths.forEach((_, index) => {
      const frame = document.createElementNS(svgNamespace, 'svg');
      frame.setAttribute('viewBox', '0 0 109 109');
      frame.setAttribute('role', 'img');
      frame.setAttribute('aria-label', glyph + ' stroke ' + (index + 1));
      paths.slice(0, index + 1).forEach((data, pathIndex) => {
        const path = document.createElementNS(svgNamespace, 'path');
        path.setAttribute('d', data);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', pathIndex === index ? '#a93e28' : '#223d31');
        path.setAttribute('stroke-width', '4');
        path.setAttribute('stroke-linecap', 'round');
        frame.append(path);
      });
      diagrams.append(frame);
    });
    const credit = element('a', 'Stroke data by KanjiVG (CC BY-SA 3.0)');
    credit.href = 'https://kanjivg.tagaini.net/';
    node.replaceChildren(diagrams, credit);
  } catch { node.textContent = 'Stroke diagrams are unavailable. Try again while online.'; }
}

function detail(node, item, glyph) {
  const title = element('p', glyph, 'japanese');
  title.lang = 'ja';
  node.replaceChildren(title, element('p', [item.meaning, item.romaji].filter(Boolean).join(' · ')));
  if (item.example) {
    const [word, reading, romaji, meaning] = item.example.split('・');
    node.append(element('p', word + ' · ' + reading + ' · ' + romaji + ' · ' + meaning));
    node.append(button('Play example', () => play(word)));
  }
  const actions = element('div', undefined, 'row');
  actions.append(button('Play character', () => play(item.meaning && item.example ? item.example.split('・')[1] : glyph)));
  const stroke = element('div');
  actions.append(button('Stroke order', () => {
    stroke.replaceChildren(...[...glyph].map(() => element('div')));
    [...glyph].forEach((char, index) => showStrokeOrder(stroke.children[index], char));
  }));
  node.append(actions, stroke);
}

function renderStudy() {
  $('study-tabs').replaceChildren(...['Hiragana','Katakana','Kanji','Flashcards'].map((name) =>
    button(name, () => { studyTab = name; renderStudy(); }, studyTab === name)));
  const area = $('study');
  if (studyTab === 'Flashcards') {
    if (!state.favorites.length) { area.replaceChildren(element('p', 'Save a phrase to turn it into a flashcard.', 'muted')); return; }
    const entry = state.favorites[flashcardIndex % state.favorites.length];
    const next = () => { flashcardIndex += 1; revealed = false; renderStudy(); };
    const card = revealed ? phraseCard(entry) : element('p', entry.en, 'translation');
    area.replaceChildren(card, button(revealed ? 'Next card' : 'Reveal answer', revealed ? next : () => { revealed = true; renderStudy(); }));
    return;
  }
  const selection = element('div', undefined, 'entry');
  selection.hidden = true;
  const grid = element('div', undefined, 'grid');
  for (const item of studyTab === 'Kanji' ? kanji : kana) {
    const glyph = studyTab === 'Katakana' ? toKatakana(item.glyph) : item.glyph;
    const tile = button('', () => { selection.hidden = false; detail(selection, item, glyph); selection.scrollIntoView({block:'nearest'}); });
    const character = element('span', glyph, 'glyph');
    character.lang = 'ja';
    tile.replaceChildren(character, element('small', item.meaning || item.romaji));
    grid.append(tile);
  }
  area.replaceChildren(selection, grid);
}

function renderSaved() {
  $('cards').replaceChildren(...state.cards.map((item, index) => {
    const card = element('article', undefined, 'entry');
    card.append(element('strong', item.title), element('p', item.ja, 'japanese'));
    addActions(card, item, false);
    card.append(button('Remove card', () => { state.cards.splice(index, 1); persist(); renderSaved(); }));
    return card;
  }));
  $('favorites').replaceChildren(...state.favorites.map((entry, index) => {
    const card = phraseCard(entry);
    card.append(button('Remove', () => { state.favorites.splice(index, 1); persist(); renderSaved(); }));
    return card;
  }));
  $('history').replaceChildren(...state.history.map((entry) => phraseCard(entry)));
  for (const [id, message] of [['cards','No personal cards yet.'], ['favorites','No saved phrases yet.'], ['history','No translation history yet.']]) {
    if (!$(id).children.length) $(id).append(element('p', message, 'muted'));
  }
  $('erase-history').disabled = !state.history.length;
}
$('card-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const title = $('card-title').value.trim();
  const ja = $('card-text').value.trim();
  if (!title || !ja) return;
  state.cards.unshift({title, ja});
  persist();
  event.currentTarget.reset();
  renderSaved();
});
$('erase-history').addEventListener('click', () => {
  if (!confirm('Delete your translation history from this browser?')) return;
  state.history = [];
  persist();
  renderSaved();
});

let previousPage;
function route() {
  const pages = ['translate','conversation','phrases','learn','quiz','saved'];
  const hash = location.hash.slice(1);
  const active = pages.includes(hash) ? hash : 'translate';
  if (previousPage === 'quiz' && active !== 'quiz') stopJapanesePlayback();
  previousPage = active;
  for (const id of pages) $(id).hidden = id !== active;
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === '#' + active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (recording && active !== (recording.button === $('speak') ? 'translate' : 'conversation')) recording.abort();
  if (active === 'phrases') renderPhrases();
  if (active === 'learn') renderStudy();
  if (active === 'saved') renderSaved();
}
function connection() { $('offline').hidden = navigator.onLine; }
window.addEventListener('hashchange', route);
window.addEventListener('online', connection);
window.addEventListener('offline', connection);
updateDirection();
initializeQuiz();
connection();
route();
if ('serviceWorker' in navigator) navigator.serviceWorker.register(new URL('./sw.js', import.meta.url)).catch(() => {});
