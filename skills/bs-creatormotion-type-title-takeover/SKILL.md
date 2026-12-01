---
name: bs-creatormotion-type-title-takeover
description: Put oversized condensed type behind a presenter and cut to a pale reading hold at the same position. Make an editable browser scene, a 720p motion title or individual frames.
license: MIT
metadata:
  version: '2.1.0'
---

# WWT Title Studio

Open `studio.html`. The default scene uses WWT’s photographed-style camera operator, with a gentle push-in. Change the headline, supporting line, palette and duration. A short phrase on one line gives the large editorial title room to breathe.

The sequence opens on the camera shot. The headline punches in over 0.72 seconds between the plate and the cutout. At 1.8 seconds (earlier for a three-second scene) the shot cuts straight to the reading card. Keep the lettering registered in exactly the same place across the cut. The support line enters after the cut. Scrub the frames on either side and play the entire sequence.

For your own footage, load the shot as the background and the synchronized transparent foreground into the second field. Both should have the same crop, length and frame rate. If a presenter needs to be isolated on a Mac with Swift, Vision and FFmpeg, run:

```sh
bash scripts/prepare-presenter.sh shot.mp4 output-pair
```

This makes a matched 1280 × 720 plate and alpha WebM from up to the first 20 seconds. Inspect difficult edges such as hair, fingers and handheld objects. Supply an artist-prepared alpha clip when the subject needs a different matte.

Export the silent 30 fps WebM in a browser with VP8 or VP9 WebCodecs support. PNG frame export uses the selected time. Save the offline HTML and JSON to edit later. Reattach custom footage after reopening. `examples/title-settings.json`, `examples/backdrop.mp4` and `examples/camera-alpha.webm` reproduce the bundled camera study.

Visual reference: [Skillry · Title Scene Takeover](https://skillry.dev/skills/bs-creatormotion-type-title-takeover). The footage study and implementation are original WWT work for GoPro’s camera category. Barlow Condensed by Jeremy Tribby is bundled under the SIL Open Font License in `art/OFL.txt`.

## 快速使用

開啟 `studio.html`，輸入短標題，再播放預覽。大字先從人物身後出現，1.8 秒時切到淺色閱讀畫面，字的位置保持一致。使用自己的影片時，載入同一鏡頭的背景與透明前景。可匯出 720p WebM、PNG 及離線專案。
