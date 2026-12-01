---
name: bs-creatormotion-type-title-takeover
description: Make an original 720p motion title with WWT Title Studio. Use for a short animated headline, an opening title over footage, or a title that appears behind an existing transparent foreground layer.
license: MIT
metadata:
  version: '2.0.0'
---

# WWT Title Studio

Turn a headline and a supporting line into a 3–20 second title scene. Open `studio.html` in a current browser. The studio and all processing run locally.

To recreate the sample opener, enter the values from `examples/title-settings.json`, then load `examples/backdrop.mp4` and `examples/camera-alpha.webm` into the matching video fields.

## Create a scene

1. Confirm the headline, optional support line, duration and colour direction. Place explicit line breaks after complete phrases. Keep the hero readable at thumbnail size.
2. Select a palette. Add a wide background video if the brief calls for one. To layer the lettering behind a person or object, load a separate browser-decodable WebM with an alpha channel. Keep the foreground and background at the same framing and time origin.
3. Scrub through the entry, hold and end. Check long words, contrast and what the foreground covers. Play the full scene once before exporting.
4. In a browser that supports WebCodecs VP8 or VP9 encoding, use **Export WebM** for a 1280 × 720 silent clip at 30 fps. Use **PNG frame** for the selected time. Keep the editable HTML and JSON alongside the result and retain any local inputs for reopening.

Discuss a missing transparent foreground before making a behind-subject effect. Use a suitable local editor when the request needs automatic masking, audio or another video format. If the agent cannot open a browser or encode WebM, give the user the editable scene and identify which export is pending.

## Credits

The name and broad task are credited to [Skillry's CreatorMotion · Title Scene Takeover](https://skillry.dev/skills/bs-creatormotion-type-title-takeover). WWT authored the implementation and media. The action-camera sample is an independent WWT concept study for GoPro's product category. The included source and original media are MIT licensed. Check the rights to input footage separately.

## 快速使用

在瀏覽器開啟 `studio.html`，輸入標題、選擇配色和片長，再預覽時間軸。可加入自己的背景影片及已去背的透明 WebM 前景，讓文字出現在物件後面。支援 WebCodecs 的瀏覽器可匯出 720p、每秒 30 格的無聲 WebM，亦可儲存 PNG 畫面與可編輯專案。
