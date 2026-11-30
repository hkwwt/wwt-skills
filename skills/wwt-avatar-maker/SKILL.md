---
name: wwt-avatar-maker
description: Create and customize original cute vector avatars locally with WWT Avatar Maker. Use when the user wants a mascot, avatar or character asset with transparent PNG and editable SVG exports, or wants to embed and rebrand the included offline browser tool.
license: MIT
version: 1.0.0
---

# WWT Avatar Maker

WWT Avatar Maker is an original, self-contained browser tool for making **2D vector characters**. It uses SVG and native browser APIs. It has no dependencies, account, credits or network requests.

## User-facing language

Keep this document, source comments and tool interface in English. Follow the calling project's language rule for your response to the user.

## Included files

- `maker.html`: the complete maker, with inline styles, artwork and JavaScript.
- `README.md`: supported features and usage.
- `LICENSE`: MIT license for the tool and original vector artwork.

## Run the maker

Open `maker.html` in a modern browser. It also works from a local static server. No build step is required.

The public WWT version is at `/skills/wwt-avatar-maker/maker.html`.

## Create a character

1. Choose one of eight forms: Dot, Bunny, Cat, Bear, Cloud, Star, Sprout or Ghost.
2. Choose a palette colour or set a custom colour.
3. Choose Soft plush, Satin, Glazed ceramic or Flat colour.
4. Choose Friendly, Happy, Wink or Sleepy, then add an optional accessory.
5. Drag horizontally on the preview, or use the Tilt slider, for a small **2D tilt**.
6. Export a transparent 1024 × 1024 PNG or an editable SVG. Save maker downloads the entire HTML tool with the current design embedded.

## Customize or embed

Read the actual source before changing it. Edit the form paths, palettes, finishes, expressions or accessories in `maker.html`. Keep the implementation self-contained unless the user requests another architecture.

For an embed, host the file yourself and use an iframe with an accessible title, for example:

```html
<iframe
  src="/skills/wwt-avatar-maker/maker.html"
  title="WWT Avatar Maker"
  style="width:100%;height:900px;border:0"
></iframe>
```

When rebranding, update the header, title, copy, colour tokens and filename prefix together. Preserve accessible control names, keyboard focus, responsive layout and the transparent export background.

## Verify changes

- Open the real tool at desktop and mobile sizes.
- Change a form, custom colour, finish, expression and accessory.
- Confirm the preview updates, Tilt works, Reset restores defaults and Surprise me changes the character.
- Download the PNG and confirm it is 1024 × 1024 with transparent corners.
- Open the SVG in a browser and confirm the character renders.
- Open the saved HTML offline and confirm the selected design and controls still work.
- Check that no external font, artwork, script or service request is required.

## Boundaries

The characters are vector artwork with decorative shading and texture. They are not 3D models and cannot be spun in 3D. This tool does not generate images with AI. Do not claim 3D, AI inference or capabilities that have not been verified.

Do not upload or publish assets, install unrelated packages or contact anyone unless the user authorizes that action.
