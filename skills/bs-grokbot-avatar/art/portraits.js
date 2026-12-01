const mascotPresets = {
  clover: {
    label: 'Clover',
    hue: '#00c479',
    path: 'M160 87C115 62 86 65 76 88C63 117 74 144 84 160C69 184 66 218 80 238C96 258 129 251 160 235C191 252 225 258 241 236C253 214 249 186 235 160C251 133 253 101 241 82C224 61 191 69 160 87Z',
    cue: 'The four lobes become two rear buns and two sweeping front locks.',
  },
  drop: {
    label: 'Brewdrop',
    hue: '#3271ab',
    path: 'M503 182C522 158 540 175 544 201C557 302 767 417 775 590C782 731 674 823 517 823C365 823 247 733 250 590C252 434 424 294 503 182Z',
    size: 1024,
    eyes: [447, 527, 497, 51, 90, 512, 548],
    cue: 'The single turned tip becomes an asymmetric swept crest above the forehead.',
  },
  sun: { label: 'Sunburst', hue: '#ffb216', index: 0, cue: 'The rays become a spiked golden engineer’s hood.' },
  spark: {
    label: 'Spark',
    hue: '#234ec2',
    index: 1,
    cue: 'The lightning points become a swept blue fringe over headphones.',
  },
  butterfly: { label: 'Flutter', hue: '#e96549', index: 2, cue: 'Four wings become open loops of coral hair.' },
  mushroom: { label: 'Cap', hue: '#aa7fba', index: 3, cue: 'The wide dome becomes a spotted lilac mushroom cap.' },
  diver: { label: 'Diver', hue: '#167e9a', index: 4, cue: 'The snorkel silhouette becomes a moulded diving helmet.' },
  moon: { label: 'Luna', hue: '#c9c8dd', index: 5, cue: 'The crescent curves around the face as a lunar helmet.' },
}

function vinylBrief(cue, body) {
  return [
    'Use the attached flat character as the identity reference. Deliver one square studio portrait of a soft-vinyl collectible bust.',
    cue,
    body
      ? `Carry ${body} into the sculpted hair or headwear and the collar.`
      : 'Sample the dominant colour from the input.',
    'Turn the major points, lobes and openings into deliberate locks, a hood or headwear framing a warm face. Follow their count, direction and asymmetry.',
    'Set two black pill eyes into the face using the angle of the source eyes. Add modest round blush, a short neck, rolled collar and tiny shoulders.',
    'Frame the complete bust against a deep charcoal sweep. Light the curved forms with a broad upper-left softbox, bounced fill, and contact shadows beneath the hair and collar.',
    'Keep the face simple and the material finely grained. Return the image without text or panels. Compare it to the flat input and revise if the signature silhouette is lost.',
  ].join('\n\n')
}

function flatArtwork(preset, color, accent) {
  const size = preset.size || 320
  const [left, right, top, width, height, cx, cy] = preset.eyes || [137, 165, 145, 18, 31, 160, 161]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="#202832"/><path d="${preset.path}" fill="${color}"/><g fill="${accent}" transform="rotate(-12 ${cx} ${cy})">${[left, right].map((x) => `<rect x="${x}" y="${top}" width="${width}" height="${height}" rx="${width / 2}"/>`).join('')}</g></svg>`
}

function mascotHsl(red, green, blue) {
  const high = Math.max(red, green, blue),
    low = Math.min(red, green, blue)
  const range = high - low,
    light = (high + low) / 2
  if (!range) return [0, 0, light]
  const hue =
    high === red ? (green - blue) / range : high === green ? 2 + (blue - red) / range : 4 + (red - green) / range
  return [(hue / 6 + 1) % 1, range / (1 - Math.abs(2 * light - 1)), light]
}
function hexHsl(hex) {
  return mascotHsl(...[1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255))
}
function tintPortrait(context, original, target) {
  if (original === target) return
  const [sourceHue, sourceSaturation] = hexHsl(original)
  const [hue, saturation, targetLight] = hexHsl(target)
  const image = context.getImageData(0, 0, 1024, 1024)
  for (let index = 0; index < image.data.length; index += 4) {
    const [oldHue, oldSat, light] = mascotHsl(
      image.data[index] / 255,
      image.data[index + 1] / 255,
      image.data[index + 2] / 255,
    )
    const distance = Math.min(Math.abs(sourceHue - oldHue), 1 - Math.abs(sourceHue - oldHue))
    if (oldSat < 0.28 || distance > 0.105 || sourceSaturation < 0.25) continue
    const weight = Math.min(1, (0.105 - distance) * 32, (oldSat - 0.28) * 8)
    const value = Math.min(0.96, Math.max(0.018, light * (0.65 + targetLight * 0.7)))
    const chroma = (1 - Math.abs(2 * value - 1)) * Math.min(1, saturation * (0.75 + oldSat * 0.25))
    for (let channel = 0; channel < 3; channel++) {
      const sector = (channel === 0 ? 0 : channel === 1 ? 8 : 4) + hue * 12
      const shade = value - chroma * 0.5 * Math.max(-1, Math.min((sector % 12) - 3, 9 - (sector % 12), 1))
      image.data[index + channel] += weight * (shade * 255 - image.data[index + channel])
    }
  }
  context.putImageData(image, 0, 0)
}
