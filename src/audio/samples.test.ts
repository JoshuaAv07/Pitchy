import { describe, expect, it } from 'vitest'
import {
  bundledSampleUrl,
  musicianStringNumber,
  noteFileLabel,
  sampleFilePath,
  sampleKey,
} from './samples.ts'

describe('sample library paths', () => {
  it('maps guitar string index 0 to the thick sixth string', () => {
    expect(musicianStringNumber('guitar', 0)).toBe(6)
    expect(musicianStringNumber('guitar', 5)).toBe(1)
    expect(noteFileLabel(40)).toBe('E2')
    expect(
      sampleFilePath({
        instrument: 'guitar',
        tuningId: 'guitar-standard',
        stringIndex: 0,
        fret: 0,
        midi: 40,
      }),
    ).toBe('guitar/standard/string-6/f00-E2.wav')
    expect(
      sampleKey({
        instrument: 'guitar',
        tuningId: 'guitar-drop-d',
        stringIndex: 0,
        fret: 2,
      }),
    ).toBe('guitar:guitar-drop-d:0:2')
  })

  it('keeps the same pitch on different tunings in different files', () => {
    expect(
      sampleFilePath({
        instrument: 'guitar',
        tuningId: 'guitar-drop-d',
        stringIndex: 0,
        fret: 2,
        midi: 40,
      }),
    ).toBe('guitar/drop-d/string-6/f02-E2.wav')
    expect(bundledSampleUrl('guitar/drop-d/string-6/f02-E2.wav')).toBe(
      '/samples/guitar/drop-d/string-6/f02-E2.wav',
    )
  })
})
