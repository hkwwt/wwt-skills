(() => {
  'use strict'

  const engine = globalThis.HalftonePrint
  const byId = (id) => document.getElementById(id)
  const form = byId('settings')
  const before = byId('before')
  const after = byId('after')
  const save = byId('save')
  const chooser = byId('imageInput')
  const workbench = byId('workbench')
  const status = byId('status')
  const assets = JSON.parse(byId('studio-assets').textContent)
  const copy = {
    en: {
      intro: 'Turn a photograph into a two-colour print.', open: 'Open image', save: 'Export PNG',
      pattern: 'Pattern', rings: 'Rings', dots: 'Dots', lines: 'Lines', size: 'Screen size',
      contrast: 'Contrast', angle: 'Angle', centerX: 'Centre X', centerY: 'Centre Y',
      texture: 'Edge texture', ink: 'Ink colour', paper: 'Paper colour', transparent: 'Transparent paper',
      before: 'Before', after: 'After', beforeAlt: 'Source image', afterAlt: 'Halftone preview',
      sample: 'Load sample', sampleTitle: 'Apollo 11 footprint', credits: 'Sample photo from the NASA Apollo 11 archive.',
      loading: 'Opening image…', invalid: 'Choose a PNG, JPEG or WebP file under 40 MB.',
      error: 'The browser could not open this image.', exported: 'PNG exported.', exportError: 'The browser could not export a PNG.',
    },
    zh: {
      intro: '把相片轉成雙色印刷風格。', open: '開啟圖片', save: '匯出 PNG',
      pattern: '網紋', rings: '同心圓', dots: '網點', lines: '平行線', size: '網紋大小',
      contrast: '對比', angle: '角度', centerX: '圓心 X', centerY: '圓心 Y',
      texture: '邊緣質感', ink: '油墨顏色', paper: '紙張顏色', transparent: '透明紙底',
      before: '原圖', after: '效果', beforeAlt: '原始圖片', afterAlt: '半色調預覽',
      sample: '載入範例', sampleTitle: '阿波羅 11 號月球腳印', credits: '範例相片來自 NASA 阿波羅 11 號檔案。',
      loading: '正在開啟圖片…', invalid: '請選擇小於 40 MB 的 PNG、JPEG 或 WebP。',
      error: '瀏覽器無法開啟這張圖片。', exported: '已匯出 PNG。', exportError: '瀏覽器無法匯出 PNG。',
    },
  }
  const units = { angle: '°', centerX: '%', centerY: '%', contrast: '%', texture: '%' }
  const toTranslate = document.querySelectorAll('[data-copy]')
  const toMeasure = form.querySelectorAll('[data-value]')
  let locale = (navigator.language || '').startsWith('zh') ? 'zh' : 'en'
  let currentImage
  let preview
  let currentName = ''
  let isSample = false
  let statusKey = 'loading'
  let sourcePending = false
  let exportPending = false
  let imageRequest = 0
  let frame = 0

  const text = (key) => copy[locale][key]

  function report(key) {
    statusKey = key
    const title = isSample ? text('sampleTitle') : currentName
    status.textContent = key ? text(key) : `${title} · ${currentImage.naturalWidth} × ${currentImage.naturalHeight}`
  }

  function setLanguage() {
    const localeButton = byId('locale')
    document.documentElement.lang = locale === 'zh' ? 'zh-Hant' : 'en'
    localeButton.textContent = locale === 'zh' ? 'EN' : '繁中'
    localeButton.lang = locale === 'zh' ? 'en' : 'zh-Hant'
    localeButton.setAttribute('aria-label', locale === 'zh' ? 'English' : '繁體中文')
    for (const item of toTranslate) item.textContent = text(item.dataset.copy)
    before.setAttribute('aria-label', text('beforeAlt'))
    after.setAttribute('aria-label', text('afterAlt'))
    report(statusKey)
  }

  function settings() {
    const controls = form.elements
    return {
      pattern: controls.pattern.value, size: Number(controls.size.value),
      contrast: Number(controls.contrast.value), angle: Number(controls.angle.value),
      centerX: Number(controls.centerX.value), centerY: Number(controls.centerY.value),
      texture: Number(controls.texture.value), ink: controls.ink.value,
      paper: controls.paper.value, transparent: controls.transparent.checked,
    }
  }

  function syncExportButton() {
    save.disabled = !currentImage || sourcePending || exportPending
  }

  function refreshPreview() {
    const options = settings()
    const rings = options.pattern === 'rings'
    byId('angleField').hidden = rings
    byId('centerXField').hidden = !rings
    byId('centerYField').hidden = !rings
    form.elements.paper.disabled = options.transparent
    after.dataset.transparent = String(options.transparent)
    for (const output of toMeasure) {
      const name = output.dataset.value
      output.value = `${options[name]}${units[name] || ''}`
    }
    if (!preview) return
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => engine.paint(preview, after, options))
  }

  async function openImage(url, name, sample = false) {
    const request = ++imageRequest
    const image = new Image()
    sourcePending = true
    syncExportButton()
    report('loading')
    try {
      image.src = url
      await image.decode()
      if (request !== imageRequest) return
      preview = engine.drawSource(image, before, 980)
      currentImage = image
      currentName = name
      isSample = sample
      refreshPreview()
      report('')
    } catch {
      if (request === imageRequest) report('error')
    } finally {
      if (!sample) URL.revokeObjectURL(url)
      if (request === imageRequest) {
        sourcePending = false
        syncExportButton()
      }
    }
  }

  function loadSample() {
    return openImage(assets.footprint, 'apollo-11-footprint', true)
  }

  function importFile(file) {
    if (!file) return
    const allowed = file.type ? /^(image\/png|image\/jpeg|image\/webp)$/.test(file.type) : /\.(png|jpe?g|webp)$/i.test(file.name)
    if (!allowed || file.size > 40 * 1024 * 1024) {
      report('invalid')
      return
    }
    void openImage(URL.createObjectURL(file), file.name)
  }

  async function exportImage() {
    const image = currentImage
    if (!image || sourcePending || exportPending) return
    exportPending = true
    syncExportButton()
    const options = settings()
    const name = currentName.replace(/\.[a-z0-9]+$/i, '')
    try {
      const canvas = document.createElement('canvas')
      const source = engine.drawSource(image, canvas, 3200)
      engine.paint(source, canvas, options)
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
      if (!blob) throw Error('The browser returned an empty export')
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `${name}-${options.pattern}.png`
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(link.href), 3000)
      if (currentImage === image && !sourcePending) report('exported')
    } catch {
      if (currentImage === image && !sourcePending) report('exportError')
    } finally {
      exportPending = false
      syncExportButton()
    }
  }

  form.addEventListener('submit', (event) => event.preventDefault())
  form.addEventListener('input', refreshPreview)
  byId('locale').addEventListener('click', () => {
    locale = locale === 'en' ? 'zh' : 'en'
    setLanguage()
  })
  byId('open').addEventListener('click', () => chooser.click())
  chooser.addEventListener('change', () => {
    importFile(chooser.files[0])
    chooser.value = ''
  })
  byId('sample').addEventListener('click', loadSample)
  save.addEventListener('click', exportImage)
  workbench.addEventListener('dragover', (event) => {
    if (!event.dataTransfer.types.includes('Files')) return
    event.preventDefault()
    workbench.classList.add('drop-target')
  })
  workbench.addEventListener('dragleave', (event) => {
    if (!workbench.contains(event.relatedTarget)) workbench.classList.remove('drop-target')
  })
  workbench.addEventListener('drop', (event) => {
    if (!event.dataTransfer.types.includes('Files')) return
    event.preventDefault()
    workbench.classList.remove('drop-target')
    importFile(event.dataTransfer.files[0])
  })
  setLanguage()
  refreshPreview()
  void loadSample()
})()
