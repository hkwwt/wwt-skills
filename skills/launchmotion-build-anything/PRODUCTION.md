# Artemis Flight Notes

The NASA Artemis programme is the subject of these original WWT editorial examples. The render uses fictional paths and diagrams for illustration. The NASA reference is https://www.nasa.gov/artemis/. The package contains no NASA photographs, logos or footage.

| Asset | Input and render | Output |
| --- | --- | --- |
| Orbit comparison | Orbit preset, the same text, 1280 × 720 frame and seven-second edit in draft and finished views | `before.mp4`, `after.mp4`, paired WebP frames |
| Signal | Signal preset with a staged three-node handoff | `signal.mp4` and its starting-title poster |
| Landing | Landing preset with a route, contour map and site marker | `landing.mp4` and its starting-title poster |
| Reel | Excerpts from the finished Orbit, Signal and Landing films | `reel.mp4` and a frame from the Orbit excerpt |

All the artwork, diagrams and typography were drawn with Canvas 2D in Chrome 158.0.8127.89. Playwright 1.61.1 advanced the studio timeline at 30 fps. FFmpeg 8.1.1 encoded H.264 MP4s and extracted the reel’s WebP poster. The examples used no generation model, stock footage or audio. The package was tested offline in Chromium by editing a scene, opening the saved JSON, exporting a PNG and capturing a 720 × 1280 VP9 WebM.
