import { Trash2 } from 'lucide-react'
import { FolderOpen } from 'lucide-react'
import { ArchiveRestore } from 'lucide-react'
import { Brush } from 'lucide-react'
import { ArrowDownWideNarrow } from 'lucide-react'
import { Bookmark } from 'lucide-react'
import { X } from 'lucide-react'
import useAnimation from '../../hooks/useAnimation'
import { MediaInfo } from '../../types/media'
import TranslucentPanel from '../../generics/TranslucentPanel'

// prop definitions
interface LeftBarProps {
  openImage: () => void
  openFolder: () => void
  restorePosition: () => void
  savePosition: () => void
  onDelete: () => void
  show: boolean
  setSortBy: (sort_by: string) => void
  sortBy?: string
  setHidable: React.Dispatch<React.SetStateAction<boolean>>
  image: MediaInfo | null
}

function LeftBar({
  openImage,
  openFolder,
  restorePosition,
  savePosition,
  onDelete,
  show,
  setSortBy,
  sortBy,
  setHidable,
  image,
}: LeftBarProps) {
  const [leftBarRef, setAnimation] = useAnimation(() => {
    return show ? 'expand-animation' : 'collapse-animation'
  }, [show]) as [React.RefObject<HTMLDivElement>, (value: string) => void]

  function onOrder() {
    setAnimation('order-animation')
    setHidable(false)
  }

  function onCloseOrder() {
    setAnimation('close-order-animation')
    setHidable(true)
  }

  return (
    <div className='flex items-center' data-tauri-drag-region>
      <TranslucentPanel
        className={
          'flex flex-col justify-center px-3 py-2 relative 0.5s ease-in-out forwards max-w-full'
        }
        ref={leftBarRef}
      >
        <div className='relative flex'>
          <button className='opacity-70 hover:opacity-100 overflow-hidden w-5 | toShow'>
            <Brush className='size-5 stroke-[1.5px]' />
          </button>

          <button
            className={`hover:opacity-100 overflow-hidden w-5 mr-3 opacity-70 | toHide`}
            onClick={openImage}
            onContextMenu={openFolder}
          >
            <FolderOpen className='size-5 stroke-[1.5px]' />
          </button>

          <button
            className={`hover:opacity-100 overflow-hidden w-5 mr-3 opacity-70 | toHide`}
            onClick={restorePosition}
          >
            <ArchiveRestore className='size-5 stroke-[1.5px]' />
          </button>

          <button
            className={`hover:opacity-100 overflow-hidden w-5 mr-3 opacity-70 | toHide`}
            onClick={savePosition}
          >
            <Bookmark className='size-5 stroke-[1.5px]' />
          </button>

          <button
            className={`hover:opacity-100 overflow-hidden w-5 mr-3 opacity-70 | toHide`}
            onClick={onDelete}
          >
            <Trash2 className='size-5 stroke-[1.5px]' />
          </button>

          <button
            className={
              'opacity-70 hover:opacity-100 overflow-hidden w-5 | toHide order-button'
            }
            onClick={onOrder}
          >
            <ArrowDownWideNarrow className='size-5 stroke-[1.5px]' />
          </button>

          <div
            className={
              'opacity-70 hover:opacity-100 overflow-hidden text-sm ml-2 | stoHide'
            }
          >
            {image && image.size && fromBytesToProperUnit(image.size)}
          </div>

          <button
            className={
              'opacity-70 hover:opacity-100 overflow-hidden w-5 hidden | close-button'
            }
            onClick={onCloseOrder}
          >
            <X className='size-5 stroke-[1.5px]' />
          </button>
        </div>

        <button
          disabled={sortBy === 'Date'}
          className={`pl-2 pb-1 hidden text-start ${
            sortBy === 'Date' ? 'chosen-order' : ''
          } | order-option`}
          onClick={() => setSortBy('Date')}
        >
          Date
        </button>
        <button
          disabled={sortBy === 'Name'}
          className={`pl-2 pb-1 hidden text-start ${
            sortBy === 'Name' ? 'chosen-order' : ''
          } | order-option`}
          onClick={() => setSortBy('Name')}
        >
          Name
        </button>
        <button
          disabled={sortBy === 'Size'}
          className={`pl-2 pb-1 hidden text-start ${
            sortBy === 'Size' ? 'chosen-order' : ''
          } | order-option`}
          onClick={() => setSortBy('Size')}
        >
          Size
        </button>
        <button
          disabled={sortBy === 'Rating'}
          className={`pl-2 pb-1 hidden text-start ${
            sortBy === 'Rating' ? 'chosen-order' : ''
          } | order-option`}
          onClick={() => setSortBy('Rating')}
        >
          Rating
        </button>
      </TranslucentPanel>
    </div>
  )
}

function fromBytesToProperUnit(bytes: number) {
  // No decimal point, all round to whole number
  // Convert bytes to MB if greater than 1Mb
  if (bytes > 1024 * 1024) {
    return Math.round(bytes / (1024 * 1024)) + 'MB'
  }

  // Convert bytes to KB if greater than 1Kb
  if (bytes > 1024) {
    return Math.round(bytes / 1024) + 'KB'
  }

  // Convert bytes to bytes if less than 1Kb
  return Math.round(bytes) + 'bytes'
}

export default LeftBar
