import TranslucentPanel from '../../generics/TranslucentPanel'
import { MediaInfo } from '../../types/media'
import { showInFolder } from '../../util/fileUtil'

// prop definitions
interface CenterBarProps {
  imageName: MediaInfo | null
  show: boolean
}

function CenterBar({ imageName, show }: CenterBarProps) {
  if (imageName === null) return <div></div>

  function onClick() {
    if (!imageName) return
    showInFolder(imageName.path)
  }

  return (
    <div data-tauri-drag-region className='flex justify-center '>
      <TranslucentPanel
        className='flex space-x-4 px-3 py-2'
        style={{
          animation:
            (show ? 'slide-up-down' : 'slide-bottom-up') +
            ' 0.5s ease-in-out forwards',
        }}
      >
        <button
          onClick={onClick}
          //data-tauri-drag-region
          className='text-sm font-light truncate max-w-[20rem] opacity-50 hover:opacity-100'
        >
          {imageName.path}
        </button>
      </TranslucentPanel>
    </div>
  )
}

export default CenterBar
