# Sushant & Deepika — Chulainimto (चुलैनिम्तो)

Digital invitation to the **wedding feast** (६ माघ २०८३ / Jan 20, 2027, 5 PM onwards,
Majestic Grand, Ekantakuna) for households invited as **चुलैनिम्तो**: the whole family.
Sister site of the party-only invitation (`sushant-deepika-wedding`) and the Janti
invitation (`sushant-deepika-janti`).

Static site: HTML + compiled Tailwind CSS + vanilla JS. Hosted on GitHub Pages.

## What is different from the party site

- The hero title reads "शुभ विवाह प्रीति भोज • चुलैनिम्तो" and the verse invites the
  whole family.
- On the downloadable card, "सपरिवार" is added after the name the guest types
  (e.g. "श्री राजेश तुलाधर" → "श्री राजेश तुलाधर सपरिवार"). Names that already contain
  "परिवार" are left as typed.
- The closing lines ask for the family's attendance ("तपाईंको सपरिवार …").

## Editing details

Everything guests read lives in `config.js`:

- `downloadCard` — card header, the `recipientSuffix` added after names, the default
  name shown before anything is typed, the attendance line and the file name prefix.
- `feastDay`, `feastVenue` — party date, time, venue and map pin.
- `families` — family lines on the first page.
- `memoryWall.uploadWebhookUrl` — the same Google Apps Script as the other two sites, so
  all three share one memory wall (see `google-apps-script.gs`).

## Languages

Guests switch between नेपाली and English at the top right; the choice is remembered on
their phone. Nepali details are in `config.js` and their English versions in its `en` part:
change both together. `lang.js` holds the English for buttons and labels.

## Changing the styling

Tailwind classes are compiled into `tailwind.css`. After adding or changing classes in
`index.html` or `app.js`, rebuild it from this folder (needs Node.js):

```
echo "@tailwind base;@tailwind components;@tailwind utilities;" | npx tailwindcss@3.4.17 -i - -o tailwind.css --minify
```

## Preview locally

```
python -m http.server 8000
```

Then open http://localhost:8000.
