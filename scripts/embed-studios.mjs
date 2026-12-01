import { readFile, readdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills')
const check = process.argv.includes('--check')
const selected = process.argv.slice(2).find((arg) => !arg.startsWith('--'))
for (const slug of await readdir(root)) {
  if (selected && slug !== selected) continue
  const directory = join(root, slug)
  const file = join(directory, 'studio.html')
  const previous = await readFile(file, 'utf8').catch((error) => {
    if (error.code === 'ENOENT') return ''
    throw error
  })
  if (!previous) continue
  let html = previous
  for (const match of previous.matchAll(/<style data-embed="([\w./-]+)">[\s\S]*?<\/style>/g)) {
    const css = await readFile(join(directory, match[1]), 'utf8')
    html = html.replace(match[0], () => `<style data-embed="${match[1]}">\n${css}</style>`)
  }
  for (const match of previous.matchAll(/<script data-embed="([\w./-]+)">[\s\S]*?<\/script>/g)) {
    const source = await readFile(join(directory, match[1]), 'utf8')
    if (/<\/script/i.test(source)) throw Error(`Invalid inline script in ${match[1]}`)
    html = html.replace(match[0], () => `<script data-embed="${match[1]}">\n${source}</script>`)
  }
  if (html.includes('id="studio-assets"')) {
    const assets = {}
    for (const name of (await readdir(join(directory, 'art'))).sort()) {
      const mime = name.endsWith('.webp') ? 'image/webp' : name.endsWith('.ttf') ? 'font/ttf' : ''
      if (!mime) continue
      const bytes = await readFile(join(directory, 'art', name))
      assets[name.replace(/\.[^.]+$/, '')] = `data:${mime};base64,${bytes.toString('base64')}`
    }
    html = html.replace(
      /(<script type="application\/json" id="studio-assets">)[\s\S]*?(<\/script>)/,
      (_, start, end) => start + JSON.stringify(assets) + end,
    )
  }
  if (html === previous) continue
  if (check) throw Error(`Rebuild ${slug} with node scripts/embed-studios.mjs`)
  await writeFile(file, html)
}
