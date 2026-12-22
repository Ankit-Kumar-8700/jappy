import {playJapanese, stopJapanesePlayback} from './audio.mjs?v=8';
import {levels} from './phrase-library.mjs';
import {buildQuiz, japaneseWriting, quizPool, QUIZ_LENGTH} from './quiz-engine.mjs';

const $ = (id) => document.getElementById(id);

function element(tag, text = '', className = '') {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(label, action) {
  const control = element('button', label);
  control.type = 'button';
  control.addEventListener('click', action);
  return control;
}

export function initializeQuiz() {
  const scope = $('quiz-setup');
  const mode = $('quiz-mode');
  const category = $('quiz-category');
  const level = $('quiz-level');
  const setupStyle = $('quiz-style');
  const setupRomaji = $('quiz-romaji');
  const liveStyle = $('quiz-live-style');
  const liveRomaji = $('quiz-live-romaji');
  const progress = $('quiz-progress');
  const score = $('quiz-score');
  const question = $('quiz-question');
  const feedback = $('quiz-feedback');
  const next = $('quiz-next');
  const audioStatus = $('quiz-audio-status');
  const resultAudioStatus = $('quiz-result-audio-status');
  const categories = [...new Set(quizPool().map((phrase) => phrase.category))].sort();
  category.append(...categories.map((name) => new Option(name, name)));
  level.append(...levels.map((name) => new Option(name, name)));
  liveStyle.replaceChildren(...[...setupStyle.options].map((option) => option.cloneNode(true)));

  let run;
  let japaneseDisplays = [];

  const chosenPool = () => quizPool({category: category.value, level: level.value});
  function updateSetup() {
    const count = chosenPool().length;
    $('quiz-start').disabled = count === 0;
    if (!count) {
      $('quiz-pool').textContent = 'No phrases in this combination. Try another situation or difficulty.';
      return;
    }
    const summary = count + (count === 1 ? ' phrase' : ' phrases') + ' available for ' + QUIZ_LENGTH + ' questions.';
    const repeats = count < QUIZ_LENGTH ? ' Phrases will repeat after the pool is used.' : '';
    const rounds = mode.value === 'match' ? ' Each round has up to five pairs.' : '';
    $('quiz-pool').textContent = summary + repeats + rounds;
  }

  function view(screen) {
    scope.hidden = screen !== 'setup';
    $('quiz-run').hidden = screen !== 'run';
    $('quiz-results').hidden = screen !== 'results';
  }

  function updatePresentation() {
    setupStyle.value = liveStyle.value;
    setupRomaji.checked = liveRomaji.checked;
    japaneseDisplays = japaneseDisplays.filter(({writing}) => writing.isConnected);
    for (const {phrase, pronunciation, writing} of japaneseDisplays) {
      pronunciation.hidden = !liveRomaji.checked;
      writing.textContent = japaneseWriting(phrase, liveStyle.value);
    }
  }

  function japanese(phrase) {
    const node = element('span', '', 'quiz-japanese');
    const pronunciation = element('span', phrase.romaji, 'quiz-romaji');
    pronunciation.lang = 'ja-Latn';
    pronunciation.hidden = !liveRomaji.checked;
    const writing = element('span', japaneseWriting(phrase, liveStyle.value), 'quiz-writing');
    writing.lang = 'ja';
    node.append(pronunciation, writing);
    japaneseDisplays.push({phrase, pronunciation, writing});
    return node;
  }

  function audioButtons(phrase) {
    const controls = element('div', '', 'row');
    const play = (rate) => {
      const status = $('quiz-results').hidden ? audioStatus : resultAudioStatus;
      status.hidden = true;
      void playJapanese(phrase.ja, rate, (message) => {
        status.textContent = message;
        status.hidden = false;
      }, {recordingOnly: true});
    };
    controls.append(button('Play Japanese', () => play(1)), button('Play slowly', () => play(.72)));
    return controls;
  }

  function phraseAnswer(phrase, withAudio = true) {
    const answer = element('div', '', 'stack quiz-answer');
    answer.append(element('p', phrase.en), japanese(phrase));
    if (withAudio) answer.append(audioButtons(phrase));
    return answer;
  }

  function announce(message, phrase, withAudio = true) {
    const summary = element('p', message, 'quiz-feedback-text');
    $('quiz-announcement').textContent = phrase ? message + ' ' + phrase.en : message;
    feedback.replaceChildren(summary);
    if (phrase) feedback.append(phraseAnswer(phrase, withAudio));
    feedback.hidden = false;
  }

  function updateProgress() {
    if (run.mode === 'match') {
      progress.textContent = 'Round ' + (run.index + 1) + ' of ' + run.rounds.length
        + ' · ' + run.answers.length + '/' + run.total + ' pairs matched';
    } else {
      progress.textContent = 'Question ' + (run.index + 1) + ' of ' + run.total;
    }
    const correct = run.answers.filter((answer) => answer.correct).length;
    score.textContent = 'Correct: ' + correct;
  }

  function record(phrase, correct) {
    run.answers.push({phrase, correct});
    updateProgress();
  }

  function readyToContinue() {
    next.textContent = run.index === run.rounds.length - 1 ? 'See results'
      : run.mode === 'match' ? 'Next round' : 'Next question';
    next.hidden = false;
  }

  function showChoices(round) {
    const listening = run.mode === 'listen';
    const englishPrompt = run.mode === 'en-ja';
    const heading = element('h2', listening ? 'Listen and choose the English meaning'
      : englishPrompt ? 'Choose the Japanese translation' : 'Choose the English translation');
    const prompt = element('div', '', 'quiz-prompt');
    if (listening) prompt.append(audioButtons(round.answer));
    else if (englishPrompt) prompt.append(element('p', round.answer.en));
    else prompt.append(japanese(round.answer));

    let answered = false;
    const choices = element('div', '', 'stack quiz-choices');
    const controls = round.choices.map((phrase) => {
      const choice = button(englishPrompt ? '' : phrase.en, () => {
        if (answered) return;
        answered = true;
        const correct = phrase === round.answer;
        record(round.answer, correct);
        for (const item of controls) {
          item.choice.setAttribute('aria-disabled', 'true');
          if (item.phrase === round.answer || item.phrase === phrase) {
            item.choice.dataset.mark = item.phrase === round.answer ? 'correct' : 'wrong';
            item.choice.append(element('small', item.phrase === round.answer ? 'Correct answer' : 'Your answer'));
          }
        }
        announce(correct ? 'Correct.' : 'The correct answer is below.', round.answer, !listening);
        readyToContinue();
      });
      if (englishPrompt) choice.append(japanese(phrase));
      return {choice, phrase};
    });
    choices.append(...controls.map(({choice}) => choice));
    question.append(heading, prompt, choices);
  }

  function showMatches(round) {
    const state = {english: null, japanese: null, missed: new Set(), matched: new Set()};
    const board = element('div', '', 'quiz-match');
    const controls = [];

    function refreshSelections() {
      for (const {control, side, phrase} of controls) {
        const matched = state.matched.has(phrase);
        control.setAttribute('aria-pressed', String(!matched && state[side] === phrase));
        control.disabled = matched;
        if (matched && !control.dataset.mark) {
          control.dataset.mark = 'correct';
          control.append(element('small', 'Matched'));
        }
      }
    }

    function select(side, phrase) {
      state[side] = state[side] === phrase ? null : phrase;
      if (state.english && state.japanese) {
        const answer = state.english;
        if (answer === state.japanese) {
          state.matched.add(answer);
          const correct = !state.missed.has(answer);
          record(answer, correct);
          announce(correct ? 'Pair matched.' : 'Pair matched. Added to your review.', answer);
          if (state.matched.size === round.english.length) readyToContinue();
        } else {
          state.missed.add(answer);
          announce('Try another pair. Here’s the correct match.', answer);
        }
        state.english = null;
        state.japanese = null;
      }
      refreshSelections();
      if (state.matched.has(phrase)) {
        const nextChoice = controls.find(({control, side: column}) => column === side && !control.disabled);
        (nextChoice?.control || next).focus({preventScroll: true});
      }
    }

    for (const side of ['english', 'japanese']) {
      const column = element('div', '', 'stack quiz-match-column');
      column.append(element('h3', side === 'english' ? 'English' : 'Japanese'));
      for (const phrase of round[side]) {
        const control = button(side === 'english' ? phrase.en : '', () => select(side, phrase));
        if (side === 'japanese') control.append(japanese(phrase));
        controls.push({control, side, phrase});
        column.append(control);
      }
      board.append(column);
    }
    question.append(element('h2', 'Match the phrases'), element('p', 'Select one phrase from each column.', 'muted result-count'), board);
    refreshSelections();
  }

  function showRound() {
    stopJapanesePlayback();
    question.replaceChildren();
    feedback.replaceChildren();
    $('quiz-announcement').textContent = '';
    japaneseDisplays = [];
    feedback.hidden = true;
    audioStatus.hidden = true;
    next.hidden = true;
    updateProgress();
    const round = run.rounds[run.index];
    if (run.mode === 'match') showMatches(round);
    else showChoices(round);
    const heading = question.querySelector('h2');
    heading.tabIndex = -1;
    heading.focus();
  }

  function begin(quizMode, pool, review = false) {
    const schedule = buildQuiz(quizMode, pool, {review});
    if (!schedule.total) return;
    run = {...schedule, mode: quizMode, index: 0, answers: [], misses: []};
    liveStyle.value = setupStyle.value;
    liveRomaji.checked = setupRomaji.checked;
    view('run');
    showRound();
  }

  function showResults() {
    stopJapanesePlayback();
    japaneseDisplays = [];
    const correct = run.answers.filter((answer) => answer.correct).length;
    run.misses = [...new Set(run.answers.filter((answer) => !answer.correct).map((answer) => answer.phrase))];
    $('quiz-result-score').textContent = correct + ' out of ' + run.total + ' correct';
    $('quiz-result-note').textContent = run.mode === 'match' ? 'Matching scores each English phrase on your first attempt.'
      : run.misses.length ? 'Retry the phrases you missed for a shorter practice round.' : 'You got every question right.';
    $('quiz-review').hidden = !run.misses.length;
    $('quiz-retry').hidden = !run.misses.length;
    resultAudioStatus.hidden = true;
    $('quiz-review-list').replaceChildren(...run.misses.map((phrase) => {
      const entry = element('article', '', 'entry');
      entry.append(phraseAnswer(phrase));
      return entry;
    }));
    view('results');
    $('quiz-result-title').focus();
  }

  function reset() {
    stopJapanesePlayback();
    run = undefined;
    japaneseDisplays = [];
    question.replaceChildren();
    feedback.replaceChildren();
    $('quiz-review-list').replaceChildren();
    view('setup');
    updateSetup();
    mode.focus();
  }

  for (const filter of [mode, category, level]) filter.addEventListener('change', updateSetup);
  for (const control of [liveStyle, liveRomaji]) control.addEventListener('change', updatePresentation);
  scope.addEventListener('submit', (event) => { event.preventDefault(); begin(mode.value, chosenPool()); });
  next.addEventListener('click', () => {
    if (next.hidden || !run) return;
    if (run.index === run.rounds.length - 1) showResults();
    else { run.index += 1; showRound(); }
  });
  $('quiz-exit').addEventListener('click', () => {
    if (!run?.answers.length || confirm('Exit this quiz and discard its progress?')) reset();
  });
  $('quiz-retry').addEventListener('click', () => {
    if (run?.misses.length) begin(run.mode, run.misses, true);
  });
  $('quiz-new').addEventListener('click', reset);
  updateSetup();
}
