import {phrases, toKatakana} from './data.mjs';
import {normalizePhrase} from './phrase-search.mjs';

export const QUIZ_LENGTH = 20;
const PAIRS_PER_ROUND = 5;

export function japaneseWriting(phrase, style) {
  if (style === 'hiragana') return phrase.hiragana;
  if (style === 'katakana') return toKatakana(phrase.hiragana);
  return phrase.ja;
}

const compact = (value) => normalizePhrase(value).replaceAll(' ', '');
const filler = new Set(['a', 'an', 'the', 'i', 'my', 'me', 'you', 'your', 'please', 'can', 'could', 'would']);
const equivalentTerms = [
  [/\b(?:restroom|toilet|bathroom|loo)\b/g, 'restroom'],
  [/\b(?:apartment|flat)\b/g, 'apartment'],
  [/\b(?:elevator|lift)\b/g, 'elevator'],
  [/\b(?:rubbish|trash|garbage)\b/g, 'rubbish'],
  [/\b(?:buy|purchase)\b/g, 'buy'],
  [/\b(?:find|locate)\b/g, 'find']
];

function englishTerms(phrase) {
  const text = equivalentTerms.reduce((value, [pattern, substitute]) => value.replace(pattern, substitute), normalizePhrase(phrase.en));
  return new Set(text.split(' ').filter((word) => !filler.has(word)));
}

const comparisons = new Map(phrases.map((phrase) => [
  phrase, {
    english: englishTerms(phrase),
    japanese: [phrase.ja, phrase.hiragana, toKatakana(phrase.hiragana), phrase.romaji].map(compact)
  }
]));

function conflicts(first, second) {
  if (first === second) return true;
  const a = comparisons.get(first);
  const b = comparisons.get(second);
  if (a.japanese.some((form, index) => form === b.japanese[index])) return true;
  const common = [...a.english].filter((word) => b.english.has(word)).length;
  // Keep almost-identical translations from competing in the same question.
  return common > 0 && common / Math.max(a.english.size, b.english.size) >= .85;
}

function shuffle(items, random) {
  const order = [...items];
  for (let i = order.length - 1; i > 0; i -= 1) {
    const next = Math.floor(random() * (i + 1));
    [order[i], order[next]] = [order[next], order[i]];
  }
  return order;
}

export function quizPool({category = '', level = ''} = {}) {
  return phrases.filter((phrase) => (!category || phrase.category === category) && (!level || phrase.level === level));
}

function makeChoices(answer, random) {
  const rank = (phrase) => (phrase.category === answer.category ? 2 : 0) + (phrase.level === answer.level ? 1 : 0);
  const candidates = shuffle(phrases, random).sort((a, b) => rank(b) - rank(a));
  const choices = [answer];
  for (const candidate of candidates) {
    if (choices.every((choice) => !conflicts(choice, candidate))) choices.push(candidate);
    if (choices.length === 4) break;
  }
  return shuffle(choices, random);
}

function matchingRounds(pool, total, repeat, random) {
  let remaining = shuffle(pool, random);
  const rounds = [];
  let count = 0;
  while (count < total && (repeat || remaining.length)) {
    const pairs = [];
    while (pairs.length < PAIRS_PER_ROUND && count + pairs.length < total) {
      if (!remaining.length) {
        if (!repeat) break;
        remaining = shuffle(pool, random);
      }
      const index = remaining.findIndex((candidate) => pairs.every((pair) => !conflicts(pair, candidate)));
      if (index < 0) break;
      pairs.push(remaining.splice(index, 1)[0]);
    }
    if (!pairs.length) break;
    const english = shuffle(pairs, random);
    const japanese = shuffle(pairs, random);
    if (pairs.length > 1 && english.every((pair, index) => pair === japanese[index])) japanese.push(japanese.shift());
    rounds.push({english, japanese});
    count += pairs.length;
  }
  return rounds;
}

export function buildQuiz(mode, pool, {review = false, random = Math.random} = {}) {
  if (!pool.length) return {rounds: [], total: 0};
  const total = review ? pool.length : QUIZ_LENGTH;
  if (mode === 'match') return {rounds: matchingRounds(pool, total, !review, random), total};

  const questions = [];
  let remaining = [];
  while (questions.length < total) {
    if (!remaining.length) {
      remaining = shuffle(pool, random);
      if (remaining.length > 1 && remaining[0] === questions[questions.length - 1]?.answer) {
        remaining.push(remaining.shift());
      }
    }
    const answer = remaining.shift();
    questions.push({answer, choices: makeChoices(answer, random)});
  }
  return {rounds: questions, total};
}
