---
name: bs-grokbot-avatar
description: Turn a flat mascot, logo character or two-eyed silhouette into a sculpted soft-vinyl bust with an image-editing agent. Includes a local studio for comparing, recolouring and exporting matched examples.
license: MIT
metadata:
  version: '2.2.1'
---

# Mascot Brief

For a new character, use the host's image editing or reference-image generation tool. Deliver the rendered portrait and its source together. The standalone `studio.html` opens offline for the included examples.

1. Inspect the actual input. Identify its dominant colour, the number and placement of lobes, tips or openings, and the tilt and spacing of its eyes. If the brief starts with words, make the flat two-eyed mark first and use that file as the input for the portrait.
2. Pass the input as the **identity reference** and `art/clover.webp` as the **material and framing reference**. Identify the role of each image in the prompt. Use `art/drop.webp` and `examples/coffee-drop.svg` to see how a different silhouette translates.
3. Turn the outline into overlapping sculpted locks, a hood or headwear around a warm face. Use the input colour in the hair and small rolled collar. Set two black capsule eyes into the face, add round cheeks, a short neck and tiny shoulders. Frame the entire bust against a dark sweep. A broad upper-left light and the shadows beneath the bangs, chin and collar should make the depth readable.
4. Inspect both at the same square size. Count the signature shapes again. Check the eye angle, the edge where the fringe overlaps the face, the neck and the shadow where the bust rests. If an identifying shape disappears or the result still reads as a shaded badge, revise the image with both references. Export the final portrait as a raster image.

In `studio.html`, choose Clover or Brewdrop to recolour the pair and export a flat SVG or 1024 px portrait PNG. Six other paired character studies are available. For your own artwork, load the flat file, save the brief, generate with the host, then load the finished portrait to compare or export. A text-only host can prepare the brief and the source for an image-capable host.

For a collection, keep the flat marks and the final portraits in matching positions. The included Wonder Club showcase uses the portraits as website activity guides, featured characters on an event poster, and profile choices in a mobile app. The fictional club takes inspiration from [NASA Space Place](https://spaceplace.nasa.gov/). Cut between still images when assembling the result reel to preserve the generated artwork.

Visual reference: [Skillry · GrokBot Avatar](https://skillry.dev/skills/bs-grokbot-avatar). The included portraits, flat studies and studio are WWT’s own work. Brewdrop is an independent Blue Bottle Coffee concept study.

## 快速使用

將平面原圖交給支援圖片參考的 Agent，並用 `art/clover.webp` 指定軟膠材質、構圖與打光。保留角色輪廓的瓣數、尖角方向和眼睛角度，把輪廓變成包圍臉部的立體髮束或頭飾。完成後，把原圖與生成圖放回 `studio.html` 比較及匯出。
