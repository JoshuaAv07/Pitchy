import { describe, expect, it } from 'vitest'
import {
  formatPitchClass,
  midiToPitchClass,
  pitchClassFromLabel,
} from './notes.ts'
import {
  collectPositions,
  intervalTarget,
  isPitchInScale,
  noteAt,
  scalePitchClasses,
} from './fretboard.ts'
import { findTuning, PRESET_TUNINGS, presetsFor } from './tunings.ts'

describe('fretboard mapping', () => {
  it('maps standard guitar open strings', () => {
    const tuning = findTuning('guitar-standard', [])
    expect(tuning).toBeDefined()
    expect(noteAt(tuning!, 0, 0).pitchClass).toBe(4)
    expect(noteAt(tuning!, 5, 0).pitchClass).toBe(4)
    expect(noteAt(tuning!, 0, 1).pitchClass).toBe(5)
  })

  it('maps drop D low string', () => {
    const tuning = findTuning('guitar-drop-d', [])
    expect(noteAt(tuning!, 0, 0).pitchClass).toBe(2)
    expect(noteAt(tuning!, 0, 2).pitchClass).toBe(4)
  })

  it('hides paused guitar presets', () => {
    const ids = presetsFor('guitar').map((tuning) => tuning.id)
    expect(ids).not.toContain('guitar-c-standard')
    expect(ids).not.toContain('guitar-open-g')
    expect(ids).not.toContain('guitar-dadgad')
    expect(findTuning('guitar-open-g', [])?.paused).toBe(true)
  })

  it('maps drop C and bass drop C', () => {
    const guitar = findTuning('guitar-drop-c', [])
    const bass = findTuning('bass-drop-c', [])
    expect(noteAt(guitar!, 0, 0).pitchClass).toBe(0)
    expect(noteAt(bass!, 0, 0).pitchClass).toBe(0)
    expect(midiToPitchClass(guitar!.openMidi[0])).toBe(0)
  })

  it('treats C# and Db as the same pitch class', () => {
    expect(pitchClassFromLabel('C#', 'en')).toBe(1)
    expect(pitchClassFromLabel('Db', 'en')).toBe(1)
    expect(pitchClassFromLabel('C# / Db', 'en')).toBe(1)
    expect(formatPitchClass(1, 'en', 'both')).toBe('C# / Db')
    expect(formatPitchClass(1, 'es', 'both')).toBe('Do# / Reb')
    expect(formatPitchClass(1, 'fr', 'flats')).toBe('Réb')
    expect(formatPitchClass(2, 'fr', 'sharps')).toBe('Ré')
  })

  it('supports a custom tuning', () => {
    const custom = {
      id: 'custom-test',
      instrument: 'guitar' as const,
      openMidi: [36, 41, 46, 51, 55, 60],
      preset: false,
      customName: 'Test C',
    }
    expect(noteAt(custom, 0, 0).pitchClass).toBe(0)
    expect(noteAt(custom, 1, 2).pitchClass).toBe(7)
  })

  it('computes intervals and scale membership', () => {
    expect(intervalTarget(0, 7)).toBe(7)
    expect(scalePitchClasses(0, 'major')).toEqual([0, 2, 4, 5, 7, 9, 11])
    expect(isPitchInScale(4, 0, 'major')).toBe(true)
    expect(isPitchInScale(1, 0, 'major')).toBe(false)
  })

  it('filters natural notes on selected strings', () => {
    const tuning = PRESET_TUNINGS[0]
    const notes = collectPositions(tuning, 12, {
      fretMin: 0,
      fretMax: 12,
      strings: [0],
      naturalsOnly: true,
    })
    expect(notes.every((note) => [0, 2, 4, 5, 7, 9, 11].includes(note.pitchClass))).toBe(
      true,
    )
    expect(notes.every((note) => note.position.stringIndex === 0)).toBe(true)
  })
})
