---
name: halftone-print
description: Turn an existing photograph or illustration into a two-colour retro print using concentric rings, halftone dots, or parallel lines. Use for posters, sleeves, postcards, and editorial graphics when the source image must stay recognisable.
metadata:
  version: "1.0.2"
---

# Halftone Print

Use `studio.html` in a current browser. The studio works from an extracted ZIP and processes images locally. It needs no account, model, package install, or internet connection.

1. Open a PNG, JPEG, or WebP. Open `art/red-fox.png` for a transparent cutout, or select **Load sample** for the included Apollo 11 photograph.
2. Choose **Rings** for an engraved look around a focal point, **Dots** for a regular print screen, or **Lines** for parallel strokes. Keep the same crop across variations.
3. Choose ink and paper colours with enough separation to read the subject. Adjust size and contrast. Angle rotates dots and lines. Centre X and Centre Y move the origin of concentric rings. Increase edge texture for slightly uneven printed marks.
4. Compare the full image with the source and inspect important details at the intended size. Keep type and fine logos on a separate layer when laying out a finished design.
5. Export PNG. Enable transparent paper to export the screen as an ink overlay. PNGs keep the source aspect ratio at up to 3,200 pixels on the longest edge. Prepare bleed, profiles and separations in a layout or prepress application when the printer needs them.

## Sample task

Open `art/red-fox.png`. Switch between Rings, Dots and Lines with the same subject, framing and colours. Select Dots, set a screen size of 13 and raise contrast until the eye and nose are clear. Enable **Transparent paper** and export the PNG. Place it on a coloured surface to check the silhouette and the spaces between the dots.

`media/studio-walkthrough.mp4` demonstrates the same workflow in the bundled studio.

## Credits

The three patterns and the idea of worn edges are inspired by [Tamaken Design’s Photoshop demonstration](https://www.threads.com/@tamaken_design/post/DgceNEGErEs). What was that built the separate Canvas 2D implementation and designed the demonstration layouts. The photographic source and gallery credits are in `NOTICES.md`.
