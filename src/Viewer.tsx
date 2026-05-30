import { useEffect, useRef, useState } from 'react'
import useKeydown from './hooks/useKeydown'
import VideoDisplay from './components/video/VideoDisplay'
import { moveAs, saveAs } from './util/fileUtil'
import ZoomPanel from './generics/ZoomPanel'
import ProgressBar from './components/video/ProgressBar'
import ImageDisplay from './components/ImageDisplay'
import BackgroundBlur from './components/BackgroundBlur'
import BackgroundVideoBlur from './components/video/BackgroundVideoBlur'
import NavButtons from './components/NavButtons'
import Rating from './components/Rating'

// prop definitions
interface ViewerProps {
  mediaSrc?: string
  leftEnabled: boolean
  rightEnabled: boolean
  onLeftClick: () => void
  onRightClick: () => void
  nukeImage: () => void
  onHome: () => void
  onEnd: () => void
  muted: boolean
  show: boolean
  onMutedChange: (muted: boolean) => void
  onMoveForward: () => void
  onMoveBackward: () => void
  onMoveToFront: () => void
  onMoveToEnd: () => void
  imageIndex: number | null
  totalImages: number
  removeMedia: () => void
  sort_by?: string
}

function Viewer({
  mediaSrc,
  leftEnabled,
  rightEnabled,
  onLeftClick,
  onRightClick,
  nukeImage,
  onHome,
  onEnd,
  muted,
  show,
  onMutedChange,
  onMoveForward,
  onMoveBackward,
  onMoveToFront,
  onMoveToEnd,
  imageIndex,
  totalImages,
  removeMedia,
  sort_by,
}: ViewerProps) {
  //Image zoom
  const containerRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLElement>(null)

  const [scale, setScale] = useState(1)
  const [translate, setTranslate] = useState({ x: 0, y: 0 })
  const [isLoaded, setIsLoaded] = useState(false)

  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(0)

  const [paused, setPaused] = useState(false)

  useEffect(() => {
    setScale(1)
    setTranslate({ x: 0, y: 0 })
    setPaused(false)
    setPosition(0)
    setDuration(0)
  }, [mediaSrc])

  function onInternalHome() {
    if (leftEnabled) {
      containerRef.current && (containerRef.current.style.cursor = '')
      onHome()
    }
  }

  function onInternalEnd() {
    if (rightEnabled) {
      containerRef.current && (containerRef.current.style.cursor = '')
      onEnd()
    }
  }

  useKeydown(
    {
      ArrowLeft: internalOnLeftClick,
      ArrowRight: internalOnRightClick,
      s: onSave,
      S: onSave,
      Delete: deleteImage,
      Home: onInternalHome,
      End: onInternalEnd,
      ArrowUp: onMoveForward,
      ArrowDown: onMoveBackward,
    },
    [
      containerRef,
      leftEnabled,
      rightEnabled,
      onLeftClick,
      onRightClick,
      mediaSrc,
    ]
  )

  async function deleteImage() {
    if (!mediaSrc) return

    nukeImage()
  }

  async function onSave(e: KeyboardEvent) {
    if (!e.ctrlKey || !mediaSrc) return
    // check if shift is pressed
    if (e.shiftKey) {
      const result = await moveAs(mediaSrc)
      //if (result) removeMedia()
    } else {
      saveAs(mediaSrc)
    }
  }

  function internalOnLeftClick(e: KeyboardEvent) {
    if (e.ctrlKey) {
      onMoveToFront()
    } else if (e.shiftKey) {
      // jump 5 seconds
      try {
        const video = imgRef.current as HTMLVideoElement
        video.currentTime = video.currentTime - 5

        let newTime = video.currentTime - 5
        newTime = newTime < 0 ? 0 : newTime

        setPosition(parseInt(newTime.toString()))
        setDuration(parseInt(video.duration.toString()))
      } catch (error) {}
    } else if (leftEnabled) {
      containerRef.current && (containerRef.current.style.cursor = '')
      onLeftClick()
    }
  }

  function internalOnRightClick(e: KeyboardEvent) {
    if (e.ctrlKey) {
      onMoveToEnd()
    } else if (e.shiftKey) {
      // jump 5 seconds
      try {
        const video = imgRef.current as HTMLVideoElement

        video.currentTime = video.currentTime + 5
        let newTime = video.currentTime + 5
        newTime = newTime > video.duration ? 0 : newTime

        setPosition(parseInt(newTime.toString()))
        setDuration(parseInt(video.duration.toString()))
      } catch (error) {}
    } else if (rightEnabled) {
      containerRef.current && (containerRef.current.style.cursor = '')
      onRightClick()
    }
  }

  function includesVideo(url: string) {
    url = url.toLowerCase()
    return (
      url.includes('.mp4') ||
      url.includes('.webm') ||
      url.includes('.m4v') ||
      url.includes('.mov') ||
      url.includes('.mkv') ||
      url.includes('.MP4')
    )
  }

  // Accept imageSrc as a prop
  return (
    <div
      ref={containerRef}
      className='h-dvh overflow-hidden flex justify-center relative bg-transparent'
      onClick={() => setPaused(!paused)}
    >
      {mediaSrc && !includesVideo(mediaSrc) && (
        <>
          <ZoomPanel
            scale={scale}
            setScale={setScale}
            translate={translate}
            setTranslate={setTranslate}
          >
            <ImageDisplay
              imgRef={imgRef as React.RefObject<HTMLImageElement>}
              translate={translate}
              scale={scale}
              mediaSrc={mediaSrc}
            />
          </ZoomPanel>
          <BackgroundBlur mediaSrc={mediaSrc} />
        </>
      )}

      {mediaSrc && includesVideo(mediaSrc) && (
        <>
          <ZoomPanel
            scale={scale}
            setScale={setScale}
            translate={translate}
            setTranslate={setTranslate}
          >
            <VideoDisplay
              vidRef={imgRef as React.RefObject<HTMLVideoElement>}
              translate={translate}
              scale={scale}
              mediaSrc={mediaSrc}
              muted={muted}
              show={show}
              paused={paused}
              isLoaded={isLoaded}
              setIsLoaded={setIsLoaded}
              setPaused={setPaused}
              onMutedChange={onMutedChange}
              position={position}
              duration={duration}
              setDuration={setDuration}
            />
          </ZoomPanel>
          <ProgressBar
            show={show}
            vidRef={imgRef as React.RefObject<HTMLVideoElement>}
            paused={paused}
            isLoaded={isLoaded}
          />
          <BackgroundVideoBlur mediaSrc={mediaSrc} />
        </>
      )}

      <NavButtons
        leftEnabled={leftEnabled}
        rightEnabled={rightEnabled}
        onLeftClick={internalOnLeftClick}
        onRightClick={internalOnRightClick}
      />

      {mediaSrc && sort_by && sort_by === 'Rating' && (
        <div
          className={`fixed flex justify-center bottom-28 left-0 right-0 h-0 z-50 `}
          onClick={e => e.stopPropagation()}
        >
          <Rating
            path={mediaSrc}
            onMoveForward={onMoveForward}
            onMoveBackward={onMoveBackward}
            index={imageIndex ?? undefined}
            total={totalImages}
            show={show}
          />
        </div>
      )}
    </div>
  )
}

export default Viewer
