# thai-learning-app
Mobile-first Thai flashcard app covering script, vocabulary, and practical sentences — with word chips, translations via API, and an overview of all cards.

# เรียนไทย — Learn Thai

A mobile-first flashcard web app for learning Thai script, vocabulary, and sentences. Open it for two minutes or two hours — no accounts, no streaks, no pressure.

---

## What it is

Five flat files. Drop them in a folder, open `index.html` in a browser, and it works. No build step, no dependencies, no backend.

---

## Sections

**Characters** — Thai consonants, vowels, and the tone system. Covers the 44 consonants and their tone classes, all major vowel pairs including the back-unrounded อื, and the 5-tone rules with detailed explanations of how consonant class, tone marks, and syllable type interact.

**Words** — 16 categories including greetings, pronouns, numbers, time, body, family, colors, food, adjectives, verbs, transport, and places. 100+ cards total.

**Sentences** — 8 categories of practical phrases: introductions, questions, polite requests, restaurant, navigation, health, emergency, daily life. Every sentence card shows the Thai as tappable word chips — tap any word to see its individual meaning.

**Explore** — Fetches live translations via the [MyMemory API](https://mymemory.translated.net/) and romanization via the Google Translate unofficial endpoint. 11 topic categories (emotions, restaurant, shopping, health, emergencies, etc.) with ~20 seed phrases each, cached in sessionStorage so repeat visits don't burn API quota.

---

## Features

- **Always random** — the Next button shuffles within the current category. No fixed order.
- **Section random** — the Random button picks from any category across the entire current section.
- **Tappable word chips** — sentence and Explore cards break Thai text into individual tappable words. Tap a word to see its meaning and hear it spoken.
- **Speech** — uses the Web Speech API with `th-TH` locale. Works best on Android Chrome with Thai language pack installed. The 🔊 button in the header speaks the full current card.
- **Overview** — the ≡ button opens a searchable list of all 176 built-in cards plus any Explore cards fetched during the session. Searchable by Thai text, phonetic, meaning, subject, or tag.
- **Explanation panel** — every card has an expandable detail section with linguistic notes, tone rules, compound word logic, cultural context, and example sentences.
- **No data stored remotely** — state (current section/category) persists in `localStorage`. Explore cache uses `sessionStorage` and clears when the tab closes.

---

## Files

```
index.html   — shell, layout, word panel, overview panel
style.css    — all styles, CSS variables, animations
data.js      — 176 built-in cards across 3 sections and 23 categories
explore.js   — API fetching (MyMemory + Google Translate), session cache
app.js       — routing, card rendering, navigation, overview, TTS
```

---

## API usage

The Explore section makes two requests per new card:

1. `api.mymemory.translated.net` — translates English phrase to Thai. Free tier: 1000 requests/day.
2. `translate.googleapis.com` — unofficial endpoint to get romanization of the Thai text. No key required, no rate limit documented — use reasonably.

Fetched cards are cached in `sessionStorage` so the same phrase is never fetched twice in a session.

---

## Keyboard shortcuts (desktop)

| Key | Action |
|-----|--------|
| `Space` or `→` | Next card |
| `R` | Random card from section |
| `S` | Speak current card |
| `Escape` | Close word panel or overview |

---

## Notes on Thai TTS

Thai speech synthesis quality depends entirely on what voices the device has installed:

- **Android Chrome** with Thai language pack → good results
- **iOS Safari** → hit or miss, often falls back to a generic voice
- **Desktop Chrome/Edge** → usually works if a Thai voice is installed in the OS

If no Thai voice is found, the app falls back to the default voice — the pronunciation will be wrong but the text is still visible.

---

## Phonetics notation

This app uses an informal romanization based on common Thai learning conventions, not IPA or RTGS. A few conventions to know:

- `ph` = aspirated P (not the English "f" sound)
- `th` = aspirated T (not the English "th" sound)
- `kh` = aspirated K
- `bp` = unaspirated P (the ป consonant)
- `dt` = unaspirated T (the ต consonant)
- Tones marked with diacritics: `à` low, `â` falling, `á` high, `ǎ` rising, unmarked = mid
