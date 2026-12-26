import { useEffect, useRef } from 'react'
import { playNote } from '../audio/player.ts'
import {
  DOUBLE_INLAY_FRETS,
  INLAY_FRETS,
  noteAt,
  samePosition,
  type Position,
} from '../music/fretboard.ts'
import { formatPitchClass } from '../music/notes.ts'
import type { Tuning } from '../music/tunings.ts'
import type { Settings } from '../storage/types.ts'

interface FretboardProps {
  tuning: Tuning
  settings: Settings
  highlight?: Position | null
  marked?: Position[]
  showLabels?: boolean
  hideHighlightLabel?: boolean
  revealLabel?: Position | null
  playOnClick?: boolean
  feedback?: { position: Position; correct: boolean } | null
  onFretClick?: (position: Position, midi: number) => void
}

export function Fretboard({
  tuning,
  settings,
  highlight,
  marked = [],
  showLabels = true,
  hideHighlightLabel = false,
  revealLabel = null,
  playOnClick = true,
  feedback,
  onFretClick,
}: FretboardProps) {
  const locale = settings.language
  const frets = Array.from({ length: settings.fretCount }, (_, index) => index + 1)
  const displayStrings = [...tuning.openMidi.keys()].reverse()
  const inlayString = Math.ceil(tuning.openMidi.length / 2)
  const firstString = displayStrings[0]
  const lastString = displayStrings[displayStrings.length - 1]
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!highlight) {
      return
    }
    const hit = wrapRef.current?.querySelector('.string-hit.highlight')
    hit?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [highlight])

  return (
    <div className="fretboard-wrap" ref={wrapRef}>
      <div
        className="fretboard"
        style={{
          gridTemplateColumns: `48px minmax(34px, 0.65fr) 12px repeat(${settings.fretCount}, minmax(44px, 1fr))`,
        }}
      >
        <div className="fret-corner" />
        <div className="fret-number open-head" />
        <div className="nut-cap" />
        {frets.map((fret) => (
          <div key={`num-${fret}`} className="fret-number">
            {fret}
          </div>
        ))}
        {displayStrings.map((stringIndex) => (
          <FretRow
            key={stringIndex}
            stringIndex={stringIndex}
            frets={frets}
            tuning={tuning}
            localeLabel={(pitchClass) =>
              formatPitchClass(pitchClass, locale, settings.accidentalMode)
            }
            highlight={highlight}
            marked={marked}
            showLabels={showLabels}
            hideHighlightLabel={hideHighlightLabel}
            revealLabel={revealLabel}
            playOnClick={playOnClick}
            feedback={feedback}
            showInlay={stringIndex === inlayString}
            edge={
              stringIndex === firstString
                ? 'first'
                : stringIndex === lastString
                  ? 'last'
                  : 'middle'
            }
            onFretClick={onFretClick}
          />
        ))}
      </div>
    </div>
  )
}

function FretRow({
  stringIndex,
  frets,
  tuning,
  localeLabel,
  highlight,
  marked,
  showLabels,
  hideHighlightLabel,
  revealLabel,
  playOnClick,
  feedback,
  showInlay,
  edge,
  onFretClick,
}: {
  stringIndex: number
  frets: number[]
  tuning: Tuning
  localeLabel: (pitchClass: number) => string
  highlight?: Position | null
  marked: Position[]
  showLabels: boolean
  hideHighlightLabel: boolean
  revealLabel: Position | null
  playOnClick: boolean
  feedback?: { position: Position; correct: boolean } | null
  showInlay: boolean
  edge: 'first' | 'middle' | 'last'
  onFretClick?: (position: Position, midi: number) => void
}) {
  const openNote = noteAt(tuning, stringIndex, 0)

  return (
    <>
      <button
        type="button"
        className="string-label"
        aria-label={`String ${stringIndex + 1}, open`}
        onClick={() => {
          if (playOnClick) {
            void playNote({
              midi: openNote.midi,
              instrument: tuning.instrument,
              tuningId: tuning.id,
              stringIndex,
              fret: 0,
            })
          }
          onFretClick?.({ stringIndex, fret: 0 }, openNote.midi)
        }}
      >
        {showLabels ? localeLabel(openNote.pitchClass) : null}
      </button>
      <StringHit
        stringIndex={stringIndex}
        fret={0}
        tuning={tuning}
        localeLabel={localeLabel}
        highlight={highlight}
        marked={marked}
        showLabels={showLabels}
        hideHighlightLabel={hideHighlightLabel}
        revealLabel={revealLabel}
        playOnClick={playOnClick}
        feedback={feedback}
        showInlay={false}
        edge={edge}
        onFretClick={onFretClick}
      />
      <div className={`nut ${edge}`} />
      {frets.map((fret) => (
        <StringHit
          key={`${stringIndex}-${fret}`}
          stringIndex={stringIndex}
          fret={fret}
          tuning={tuning}
          localeLabel={localeLabel}
          highlight={highlight}
          marked={marked}
          showLabels={showLabels}
          hideHighlightLabel={hideHighlightLabel}
          revealLabel={revealLabel}
          playOnClick={playOnClick}
          feedback={feedback}
          showInlay={showInlay}
          edge={edge}
          onFretClick={onFretClick}
        />
      ))}
    </>
  )
}

function StringHit({
  stringIndex,
  fret,
  tuning,
  localeLabel,
  highlight,
  marked,
  showLabels,
  hideHighlightLabel,
  revealLabel,
  playOnClick,
  feedback,
  showInlay,
  edge,
  onFretClick,
}: {
  stringIndex: number
  fret: number
  tuning: Tuning
  localeLabel: (pitchClass: number) => string
  highlight?: Position | null
  marked: Position[]
  showLabels: boolean
  hideHighlightLabel: boolean
  revealLabel: Position | null
  playOnClick: boolean
  feedback?: { position: Position; correct: boolean } | null
  showInlay: boolean
  edge: 'first' | 'middle' | 'last'
  onFretClick?: (position: Position, midi: number) => void
}) {
  const note = noteAt(tuning, stringIndex, fret)
  const position = { stringIndex, fret }
  const isHighlight = highlight ? samePosition(highlight, position) : false
  const isMarked = marked.some((item) => samePosition(item, position))
  const isFeedback = feedback ? samePosition(feedback.position, position) : false
  const isRevealed = revealLabel ? samePosition(revealLabel, position) : false
  const labelVisible =
    fret === 0
      ? isRevealed || (isHighlight && showLabels && !hideHighlightLabel)
      : isRevealed || (showLabels && !(hideHighlightLabel && isHighlight))

  return (
    <button
      type="button"
      className={[
        'string-hit',
        fret === 0 ? 'open' : '',
        edge,
        isHighlight ? 'highlight' : '',
        isMarked ? 'marked' : '',
        isFeedback ? (feedback?.correct ? 'ok' : 'bad') : '',
        showInlay && INLAY_FRETS.has(fret)
          ? DOUBLE_INLAY_FRETS.has(fret)
            ? 'inlay double'
            : 'inlay'
          : '',
      ]
        .filter(Boolean)
        .join(' ')}
      data-string={stringIndex}
      data-fret={fret}
      aria-label={`String ${stringIndex + 1}, fret ${fret}`}
      onClick={() => {
        if (playOnClick) {
          void playNote({
            midi: note.midi,
            instrument: tuning.instrument,
            tuningId: tuning.id,
            stringIndex,
            fret,
          })
        }
        onFretClick?.(position, note.midi)
      }}
    >
      {fret === 0 ? null : <span className="fret-wire" />}
      <span className="string-line" />
      {labelVisible ? (
        <span className="note-chip">{localeLabel(note.pitchClass)}</span>
      ) : (
        <span className={isHighlight || isMarked ? 'fret-marker' : 'fret-dot'} />
      )}
    </button>
  )
}
