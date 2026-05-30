import { useState } from 'react'
import './App.css'
import Viewer from './Viewer'
import useKeydown from './hooks/useKeydown'
import useGallery, { OpenType } from './hooks/useGallery'
import useConfiguration from './hooks/useConfiguration'
import { parseSortBy } from './types/media'
import useAutoHideCursor from './hooks/useAutoHideCursor'
import TopBar from './components/topbar/TopBar'
import BottomBar from './BottomBar'
import Config from './Config'

function App() {
  // configuration (persisted)
  const [sort_by, setSortByBase] = useConfiguration('sort_by', () => {}) as [
    string | undefined,
    (value: string) => void
  ]

  const [muted, setMuted] = useConfiguration('muted', () => {}, 'false') as [
    string | undefined,
    (value: string) => void
  ]

  // local UI state
  const [showConfig, setShowConfig] = useState(false)
  const [hidable, setHidable] = useState(true)
  const [show, setShow] = useState(false)

  //if (sort_by === undefined) return <div>Loading...</div>

  // gallery state and actions encapsulated in a hook
  const gallery = useGallery(parseSortBy(sort_by))

  // wrap the configuration setter so we also tell the gallery to reorder
  const setSortBy = (value: string) => {
    setSortByBase(value)
    if (gallery && typeof gallery.reOrder === 'function')
      gallery.reOrder(parseSortBy(value))
  }

  // auto hide cursor behaviour (moved to a hook)
  useAutoHideCursor(hidable, setShow)

  function toggleMute() {
    setMuted(`${!muted}`)
  }

  function onOpen(e: KeyboardEvent) {
    if (!e.ctrlKey) {
      gallery.setOpenType(OpenType.Image)
      gallery.openImage()
    } else {
      gallery.setOpenType(OpenType.Folder)
      gallery.openFolder()
    }
  }

  // keyboard bindings
  useKeydown({ o: onOpen, m: toggleMute }, [gallery.openImage, toggleMute])

  return (
    <main className='bg-black/50 h-dvh w-dvw text-white grid grid-rows-1 grid-cols-1 overflow-hidden'>
      <TopBar
        openImage={() => {
          gallery.setOpenType(OpenType.Image)
          gallery.openImage()
        }}
        openFolder={() => {
          gallery.setOpenType(OpenType.Folder)
          gallery.openFolder()
        }}
        imageName={
          gallery.imagesState && gallery.imageIndex !== null
            ? gallery.imagesState[gallery.imageIndex]
            : null
        }
        savePosition={gallery.savePosition}
        restorePosition={gallery.restorePosition}
        show={show}
        onDelete={gallery.nukeImage}
        setHidable={setHidable}
        showConfig={setShowConfig}
        setSortBy={setSortBy}
        sortBy={sort_by}
      />

      {gallery.imagesState && gallery.imagesStateId !== undefined && (
        <Viewer
          mediaSrc={
            gallery.imageIndex !== null
              ? gallery.imagesState[gallery.imageIndex]?.path
              : undefined
          }
          leftEnabled={gallery.leftEnabled}
          rightEnabled={gallery.rightEnabled}
          onLeftClick={gallery.onLeftClick}
          onRightClick={gallery.onRightClick}
          onHome={gallery.onHome}
          onEnd={gallery.onEnd}
          nukeImage={gallery.nukeImage}
          removeMedia={gallery.removeMedia}
          muted={muted === 'true'}
          show={show}
          sort_by={sort_by}
          onMutedChange={muted => setMuted(`${muted}`)}
          onMoveForward={() => {
            if (gallery.imageIndex !== null)
              gallery.moveImageForward(gallery.imageIndex)
          }}
          onMoveBackward={() => {
            if (gallery.imageIndex !== null)
              gallery.moveImageBackward(gallery.imageIndex)
          }}
          onMoveToFront={() => {
            if (gallery.imageIndex !== null)
              gallery.moveToFront(gallery.imageIndex)
          }}
          onMoveToEnd={() => {
            if (gallery.imageIndex !== null)
              gallery.moveToEnd(gallery.imageIndex)
          }}
          imageIndex={gallery.imageIndex}
          totalImages={gallery.imagesState.length}
        />
      )}
      {gallery.imageIndex !== null && (
        <BottomBar
          at={gallery.imageIndex}
          total={gallery.imagesState.length}
          show={show}
          setHidable={setHidable}
          setAt={gallery.setImageIndex}
        />
      )}

      {showConfig && <Config />}
    </main>
  )
}

export default App
