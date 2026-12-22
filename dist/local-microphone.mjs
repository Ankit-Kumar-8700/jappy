const SAMPLE_RATE = 16000;
const RECORDING_LIMIT = 20000;
const MODEL_TIMEOUT = 150000;
let worker;

export async function decodeMicrophoneAudio(data) {
  const OfflineContext = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  if (!OfflineContext) throw new Error('On-device speech is unavailable in this browser.');
  const context = new OfflineContext(1, 1, SAMPLE_RATE);
  const decoded = await context.decodeAudioData(await data.arrayBuffer());
  const samples = new Float32Array(decoded.length);
  for (let channel = 0; channel < decoded.numberOfChannels; channel += 1) {
    const input = decoded.getChannelData(channel);
    for (let i = 0; i < input.length; i += 1) samples[i] += input[i] / decoded.numberOfChannels;
  }
  return samples;
}

export async function recordMicrophone(signal, onRecording) {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('Open Jappy on HTTPS or localhost to use the microphone.');
  if (!globalThis.MediaRecorder) throw new Error('This browser doesn’t support on-device microphone recording.');
  const stream = await navigator.mediaDevices.getUserMedia({audio: {channelCount: {ideal: 1}}});
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    stream.getTracks().forEach((track) => track.stop());
  };
  try {
    if (signal.aborted) throw new DOMException('Recording canceled', 'AbortError');
    return await new Promise((resolve, reject) => {
      const recorder = new MediaRecorder(stream);
      const chunks = [];
      let timer;
      const stop = () => {
        if (recorder.state !== 'inactive') recorder.stop();
      };
      const cleanup = () => {
        clearTimeout(timer);
        signal.removeEventListener('abort', cancel);
        release();
      };
      const cancel = () => {
        cleanup();
        stop();
        reject(new DOMException('Recording canceled', 'AbortError'));
      };
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      recorder.onstop = () => {
        cleanup();
        if (!signal.aborted) resolve(new Blob(chunks, {type: recorder.mimeType || chunks[0]?.type}));
      };
      recorder.onerror = () => {
        cleanup();
        reject(new Error('The microphone stopped recording. Try again.'));
      };
      recorder.start();
      signal.addEventListener('abort', cancel, {once: true});
      timer = setTimeout(stop, RECORDING_LIMIT);
      onRecording(stop);
    });
  } finally { release(); }
}

export function microphoneMessage(error) {
  if (error.name === 'NotAllowedError' || error.name === 'SecurityError') return 'Allow microphone access in your browser’s site settings, then try again.';
  if (error.name === 'NotFoundError') return 'No microphone was found. Connect or select a microphone, then try again.';
  if (error.name === 'NotReadableError') return 'The microphone is busy or unavailable. Close other apps using it and try again.';
  return error.message || 'Couldn’t record speech. Check the microphone and try again.';
}

export function transcribeMicrophone(samples, language, signal, update) {
  if (signal.aborted) return Promise.reject(new DOMException('Transcription canceled', 'AbortError'));
  if (samples.length < SAMPLE_RATE / 5 || !samples.some((value) => Math.abs(value) >= .003)) {
    return Promise.reject(new Error('No speech was recorded. Check your microphone and try a short phrase.'));
  }
  return new Promise((resolve, reject) => {
    worker ??= new Worker(new URL('./local-asr-worker.mjs', import.meta.url), {type: 'module'});
    const current = worker;
    const close = () => {
      clearTimeout(timer);
      current.removeEventListener('message', onMessage);
      current.removeEventListener('error', onError);
      signal.removeEventListener('abort', cancel);
    };
    const fail = (error) => {
      close();
      current.terminate();
      worker = undefined;
      reject(error);
    };
    const onMessage = ({data}) => {
      if (data.status === 'loading') update('Loading the speech model. The first use downloads files…');
      if (data.status === 'reading') update('Transcribing on this device…');
      if (data.status === 'error') {
        fail(new Error(data.stage === 'loading'
          ? 'The speech model couldn’t load. Connect to the internet for its first download, then try again.'
          : 'The on-device voice model couldn’t transcribe this recording. Try a shorter, clearer clip.'));
      }
      if (data.status === 'done') {
        close();
        if (data.text) resolve(data.text);
        else reject(new Error('No words were recognized. Try speaking again.'));
      }
    };
    const onError = () => fail(new Error('The on-device speech model couldn’t start in this browser.'));
    const cancel = () => fail(new DOMException('Transcription canceled', 'AbortError'));
    const timer = setTimeout(() => fail(new Error('On-device transcription timed out. Check your connection and try again.')), MODEL_TIMEOUT);
    current.addEventListener('message', onMessage);
    current.addEventListener('error', onError);
    signal.addEventListener('abort', cancel, {once: true});
    try { current.postMessage({samples, language}, [samples.buffer]); }
    catch { onError(); }
  });
}
