import {phrases, toHiragana} from './data.mjs';

const apostrophes = /['’‘]/g;
const contractions = [
  [/\bi['’]m\b/g, 'i am'], [/\bi['’]d\b/g, 'i would'], [/\bi['’]ll\b/g, 'i will'],
  [/\bi['’]ve\b/g, 'i have'], [/\bcan['’]t\b/g, 'cannot'], [/\bdon['’]t\b/g, 'do not'],
  [/\bdoesn['’]t\b/g, 'does not'], [/\bisn['’]t\b/g, 'is not'], [/\bwhat['’]s\b/g, 'what is'],
  [/\bwhere['’]s\b/g, 'where is']
];

export function normalizePhrase(text) {
  return text.normalize('NFKC')
    .toLowerCase()
    .replace(apostrophes, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function englishKey(text) {
  const expanded = contractions.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), text.normalize('NFKC').toLowerCase());
  return normalizePhrase(expanded);
}

const latin = (text) => normalizePhrase(text.normalize('NFKD').replace(/\p{M}/gu, ''));
const compact = (text) => text.replaceAll(' ', '');
const japaneseKey = (text) => compact(normalizePhrase(toHiragana(text.normalize('NFKC'))));

function relaxedRomaji(text) {
  return compact(latin(text))
    .replace(/sy([auo])/g, 'sh$1')
    .replace(/ty([auo])/g, 'ch$1')
    .replace(/si/g, 'shi').replace(/ti/g, 'chi').replace(/tu/g, 'tsu').replace(/hu/g, 'fu')
    .replace(/ou|oo/g, 'o')
    .replace(/aa|ii|uu|ee/g, (vowels) => vowels[0]);
}

const synonyms = [
  [/\b(?:bathrooms?|toilets?|restrooms?|loos?)\b/g, 'restroom'],
  [/\b(?:bills?|restaurant check)\b/g, 'bill'],
  [/\b(?:lifts?|elevators?)\b/g, 'elevator'],
  [/\b(?:garbage|trash|rubbish|waste)\b/g, 'rubbish'],
  [/\b(?:subway|metro|underground)\b/g, 'subway'],
  [/\b(?:coworkers?|co workers?|colleagues?)\b/g, 'coworker'],
  [/\b(?:flat|flats|apartment|apartments)\b/g, 'apartment'],
  [/\b(?:drugstores?|pharmacies|pharmacy|chemist)\b/g, 'pharmacy']
];
const commonWords = new Set(['a', 'an', 'the', 'is', 'are', 'do', 'can', 'could', 'would', 'to', 'for', 'in', 'of', 'at', 'me', 'i', 'my', 'you', 'your', 'this', 'it', 'please']);
const canonicalEnglish = (text) => synonyms.reduce((value, [pattern, replacement]) => value.replace(pattern, replacement), text);

const phraseAliases = new Map([
  ['Where is the train station?', ['Where is the station?']],
  ['Where is the restroom?', ['Where is the toilet?', 'Where is the bathroom?', 'Where is the loo?']],
  ['The bill, please', ['Check, please', 'Can I have the bill?', 'Could I get the check?']],
  ['Can I pay by card?', ['Can I pay with a card?', 'Do you take cards?']],
  ['Could you say that again?', ['Could you repeat that?', 'Please say that again']],
  ['Do you speak English?', ['Can you speak English?']],
  ['Can I get this to go?', ['Can I get this for takeaway?', 'Can I get this for takeout?']],
  ['Where can I find the Wi-Fi password?', ['What is the wifi password?']],
  ['Could you share the meeting link?', ['Can you send the meeting link?']],
  ['Where is the pharmacy?', ['Where is the drugstore?']],
  ['I have a peanut allergy', ['I am allergic to peanuts']],
  ['I’m looking for an apartment', ['I’m looking for a flat']]
]);

const index = phrases.map((phrase) => {
  const en = englishKey(phrase.en);
  return {
    phrase,
    en,
    aliases: (phraseAliases.get(phrase.en) || []).map(englishKey),
    words: canonicalEnglish(en).split(' '),
    japanese: [phrase.ja, phrase.hiragana, phrase.casual].filter(Boolean).map(japaneseKey),
    romaji: latin(phrase.romaji),
    sound: relaxedRomaji(phrase.romaji),
    topic: normalizePhrase(phrase.category)
  };
});
const englishExact = new Map();
const japaneseExact = new Map();
const romajiExact = new Map();
for (const entry of index) {
  if (!englishExact.has(entry.en)) englishExact.set(entry.en, entry.phrase);
  for (const key of entry.japanese) {
    if (!japaneseExact.has(key)) japaneseExact.set(key, entry.phrase);
  }
  const romanized = compact(entry.romaji);
  if (romajiExact.has(romanized)) romajiExact.set(romanized, undefined);
  else romajiExact.set(romanized, entry.phrase);
}
for (const entry of index) {
  for (const alias of entry.aliases) if (!englishExact.has(alias)) englishExact.set(alias, entry.phrase);
}

export function findPhrase(text, source) {
  if (source === 'en') return englishExact.get(englishKey(text));
  return japaneseExact.get(japaneseKey(text)) || romajiExact.get(compact(latin(text)));
}

function scoreEnglish(entry, english, terms) {
  if (entry.en === english) return 130;
  if (entry.aliases.includes(english)) return 120;
  if (entry.en.startsWith(english)) return 100;
  if (entry.en.includes(english)) return 86;
  if (entry.aliases.some((alias) => alias.includes(english))) return 82;
  if (terms.length && terms.every((term) => entry.words.some((word) => word.startsWith(term)))) return 60 + terms.length;
  return 0;
}

export function searchPhrases(query = '', {category = '', level = '', offset = 0, limit = 24} = {}) {
  const english = englishKey(query);
  const plainLatin = latin(query);
  const typedRomaji = compact(plainLatin);
  const typedSound = relaxedRomaji(query);
  const typedJapanese = japaneseKey(query);
  const terms = canonicalEnglish(english).split(' ').filter((term) => term && !commonWords.has(term));
  const japaneseInput = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(query);
  const matches = [];
  for (const entry of index) {
    const {phrase} = entry;
    if ((category && phrase.category !== category) || (level && phrase.level !== level)) continue;
    let score = 1;
    if (english && japaneseInput) {
      score = entry.japanese.includes(typedJapanese) ? 130 : entry.japanese.some((text) => text.includes(typedJapanese)) ? 85 : 0;
    } else if (english) {
      score = scoreEnglish(entry, english, terms);
      if (typedRomaji.length >= 3) {
        if (compact(entry.romaji) === typedRomaji) score = Math.max(score, 125);
        else if (entry.romaji.includes(plainLatin) || compact(entry.romaji).includes(typedRomaji)) score = Math.max(score, 80);
        else if (typedSound.length >= 4 && entry.sound.includes(typedSound)) score = Math.max(score, 50);
      }
      if (entry.topic.includes(english)) score = Math.max(score, 30);
    }
    if (score) matches.push({phrase, score});
  }
  if (english) matches.sort((first, second) => second.score - first.score);
  return {total: matches.length, results: matches.slice(offset, offset + limit).map(({phrase}) => phrase)};
}
