import { ChevronLeft, ChevronRight, Hash } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { getRating } from '../util/ratingUtil'
import useSyncState from '../hooks/useSyncState'

interface RatingProps {
  path: string
  onMoveForward?: () => void
  onMoveBackward?: () => void
  index?: number
  total?: number
  show?: boolean
}

export default function Rating({
  path,
  onMoveForward,
  onMoveBackward,
  index,
  total,
  show,
}: RatingProps) {
  const [rating, setRating] = useState(0)
  const [showState, setShowState] = useSyncState(show)

  const previusPathRef = useRef(path)

  useEffect(() => {
    if (previusPathRef.current === path) {
      setShowState(true)
      setTimeout(() => {
        setShowState(false)
      }, 300)
    }
    previusPathRef.current = path
  }, [path, index, setShowState])

  useEffect(() => {
    getRating(path).then(setRating)
  }, [path])

  return (
    <div
      className={`absolute top-0 flex gap-4 items-center bg-white/5 backdrop-blur-xl px-4 py-2 rounded-2xl border border-white/10 
                    shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] transition-all hover:bg-white/10  duration-300 ${
                      showState
                        ? 'opacity-100'
                        : 'opacity-0 pointer-events-none'
                    }`}
    >
      <button
        title='Move Forward (To Front)'
        className='focus:outline-none transition-all duration-200 hover:scale-125 active:scale-90 group p-1 hover:bg-white/10 rounded-full disabled:opacity-30'
        onClick={onMoveForward}
        disabled={index === 0}
      >
        <ChevronLeft className='size-6 text-white/60 group-hover:text-white transition-colors' />
      </button>
      <div className='flex flex-col items-center min-w-[60px]'>
        <div className='flex items-center gap-1 text-white/40 text-[10px] uppercase font-bold tracking-tighter'>
          <Hash size={10} />
          <span>Position</span>
        </div>
        <span className='text-white font-mono text-lg leading-none'>
          {index !== undefined ? index + 1 : '-'}
        </span>
      </div>
      <button
        title='Move Backward (To Back)'
        className='focus:outline-none transition-all duration-200 hover:scale-125 active:scale-90 group p-1 hover:bg-white/10 rounded-full disabled:opacity-30'
        onClick={onMoveBackward}
        disabled={
          index !== undefined && total !== undefined && index >= total - 1
        }
      >
        <ChevronRight className='size-6 text-white/60 group-hover:text-white transition-colors' />
      </button>
    </div>
  )
}
