import { midiToFrequency } from '../music/notes.ts'
import { loadBundledSample } from './samples.ts'
import type { PlayNoteRequest } from './types.ts'

const SAMPLE_TARGET_PEAK = 0.9
const SAMPLE_MAX_BOOST = 40

let audioContext: AudioContext | null = null
let masterGain: GainNode | null = null
let playbackVolume = 1

function getContext(): AudioContext {
  if (!audioContext) {
    audioContext = new AudioContext()
  }
  return audioContext
}

function getMaster(context: AudioContext): GainNode {
  if (!masterGain) {
    masterGain = context.createGain()
    masterGain.gain.value = playbackVolume
    masterGain.connect(context.destination)
  }
  return masterGain
}

async function resumeContext(context: AudioContext): Promise<void> {
  if (context.state === 'suspended') {
    await context.resume()
  }
}

function bufferPeak(buffer: AudioBuffer): number {
  let peak = 0
  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const data = buffer.getChannelData(channel)
    for (let index = 0; index < data.length; index += 1) {
      const amplitude = Math.abs(data[index])
      if (amplitude > peak) {
        peak = amplitude
      }
    }
  }
  return peak
}

function sampleMakeupGain(buffer: AudioBuffer): number {
  const peak = bufferPeak(buffer)
  if (peak < 0.0001) {
    return 1
  }
  return Math.min(SAMPLE_MAX_BOOST, SAMPLE_TARGET_PEAK / peak)
}

export function setPlaybackVolume(volume: number): void {
  playbackVolume = Math.min(1, Math.max(0, volume))
  if (masterGain && audioContext) {
    masterGain.gain.setTargetAtTime(playbackVolume, audioContext.currentTime, 0.01)
  }
}

function playSynth(context: AudioContext, midi: number, durationMs: number): void {
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = 'triangle'
  oscillator.frequency.value = midiToFrequency(midi)
  gain.gain.setValueAtTime(0.0001, context.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.18, context.currentTime + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + durationMs / 1000)
  oscillator.connect(gain)
  gain.connect(getMaster(context))
  oscillator.start()
  oscillator.stop(context.currentTime + durationMs / 1000 + 0.02)
}

function playBuffer(context: AudioContext, buffer: AudioBuffer): void {
  const source = context.createBufferSource()
  const gain = context.createGain()
  source.buffer = buffer
  gain.gain.value = sampleMakeupGain(buffer)
  source.connect(gain)
  gain.connect(getMaster(context))
  source.start()
}

export async function playNote(request: PlayNoteRequest): Promise<void> {
  const context = getContext()
  await resumeContext(context)

  const bundled = await loadBundledSample(context, request)
  if (bundled) {
    playBuffer(context, bundled)
    return
  }

  playSynth(context, request.midi, request.durationMs ?? 700)
}

export async function playMidi(midi: number, durationMs = 700): Promise<void> {
  const context = getContext()
  await resumeContext(context)
  playSynth(context, midi, durationMs)
}
