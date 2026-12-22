let transcriber;

self.addEventListener('message', async ({data: {samples, language}}) => {
  let stage = 'loading';
  try {
    if (!transcriber) {
      self.postMessage({status: 'loading'});
      const {env, pipeline} = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js');
      env.allowLocalModels = false;
      env.useBrowserCache = true;
      env.backends.onnx.wasm.numThreads = 1;
      transcriber = await pipeline('automatic-speech-recognition', 'Xenova/whisper-tiny', {device: 'wasm', dtype: 'q8'});
    }
    stage = 'reading';
    self.postMessage({status: stage});
    const result = await transcriber(samples, {
      language: language === 'ja' ? 'japanese' : 'english',
      task: 'transcribe',
      max_new_tokens: 128
    });
    self.postMessage({status: 'done', text: result.text.trim()});
  } catch {
    self.postMessage({status: 'error', stage});
  }
});
