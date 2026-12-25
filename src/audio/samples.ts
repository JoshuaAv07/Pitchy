import { INSTRUMENT_STRING_COUNT, type InstrumentId } from '../music/tunings.ts'
import type { PlayNoteRequest, SampleManifest } from './types.ts'

export const SAMPLE_ROOT = '/samples'
export const SAMPLE_MANIFEST_URL = `${SAMPLE_ROOT}/manifest.json`

const bufferCache = new Map<string, AudioBuffer>()
const missingKeys = new Set<string>()
let manifestPromise: Promise<SampleManifest> | null = null

export function musicianStringNumber(
  instrument: InstrumentId,
  stringIndex: number,
): number {
  return INSTRUMENT_STRING_COUNT[instrument] - stringIndex
}

export function sampleKey(
  instrument: InstrumentId,
  stringIndex: number,
  midi: number,
): string {
  return `${instrument}:${stringIndex}:${midi}`
}

export function sampleFilePath(
  instrument: InstrumentId,
  stringIndex: number,
  midi: number,
  extension = 'wav',
): string {
  const stringNumber = musicianStringNumber(instrument, stringIndex)
  const midiName = String(midi).padStart(3, '0')
  return `${instrument}/string-${stringNumber}/${midiName}.${extension}`
}

export function bundledSampleUrl(relativePath: string): string {
  return `${SAMPLE_ROOT}/${relativePath.replace(/^\/+/, '')}`
}

export function emptyManifest(): SampleManifest {
  return { version: 1, files: {} }
}

export function parseManifest(value: unknown): SampleManifest {
  if (!value || typeof value !== 'object') {
    return emptyManifest()
  }
  const record = value as { version?: unknown; files?: unknown }
  if (record.version !== 1 || !record.files || typeof record.files !== 'object') {
    return emptyManifest()
  }
  const files: Record<string, string> = {}
  for (const [key, path] of Object.entries(record.files as Record<string, unknown>)) {
    if (typeof path === 'string' && path.length > 0) {
      files[key] = path
    }
  }
  return { version: 1, files }
}

export function lookupManifestPath(
  manifest: SampleManifest,
  request: Pick<PlayNoteRequest, 'instrument' | 'stringIndex' | 'midi'>,
): string | null {
  return manifest.files[sampleKey(request.instrument, request.stringIndex, request.midi)] ?? null
}

async function loadManifest(): Promise<SampleManifest> {
  if (!manifestPromise) {
    manifestPromise = fetch(SAMPLE_MANIFEST_URL)
      .then(async (response) => {
        if (!response.ok) {
          return emptyManifest()
        }
        return parseManifest(await response.json())
      })
      .catch(() => emptyManifest())
  }
  return manifestPromise
}

export async function loadBundledSample(
  context: AudioContext,
  request: Pick<PlayNoteRequest, 'instrument' | 'stringIndex' | 'midi'>,
): Promise<AudioBuffer | null> {
  const key = sampleKey(request.instrument, request.stringIndex, request.midi)
  const cached = bufferCache.get(key)
  if (cached) {
    return cached
  }
  if (missingKeys.has(key)) {
    return null
  }

  const manifest = await loadManifest()
  const relativePath = lookupManifestPath(manifest, request)
  if (!relativePath) {
    missingKeys.add(key)
    return null
  }

  try {
    const response = await fetch(bundledSampleUrl(relativePath))
    const contentType = response.headers.get('content-type') ?? ''
    if (!response.ok || contentType.includes('text/html')) {
      missingKeys.add(key)
      return null
    }
    const buffer = await context.decodeAudioData(await response.arrayBuffer())
    bufferCache.set(key, buffer)
    return buffer
  } catch {
    missingKeys.add(key)
    return null
  }
}

export function rememberSampleBuffer(key: string, buffer: AudioBuffer): void {
  bufferCache.set(key, buffer)
  missingKeys.delete(key)
}

export function cachedSampleBuffer(key: string): AudioBuffer | undefined {
  return bufferCache.get(key)
}
