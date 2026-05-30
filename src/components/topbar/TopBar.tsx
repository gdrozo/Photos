import { getCurrentWindow } from '@tauri-apps/api/window'
import './TopBar.css'
import useKeydown from '../../hooks/useKeydown'
import LeftBar from './LeftBar'
import { MediaInfo } from '../../types/media'
import CenterBar from './CenterBar'
import RightBar from './RightBar'

// prop definitions
interface TopBarProps {
  openImage: () => void
  openFolder: () => void
  imageName: MediaInfo | null
  savePosition: () => void
  restorePosition: () => void
  onDelete: () => void
  show: boolean
  setHidable: React.Dispatch<React.SetStateAction<boolean>>
  showConfig: React.Dispatch<React.SetStateAction<boolean>>
  setSortBy: (sort_by: string) => void
  sortBy?: string
}

function TopBar({
  openImage,
  openFolder,
  imageName,
  savePosition,
  restorePosition,
  onDelete,
  show,
  setHidable,
  showConfig,
  setSortBy,
  sortBy,
}: TopBarProps) {
  const appWindow = getCurrentWindow()

  useKeydown({ Escape: () => appWindow.close() }, [appWindow])

  function onMouseEnter() {
    setHidable(false)
  }

  function onMouseLeave() {
    setHidable(true)
  }

  return (
    <div
      className='fixed top-0 left-0 right-0 z-10'
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className='hidden expand-animation'></div>
      <div
        data-tauri-drag-region
        className='grid grid-cols-[25%_50%_25%] justify-items-stretch items-start p-2 h-full'
      >
        <LeftBar
          openImage={openImage}
          openFolder={openFolder}
          restorePosition={restorePosition}
          savePosition={savePosition}
          onDelete={onDelete}
          show={show}
          setSortBy={setSortBy}
          sortBy={sortBy}
          setHidable={setHidable}
          image={imageName}
        />
        <CenterBar imageName={imageName} show={show} />
        <RightBar show={show} showConfig={showConfig} />
      </div>
    </div>
  )
}

export default TopBar
