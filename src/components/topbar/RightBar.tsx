import { Cog } from 'lucide-react'
import { getCurrentWindow } from '@tauri-apps/api/window'
// @ts-ignore: SVG module declarations may not exist in this project setup
import close from './assets/close.svg'
// @ts-ignore: SVG module declarations may not exist in this project setup
import minimize from './assets/minimize.svg'
// @ts-ignore: SVG module declarations may not exist in this project setup
import maximize from './assets/maximize.svg'
// @ts-ignore: SVG module declarations may not exist in this project setup
import restore from './assets/restore.svg'

import { useState } from 'react'
import TranslucentPanel from '../../generics/TranslucentPanel'

// props declaration
interface RightBarProps {
  show: boolean
  showConfig: React.Dispatch<React.SetStateAction<boolean>>
}

function RightBar({ show, showConfig }: RightBarProps) {
  const appWindow = getCurrentWindow()
  const [minimized, setMinimized] = useState(false)

  return (
    <div className='flex justify-end gap-4' data-tauri-drag-region>
      <TranslucentPanel
        className={
          'flex space-x-4 px-3 py-2 | ' +
          (show ? 'expand-animation' : 'collapse-animation') +
          ' 0.5s ease-in-out forwards'
        }
      >
        <button
          className='opacity-70 hover:opacity-100 | toHide'
          onClick={() => showConfig(true)}
        >
          <Cog className='size-5 stroke-[1.5px]' />
        </button>
        <div className={'controls flex gap-4'}>
          <button
            id='titlebar-minimize'
            title='minimize'
            onClick={() => appWindow.minimize()}
          >
            <img className='size-3' src={minimize} alt='' />
          </button>
          <button
            id='titlebar-maximize'
            title='maximize'
            onClick={() => {
              appWindow.toggleMaximize()
              setMinimized(!minimized)
            }}
          >
            {minimized ? (
              <img className='size-3' src={restore} alt='' />
            ) : (
              <img className='size-3' src={maximize} alt='' />
            )}
          </button>

          <button
            id='titlebar-close'
            title='close'
            onClick={() => appWindow.close()}
          >
            <img className='size-3' src={close} alt='' />
          </button>
        </div>
      </TranslucentPanel>
    </div>
  )
}

export default RightBar
