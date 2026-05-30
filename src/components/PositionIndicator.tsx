import { VolumeX } from 'lucide-react'
import TranslucentPanel from '../generics/TranslucentPanel'
import './MuteIndicator.css'
import { useEffect, useState } from 'react'

interface PositionIndicatorProps {
  position: number
  duration: number
}

export default function PositionIndicator({
  position,
  duration,
}: PositionIndicatorProps) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    setShow(true)
    setTimeout(() => {
      setShow(false)
    }, 250)
  }, [position, duration, setShow])

  return (
    <>
    {typeof position === 'number' && typeof duration === 'number' && !isNaN(position) && !isNaN(duration) && ( 
      <div
      className={`fixed bottom-4 left-4 transition-opacity duration-300 
        ${!show ? 'pop-up-animation' : ''}`}
        >

      <TranslucentPanel className='p-3 rounded-full'>
        {position} / {duration} 
      </TranslucentPanel>
    </div>
    )}
    </>

  )

}
