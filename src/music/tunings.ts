import type { PitchClass } from './notes.ts'
import { noteNameToMidi } from './notes.ts'

export type InstrumentId = 'guitar' | 'bass'

export interface Tuning {
  id: string
  instrument: InstrumentId
  openMidi: number[]
  preset: boolean
  paused?: boolean
  nameKey?: string
  customName?: string
}

export const INSTRUMENT_STRING_COUNT: Record<InstrumentId, number> = {
  guitar: 6,
  bass: 4,
}

function midi(pitchClass: PitchClass, octave: number): number {
  return noteNameToMidi(pitchClass, octave)
}

export const PRESET_TUNINGS: Tuning[] = [
  {
    id: 'guitar-standard',
    instrument: 'guitar',
    openMidi: [midi(4, 2), midi(9, 2), midi(2, 3), midi(7, 3), midi(11, 3), midi(4, 4)],
    preset: true,
    nameKey: 'tunings.standard',
  },
  {
    id: 'guitar-drop-d',
    instrument: 'guitar',
    openMidi: [midi(2, 2), midi(9, 2), midi(2, 3), midi(7, 3), midi(11, 3), midi(4, 4)],
    preset: true,
    nameKey: 'tunings.dropD',
  },
  {
    id: 'guitar-eb',
    instrument: 'guitar',
    openMidi: [midi(3, 2), midi(8, 2), midi(1, 3), midi(6, 3), midi(10, 3), midi(3, 4)],
    preset: true,
    nameKey: 'tunings.eb',
  },
  {
    id: 'guitar-d-standard',
    instrument: 'guitar',
    openMidi: [midi(2, 2), midi(7, 2), midi(0, 3), midi(5, 3), midi(9, 3), midi(2, 4)],
    preset: true,
    nameKey: 'tunings.dStandard',
  },
  {
    id: 'guitar-drop-c',
    instrument: 'guitar',
    openMidi: [midi(0, 2), midi(7, 2), midi(0, 3), midi(5, 3), midi(9, 3), midi(2, 4)],
    preset: true,
    nameKey: 'tunings.dropC',
  },
  {
    id: 'guitar-c-standard',
    instrument: 'guitar',
    openMidi: [midi(0, 2), midi(5, 2), midi(10, 2), midi(3, 3), midi(7, 3), midi(0, 4)],
    preset: true,
    paused: true,
    nameKey: 'tunings.cStandard',
  },
  {
    id: 'guitar-open-g',
    instrument: 'guitar',
    openMidi: [midi(2, 2), midi(7, 2), midi(2, 3), midi(7, 3), midi(11, 3), midi(2, 4)],
    preset: true,
    paused: true,
    nameKey: 'tunings.openG',
  },
  {
    id: 'guitar-dadgad',
    instrument: 'guitar',
    openMidi: [midi(2, 2), midi(9, 2), midi(2, 3), midi(7, 3), midi(9, 3), midi(2, 4)],
    preset: true,
    paused: true,
    nameKey: 'tunings.dadgad',
  },
  {
    id: 'bass-standard',
    instrument: 'bass',
    openMidi: [midi(4, 1), midi(9, 1), midi(2, 2), midi(7, 2)],
    preset: true,
    nameKey: 'tunings.standard',
  },
  {
    id: 'bass-drop-d',
    instrument: 'bass',
    openMidi: [midi(2, 1), midi(9, 1), midi(2, 2), midi(7, 2)],
    preset: true,
    nameKey: 'tunings.dropD',
  },
  {
    id: 'bass-eb',
    instrument: 'bass',
    openMidi: [midi(3, 1), midi(8, 1), midi(1, 2), midi(6, 2)],
    preset: true,
    nameKey: 'tunings.eb',
  },
  {
    id: 'bass-d-standard',
    instrument: 'bass',
    openMidi: [midi(2, 1), midi(7, 1), midi(0, 2), midi(5, 2)],
    preset: true,
    nameKey: 'tunings.dStandard',
  },
  {
    id: 'bass-drop-c',
    instrument: 'bass',
    openMidi: [midi(0, 1), midi(7, 1), midi(0, 2), midi(5, 2)],
    preset: true,
    nameKey: 'tunings.dropC',
  },
]

export function defaultTuningId(instrument: InstrumentId): string {
  return instrument === 'guitar' ? 'guitar-standard' : 'bass-standard'
}

export function presetsFor(instrument: InstrumentId): Tuning[] {
  return PRESET_TUNINGS.filter(
    (tuning) => tuning.instrument === instrument && !tuning.paused,
  )
}

export function isPausedTuning(tuningId: string): boolean {
  return PRESET_TUNINGS.some((tuning) => tuning.id === tuningId && tuning.paused)
}

export function findTuning(
  tuningId: string,
  customTunings: Tuning[],
): Tuning | undefined {
  return (
    PRESET_TUNINGS.find((tuning) => tuning.id === tuningId) ??
    customTunings.find((tuning) => tuning.id === tuningId)
  )
}

export function createCustomTuning(
  instrument: InstrumentId,
  name: string,
  openMidi: number[],
): Tuning {
  return {
    id: `custom-${instrument}-${Date.now()}`,
    instrument,
    openMidi,
    preset: false,
    customName: name.trim(),
  }
}
