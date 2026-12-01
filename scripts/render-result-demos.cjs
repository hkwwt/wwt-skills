const { chromium } = require('playwright')
const { execFileSync } = require('node:child_process')
const { mkdtemp, mkdir, readFile, rm, writeFile } = require('node:fs/promises')
const { tmpdir } = require('node:os')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { renderCharacterShowcases } = require('./render-character-showcases.cjs')

const skills = path.join(__dirname, '..', 'skills')
const width = 1280
const height = 720
const rate = 24
const vinylCast = ['sun', 'spark', 'butterfly', 'mushroom', 'diver', 'moon']
const vectorCast = [
  ['dot', '#edc764', 'plush', 'friendly', 'beret'],
  ['bunny', '#c6a6dc', 'satin', 'wink', 'bow'],
  ['cat', '#dc966d', 'ceramic', 'happy', 'glasses'],
  ['sprout', '#86ae8b', 'satin', 'sleepy', 'none'],
  ['cloud', '#9fbfdb', 'plush', 'friendly', 'headphones'],
  ['star', '#e5a7af', 'flat', 'happy', 'crown'],
]

function bytes(dataUrl) {
  return Buffer.from(dataUrl.split(',')[1], 'base64')
}

function encode(...args) {
  execFileSync('ffmpeg', ['-nostdin', '-y', '-v', 'error', ...args], { stdio: 'inherit' })
}

function framePath(dir, name, index) {
  return path.join(dir, `${name}-${String(index).padStart(4, '0')}.webp`)
}

async function film(dir, media, frames, inputRate, draw, name = 'results') {
  for (let index = 0; index < frames; index++) {
    const frame = await draw(index)
    await writeFile(framePath(dir, name, index), frame)
    if (!index) await writeFile(path.join(media, `${name}.webp`), frame)
  }
  encode('-framerate', String(inputRate), '-i', path.join(dir, `${name}-%04d.webp`),
    '-an', '-r', String(rate), '-c:v', 'libx264', '-preset', 'fast', '-crf', '19',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(media, `${name}.mp4`))
}

async function contactSheet(page, options) {
  return bytes(await page.evaluate(({ kind, view, phase = 0 }) => {
    const sheet = document.createElement('canvas')
    sheet.width = 1280
    sheet.height = 720
    const ctx = sheet.getContext('2d')
    const cellWidth = sheet.width / 3
    const cellHeight = sheet.height / 2
    const tints = ['#f6dfae', '#e6d9ec', '#f7d6be', '#d9e8ce', '#cddfe8', '#efd7db']
    const papers = ['#a54932', '#413c63', '#d8a24f', '#365b53', '#45738e', '#97566e']
    const wave = (delay) => Math.sin(phase * Math.PI * 2 + delay) - Math.sin(delay)
    for (const [index, item] of window.demoCast.entries()) {
      const left = Math.round(index % 3 * cellWidth)
      const top = Math.floor(index / 3) * cellHeight
      const middleX = left + cellWidth / 2
      const middleY = top + cellHeight / 2
      ctx.save()
      ctx.beginPath()
      ctx.rect(left, top, Math.ceil(cellWidth), cellHeight)
      ctx.clip()
      ctx.fillStyle = tints[index]
      if (view === 'cards') ctx.fillStyle = papers[index]
      ctx.fillRect(left, top, Math.ceil(cellWidth), cellHeight)
      ctx.translate(middleX, middleY)
      let size = 334
      if (view === 'cards') {
        ctx.rotate((index % 2 ? 1 : -1) * .055 + wave(index) * .012)
        ctx.shadowColor = '#10182055'
        ctx.shadowBlur = 15
        ctx.shadowOffsetY = 6
        ctx.fillStyle = '#fff9e9'
        ctx.fillRect(-143, -151, 286, 298)
        ctx.shadowColor = 'transparent'
        size = 285
      } else if (view === 'badges') {
        ctx.fillStyle = '#fff9eb'
        ctx.fillRect(-cellWidth, -cellHeight, 2 * cellWidth, 2 * cellHeight)
        const radius = 145 + 3 * wave(index * .3)
        ctx.beginPath()
        ctx.arc(0, 0, radius + 5, 0, 2 * Math.PI)
        ctx.fillStyle = '#ffffff'
        ctx.fill()
        ctx.beginPath()
        ctx.arc(0, 0, radius, 0, 2 * Math.PI)
        ctx.clip()
        ctx.fillStyle = tints[index]
        ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius)
        size = radius * 2
      }
      if (kind === 'toy') {
        const yaw = -13 + 360 * phase
        item.renderer.paint(yaw, 8)
        ctx.save()
        ctx.scale(1, .12)
        const shadow = ctx.createRadialGradient(0, size * 2.35, 0, 0, size * 2.35, size * .31)
        shadow.addColorStop(0, '#342b283d')
        shadow.addColorStop(1, '#342b2800')
        ctx.fillStyle = shadow
        ctx.fillRect(-size, size * 1.9, size * 2, size)
        ctx.restore()
      } else {
        size *= 1.15
        ctx.rotate(.035 * wave(index * .25))
      }
      ctx.drawImage(item.image, -size / 2, -size / 2, size, size)
      ctx.restore()
    }
    return sheet.toDataURL('image/webp', .94)
  }, options))
}

async function prepareImages(page, urls) {
  await page.evaluate(async (data) => {
    window.demoCast = await Promise.all(data.map(async (url) => {
      const image = new Image()
      image.src = url
      await image.decode()
      return { image }
    }))
  }, urls)
}

async function saveShowcases(page, media, kind, artwork) {
  const showcases = [...(await renderCharacterShowcases(page, kind, artwork))]
  for (const [name, still] of showcases) await writeFile(path.join(media, `${name}.webp`), still)
  return showcases.map(([, still]) => still)
}

async function toys(page, dir, media) {
  await page.evaluate(() => {
    const presets = [...document.querySelectorAll('.character-presets button')].map(button => button.dataset)
    if (new Set(presets.map(preset => preset.form)).size !== 6 || presets.length !== 6 ||
        presets.some(preset => !['plush', 'shag'].includes(preset.finish)))
      throw new Error('The demo needs six distinct studio presets with visible fibre coats.')
    window.demoCast = presets.map(preset => {
      const image = document.createElement('canvas')
      image.width = image.height = 432
      const renderer = new ToyRenderer(image)
      return { renderer, image, preset }
    })
  })
  const turnFrames = 96
  const inputRate = 16
  for (const name of ['before', 'after']) {
    await page.evaluate((side) => {
      for (const { renderer, preset } of window.demoCast) {
        renderer.build(side === 'before' ? { ...preset, finish: 'clay', accessory: 'none' } : preset)
      }
    }, name)
    await film(dir, media, turnFrames, inputRate,
      (index) => contactSheet(page, { kind: 'toy', view: 'portraits', phase: index / turnFrames }), name)
  }
  const artwork = await page.evaluate(() => {
    function exportAngle({ renderer, image }, yaw, pitch) {
      renderer.paint(yaw, pitch)
      return image.toDataURL('image/png')
    }
    const bear = window.demoCast.find(({ preset }) => preset.form === 'bear')
    return {
      fronts: window.demoCast.map((item) => exportAngle(item, -13, 8)),
      bearProfile: exportAngle(bear, 75, 6),
      bearTurn: exportAngle(bear, -33, 7),
    }
  })
  const showcases = await saveShowcases(page, media, 'plush', artwork)
  const hold = inputRate * 2
  await film(dir, media, turnFrames + hold * showcases.length, inputRate, (index) =>
    index < turnFrames ? readFile(framePath(dir, 'after', index)) : showcases[Math.floor((index - turnFrames) / hold)])
  await page.getByRole('button', { name: 'Clover', exact: true }).click()
  const sprout = await page.evaluate(() => {
    const portrait = document.createElement('canvas')
    const ground = document.querySelector('#ground')
    portrait.width = ground.width
    portrait.height = ground.height
    const context = portrait.getContext('2d')
    context.drawImage(ground, 0, 0)
    context.drawImage(document.querySelector('#canvas'), 0, 0)
    return portrait.toDataURL('image/webp', 0.94)
  })
  await writeFile(path.join(media, 'mint-sprout.webp'), bytes(sprout))
}

async function mascots(page, dir, media) {
  async function capture(mode) {
    const portraits = []
    for (const form of vinylCast) {
      await page.selectOption('#form', form)
      await page.selectOption('#finish', mode)
      await page.waitForFunction((view) => document.querySelector('#art').dataset.view === view, `${form}-${mode}`)
      portraits.push(await page.locator('#art').evaluate((canvas) => canvas.toDataURL('image/webp', 0.98)))
    }
    return portraits
  }
  async function lineup(portraits) {
    return bytes(await page.evaluate(async (sources) => {
      const sheet = document.createElement('canvas')
      sheet.width = 1280
      sheet.height = 720
      const context = sheet.getContext('2d')
      const portraits = await Promise.all(sources.map(async (source) => {
        const image = new Image()
        image.src = source
        await image.decode()
        return image
      }))
      for (const [index, image] of portraits.entries()) {
        const column = index % 3
        const left = Math.round(column * sheet.width / 3)
        const right = Math.round((column + 1) * sheet.width / 3)
        const top = Math.floor(index / 3) * 360
        const inset = Math.round(image.width * 0.015)
        const interior = image.width - inset * 2
        const paintedWidth = Math.round(interior * 360 / image.height)
        const start = left + Math.floor((right - left - paintedWidth) / 2)
        const end = start + paintedWidth
        context.drawImage(image, inset, 0, 1, image.height, left, top, start - left, 360)
        context.drawImage(image, inset, 0, interior, image.height, start, top, paintedWidth, 360)
        context.drawImage(image, inset + interior - 1, 0, 1, image.height, end, top, right - end, 360)
      }
      return sheet.toDataURL('image/webp', 0.94)
    }, portraits))
  }
  const flat = await lineup(await capture('flat'))
  const vinyl = await capture('vinyl')
  const finished = await lineup(vinyl)
  await writeFile(path.join(media, 'flat-set.webp'), flat)
  await writeFile(path.join(media, 'vinyl-set.webp'), finished)
  const showcases = await saveShowcases(page, media, 'mascot', { fronts: vinyl })
  const shots = [finished, ...showcases]
  await film(dir, media, shots.length, '4/9', (index) => shots[index])
}

async function vectors(page, dir, media) {
  async function exportCharacter([form, colour, finish, expression, accessory]) {
    await page.evaluate((config) => {
      for (const [key, value] of Object.entries(config)) {
        if (key === 'colour') {
          const control = document.querySelector('#custom-colour')
          control.value = value
          control.dispatchEvent(new Event('input', { bubbles: true }))
        } else document.querySelector(`[data-${key}="${value}"]`).click()
      }
    }, { form, colour, finish, expression, accessory })
    const result = page.waitForEvent('download')
    await page.click('#download-png')
    const file = await (await result).path()
    return `data:image/png;base64,${(await readFile(file)).toString('base64')}`
  }
  const portraits = []
  for (const character of vectorCast) portraits.push(await exportCharacter(character))
  const plain = await exportCharacter(['dot', '#edc764', 'flat', 'friendly', 'none'])
  for (const [name, url] of [['before', plain], ['after', portraits[0]]]) {
    const frame = await page.evaluate(async (source) => {
      const character = new Image()
      character.src = source
      await character.decode()
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 1024
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#f4e9d8'
      ctx.fillRect(0, 0, 1024, 1024)
      ctx.drawImage(character, 0, 0)
      return canvas.toDataURL('image/webp', .94)
    }, url)
    await writeFile(path.join(media, `${name}.webp`), bytes(frame))
  }
  await prepareImages(page, portraits)
  const draw = (view, phase = 0) => contactSheet(page, { kind: 'vector', view, phase })
  await writeFile(path.join(media, 'profile-icons.webp'), await draw('badges'))
  await writeFile(path.join(media, 'character-prints.webp'), await draw('cards'))
  const views = ['portraits', 'badges', 'cards']
  await film(dir, media, 108, 15, (index) => draw(views[Math.floor(index / 36)], (index % 36) / 36))
}

async function titles(page, dir, media) {
  const editions = [
    ['START SMALL', 'Make the first shot count.', 'paper'],
    ['READ THE TRAIL', 'Choose a line before you move.', 'field'],
    ['INTO THE BLUE', 'Last light on the coast.', 'blue'],
  ]
  await page.evaluate(() => ready)
  await film(dir, media, 3 * 60, rate, async (index) => {
    return bytes(await page.evaluate(({ edition, frame }) => {
      const [title, support, palette] = edition
      Object.assign(config, { title, support, palette })
      renderAt(.72 + frame / 24)
      return canvas.toDataURL('image/webp', .93)
    }, { edition: editions[Math.floor(index / 60)], frame: index % 60 }))
  })
}

async function decks(page, dir, media) {
  await page.addStyleTag({ content: '.deck{width:1280px!important;max-width:none!important}main{display:block!important;padding:0!important}' })
  const pages = [
    [0], [2],
    [0, { title: 'A closer look\nat the canopy.', body: 'Make a field guide from three leaf studies.', photos: ['fern'], caption: 'Field guide', audience: 'A small-group nature journal.', takeaway: 'Look for one repeating shape.', items: ['Look', 'Sketch', 'Compare'] }],
    [3, { title: 'Map a leaf\nby its veins.', body: 'Follow one branching line from the stem to its tip.', photos: ['fern', 'notebook'], caption: 'Observation study' }],
    [4, { title: 'Build a field kit.', body: 'Four things for a workshop in the open air.', items: ['Pocket notebook', 'Soft pencil', 'Hand lens', 'Route card'] }],
    [6],
  ]
  await film(dir, media, pages.length, '2/3', async (index) => {
    await page.evaluate(([slide, changes]) => {
      current = slide
      if (changes) Object.assign(deck.slides[slide], changes)
      render()
    }, pages[index])
    const slide = page.locator('#slides .slide')
    await slide.locator('img').evaluateAll((images) => Promise.all(images.map((image) => image.decode())))
    const png = await slide.screenshot()
    const source = `data:image/png;base64,${png.toString('base64')}`
    const frame = bytes(await page.evaluate(async (url) => {
      const image = new Image()
      image.src = url
      await image.decode()
      const output = document.createElement('canvas')
      output.width = 1280
      output.height = 720
      output.getContext('2d').drawImage(image, 0, 0, 1280, 720)
      return output.toDataURL('image/webp', .94)
    }, source))
    if (index === 2) await writeFile(path.join(media, 'canopy-guide.webp'), frame)
    return frame
  })
}

const renderers = {
  'bs-dot-avatar-maker': toys,
  'bs-grokbot-avatar': mascots,
  'wwt-avatar-maker': vectors,
  'bs-creatormotion-type-title-takeover': titles,
  'bs-field-notes-deck': decks,
}

async function main() {
  const selected = process.argv.slice(2)
  const browser = await chromium.launch({
    channel: process.env.PLAYWRIGHT_CHROMIUM_CHANNEL || undefined,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  })
  try {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 })
    for (const slug of selected.length ? selected : Object.keys(renderers)) {
      const render = renderers[slug]
      if (!render) throw new Error(`Unknown Skill: ${slug}`)
      const media = path.join(skills, slug, 'media')
      const dir = await mkdtemp(path.join(tmpdir(), 'skill-frames-'))
      const page = await context.newPage()
      try {
        await mkdir(media, { recursive: true })
        const file = render === vectors ? 'maker.html' : 'studio.html'
        await page.goto(pathToFileURL(path.join(skills, slug, file)).href)
        await render(page, dir, media)
        console.log(`${slug}: ${path.join(media, 'results.mp4')}`)
      } finally {
        await page.close()
        await rm(dir, { recursive: true, force: true })
      }
    }
  } finally {
    await browser.close()
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1 })
