import { useEffect, useRef } from 'react'

export default function useAnimation(
  onChange: () => string,
  dependencies: any[] = []
) {
  const elementRef = useRef<HTMLElement>(null)
  const prevAnimation = useRef<string | null>(null)

  useEffect(() => {
    if (elementRef.current === null || elementRef.current === undefined) return
    const animation = onChange()

    setAnimation(animation)
  }, [elementRef, ...(Array.isArray(dependencies) ? dependencies : [])])

  const setAnimation = (animation: string) => {
    if (
      elementRef.current === null ||
      elementRef.current === undefined ||
      animation === undefined ||
      animation === null ||
      animation === ''
    )
      return

    if (prevAnimation.current) {
      elementRef.current.classList.remove(prevAnimation.current)
      prevAnimation.current = null
    }

    prevAnimation.current = animation

    elementRef.current.classList.remove(animation)
    elementRef.current.classList.add(animation)
  }

  return [elementRef, setAnimation]
}
