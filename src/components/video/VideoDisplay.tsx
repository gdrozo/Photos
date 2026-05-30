import { useEffect, useState } from 'react'
import TranslucentPanel from '../../generics/TranslucentPanel'
import MuteIndicator from '../MuteIndicator'
import useKeydown from '../../hooks/useKeydown'
import { LoaderCircle, Pause, Play } from 'lucide-react'
import PositionIndicator from '../PositionIndicator'

const VIDEO_SERVER_URL = 'http://127.0.0.1:3001/video?path='

// prop definitions
interface VideoDisplayProps {
  vidRef: React.RefObject<HTMLVideoElement>
  translate: { x: number; y: number }
  scale: number
  mediaSrc: string
  muted: boolean
  show: boolean
  paused: boolean
  isLoaded: boolean
  setIsLoaded: React.Dispatch<React.SetStateAction<boolean>>
  setPaused: React.Dispatch<React.SetStateAction<boolean>>
  onMutedChange: (muted: boolean) => void
  position: number
  duration: number
  setDuration: React.Dispatch<React.SetStateAction<number>>
}

export default function VideoDisplay({
  vidRef,
  translate,
  scale,
  mediaSrc,
  muted,
  show,
  paused,
  isLoaded,
  setIsLoaded,
  setPaused,
  onMutedChange,
  position,
  duration,
  setDuration,
}: VideoDisplayProps) {
  useEffect(playPause, [paused])

  useEffect(() => {
    setIsLoaded(false)
    if (!vidRef || !vidRef.current) return
    setDuration(parseInt(vidRef.current.duration.toString()))
  }, [mediaSrc, vidRef && vidRef.current])

  useKeydown(
    {
      m: () => onMutedChange(!muted),
      ' ': () => {
        setPaused(!paused)
      },
    },
    [setPaused, paused, onMutedChange, muted]
  )

  function playPause() {
    try {
      const video = vidRef.current
      if (video) {
        if (!paused) video.play()
        else video.pause()
      }
    } catch (_) {}
  }

  return (
    <>
      {/* Loader */}
      <div
        className='absolute top-0 bottom-0 left-0 right-0 flex justify-center items-center'
        style={
          {
            visibility: !isLoaded ? 'visible' : 'hidden',
            transformOrigin: '0 0',
            transform: `translate(${translate.x}px, ${translate.y}px) scale(${scale})`,
            userSelect: 'none',
            WebkitUserDrag: 'none',
          } as any
        }
      >
        <LoaderCircle className='size-10 animate-spin' />
      </div>

      {/* Video */}
      <video
        ref={vidRef}
        controls={false}
        draggable={false}
        autoPlay
        loop
        muted={muted === true}
        preload='metadata'
        onLoadedData={() => setIsLoaded(true)}
        className='h-full object-contain will-change-transform focus-visible:outline-none'
        style={
          {
            visibility: isLoaded ? 'visible' : 'hidden',
            transformOrigin: '0 0',
            transform: `translate(${translate.x}px, ${translate.y}px) scale(${scale})`,
            userSelect: 'none',
            WebkitUserDrag: 'none',
          } as any
        }
        src={mediaSrc ? VIDEO_SERVER_URL + `${mediaSrc}` : ''}
      ></video>

      {/* Overlay */}
      <div className='fixed top-0 left-0 bottom-0 right-0 pointer-events-none'>
        <div className='absolute top-0 bottom-0 left-0 right-0 flex justify-center items-center'>
          <TranslucentPanel
            className='p-5 rounded-full overflow-hidden pointer-events-auto'
            style={{ display: !show ? 'none' : 'block' }}
          >
            {paused ? (
              <Play className='size-5 stroke-[1.5px]' />
            ) : (
              <Pause className='size-5 stroke-[1.5px]' />
            )}
          </TranslucentPanel>
        </div>
      </div>

      <PositionIndicator position={position} duration={duration} />
      <MuteIndicator muted={muted} show={show} />
    </>
  )
}
