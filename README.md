# Arn Thai — High-Yield Thai Vocabulary

Thai→English vocabulary filtered from LEXITON dictionary (40,854 → 5,000 high-yield words).

## Read flashcards aloud

In **Flash** or **SRS**, tap **🎙️ Listen** to hear the displayed Thai word, including during typing practice. Tap **Stop** to cancel or **Listen** again to repeat. Flipping a card does not start audio. Moving to another card, rating an SRS card, leaving study, or hiding the tab stops playback. The button works on both card faces and supports Enter and Space when focused.

Speech uses the synthetic female voice from **Capy Nano TTS v0.3.0**. The model is downloaded only after the first Listen tap, and a Web Worker generates 24 kHz audio on the user's CPU while the page stays responsive. All runtime files, including `capy/model.bin` (724,360 bytes) and `capy/text.bin.gz` (1,217,392 bytes), are committed here and served from the same Vercel deployment. No external speech API, API key, microphone permission, GPU, or server-side inference is required. The first tap needs a network connection to load the model; later taps reuse the loaded worker. A failed load shows a retry message.

This remains a static site: deploy the repository root on Vercel with no build command. For local development, serve it over HTTP, for example `python3 -m http.server 3000`, and open `http://localhost:3000`. JavaScript modules and workers do not work by opening the HTML as a `file://` URL.

Capy Nano TTS is by **Chatchai Wangwiwattana / Mark Digital Academy**, licensed under Apache-2.0. Runtime files are vendored unchanged from [v0.3.0](https://github.com/redeian/capy-nano-tts/tree/v0.3.0). Its [license](capy/LICENSE), [attributions](capy/NOTICE.md), and [citation](capy/CITATION.cff) are included. Rare names and unusual spellings may be mispronounced.

Browser integration checks are in `tests/flashcard-audio.mjs`. Run them with Node.js and Playwright installed in your development environment: `node tests/flashcard-audio.mjs http://localhost:3000`. They are not needed by the deployed site.

## Typing mode

Open any premade, bookmarked, or custom deck, check **Typing**, then choose **Flash** or **SRS**. Type the displayed Thai word correctly, including vowels and tone marks, then press **Enter** or **Flip** to reveal the meaning. Each new card requires typing again. The checkbox setting is saved for that deck and student profile.

Typing mode shows an on-screen **Thai Kedmanee / English QWERTY keyboard**. Every key displays its English label and both Thai layers at the same time: the lower Thai character is unshifted, and the upper character uses **Shift**. Physical key presses light up their matching on-screen keys, and holding Shift emphasizes the upper layer. The gold outline and next-character hint help learners find the next English key without looking at their hands. Vowels and tone marks use a dotted circle in the guide so they are easy to see.

You can also click or tap the keys to type Thai, use **Backspace** to correct a character, or tap **Shift** for one upper-layer character. When using a physical keyboard, select the Thai Kedmanee input language on your computer. The guide appears only during typing practice; ordinary Flash, SRS, and Quiz keep their existing behavior.

## Source
- **Dictionary**: [LEXITRON](https://github.com/chameleonTK/thai-dictionary) (`telex.xml`) — 40,854 Thai→English entries
- **Frequency list**: [Phupha Thai Word Frequency](https://zenodo.org/records/18490474) — 61,577 words ranked by Common Crawl frequency

## Methodology
1. Parsed all 40,854 LEXITRON entries
2. Deduplicated by headword (33,059 unique words)
3. Cross-referenced with Thai word frequency corpus
4. Kept top 5,000 most frequent words that have English translations in LEXITRON
5. Result: **5,000 words (12.2% of original)** — high-yield, commonly used Thai vocabulary

## Data format
`thai_words.json` — array of objects:
```json
{
  "word": "กา",
  "pos": "N, V",
  "english": "crow; kettle; mark",
  "thai_def": "นกชนิด Corvus macrorhynchos...",
  "sample": "กาเป็นนกที่ฉลาด",
  "freq": 193460292
}
```

## Stats
- 69% have Thai definitions
- 91% have sample sentences
- Top POS: N (2,231), V (1,405), ADV (231), ADJ (176)
