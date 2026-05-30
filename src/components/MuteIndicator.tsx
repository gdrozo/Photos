import { VolumeX } from 'lucide-react'
import TranslucentPanel from '../generics/TranslucentPanel'
import './MuteIndicator.css'

interface MuteIndicatorProps {
  muted: boolean
  show: boolean
}

export default function MuteIndicator({ muted, show }: MuteIndicatorProps) {
  //if (!show) return null

  return (
    <div
      id='caca'
      className={`fixed bottom-4 right-4 transition-opacity duration-300 
        ${muted ? 'opacity-100' : 'opacity-0'} ${
        !show && muted ? 'pop-up-animation' : ''
      }`}
    >
      <TranslucentPanel className='p-3 rounded-full'>
        <VolumeX className='size-5' />
      </TranslucentPanel>
    </div>
  )
}
