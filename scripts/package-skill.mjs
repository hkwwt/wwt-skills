import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const [slug, destination] = process.argv.slice(2)
assert.match(slug ?? '', /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
assert(destination, 'Provide a directory for the release assets.')
const output = resolve(destination)
mkdirSync(output, { recursive: true })
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' })
const metadataPath = `website/${slug}.json`
const hasWebsite = Boolean(git('ls-tree', 'HEAD', '--', metadataPath))
const website = hasWebsite ? JSON.parse(git('show', `HEAD:${metadataPath}`)) : undefined
const prompt = website?.skill?.kind === 'prompt'
const manifest = { slug, version: '' }

if (prompt) {
  manifest.version = website.skill.version
  manifest.kind = 'prompt'
} else {
  const source = `skills/${slug}`
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(git('show', `HEAD:${source}/SKILL.md`))?.[1]
  assert(frontmatter, 'SKILL.md requires YAML frontmatter.')
  const name = /^name: *['"]?([a-z0-9-]+)['"]?\r?$/m.exec(frontmatter)?.[1]
  assert.equal(name, slug, 'The Skill name must match its directory.')
  const metadata = /^metadata: *\r?\n((?: {2}[^\r\n]*\r?\n?)*)/m.exec(frontmatter)?.[1] ?? ''
  const canonicalVersion = /^ {2}version: *['"]?(\d+\.\d+\.\d+)['"]? *\r?$/m.exec(metadata)?.[1]
  const legacyVersion = /^version: *['"]?(\d+\.\d+\.\d+)['"]? *\r?$/m.exec(frontmatter)?.[1]
  assert(!canonicalVersion || !legacyVersion || canonicalVersion === legacyVersion, 'Conflicting Skill versions.')
  manifest.version = canonicalVersion ?? legacyVersion
  const files = git('ls-tree', '-rz', 'HEAD', '--', `${source}/`).split('\0').filter(Boolean)
  assert(files.length <= 2000, 'The package has too many files.')
  for (const file of files) {
    const [, path] = file.split('\t')
    assert(/^100(644|755) blob /.test(file) && /^[\w./-]+$/.test(path), `Unsupported package path: ${path}`)
  }
  assert(files.some((file) => /\/LICEN[CS]E(?:\.[\w-]+)?$/i.test(file)), 'Include a licence in the Skill directory.')
  const zip = join(output, `${slug}.zip`)
  git('archive', '--format=zip', `--output=${zip}`, `--prefix=${slug}/`, `HEAD:${source}`)
  const archive = readFileSync(zip)
  const entries = execFileSync('zipinfo', ['-1', zip], { encoding: 'utf8' }).trimEnd().split('\n')
  const zipStats = execFileSync('zipinfo', ['-t', zip], { encoding: 'utf8' })
  const summary = /^\d+ files?, (\d+) bytes/.exec(zipStats)
  assert(summary, 'Could not read ZIP file counts.')
  assert(entries.length <= 2000, 'The ZIP has too many entries.')
  const fileCount = entries.filter((entry) => !entry.endsWith('/')).length
  assert.equal(fileCount, files.length, 'The ZIP must contain every checked-in Skill file.')
  manifest.archive = {
    sha256: createHash('sha256').update(archive).digest('hex'),
    bytes: archive.length,
    fileCount,
    unpackedBytes: Number(summary[1]),
  }
  assert(manifest.archive.bytes <= 100_000_000 && manifest.archive.unpackedBytes <= 200_000_000, 'The package is too large.')
}

assert.match(manifest.version ?? '', /^\d+\.\d+\.\d+$/, 'Set a numeric major.minor.patch version.')
if (website) {
  assert.equal(website.skill?.slug, slug, 'The website listing slug must match the Skill.')
  assert.equal(website.skill?.version, manifest.version, 'The website listing version must match the release.')
  const { title, storefrontCopy, origin, videoUrl, thumbnail, comparison } = website.skill
  if (origin === 'wwt') {
    for (const name of [title, storefrontCopy?.[title]].filter(Boolean))
      assert(!/^WWT\s/i.test(name), 'Use the product name as the display title in both languages.')
    if (!prompt || comparison || videoUrl || website.skill.images?.length) {
      assert(videoUrl?.trim() && thumbnail?.trim(), 'Include a finished-output video and its poster.')
      assert(videoUrl !== comparison?.before?.videoUrl, 'Use the finished-output film for the thumbnail.')
      assert(thumbnail !== comparison?.before?.imageUrl, 'Use a finished frame as the video poster.')
      for (const asset of [videoUrl, thumbnail]) {
        if (asset.startsWith('files/')) git('cat-file', '-e', `HEAD:skills/${slug}/${asset.slice(6)}`)
      }
    }
  }
  writeFileSync(join(output, 'website.json'), `${JSON.stringify(website, null, 2)}\n`)
}
writeFileSync(join(output, 'wwt-release.json'), `${JSON.stringify(manifest, null, 2)}\n`)
const tag = `${slug}-v${manifest.version}`
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `tag=${tag}\n`)
console.log(`Packaged ${tag}.`)
