import { useRef, useState, WheelEventHandler, PointerEventHandler } from 'react'

// prop definitions
interface ZoomPanelProps {
  scale: number
  setScale: React.Dispatch<React.SetStateAction<number>>
  translate: { x: number; y: number }
  setTranslate: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>
  children?: React.ReactNode
}

function ZoomPanel({
  scale,
  setScale,
  translate,
  setTranslate,
  children,
}: ZoomPanelProps) {
  if (
    scale === undefined ||
    translate === undefined ||
    scale === null ||
    translate === null ||
    setScale === undefined ||
    setTranslate === undefined
  )
    throw new Error(
      'ZoomPanel: scale, translate, setScale, setTranslate are required to use a ZoomPanel'
    )

  //Image zoom
  const containerRef = useRef<HTMLDivElement>(null)
  const lastClickTimeRef = useRef<number>(undefined)

  //const [scale, setScale] = useState(1)
  //const [translate, setTranslate] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)

  const lastPanRef = useRef({ x: 0, y: 0 })

  const MIN_SCALE = 1
  const MAX_SCALE = 8

  /*useEffect(() => {
    setScale(1)
    setTranslate({ x: 0, y: 0 })
  }, [mediaSrc])*/

  const onWheel: WheelEventHandler<HTMLDivElement> = e => {
    //e.preventDefault()
    const c = containerRef.current
    if (!c) return

    const rect = c.getBoundingClientRect()
    const cursorX = e.clientX - rect.left // coords inside container
    const cursorY = e.clientY - rect.top

    const prevScale = scale
    // Smooth zoom: use exponential so that deltaY scales nicely
    const zoomFactor = Math.exp(-e.deltaY * 0.0015)
    let newScale = prevScale * zoomFactor
    newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, newScale))

    // transform-origin is top-left (0,0). When scaling around top-left,
    // the image point at container coords (cursorX, cursorY) moves.
    // We adjust translate so that the image point under the cursor stays put.
    const dx = cursorX - translate.x
    const dy = cursorY - translate.y

    const ratio = newScale / prevScale
    const newTranslateX = cursorX - dx * ratio
    const newTranslateY = cursorY - dy * ratio

    setScale(newScale)
    if (!containerRef.current) return

    if (scale === 1) {
      containerRef.current.style.cursor = ''
      setTranslate({ x: 0, y: 0 })
    } else {
      containerRef.current.style.cursor = 'grab'
      setTranslate({ x: newTranslateX, y: newTranslateY })
    }
  }

  const onPointerDown: PointerEventHandler<HTMLDivElement> = e => {
    lastClickTimeRef.current = Date.now()

    const c = containerRef.current
    if (!c || !e.target) return
    //e.target.setPointerCapture(e.pointerId)
    setIsPanning(true)
    lastPanRef.current = { x: e.clientX, y: e.clientY }
  }

  const onPointerMove: PointerEventHandler<HTMLDivElement> = e => {
    lastClickTimeRef.current = -1

    if (!isPanning) return

    const last = lastPanRef.current
    const dx = e.clientX - last.x
    const dy = e.clientY - last.y
    lastPanRef.current = { x: e.clientX, y: e.clientY }
    setTranslate(t => ({ x: t.x + dx, y: t.y + dy }))
  }

  const onPointerUp: PointerEventHandler<HTMLDivElement> = e => {
    setIsPanning(false)

    if (
      lastClickTimeRef.current === undefined ||
      lastClickTimeRef.current === -1
    )
      return
    if (Date.now() - lastClickTimeRef.current < 300) {
      lastClickTimeRef.current = -1
    }
  }

  function onDoubleClick() {
    setScale(1)
    setTranslate({ x: 0, y: 0 })
  }

  return (
    <div
      ref={containerRef}
      className='h-dvh w-dvw overflow-hidden flex justify-center relative bg-transparent'
      onWheel={onWheel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={onDoubleClick}
    >
      {children}
    </div>
  )
}

export default ZoomPanel
