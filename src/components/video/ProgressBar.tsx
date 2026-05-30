import { useEffect, useRef, useState } from 'react'
import TranslucentPanel from '../../generics/TranslucentPanel'

// prop definitions
interface ProgressBarProps {
  show: boolean
  vidRef: React.RefObject<HTMLVideoElement>
  paused: boolean
  isLoaded: boolean
}

function ProgressBar({ show, vidRef, paused, isLoaded }: ProgressBarProps) {
  const [progress, setProgress] = useState(0)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const isDraggingRef = useRef(false)
  const animationRef = useRef<number>(null)

  useEffect(() => {
    const video = vidRef.current
    if (!video) {
      console.error('ProgressBar: video is not defined')
      return
    }

    function updateProgress() {
      if (video.duration && !isDraggingRef.current) {
        setProgress(video.currentTime / video.duration)
      }
      animationRef.current = requestAnimationFrame(updateProgress)
    }

    if (!paused && isLoaded) {
      animationRef.current = requestAnimationFrame(updateProgress)
    } else animationRef.current && cancelAnimationFrame(animationRef.current)

    /*
    return animationRef.current 
      ? cancelAnimationFrame(animationRef.current)
      : () => {}*/
  }, [paused, isLoaded])

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    isDraggingRef.current = true
    handleSeek(e.clientX)
    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
  }

  function handlePointerMove(e: PointerEvent) {
    if (!isDraggingRef.current) return
    handleSeek(e.clientX)
  }

  function handlePointerUp(e: PointerEvent) {
    isDraggingRef.current = false
    handleSeek(e.clientX)
    window.removeEventListener('pointermove', handlePointerMove)
    window.removeEventListener('pointerup', handlePointerUp)
  }

  function handleSeek(clientX: number) {
    const bar = progressBarRef.current
    const video = vidRef.current
    if (!bar || !video || !video.duration) return

    const rect = bar.getBoundingClientRect()
    const ratio = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1)
    setProgress(ratio)
    video.currentTime = ratio * video.duration
  }

  return (
    <div
      ref={progressBarRef}
      className='absolute bottom-0 left-0 right-0 h-10  rounded overflow-hidden pointer-events-auto z-40 flex items-end'
      style={{ opacity: show ? 1 : 0, transition: 'opacity 0.3s ease' }}
      onPointerDown={handlePointerDown}
      id='progressBar'
    >
      <TranslucentPanel className='h-3 w-full'>
        <div
          className='h-full bg-black  border-r-8 border-white'
          style={{
            transform: `scaleX(${progress})`,
            transformOrigin: 'left',
            transition: isDraggingRef.current
              ? 'none'
              : 'transform 0.1s linear',
          }}
        ></div>
      </TranslucentPanel>
    </div>
  )
}

export default ProgressBar
