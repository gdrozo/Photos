import { useEffect } from 'react'

export type KeyAction = {
  [key: string]: (e: KeyboardEvent) => void
}

export default function useKeydown(
  keyActionMap: KeyAction,
  dependencies: any[]
) {
  useEffect(
    () => {
      // Set the key press event listener
      const keydownListener = (e: KeyboardEvent) => {
        
        if (keyActionMap[e.key]) {
          keyActionMap[e.key](e)
        }
      }

      window.addEventListener('keydown', keydownListener)

      return () => {
        // Remove the key press event listener
        window.removeEventListener('keydown', keydownListener)
      }
    },
    Array.isArray(dependencies) ? dependencies : [dependencies]
  )
}
