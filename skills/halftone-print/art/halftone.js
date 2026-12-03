(() => {
  'use strict'

  const clamp = (number) => Math.max(0, Math.min(1, number))
  const phase = (value) => value - Math.floor(value) - 0.5
  const modes = ['rings', 'dots', 'lines']
  const defaults = {
    pattern: 'rings',
    size: 13,
    contrast: 48,
    angle: 0,
    centerX: 48,
    centerY: 51,
    texture: 16,
    ink: '#14264d',
    paper: '#d5e6ee',
    transparent: false,
  }

  function rgb(hex) {
    return [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16))
  }

  // Equal areas of the dot cell represent equal differences in ink coverage.
  const dotAreas = Float32Array.from({ length: 1025 }, (_, index) => {
    const squared = index / 2048
    const radius = Math.sqrt(squared)
    const disc = Math.PI * squared
    return radius <= 0.5
      ? disc
      : disc - 4 * (squared * Math.acos(0.5 / radius) - 0.5 * Math.sqrt(squared - 0.25))
  })

  function patternThreshold(settings, width, height) {
    const interval = Math.max(3, settings.size * Math.min(width, height) / 900)
    if (settings.pattern === 'rings') {
      const centerX = width * settings.centerX / 100
      const centerY = height * settings.centerY / 100
      const ringDistance = (x, y) => Math.hypot(x - centerX, y - centerY) / interval
      return (x, y) => 2 * Math.abs(phase(ringDistance(x, y) + 0.5))
    }

    const angle = settings.angle * Math.PI / 180
    const across = Math.cos(angle) / interval
    const down = Math.sin(angle) / interval
    if (settings.pattern === 'lines') {
      return (x, y) => 2 * Math.abs(phase(y * across - x * down))
    }

    return (x, y) => {
      const u = phase(x * across + y * down)
      const v = phase(y * across - x * down)
      return dotAreas[Math.min(1024, Math.round((u * u + v * v) * 2048))]
    }
  }

  function grain(x, y) {
    const key = Math.imul(x + 1, 374761393) + Math.imul(y + 1, 668265263)
    const hashed = Math.imul(key ^ (key >>> 13), 1274126177)
    return ((hashed ^ (hashed >>> 16)) & 65535) / 65535 - 0.5
  }

  function drawSource(image, canvas, limit) {
    const scale = Math.min(1, limit / Math.max(image.naturalWidth, image.naturalHeight))
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    const context = canvas.getContext('2d', { willReadFrequently: true })
    context.imageSmoothingQuality = 'high'
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return context.getImageData(0, 0, canvas.width, canvas.height)
  }

  function paint(source, canvas, options) {
    const settings = { ...defaults, ...options }
    const { width, height, data: input } = source
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    const context = canvas.getContext('2d')
    const output = context.createImageData(width, height)
    const ink = rgb(settings.ink)
    const paper = rgb(settings.paper)
    const threshold = patternThreshold(settings, width, height)
    const contrast = 2 ** ((settings.contrast - 35) / 46)
    const texture = settings.texture / 290
    const antialias = 0.028 + 1.1 / Math.max(3, settings.size * Math.min(width, height) / 900)

    for (let y = 0, index = 0; y < height; y++) {
      for (let x = 0; x < width; x++, index += 4) {
        const luma = (0.2126 * input[index] + 0.7152 * input[index + 1] + 0.0722 * input[index + 2]) / 255
        const density = clamp((0.5 - luma) * contrast + 0.5)
        const irregularity = texture ? grain(x, y) * texture : 0
        let coverage = clamp((density - threshold(x + 0.5, y + 0.5) + irregularity) / antialias + 0.5)
        if (density === 0 || density === 1) coverage = density
        const alpha = input[index + 3] / 255
        const visibleInk = settings.transparent ? 1 : coverage * alpha
        output.data[index] = paper[0] + (ink[0] - paper[0]) * visibleInk
        output.data[index + 1] = paper[1] + (ink[1] - paper[1]) * visibleInk
        output.data[index + 2] = paper[2] + (ink[2] - paper[2]) * visibleInk
        output.data[index + 3] = settings.transparent ? 255 * alpha * coverage : 255
      }
    }
    context.putImageData(output, 0, 0)
  }

  globalThis.HalftonePrint = { defaults, modes, drawSource, paint }
})()
