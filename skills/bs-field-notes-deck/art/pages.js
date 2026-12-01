const fieldLayouts = ['cover', 'practice', 'route', 'field', 'kit', 'reflect', 'closing']
const fieldExample = {
  title: 'Field Notes',
  slides: [
    {
      layout: 'cover',
      title: 'Follow the blue sky.\nBring back a question.',
      body: 'Ride to the fork.\nChoose one thing to notice on the way.',
      photos: ['coast-ride'],
      items: ['Explore', 'Practice', 'Reflect'],
      caption: 'A coastal observation ride',
      audience: 'A morning outdoors for riders and curious beginners.',
      takeaway: 'Bring a notebook and a pencil.',
      notes: 'National Park Foundation concept workshop. Choose a route appropriate to the group.',
    },
    {
      layout: 'practice',
      title: 'Leave room\nto notice\nwhat changes.',
      body: 'Begin at a pace that lets you hear each other.\nStart with an easy turn. Ask each person to choose one detail before comparing notes.',
      photos: ['coast-ride', 'fern'],
      caption: 'Look closer',
      notes: 'Invite one observation per person.',
    },
    {
      layout: 'route',
      title: 'Three stops,\none shared morning.',
      body: 'Warm up at the coast.\nStop at the fork.\nCompare two notes.',
      photos: ['coast', 'trail-junction'],
      items: ['Warm up', 'Stop at the fork', 'Compare notes'],
      notes: 'The stops describe this fictional route only.',
    },
    {
      layout: 'field',
      title: 'Read the trail\nbefore\nyou turn.',
      body: 'At the fork, match one visible feature to the map.\nWhat can you see from here?',
      photos: ['trail-junction', 'notebook'],
      caption: 'The map check',
      notes: 'Ask the group to point out the feature before moving on.',
    },
    {
      layout: 'kit',
      title: 'Pack light.\nLook closely.',
      body: 'Keep the map and notebook within reach at each stop.',
      photos: ['notebook'],
      items: ['Bring water', 'Take a notebook', 'Keep the map handy', 'Check in often'],
      notes: 'Adjust the kit for local conditions and accessibility.',
    },
    {
      layout: 'reflect',
      title: 'Put two notes\nside by side.',
      body: 'Share the detail you noticed first.\nAsk what a second observer saw.',
      photos: ['trail-junction', 'fern'],
      caption: 'Two views of one stop',
      notes: 'Preserve differences between the accounts.',
    },
    {
      layout: 'closing',
      title: 'One morning.\nTwo ways of seeing.',
      body: 'Choose the next place you want to observe.',
      items: ['Explore', 'Practice', 'Reflect'],
      notes: 'Write down a follow-up question and return to it.',
    },
  ],
}

function editorialPage(item, index, deck, stock) {
  const element = (tag, className, text) => {
    const node = document.createElement(tag)
    node.className = className
    if (text) node.textContent = text
    return node
  }
  const layout = item.layout || fieldLayouts[index % fieldLayouts.length]
  const slide = element('section', `slide field-page layout-${layout}`)
  slide.setAttribute('aria-label', `Slide ${index + 1}: ${item.title}`)
  const body = item.body
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  const items = item.items?.length ? item.items : body.slice(0, 4)
  const defaults = {
    cover: ['coast-ride'],
    practice: ['coast-ride', 'fern'],
    route: ['coast', 'trail-junction'],
    field: ['trail-junction', 'notebook'],
    kit: ['notebook'],
    reflect: ['trail-junction', 'fern'],
    closing: [],
  }
  const photos = item.photos?.length ? item.photos : defaults[layout]
  function photo(slot, className) {
    const image = element('img', className)
    const key = photos[slot] || defaults[layout][slot] || photos[0]
    image.src = stock[key] || key
    image.alt = item.photoAlts?.[slot] || ''
    image.draggable = false
    return image
  }
  const title = element('h2', 'editorial-title', item.title)
  const copy = element('p', 'editorial-copy', item.body)
  const folio = element('footer', 'page-folio')
  folio.append(
    element('span', '', deck.title),
    element('span', '', `${String(index + 1).padStart(2, '0')} / ${String(deck.slides.length).padStart(2, '0')}`),
  )
  if (layout === 'cover') {
    const surface = element('div', 'cover-surface')
    surface.append(photo(0, 'bleed'), element('div', 'cover-shade'), element('div', 'notch', deck.title))
    const tabs = element('div', 'cover-tabs')
    if (item.items) for (const tag of item.items.slice(0, 3)) tabs.append(element('span', '', tag))
    const glass = element('div', 'glass')
    glass.append(element('strong', '', body[0]), element('p', '', body.slice(1).join(' ')))
    surface.append(tabs, title, glass)
    if (item.audience) surface.append(element('p', 'ride-audience', item.audience))
    if (item.takeaway) {
      glass.classList.add('with-takeaway')
      surface.append(element('p', 'gear-note', item.takeaway))
    }
    if (item.caption) surface.append(element('div', 'field-label', item.caption))
    slide.append(surface)
  } else if (layout === 'practice') {
    const panel = element('div', 'practice-panel')
    panel.append(photo(0, 'practice-photo'), element('h3', '', body[0] || item.title))
    slide.append(panel, title, photo(1, 'small-plate'), element('p', 'practice-copy', body.slice(1).join(' ')), folio)
  } else if (layout === 'route') {
    const images = element('div', 'paired-plates')
    images.append(photo(0, ''), photo(1, ''))
    const stops = element('div', 'route-stops')
    items
      .slice(0, 3)
      .forEach((value, number) => stops.append(element('p', '', `${String(number + 1).padStart(2, '0')}  /  ${value}`)))
    slide.append(title, images, stops, folio)
  } else if (layout === 'field') {
    const mount = element('div', 'mounted-plate')
    mount.append(photo(0, ''))
    slide.append(mount, title, copy, photo(1, 'detail-plate'), folio)
  } else if (layout === 'kit') {
    const cards = element('div', 'kit-cards')
    items.slice(0, 4).forEach((value, number) => {
      const card = element('div', 'kit-card')
      const icon = element('span', 'card-mark', ['◌', '▤', '⌖', '☼'][number])
      icon.setAttribute('aria-hidden', 'true')
      card.append(icon, element('strong', '', value))
      cards.append(card)
    })
    slide.append(title, copy, photo(0, 'kit-plate'), cards, folio)
  } else if (layout === 'reflect') {
    slide.append(title, copy, photo(0, 'reflect-wide'), photo(1, 'reflect-small'), folio)
    if (item.caption) slide.append(element('p', 'picture-caption', item.caption))
  } else {
    const slab = element('div', 'closing-slab')
    const headline = element('h2', 'closing-words')
    item.title.split('\n').forEach((line) => headline.append(element('span', '', line)))
    const steps = element('div', 'closing-notes')
    items
      .slice(0, 4)
      .forEach((value, number) => steps.append(element('p', '', `${String(number + 1).padStart(2, '0')}   ${value}`)))
    slab.append(element('div', 'closing-name', deck.title), headline, steps, copy)
    slide.append(slab, folio)
  }
  return slide
}
