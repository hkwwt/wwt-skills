const duration = 7
const formats = { wide: [1280, 720], square: [960, 960], vertical: [720, 1280] }
const scenes = {
  orbit: { subject: 'ARTEMIS FLIGHT NOTES', headline: 'Around the Moon', detail: 'Trace the orbit past the far side.', closing: 'Explore the flight plan', accent: '#f7a55b', paper: '#f5ead3' },
  signal: { subject: 'ARTEMIS FLIGHT NOTES', headline: 'A signal finds home', detail: 'Three stations carry the signal to Earth.', closing: 'Follow the handoff', accent: '#82ddf3', paper: '#f0f4e8' },
  landing: { subject: 'ARTEMIS FLIGHT NOTES', headline: 'The landing window', detail: 'A narrowing corridor brings the site into view.', closing: 'Find the landing site', accent: '#fc725a', paper: '#f7e3c3' },
}
const byId = (id) => document.getElementById(id)
const canvas = byId('film')
const ctx = canvas.getContext('2d', { alpha: false })
const time = byId('time')
const fields = ['subject', 'headline', 'detail', 'closing', 'accent', 'paper']
let project = { scene: 'orbit', format: 'wide', ...scenes.orbit }
let current = 0
let playing = false
let exporting = false
let frameId

const clamp = (x) => Math.max(0, Math.min(1, x))
const ease = (x) => (x = clamp(x), x * x * (3 - 2 * x))
const fade = (x, start, span) => ease((x - start) / span)
const mix = (a, b, t) => a + (b - a) * t
const tau = Math.PI * 2

function path(points, color, width = 1) {
  ctx.beginPath()
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}
function dot(x, y, radius, fill) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, tau)
  ctx.fillStyle = fill
  ctx.fill()
}
function ellipse(x, y, rx, ry, rotation, color, end = tau, width = 1) {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, rotation, 0, end)
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}
function text(value, x, y, size, color, { weight = 600, font = 'Arial, sans-serif', width, spacing = 0 } = {}) {
  ctx.textBaseline = 'top'
  ctx.font = `${weight} ${size}px ${font}`
  ctx.letterSpacing = `${spacing}px`
  ctx.fillStyle = color
  ctx.fillText(value, x, y, width)
  ctx.letterSpacing = '0px'
}
function headline(value, x, y, maxWidth, size, color) {
  ctx.font = `700 ${size}px Arial, sans-serif`
  let line = ''
  const lines = []
  for (const word of value.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line)
      line = word
    } else line = next
  }
  lines.push(line)
  const adjusted = lines.length > 3 ? size * 0.85 : size
  lines.slice(0, 4).forEach((part, i) => text(part, x, y + i * adjusted * 0.93, adjusted, color, { weight: 700, width: maxWidth }))
}
function randomSequence(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
const random = randomSequence(401)
const stars = Array.from({ length: 160 }, () => [random(), random(), random()])

function makeMoon() {
  const texture = document.createElement('canvas')
  texture.width = texture.height = 480
  const paint = texture.getContext('2d')
  const pixels = paint.createImageData(480, 480)
  const rand = randomSequence(31)
  const craters = Array.from({ length: 26 }, () => [rand() * 2 - 1, rand() * 2 - 1, 0.035 + rand() * 0.2])
  for (let j = 0; j < 480; j++) {
    for (let i = 0; i < 480; i++) {
      const x = i / 239.5 - 1, y = j / 239.5 - 1
      const radial = x * x + y * y
      if (radial > 1) continue
      const z = Math.sqrt(1 - radial)
      let shade = 18 + Math.max(0, 0.65 * z - 0.55 * x - 0.26 * y) * 221
      shade += 12 * Math.sin(16 * x + 11 * y) + 7 * Math.sin(45 * x) * Math.cos(53 * y) + 25 * (rand() - .5)
      for (const [cx, cy, radius] of craters) {
        const distance = Math.hypot(x - cx, y - cy) / radius
        if (distance < 1) shade -= (1 - distance) * 17
        if (distance > .85 && distance < 1.08) shade += (cy - y + cx - x) * 75
      }
      const offset = (j * 480 + i) * 4
      pixels.data.set([shade * 1.08, shade * 1.01, shade * .92, 255], offset)
    }
  }
  paint.putImageData(pixels, 0, 0)
  return texture
}
const moon = makeMoon()

function orbit(t, accent, draft) {
  const angle = mix(-1.1, 4.7, fade(t, 0.35, 5.5))
  const rotation = -0.35
  if (!draft) {
    const glow = ctx.createRadialGradient(-38, -44, 65, -38, -44, 215)
    glow.addColorStop(0, '#836957')
    glow.addColorStop(1, '#83695700')
    dot(-38, -44, 215, glow)
    ctx.drawImage(moon, -159, -159, 318, 318)
  } else ellipse(0, 0, 159, 159, 0, '#70808c')
  ellipse(0, 0, 236, 122, rotation, '#536772')
  ellipse(0, 0, 236, 122, rotation, accent, Math.max(.03, angle + 1.1), 1.8)
  const x = 236 * Math.cos(angle), y = 122 * Math.sin(angle)
  const tip = [x * Math.cos(rotation) - y * Math.sin(rotation), x * Math.sin(rotation) + y * Math.cos(rotation)]
  ellipse(...tip, 14, 14, 0, accent)
  dot(...tip, 4, accent)
  path([[tip[0] + 14, tip[1]], [tip[0] + 39, tip[1] - 20], [tip[0] + 102, tip[1] - 20]], accent)
  text('FLIGHT PATH', tip[0] + 43, tip[1] - 17, 10, accent, { spacing: 1.05, width: 66 })
}

function signal(t, accent, draft) {
  const nodes = [[-198, 88], [-22, -106], [172, 39]]
  for (const [index, [x, y]] of nodes.entries()) {
    const active = draft ? 1 : fade(t, .25 + 1.12 * index, .9)
    ctx.globalAlpha = 0.3 + .7 * active
    for (let ring = 1; ring <= 3; ring++) ellipse(x, y, 13 + ring * 13, 13 + ring * 13, 0, '#4a7284')
    ellipse(x, y, 52, 52, 0, accent, tau * active, 2)
    dot(x, y, 7, accent)
    text(['RELAY 01', 'RELAY 02', 'EARTH'][index], x - 39, y + 63, 13, '#c7dde1', { spacing: 1.3 })
  }
  ctx.globalAlpha = 1
  const progress = draft ? 1 : fade(t, .52, 3.6)
  for (let index = 0; index < nodes.length - 1; index++) {
    const [a, b] = nodes.slice(index, index + 2)
    const fraction = clamp(progress * 2 - index)
    const head = [mix(a[0], b[0], fraction), mix(a[1], b[1], fraction)]
    ctx.setLineDash([4, 9])
    path([a, b], '#456772', 2)
    ctx.setLineDash([])
    path([a, head], accent, 2)
    if (fraction > 0 && fraction < 1) dot(...head, 6, accent)
  }
}

function landing(t, accent, draft) {
  const amount = draft ? 1 : fade(t, .4, 4.4)
  for (let contour = 0; contour < 21; contour++) {
    const points = Array.from({ length: 58 }, (_, i) => {
      const theta = tau * i / 57
      const r = 6.5 * contour + 34 + 14 * Math.sin(3 * theta + contour / 7) + 9 * Math.cos(5 * theta - contour / 5)
      return [r * 1.4 * Math.cos(theta), r * Math.sin(theta)]
    })
    path(points, contour % 4 === 0 ? '#88756f' : '#48404a')
  }
  const marker = [-80 + 174 * amount, -143 + 171 * amount]
  path([[-222, -124], [-80, -143], marker], accent, 2.3)
  path([[-201, -164], [-32, -153], marker], accent + '80')
  path([[-155, -105], [-68, -100], marker], accent + '80')
  const halo = 23 + (draft ? 0 : Math.sin(t * 4) * 5)
  ellipse(...marker, halo, halo, 0, accent, tau, 2)
  dot(...marker, 5, accent)
  path([[marker[0] + 15, marker[1]], [marker[0] + 75, marker[1]]], accent)
  text('SITE 01', marker[0] + 35, marker[1] + 7, 12, accent, { spacing: 1.4 })
}

const artworks = { orbit, signal, landing }
function render(seconds, draft = byId('draft').checked) {
  const t = Math.max(0, Math.min(duration, seconds))
  const [width, height] = formats[project.format]
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }
  const tight = project.format !== 'wide'
  const portrait = project.format === 'vertical'
  const margin = tight ? 43 : 62
  const { accent, paper, scene } = project
  const stage = [width * (tight ? .51 : .73), height * (portrait ? .60 : tight ? .62 : .52)]
  const bg = ctx.createLinearGradient(0, 0, width, height)
  bg.addColorStop(0, '#172934')
  bg.addColorStop(1, '#080e17')
  ctx.fillStyle = draft ? '#16232a' : bg
  ctx.fillRect(0, 0, width, height)
  for (const [x, y, strength] of stars) {
    const flicker = .68 + .32 * Math.cos(t * 1.4 + x * 13)
    ctx.globalAlpha = draft ? .10 : strength * .47 * flicker
    dot(x * width, y * height, 0.5 + strength, '#e1ecec')
  }
  ctx.globalAlpha = 1
  const rule = '#617783'
  path([[margin, 75], [width - margin, 75]], rule)
  path([[margin, height - 78], [width - margin, height - 78]], rule)
  text(project.subject.toUpperCase(), margin, 43, 14, paper, { spacing: 2.4, width: width * .65 })
  text('WWT STUDIES', width - margin - 115, 43, 12, accent, { spacing: 1.4 })
  ctx.save()
  ctx.translate(...stage)
  const scale = (tight ? width / 920 : 1) * (draft ? 1 : mix(.88, 1, fade(t, 0, 3.8)))
  ctx.scale(scale, scale)
  artworks[scene](t, accent, draft)
  ctx.restore()
  const beat = t < 2.3 ? 0 : t < 4.9 ? 1 : 2
  const start = [0, 2.3, 4.9][beat]
  const entry = draft ? 1 : fade(t, start, .42)
  const next = [2.3, 4.9, 7.5][beat]
  const alpha = draft ? 1 : entry * (1 - fade(t, next - .22, .22))
  const titleY = tight ? (portrait ? 160 : 131) : 187
  const labelY = titleY + (1 - entry) * 14
  const maxWidth = tight ? width - margin * 2 : width * .41
  ctx.globalAlpha = alpha
  text(['01 / OPEN', '02 / FEATURE', '03 / CLOSE'][beat], margin, labelY - 35, 13, accent, { spacing: 2.1 })
  headline([project.headline, project.detail, project.closing][beat], margin, labelY, maxWidth, beat === 1 ? 54 : 73, paper)
  ctx.globalAlpha = 1
  const segmentWidth = Math.min(180, (width - margin * 2) / 3 - 12)
  for (let index = 0; index < 3; index++) {
    const x = margin + index * (segmentWidth + 8)
    path([[x, height - 56], [x + segmentWidth, height - 56]], '#647985', 2)
    if (index <= beat) {
      const fill = index < beat ? 1 : clamp((t - start) / (next - start))
      path([[x, height - 56], [x + segmentWidth * fill, height - 56]], accent, 2)
    }
  }
  if (!tight) text(`0${beat + 1} / 03`, width - margin - 65, height - 59, 13, paper, { spacing: 1.2 })
}

function display(seconds) {
  current = seconds
  time.value = String(seconds)
  byId('seconds').textContent = `${seconds.toFixed(2)} / ${duration} s`
  render(seconds)
}
function pause() {
  cancelAnimationFrame(frameId)
  playing = false
  byId('play').textContent = 'Play'
}
function play(from, finished = () => {}) {
  pause()
  playing = true
  byId('play').textContent = 'Pause'
  const start = performance.now() - from * 1000
  function tick(now) {
    display(Math.min(duration, (now - start) / 1000))
    if (current < duration) frameId = requestAnimationFrame(tick)
    else { pause(); finished() }
  }
  frameId = requestAnimationFrame(tick)
}
function setProject(value) {
  if (!value || !Object.hasOwn(scenes, value.scene) || !Object.hasOwn(formats, value.format)) throw Error('Invalid project scene or format.')
  const selected = { scene: value.scene, format: value.format }
  for (const key of fields) {
    const input = byId(key)
    const text = value[key]
    if (typeof text !== 'string' || !text.trim()) throw Error(`Missing project field: ${key}.`)
    if (input.type === 'color' && !/^#[a-f0-9]{6}$/i.test(text)) throw Error('Invalid project colour.')
    if (input.type === 'text' && text.length > input.maxLength) throw Error(`Project field is too long: ${key}.`)
    selected[key] = text
  }
  project = selected
  byId('preset').value = project.scene
  byId('format').value = project.format
  for (const key of fields) byId(key).value = project[key]
  display(0)
}
function save(blob, fileName) {
  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = fileName
  link.click()
  setTimeout(() => URL.revokeObjectURL(objectUrl), 2000)
}
function report(message) { byId('status').textContent = message }

byId('preset').addEventListener('change', (event) => {
  const scene = event.target.value
  pause()
  setProject({ scene, format: project.format, ...scenes[scene] })
})
byId('format').addEventListener('change', (event) => {
  project.format = event.target.value
  render(current)
})
for (const key of fields) byId(key).addEventListener('input', (event) => {
  project[key] = event.target.value.trim() || scenes[project.scene][key]
  render(current)
})
byId('draft').addEventListener('change', () => render(current))
time.addEventListener('input', () => { pause(); display(Number(time.value)) })
byId('play').addEventListener('click', () => playing ? pause() : play(current >= duration ? 0 : current))
byId('poster').addEventListener('click', () => canvas.toBlob((blob) => {
  if (blob) save(blob, 'launchmotion.png')
}, 'image/png'))
byId('save').addEventListener('click', () => save(new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' }), 'launchmotion.json'))
byId('load').addEventListener('change', async (event) => {
  const file = event.target.files[0]
  if (!file) return
  try {
    if (file.size > 16384) throw Error('Project file is too large.')
    pause()
    setProject(JSON.parse(await file.text()))
    report('Project opened.')
  } catch (error) { report(error.message || 'Could not open this project.') }
  finally { event.target.value = '' }
})
byId('record').addEventListener('click', () => {
  if (exporting) return
  const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8'].find((type) => window.MediaRecorder?.isTypeSupported(type))
  if (!mime || !canvas.captureStream) { report('Open this studio in Chromium to export WebM.'); return }
  const editing = [...document.querySelectorAll('select, input, button')]
  const oldDraft = byId('draft').checked
  let recorder, stream
  function release(message) {
    pause()
    stream?.getTracks().forEach((track) => track.stop())
    for (const control of editing) control.disabled = false
    exporting = false
    byId('draft').checked = oldDraft
    render(current)
    report(message)
  }
  try {
    exporting = true
    pause()
    editing.forEach((control) => { control.disabled = true })
    byId('draft').checked = false
    display(0)
    stream = canvas.captureStream(30)
    recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6_000_000 })
    const chunks = []
    recorder.addEventListener('dataavailable', (event) => { if (event.data.size) chunks.push(event.data) })
    recorder.addEventListener('stop', () => {
      if (!exporting) return
      if (chunks.length) save(new Blob(chunks, { type: 'video/webm' }), 'launchmotion.webm')
      release(chunks.length ? 'Film exported.' : 'Recording was empty. Try again.')
    })
    recorder.addEventListener('error', () => release('Could not record this browser session.'))
    recorder.start()
    report('Recording 7 seconds…')
    play(0, () => { if (recorder.state === 'recording') recorder.stop() })
  } catch { release('Could not start the WebM export.') }
})

setProject(project)
window.launchMotion = {
  show(scene, format = 'wide') { pause(); setProject({ scene, format, ...scenes[scene] }) },
  render,
  duration,
}
