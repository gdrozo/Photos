import { useEffect } from 'react'

export function useMouseListener(
  onMouseMove: (e: MouseEvent) => void,
  dependencies: any[]
) {
  useEffect(() => {
    window.addEventListener('mousemove', onMouseMove)
    return () => {
      window.removeEventListener('mousemove', onMouseMove)
    }
  }, dependencies)
}
