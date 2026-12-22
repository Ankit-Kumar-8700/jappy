# Jappy

Jappy is a browser-based English–Japanese translation and study app. This edition uses no paid accounts, API keys, or AI tutor. The source that is served and deployed lives in `dist/`. There is no build step.

## Local development

From the project directory, run `python -m http.server 8765 --bind 127.0.0.1 --directory dist` and open `http://localhost:8765/`.

Use a hosted HTTPS URL to test microphone permissions and offline installation on a phone. Camera upload can use the device’s file picker. The microphone can use the browser’s speech service or on-device transcription. After a browser speech network error, Jappy selects On-device for the next recording.

## GitHub Pages

Select GitHub Actions as the Pages publishing source. The included workflow publishes `dist/` on pushes to `main`. The app works at both a site root and a project address such as `https://owner.github.io/jappy/`.

## Translation and offline behavior

- The offline phrasebook covers work, meetings, commuting, food, housing, and daily errands. Search in English, rōmaji, or Japanese, and filter by situation and level. The translator shows local suggestions while typing and looks up exact phrases and common aliases before trying browser translation.
- The library is generated from original sentence patterns and individual phrases in `dist/phrase-library.mjs`, with existing basics in `dist/data.mjs`. Difficulty reflects the length, grammar, and formality of each sentence.
- An available browser Translator API handles other sentences. A browser may first need to download its language model.
- On-device speech records up to 20 seconds and transcribes English or Japanese locally with the multilingual Whisper Tiny model. The first use needs an internet connection to download the runtime and model files. Audio stays in the browser, and the transcript is editable before translation.
- If the browser cannot translate, an unchecked-by-default option enables the free MyMemory API for the text submitted. The anonymous service has daily quotas and a 500-byte request limit.
- Tesseract.js reads English and Japanese photos in the browser. Jappy serves its own copy of Kuromoji’s reading dictionary and caches it after the first use. KanjiVG provides stroke paths.
- The phrasebook, charts, cards, and flashcards are available offline once cached. New readings and stroke diagrams can depend on network access. Saved cards, phrases, and history are private to a browser profile.
- Quiz has English-to-Japanese and Japanese-to-English choices, matching, and Japanese listening. A new quiz draws 20 questions from the chosen situation and level. Matching scores first attempts and shows up to five pairs per round. Script and rōmaji controls stay available during the quiz, and missed phrases can be retried from the results. The quiz uses bundled phrases and recorded audio only.
- Listen and Slow use local MP3 files for the built-in phrases, kana, and study examples. The app caches clips as they are played. For new text, playback requires a Japanese voice installed or provided by the device or browser.
- Keep `.openai/hosting.json` in the private checkout if you also deploy through ChatGPT Sites. GitHub Pages uses the workflow and `dist/`. Bump the service-worker cache version after updates to cached app assets.

## Regenerate the recordings

The app already includes the generated MP3s. If the phrase library changes, install `pyopenjtalk-plus==0.4.1.post10` and `lameenc==1.8.1` in a Python environment and run `python tools/generate-audio.py` from this project. Node.js is needed to read the phrase library. The generator only synthesizes public phrases and study material from the source tree.

The clips use HTS Voice “Mei” by the MMDAgent Project Team, Nagoya Institute of Technology, under CC BY 3.0. See [audio credits](dist/audio/NOTICE.txt).
