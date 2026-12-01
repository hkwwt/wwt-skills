---
name: bs-field-notes-deck
description: Design an editable photographic field-notes deck from observations or workshop notes. Produce a full-bleed notched cover, varied editorial interior slides, a portable HTML presentation and a landscape PDF.
license: MIT
metadata:
  version: '2.1.0'
---

# WWT Field Deck

Open `studio.html` to see the seven-slide coastal ride. Match photographs to the user's subject. Prepare a wide environmental cover with the subject to one side, a closer action photograph and a small detail or object study. Use the user's images, original generation or images cleared for the presentation. The bundled WWT photographs cover a coastal cycling workshop.

Write one decision, question or activity per slide. Select a layout by the job it has to do. `cover` puts the heading and a frosted caption over the photo, `practice` pairs a sage photo card with a second detail, `route` compares two offset plates, `field` gives one observation a large mounted photo, `kit` holds four activity cards, `reflect` pairs a detail with a wider view, and `closing` sets the takeaway in green highlighted type.

Load `examples/trail-workshop.json` or a JSON document with a `title` and 1–200 `slides`. Existing `title`, `body` and optional `notes` fields work on their own. A slide may also include a `layout`, up to two `photos`, `photoAlts`, up to four short `items`, and a `caption`. Photo values are bundled art names or JPEG, PNG or WebP data URLs. **Replace this slide’s main photo** embeds a local file. For a new subject, use photographs of that subject throughout.

```json
{"title":"Field Notes","slides":[{"layout":"cover","title":"At the fork","body":"Read the trail.\nFind one landmark on the map.","photos":["trail-junction"],"photoAlts":["Two cyclists compare a paper map with the path"],"caption":"Map practice","notes":"Let each rider describe a landmark."}]}
```

Use arrows or Overview to walk the deck. Read each heading over the actual photo and inspect the crop on portrait and landscape plates. Shorten dense copy and move facilitation notes into `notes`. Export the JSON and standalone HTML. For PDF, print with backgrounds on and confirm one landscape page per slide.

Visual reference: [Skillry · Field Notes Deck](https://skillry.dev/skills/bs-field-notes-deck). The layouts, images and workshop are independently authored WWT studies for National Park Foundation.

## 快速使用

在 `studio.html` 載入筆記，為每頁選擇適合的照片和版式。封面用全版攝影與霧面說明卡，內頁可排雙圖路線、觀察大圖或四格活動。可保存含照片的離線 HTML、JSON 及橫向 PDF。
