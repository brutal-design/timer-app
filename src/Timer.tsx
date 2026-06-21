import { useEffect, useRef, useState } from 'react'
import type { ReactElement } from 'react'

type TimerStatus = 'idle' | 'running' | 'paused'

function formatTime(totalMs: number): string {
  const totalSeconds = Math.floor(totalMs / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  return `${mm}:${ss}`
}

function Timer(): ReactElement {
  const [status, setStatus] = useState<TimerStatus>('idle')
  const [elapsedMs, setElapsedMs] = useState<number>(0)

  const startTimestampRef = useRef<number | null>(null)
  const accumulatedMsRef = useRef<number>(0)
  const intervalIdRef = useRef<number | null>(null)

  useEffect(() => {
    if (status !== 'running') {
      return
    }

    const tick = (): void => {
      const startTimestamp = startTimestampRef.current
      if (startTimestamp === null) {
        return
      }
      const now = Date.now()
      setElapsedMs(now - startTimestamp + accumulatedMsRef.current)
    }

    tick()
    const id = window.setInterval(tick, 250)
    intervalIdRef.current = id

    return () => {
      window.clearInterval(id)
      intervalIdRef.current = null
    }
  }, [status])

  const handleStart = (): void => {
    if (status === 'running') {
      return
    }
    startTimestampRef.current = Date.now()
    setStatus('running')
  }

  const handlePause = (): void => {
    if (status !== 'running') {
      return
    }
    const startTimestamp = startTimestampRef.current
    if (startTimestamp !== null) {
      accumulatedMsRef.current += Date.now() - startTimestamp
      startTimestampRef.current = null
    }
    setElapsedMs(accumulatedMsRef.current)
    setStatus('paused')
  }

  const handleReset = (): void => {
    if (status === 'idle') {
      return
    }
    accumulatedMsRef.current = 0
    startTimestampRef.current = null
    setElapsedMs(0)
    setStatus('idle')
  }

  const startDisabled = status === 'running'
  const pauseDisabled = status !== 'running'
  const resetDisabled = status === 'idle'

  return (
    <div className="timer">
      <div className="timer__display" aria-live="polite" aria-atomic="true">
        {formatTime(elapsedMs)}
      </div>
      <div className="timer__buttons">
        <button
          type="button"
          className="timer__button"
          onClick={handleStart}
          disabled={startDisabled}
        >
          Start
        </button>
        <button
          type="button"
          className="timer__button"
          onClick={handlePause}
          disabled={pauseDisabled}
        >
          Pause
        </button>
        <button
          type="button"
          className="timer__button"
          onClick={handleReset}
          disabled={resetDisabled}
        >
          Reset
        </button>
      </div>
    </div>
  )
}

export default Timer
