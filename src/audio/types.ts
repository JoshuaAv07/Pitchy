import type { InstrumentId } from '../music/tunings.ts'

export interface PlayNoteRequest {
  midi: number
  instrument: InstrumentId
  tuningId: string
  stringIndex: number
  fret: number
  durationMs?: number
}
