import { useRef } from 'react'
import { useMouseListener } from './useMouseListener'

export default function useAutoHideCursor(
  hidable: boolean,
  setShow: (value: boolean) => void
) {
  const lastMouseMove = useRef<number>(null)
  const prevMouse = useRef(document.body.style.cursor)

  useMouseListener(
    e => {
      if (lastMouseMove.current) {
        clearTimeout(lastMouseMove.current)
      }

      // if the mouse is hidden, show it
      document.body.style.cursor = prevMouse.current
      setShow(true)

      function onTimeout() {
        if (!hidable) return

        prevMouse.current = document.body.style.cursor
        document.body.style.cursor = 'none'
        lastMouseMove.current = null
        setShow(false)
      }

      // in one second, hide the mouse
      if (lastMouseMove.current !== null) clearTimeout(lastMouseMove.current)
      lastMouseMove.current = setTimeout(onTimeout, 1500)
    },
    [hidable]
  )
}
