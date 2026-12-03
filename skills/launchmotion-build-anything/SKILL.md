---
name: launchmotion-build-anything
description: Make a short product-launch film from a headline, one feature and a closing line. Use the offline WWT motion studio to sketch the three beats, preview the timing, and export a silent WebM, PNG poster and editable JSON.
metadata:
  version: '2.0.0'
---

# LaunchMotion: Build Anything

1. Ask for the product, audience, one feature to show, and one action or idea the viewer should remember. Write a short headline, feature caption and closing line. Keep claims grounded in the brief.
2. Open `studio.html` locally. Pick Orbit for an announcement, Signal for a sequence or feature explanation, or Landing for a step-by-step reveal. Set the aspect ratio for the destination. Replace the sample copy and pick two accent colours with readable contrast. Use the amber and sky palette if no brand colours are supplied.
3. Scrub the draft before animating. The timeline is 7 seconds: headline before 2.3 s, feature from 2.3 s, and closing hold from 4.9 s. Show the actual feature in the stage. If the abstract preset cannot demonstrate it accurately, adapt the drawing routines in `motion.js` to the real flow and re-embed it in `studio.html` before export. Confirm the final caption fits and remains legible on a phone.
4. Export WebM, a PNG frame, and the saved Project JSON. Reload the JSON to confirm it restores the layout. Play the film once with sound muted. If the delivery system requires MP4, convert the WebM with FFmpeg using `ffmpeg -i launchmotion.webm -c:v libx264 -pix_fmt yuv420p -movflags +faststart launchmotion.mp4`.

The bundled studio runs offline in a browser. WebM export uses Canvas Capture and MediaRecorder in Chromium. The three example films are original WWT illustrations inspired by NASA’s public Artemis programme. See [the production record](PRODUCTION.md) for sources and [the licence](LICENSE) for redistribution terms.

## Sample brief

Make a seven-second 16:9 opener for an editorial guide to the Moon. Start with “Around the Moon”. Trace the orbital path, then hold “Explore the flight plan”. Use amber against deep navy and export the clip and its end frame.

## 使用方式

先定下觀眾、主標題、一項要展示的功能及結尾提示。用瀏覽器離線開啟 `studio.html`，選擇構圖、畫面比例和顏色。先用草稿模式核對位置，再播放成品，最後匯出 WebM、PNG 和 JSON 專案。可用 Chromium 離線錄影。示範由 WWT 繪製，題材取自 NASA 公開的 Artemis 計劃。
