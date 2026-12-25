import { midiToOctave, midiToPitchClass } from '../music/notes.ts'
import { INSTRUMENT_STRING_COUNT, type InstrumentId } from '../music/tunings.ts'
import type { PlayNoteRequest } from './types.ts'

export const SAMPLE_ROOT = '/samples'

const FILE_NOTE_NAMES = ['C', 'Cs', 'D', 'Ds', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'As', 'B']

const bufferCache = new Map<string, AudioBuffer>()
const missingKeys = new Set<string>()

export function musicianStringNumber(
  instrument: InstrumentId,
  stringIndex: number,
): number {
  return INSTRUMENT_STRING_COUNT[instrument] - stringIndex
}

export function tuningSampleFolder(tuningId: string, instrument: InstrumentId): string {
  const prefix = `${instrument}-`
  return tuningId.startsWith(prefix) ? tuningId.slice(prefix.length) : tuningId
}

export function noteFileLabel(midi: number): string {
  return `${FILE_NOTE_NAMES[midiToPitchClass(midi)]}${midiToOctave(midi)}`
}

export function sampleKey(
  request: Pick<PlayNoteRequest, 'instrument' | 'tuningId' | 'stringIndex' | 'fret'>,
): string {
  return `${request.instrument}:${request.tuningId}:${request.stringIndex}:${request.fret}`
}

export function sampleFileName(fret: number, midi: number, extension = 'wav'): string {
  return `f${String(fret).padStart(2, '0')}-${noteFileLabel(midi)}.${extension}`
}

export function sampleFilePath(
  request: Pick<
    PlayNoteRequest,
    'instrument' | 'tuningId' | 'stringIndex' | 'fret' | 'midi'
  >,
  extension = 'wav',
): string {
  const stringNumber = musicianStringNumber(request.instrument, request.stringIndex)
  const tuningFolder = tuningSampleFolder(request.tuningId, request.instrument)
  return `${request.instrument}/${tuningFolder}/string-${stringNumber}/${sampleFileName(request.fret, request.midi, extension)}`
}

export function bundledSampleUrl(relativePath: string): string {
  return `${SAMPLE_ROOT}/${relativePath.replace(/^\/+/, '')}`
}

export async function loadBundledSample(
  context: AudioContext,
  request: Pick<
    PlayNoteRequest,
    'instrument' | 'tuningId' | 'stringIndex' | 'fret' | 'midi'
  >,
): Promise<AudioBuffer | null> {
  const key = sampleKey(request)
  const cached = bufferCache.get(key)
  if (cached) {
    return cached
  }
  if (missingKeys.has(key)) {
    return null
  }

  try {
    const response = await fetch(bundledSampleUrl(sampleFilePath(request)))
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
