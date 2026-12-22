import clips from './audio-index.mjs';

let activePlayback;

export function stopJapanesePlayback() {
  if (!activePlayback) return;
  const previous = activePlayback;
  activePlayback = undefined;
  previous.controller.abort();
  if (previous.player) {
    previous.player.pause();
    previous.player.removeAttribute('src');
    previous.player.load();
  }
  if (previous.utterance) globalThis.speechSynthesis?.cancel();
}

function japaneseVoices(synth) {
  try {
    return synth.getVoices().filter((voice) => /^ja(?:[-_]|$)/i.test(voice.lang))
      .sort((first, second) => Number(second.localService) - Number(first.localService));
  } catch { return []; }
}

function loadVoices(synth, signal) {
  return new Promise((resolve) => {
    const cleanup = () => {
      clearTimeout(timeout);
      synth.removeEventListener('voiceschanged', complete);
      signal.removeEventListener('abort', complete);
    };
    const complete = () => {
      cleanup();
      resolve(signal.aborted ? [] : japaneseVoices(synth));
    };
    const timeout = setTimeout(complete, 850);
    synth.addEventListener('voiceschanged', complete, {once: true});
    signal.addEventListener('abort', complete, {once: true});
  });
}

// Some browsers only enumerate voices after getVoices() has been called once.
if (globalThis.speechSynthesis) japaneseVoices(globalThis.speechSynthesis);

function speakWithDevice(playback, text, rate) {
  const synth = globalThis.speechSynthesis;
  const signal = playback.controller.signal;
  if (!synth || !globalThis.SpeechSynthesisUtterance) return Promise.resolve(false);
  const speak = (voices) => new Promise((resolve) => {
    if (signal.aborted || !voices.length) { resolve(false); return; }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.voice = voices[0];
    utterance.rate = rate;
    const timeout = setTimeout(() => {
      settle(false);
      synth.cancel();
    }, 4500);
    const settle = (started) => {
      clearTimeout(timeout);
      signal.removeEventListener('abort', cancel);
      resolve(started);
    };
    const cancel = () => settle(false);
    signal.addEventListener('abort', cancel, {once: true});
    utterance.onstart = () => settle(true);
    utterance.onerror = () => settle(false);
    utterance.onend = () => settle(true);
    // Keep a strong reference until a later playback cancels or replaces it.
    playback.utterance = utterance;
    try {
      if (synth.paused) synth.resume();
      synth.speak(utterance);
    } catch { settle(false); }
  });
  const voices = japaneseVoices(synth);
  return voices.length ? speak(voices) : loadVoices(synth, signal).then(speak);
}

async function playRecording(playback, clip, rate) {
  const url = new URL('./audio/' + clip + '.mp3', import.meta.url);
  const player = new Audio(url.href);
  playback.player = player;
  player.preservesPitch = true;
  player.playbackRate = rate;
  const signal = playback.controller.signal;
  if (signal.aborted) return false;
  let timeout;
  let cancel;
  try {
    const interrupted = new Promise((_, reject) => {
      cancel = () => reject(new Error('Playback interrupted'));
      signal.addEventListener('abort', cancel, {once: true});
      timeout = setTimeout(cancel, 8000);
    });
    await Promise.race([player.play(), interrupted]);
    return true;
  } catch {
    player.pause();
    return false;
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', cancel);
  }
}

export async function playJapanese(text, rate, notify, {recordingOnly = false} = {}) {
  const phrase = text.trim();
  if (!phrase) return;
  stopJapanesePlayback();
  const playback = {controller: new AbortController()};
  activePlayback = playback;
  const clip = Object.hasOwn(clips, phrase) ? clips[phrase] : undefined;

  if (clip && await playRecording(playback, clip, rate)) return;
  if (playback.controller.signal.aborted) return;
  if (recordingOnly) {
    notify('The recording couldn’t load. Reconnect and tap Play again.');
    return;
  }
  if (playback.controller.signal.aborted || await speakWithDevice(playback, phrase, rate)) return;
  if (playback.controller.signal.aborted) return;
  notify(clip
    ? 'This recording couldn’t load. Reconnect and tap Listen again, or use an installed Japanese voice.'
    : 'A Japanese system voice is needed to read this text. Phrasebook recordings can play without one.');
}
