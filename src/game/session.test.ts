import { describe, expect, it } from 'vitest'
import {
  answersOnFretboard,
  isFindMode,
  isNameMode,
  playsPromptSound,
} from './session.ts'

describe('practice modes', () => {
  it('treats hear as a naming mode with a prompt sound', () => {
    expect(isNameMode('hear')).toBe(true)
    expect(isFindMode('hear')).toBe(false)
    expect(playsPromptSound('hear')).toBe(true)
  })

  it('keeps listen as sound-only naming', () => {
    expect(isNameMode('listen')).toBe(true)
    expect(playsPromptSound('listen')).toBe(true)
    expect(answersOnFretboard('listen')).toBe(true)
    expect(isFindMode('listen')).toBe(false)
  })
})
