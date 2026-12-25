import { readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const samplesDir = path.join(root, 'public', 'samples')
const instruments = {
  guitar: 6,
  bass: 4,
}
const audioExtensions = new Set(['.wav', '.mp3', '.ogg', '.webm'])

async function listFiles(dir) {
  try {
    return await readdir(dir, { withFileTypes: true })
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') {
      return []
    }
    throw error
  }
}

const files = {}

for (const [instrument, stringCount] of Object.entries(instruments)) {
  for (let stringNumber = 1; stringNumber <= stringCount; stringNumber += 1) {
    const folder = path.join(samplesDir, instrument, `string-${stringNumber}`)
    const entries = await listFiles(folder)
    const stringIndex = stringCount - stringNumber
    for (const entry of entries) {
      if (!entry.isFile()) {
        continue
      }
      const extension = path.extname(entry.name).toLowerCase()
      const midiName = path.basename(entry.name, extension)
      if (!audioExtensions.has(extension) || !/^\d{3}$/.test(midiName)) {
        continue
      }
      const midi = Number(midiName)
      files[`${instrument}:${stringIndex}:${midi}`] =
        `${instrument}/string-${stringNumber}/${entry.name}`
    }
  }
}

const manifest = {
  version: 1,
  files: Object.fromEntries(Object.entries(files).sort(([left], [right]) => left.localeCompare(right))),
}

await writeFile(
  path.join(samplesDir, 'manifest.json'),
  `${JSON.stringify(manifest, null, 2)}\n`,
)

console.log(`Indexed ${Object.keys(files).length} sample(s).`)
