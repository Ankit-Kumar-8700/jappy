import { phrases, romanize, toHiragana, toKatakana } from './data.mjs';
import {findPhrase, normalizePhrase} from './phrase-search.mjs';

export {findPhrase, romanize};

const dictionary = new URL('./vendor/kuromoji-0.1.2', import.meta.url).pathname;
const ocrLibrary = 'https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js';
const scripts = new Map();
const japanese = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
const kanji = /\p{Script=Han}/u;
const signs = new Map(phrases.filter((phrase) => phrase.category === 'Signs').map((phrase) => [phrase.ja, phrase]));
let tokenizerPromise;

function loadScript(url) {
  if (!scripts.has(url)) {
    const promise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = url;
      script.onload = resolve;
      script.onerror = () => { script.remove(); reject(new Error('A language library could not download. Check your connection and try again.')); };
      document.head.append(script);
    }).catch((error) => { scripts.delete(url); throw error; });
    scripts.set(url, promise);
  }
  return scripts.get(url);
}

async function buildTokenizer() {
  let timer;
  const build = loadScript(dictionary + '/build/kuromoji.js').then(() => new Promise((resolve, reject) => {
    globalThis.kuromoji.builder({dicPath: dictionary + '/dict/'}).build((error, tokenizer) => {
      if (error) reject(error);
      else resolve(tokenizer);
    });
  }));
  try {
    const deadline = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('The reading dictionary took too long to load.')), 25000);
    });
    return await Promise.race([build, deadline]);
  } catch (error) {
    tokenizerPromise = undefined;
    throw error;
  } finally { clearTimeout(timer); }
}

function getTokenizer() {
  tokenizerPromise ??= buildTokenizer();
  return tokenizerPromise;
}

export async function readings(text) {
  const sign = signs.get(text.trim());
  if (sign) return {
    hiragana:sign.hiragana,
    katakana:toKatakana(sign.hiragana),
    romaji:sign.romaji,
    ruby:[{text, reading:sign.hiragana}]
  };
  if (!kanji.test(text)) {
    const hiragana = toHiragana(text);
    const match = findPhrase(text, 'ja');
    const romaji = match && normalizePhrase(hiragana) === normalizePhrase(match.hiragana) ? match.romaji : romanize(hiragana);
    return {hiragana, katakana: toKatakana(text), romaji};
  }
  const tokenizer = await getTokenizer();
  const tokens = text.split(/(\s+)/).flatMap((part) => {
    if (!part || /^\s+$/u.test(part)) return [{surface_form:part}];
    return tokenizer.tokenize(part);
  });
  const ruby = tokens.map((token) => ({
    text: token.surface_form,
    reading: kanji.test(token.surface_form) && token.reading ? toHiragana(token.reading) : ''
  }));
  const hira = ruby.map((part) => part.reading || toHiragana(part.text)).join('');
  const romaji = tokens.map((token, index) => {
    const surface = token.surface_form;
    if (!japanese.test(surface)) return romanize(surface);
    const pronounced = token.pronunciation || ruby[index].reading || surface;
    const previous = tokens[index - 1]?.surface_form || '';
    const separator = japanese.test(previous) || /[。！？、!?.,]$/.test(previous) ? ' ' : '';
    return separator + romanize(pronounced);
  }).join('');
  return {hiragana:hira, katakana:toKatakana(hira), romaji, ruby, incomplete:kanji.test(hira)};
}

async function localTranslation(text, source, update) {
  if (!globalThis.Translator) return '';
  const targetLanguage = source === 'en' ? 'ja' : 'en';
  const options = {sourceLanguage:source, targetLanguage};
  try {
    if (await globalThis.Translator.availability(options) === 'unavailable') return '';
    const translator = await globalThis.Translator.create({
      ...options,
      monitor(monitor) {
        monitor.addEventListener('downloadprogress', (event) => {
          update('Downloading browser language model · ' + Math.round(event.loaded * 100) + '%');
        });
      }
    });
    try { return await translator.translate(text); }
    finally { translator.destroy(); }
  } catch {
    return '';
  }
}

function decodeEntities(text) {
  const common = {'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'",'&nbsp;':' '};
  return text.replace(/&(?:#\d+|#x[\da-f]+|amp|lt|gt|quot|apos|nbsp);/gi, (entity) => {
    if (common[entity]) return common[entity];
    const code = entity.startsWith('&#x') ? Number.parseInt(entity.slice(3), 16) : Number.parseInt(entity.slice(2), 10);
    return code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
  });
}

export async function translate(text, source, online, update) {
  const phrase = findPhrase(text, source);
  if (phrase && (source === 'en' || normalizePhrase(text) !== normalizePhrase(phrase.casual || ''))) {
    return {...phrase, provider:'Offline phrasebook', katakana:toKatakana(phrase.hiragana)};
  }
  if (phrase) return {en:phrase.en, ja:text, provider:'Offline phrasebook'};
  let answer = await localTranslation(text, source, update);
  let provider = 'Browser translation';
  if (!answer && online) {
    if (!navigator.onLine) throw new Error('You’re offline. Try a built-in phrase or reconnect for online translation.');
    if (new TextEncoder().encode(text).length > 500) throw new Error('MyMemory accepts up to 500 bytes at a time. Try a shorter passage.');
    update('Translating with MyMemory…');
    const langpair = source === 'en' ? 'en|ja' : 'ja|en';
    const parameters = new URLSearchParams({q:text, langpair});
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch('https://api.mymemory.translated.net/get?' + parameters, {signal:controller.signal, cache:'no-store'});
      const data = await response.json();
      if (Number(data.responseStatus) === 429) throw new Error('MyMemory’s free limit was reached. Try again later or use the phrasebook.');
      if (!response.ok || Number(data.responseStatus) !== 200 || !data.responseData?.translatedText) throw new Error('MyMemory couldn’t translate this text. Try again or use a built-in phrase.');
      answer = decodeEntities(data.responseData.translatedText).trim();
      provider = 'MyMemory';
    } finally { clearTimeout(timeout); }
  }
  if (!answer) throw new Error('Browser translation is unavailable here. Allow the MyMemory fallback for this text, or try a built-in phrase.');
  if (source === 'en' && !japanese.test(answer)) throw new Error('The translation service didn’t return Japanese text. Try another wording.');
  return source === 'en' ? {en:text, ja:answer, provider} : {en:answer, ja:text, provider};
}

export async function scanPhoto(file, source, vertical, update) {
  if (!file) throw new Error('Choose a photo first.');
  if (file.size > 15 * 1024 * 1024) throw new Error('Choose a photo smaller than 15 MB.');
  if (file.type && !file.type.startsWith('image/')) throw new Error('Choose an image file.');
  update('Loading the image reader…');
  await loadScript(ocrLibrary);
  const language = source === 'en' ? 'eng' : vertical ? 'jpn_vert' : 'jpn';
  let worker;
  try {
    worker = await globalThis.Tesseract.createWorker(language, 1, {
      logger(event) {
        if (event.status === 'recognizing text') update('Reading photo · ' + Math.round(event.progress * 100) + '%');
      },
      errorHandler() {}
    });
    await worker.setParameters({tessedit_pageseg_mode:vertical ? '5' : '3'});
    const {data} = await worker.recognize(file);
    if (!data.text?.trim()) throw new Error('No text found. Try a closer, sharper photo.');
    return {text:data.text.trim(), confidence:data.confidence};
  } finally { await worker?.terminate(); }
}
