---
name: bs-field-notes-deck
description: Turn field notes, workshop notes or observations into an editable offline slide deck with WWT Field Deck. Use for an HTML presentation with speaker notes, a reusable JSON source and browser print-to-PDF.
license: MIT
metadata:
  version: '2.0.0'
---

# WWT Field Deck

Open `studio.html` in a current browser. Load `examples/trail-workshop.json` to try the three-slide trail workshop. Start with the user's notes for a new deck and keep any factual claims traceable to those notes.

## Prepare a deck

1. Ask for the audience and the decision or activity the deck should support. Give each slide one job, with a short title and enough copy to read during a live presentation. Put facilitation details and source notes in the speaker notes.
2. Save a UTF-8 JSON file using this shape. A deck can contain 1–200 slides. Use `\n` inside `body` for a new line.

   ```json
   {
     "title": "Look closer",
     "slides": [
       {
         "title": "Notice a trail",
         "body": "Pick one detail to observe.",
         "notes": "Ask each participant to choose a safe spot."
       }
     ]
   }
   ```

3. Load the file using **Load deck JSON**. Review slide flow with **Overview** and keyboard arrows. Inspect every slide at presentation size and shorten copy that does not fit.
4. Save a single offline HTML file and the editable JSON. If a PDF is requested, use **Print or save PDF** and confirm that every slide prints on one landscape page with the intended backgrounds.

The studio supplies original geometric artwork. Confirm any separate requirements for PPTX, custom charts or client photography.

## Credits

[Skillry's Field Notes Deck](https://skillry.dev/skills/bs-field-notes-deck) is the reference for the broad task. The slide template, renderer and sample notes are WWT's own. The trail workshop is an independent concept study for National Park Foundation. The included source and original media are MIT licensed.

## 快速使用

在 `studio.html` 載入自己的簡報 JSON，把觀察筆記拆成逐頁重點與講者備註。用方向鍵翻頁，或用總覽跳頁。可儲存離線 HTML 及可編輯 JSON，也可從瀏覽器列印成 PDF。
