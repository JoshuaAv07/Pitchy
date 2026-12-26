import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { playNote } from '../audio/player.ts'
import { Fretboard } from '../components/Fretboard.tsx'
import { NotePad } from '../components/NotePad.tsx'
import { Timer } from '../components/Timer.tsx'
import {
  buildQuestion,
  checkPitchAnswer,
  checkPositionAnswer,
  checkScaleAnswer,
  answersOnFretboard,
  isFindMode,
  isNameMode,
  playsPromptSound,
  SESSION_LENGTH,
  TIMED_SECONDS,
  type AnswerLog,
  type Question,
} from '../game/session.ts'
import { noteAt, type FretNote, type Position } from '../music/fretboard.ts'
import { formatPitchClass, type PitchClass } from '../music/notes.ts'
import { useAppState } from '../state/AppState.tsx'
import type { GameMode } from '../storage/types.ts'

const MODES: GameMode[] = ['name', 'find', 'timed', 'listen', 'hear', 'intervals', 'scales']

export function PlayScreen() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { mode: rawMode } = useParams()
  const [params] = useSearchParams()
  const mode = (MODES.includes(rawMode as GameMode) ? rawMode : 'name') as GameMode
  const weak = params.get('weak') === '1'
  const { settings, tuning, recordSession, weakSpots } = useAppState()

  const [index, setIndex] = useState(0)
  const [question, setQuestion] = useState<Question | null>(null)
  const [feedback, setFeedback] = useState<{ position: Position; correct: boolean } | null>(
    null,
  )
  const [locked, setLocked] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [score, setScore] = useState(0)
  const [seconds, setSeconds] = useState(TIMED_SECONDS)
  const [answers, setAnswers] = useState<AnswerLog[]>([])
  const [missed, setMissed] = useState<PitchClass[]>([])
  const finishedRef = useRef(false)

  const weakFilter = weak ? weakSpots : undefined

  function playQuestionNote(note: FretNote) {
    void playNote({
      midi: note.midi,
      instrument: settings.instrument,
      tuningId: tuning.id,
      stringIndex: note.position.stringIndex,
      fret: note.position.fret,
    })
  }

  useEffect(() => {
    const built = buildQuestion(mode, tuning, settings, 0, weakFilter)
    setQuestion(built)
    setIndex(0)
    setCorrect(0)
    setStreak(0)
    setBestStreak(0)
    setScore(0)
    setAnswers([])
    setMissed([])
    setSeconds(TIMED_SECONDS)
    setLocked(false)
    setFeedback(null)
    finishedRef.current = false
    if (built && (playsPromptSound(built.kind) || playsPromptSound(mode))) {
      playQuestionNote(built.note)
    }
  }, [mode, settings, tuning, weak, weakFilter])

  useEffect(() => {
    if (mode !== 'timed') {
      return
    }
    const timer = window.setInterval(() => {
      setSeconds((value) => value - 1)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [mode])

  useEffect(() => {
    if (mode === 'timed' && seconds <= 0) {
      finish(correct, answers, missed, bestStreak, score)
    }
  }, [seconds, mode])

  function finish(
    finalCorrect: number,
    finalAnswers: AnswerLog[],
    finalMissed: PitchClass[],
    finalBest: number,
    finalScore: number,
  ) {
    if (finishedRef.current) {
      return
    }
    finishedRef.current = true
    const total = mode === 'timed' ? finalAnswers.length : SESSION_LENGTH
    recordSession(
      {
        id: `${Date.now()}`,
        mode,
        instrument: settings.instrument,
        tuningId: settings.tuningId,
        correct: finalCorrect,
        total: Math.max(total, 1),
        bestStreak: finalBest,
        score: finalScore,
        missedPitchClasses: finalMissed,
        finishedAt: new Date().toISOString(),
      },
      finalAnswers,
    )
    navigate('/results')
  }

  function advance(
    wasCorrect: boolean,
    answer: AnswerLog,
    nextCorrect: number,
    nextAnswers: AnswerLog[],
    nextMissed: PitchClass[],
    nextBest: number,
    nextScore: number,
  ) {
    window.setTimeout(() => {
      if (mode !== 'timed' && index + 1 >= SESSION_LENGTH) {
        finish(nextCorrect, nextAnswers, nextMissed, nextBest, nextScore)
        return
      }
      const built = buildQuestion(mode, tuning, settings, index + 1, weakFilter)
      setIndex((value) => value + 1)
      setQuestion(built)
      setLocked(false)
      setFeedback(null)
      if (built && playsPromptSound(mode)) {
        playQuestionNote(built.note)
      }
    }, 650)
    void wasCorrect
    void answer
  }

  function applyResult(wasCorrect: boolean, position: Position, pitchClass: PitchClass) {
    if (!question || locked) {
      return
    }
    setLocked(true)
    setFeedback({ position, correct: wasCorrect })
    const nextCorrect = correct + (wasCorrect ? 1 : 0)
    const nextStreak = wasCorrect ? streak + 1 : 0
    const nextBest = Math.max(bestStreak, nextStreak)
    const nextScore = score + (wasCorrect ? 100 + nextStreak * 10 : 0)
    const answer = { pitchClass, stringIndex: position.stringIndex, missed: !wasCorrect }
    const nextAnswers = [...answers, answer]
    const nextMissed = wasCorrect ? missed : [...missed, question.promptPitchClass]
    setCorrect(nextCorrect)
    setStreak(nextStreak)
    setBestStreak(nextBest)
    setScore(nextScore)
    setAnswers(nextAnswers)
    setMissed(nextMissed)
    advance(
      wasCorrect,
      answer,
      nextCorrect,
      nextAnswers,
      nextMissed,
      nextBest,
      nextScore,
    )
  }

  if (!question) {
    return (
      <section className="stack">
        <h1>{t(`mode.${mode}`)}</h1>
        <p>{t('progress.empty')}</p>
      </section>
    )
  }

  const promptNote = formatPitchClass(
    question.promptPitchClass,
    settings.language,
    settings.accidentalMode,
  )
  const prompt =
    question.kind === 'intervals'
      ? t('play.prompt.interval', {
          root: promptNote,
          interval: t(`interval.${question.intervalId}`),
        })
      : question.kind === 'scales'
        ? t('play.prompt.scale', {
            note: promptNote,
            scale: `${formatPitchClass(question.scaleRoot ?? 0, settings.language, settings.accidentalMode)} ${t(`scale.${question.scaleId}`)}`,
          })
        : question.kind === 'find' || question.kind === 'timed-find'
          ? t('play.prompt.find')
          : question.kind === 'listen'
            ? t('play.prompt.listen')
            : question.kind === 'hear'
              ? t('play.prompt.hear')
              : t('play.prompt.name')

  return (
    <section
      className="stack"
      data-mode={mode}
      data-pitch={
        question.kind === 'intervals'
          ? question.targetPitchClass
          : question.promptPitchClass
      }
      data-in-scale={question.inScale === undefined ? '' : String(question.inScale)}
    >
      <h1>{t(`mode.${mode}`)}</h1>
      <div className="hud">
        <span>
          {t('play.score')}: {score}
        </span>
        <span>
          {t('play.streak')}: {streak}
        </span>
        {mode === 'timed' ? (
          <span>
            {t('play.time')}: <Timer seconds={Math.max(seconds, 0)} />
          </span>
        ) : (
          <span>
            {t('play.question')}: {index + 1}/{SESSION_LENGTH}
          </span>
        )}
      </div>
      <p className="prompt">{prompt}</p>
      {(question.kind === 'find' || question.kind === 'timed-find') && (
        <p className="prompt big">
          {formatPitchClass(
            question.promptPitchClass,
            settings.language,
            settings.accidentalMode,
          )}
        </p>
      )}
      {playsPromptSound(question.kind) ? (
        <button
          type="button"
          className="btn secondary"
          onClick={() => playQuestionNote(question.note)}
        >
          {t('play.playAgain')}
        </button>
      ) : null}
      {feedback ? (
        <p className={feedback.correct ? 'ok-text' : 'bad-text'}>
          {feedback.correct ? t('play.correct') : t('play.incorrect')}
        </p>
      ) : null}
      <Fretboard
        tuning={tuning}
        settings={settings}
        highlight={
          question.kind === 'find' || question.kind === 'timed-find' || question.kind === 'listen'
            ? null
            : question.note.position
        }
        showLabels={false}
        revealLabel={feedback?.position ?? null}
        playOnClick={isFindMode(question.kind)}
        feedback={feedback}
        onFretClick={(position) => {
          if (!answersOnFretboard(question.kind) || locked) {
            return
          }
          const clicked = noteAt(tuning, position.stringIndex, position.fret)
          applyResult(
            checkPositionAnswer(question, clicked.pitchClass),
            position,
            clicked.pitchClass,
          )
        }}
      />
      {isNameMode(question.kind) || question.kind === 'intervals' ? (
        <NotePad
          settings={settings}
          disabled={locked}
          onPick={(pitchClass) =>
            applyResult(
              checkPitchAnswer(question, pitchClass),
              question.note.position,
              pitchClass,
            )
          }
        />
      ) : null}
      {question.kind === 'scales' ? (
        <div className="actions">
          <button
            type="button"
            className="btn"
            disabled={locked}
            onClick={() =>
              applyResult(
                checkScaleAnswer(question, true),
                question.note.position,
                question.note.pitchClass,
              )
            }
          >
            {t('play.yes')}
          </button>
          <button
            type="button"
            className="btn secondary"
            disabled={locked}
            onClick={() =>
              applyResult(
                checkScaleAnswer(question, false),
                question.note.position,
                question.note.pitchClass,
              )
            }
          >
            {t('play.no')}
          </button>
        </div>
      ) : null}
    </section>
  )
}
