import { describe, expect, it } from 'vitest'
import {
  bundledSampleUrl,
  lookupManifestPath,
  musicianStringNumber,
  parseManifest,
  sampleFilePath,
  sampleKey,
} from './samples.ts'

describe('sample library paths', () => {
  it('maps guitar string index 0 to the thick sixth string', () => {
    expect(musicianStringNumber('guitar', 0)).toBe(6)
    expect(musicianStringNumber('guitar', 5)).toBe(1)
    expect(sampleFilePath('guitar', 0, 40)).toBe('guitar/string-6/040.wav')
    expect(sampleKey('guitar', 0, 40)).toBe('guitar:0:40')
  })

  it('maps bass string index 0 to the thick fourth string', () => {
    expect(sampleFilePath('bass', 0, 28)).toBe('bass/string-4/028.wav')
  })

  it('reads a recorded file from the manifest', () => {
    const manifest = parseManifest({
      version: 1,
      files: {
        'guitar:0:40': 'guitar/string-6/040.wav',
      },
    })
    expect(
      lookupManifestPath(manifest, { instrument: 'guitar', stringIndex: 0, midi: 40 }),
    ).toBe('guitar/string-6/040.wav')
    expect(
      lookupManifestPath(manifest, { instrument: 'guitar', stringIndex: 5, midi: 64 }),
    ).toBeNull()
    expect(bundledSampleUrl('guitar/string-6/040.wav')).toBe(
      '/samples/guitar/string-6/040.wav',
    )
  })
})
