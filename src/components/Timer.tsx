interface TimerProps {
  seconds: number
}

export function Timer({ seconds }: TimerProps) {
  return <span className="timer">{seconds}s</span>
}
