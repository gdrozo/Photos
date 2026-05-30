import { useState } from 'react'
import './BottomBar.css'
import TranslucentPanel from './generics/TranslucentPanel'

// prop definitions
interface BottomBarProps {
  at: number
  total: number
  show: boolean
  setHidable: (hidable: boolean) => void
  setAt: (at: number) => void
}

function BottomBar({ at, total, show, setHidable, setAt }: BottomBarProps) {
  const [isEditing, setIsEditing] = useState(false)
  console.log('at', at)
  const [input, setInput] = useState(at + 1)

  function onClick() {
    if (isEditing) {
      setIsEditing(false)
      setHidable(true)
      setAt(input - 1)
    } else {
      setIsEditing(true)
      setHidable(false)
    }
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter') onClick()
    else if (e.key === 'Escape') setIsEditing(false)
    else if (e.key === 'ArrowUp' && input !== undefined) {
      setInput(input - 1)
    } else if (e.key === 'ArrowDown' && input !== undefined) setInput(input + 1)
  }

  return (
    <div className='fixed left-0 right-0 bottom-0 flex justify-center pointer-events-nones'>
      {total > 0 && at !== undefined && (
        <TranslucentPanel
          id='tata'
          className='absolute bottom-4 text-sm px-2 py-1 rounded-lg text-white/50'
          style={{
            animation:
              (show ? 'slide-in' : 'slide-out') + ' 0.5s ease-in-out forwards',
          }}
        >
          {!isEditing && (
            <div onClick={onClick}>
              {at + 1} / {total}
            </div>
          )}
          {isEditing && (
            <div>
              <input
                autoFocus
                type='number'
                min={0}
                max={total - 1}
                defaultValue={at + 1}
                className='focus:outline-none'
                onChange={e => setInput(parseInt(e.target.value))}
                onKeyDown={onKeyDown}
              />
            </div>
          )}
        </TranslucentPanel>
      )}
    </div>
  )
}

export default BottomBar
