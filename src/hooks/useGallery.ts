import { useEffect, useRef, useState } from 'react'
import { open } from '@tauri-apps/plugin-dialog'
import { invoke } from '@tauri-apps/api/core'
import { MediaInfo, SortByOptions } from '../types/media'
import { getFolderPath } from '../util/pathUtil'
import { removeAtIndex } from '../util/arrayUtil'
import { getImageIndex } from '../util/imageUtil'
import {
  listMediaFilesRecursive,
  nukeFile,
  watchDirectory,
  onDirectoryChanged,
  listMediaFiles,
} from '../util/fileUtil'
import { setRating as saveRating } from '../util/ratingUtil'

export enum OpenType {
  Image,
  Folder,
}

export default function useGallery(sort_by: SortByOptions) {
  const [folderPath, setFolderPath] = useState<string | null>(null)

  const [imagesState, setImagesState] = useState<MediaInfo[]>([])
  const [imagesStateId, setImagesStateId] = useState(0)

  const [imageIndex, setImageIndex] = useState<number | null>(null)
  const [leftEnabled, setLeftEnabled] = useState<boolean>(false)
  const [rightEnabled, setRightEnabled] = useState<boolean>(false)
  const [openType, setOpenType] = useState(OpenType.Image)

  const reloadVersion = useRef(0)

  const lastDirection = useRef<string>(undefined)

  useEffect(() => {
    ;(async () => {
      const startupFile: string = await invoke('get_startup_file')
      if (!startupFile || sort_by === undefined || imageIndex !== null) return

      const folder = getFolderPath(startupFile)
      setFolderPath(folder)

      const { items, index } = await getImageIndex(startupFile, sort_by)

      setImageIndex(index)

      setLeftEnabled(index > 0)
      setRightEnabled(items.length > 1 && index < items.length - 1)

      setImagesState(items)
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort_by])

  // Watch for folder changes
  useEffect(() => {
    if (folderPath) {
      watchDirectory(folderPath)
    }
  }, [folderPath])

  // Listen for directory update events
  useEffect(() => {
    if (!folderPath) return

    let unlisten: (() => void) | undefined

    const setupListener = async () => {
      unlisten = await onDirectoryChanged(payload => {
        let ver = parseInt(payload.payload)
        if (reloadVersion.current < ver) {
          reloadVersion.current = ver
          debugger
          if (folderPath) {
            if (openType === OpenType.Folder) {
              internalOpenFolderRecusive(folderPath)
            } else {
              openFolder(folderPath)
            }
          }
        }
      })
    }

    setupListener()

    return () => {
      if (unlisten) unlisten()
    }
  }, [folderPath, sort_by, openType, imageIndex, reloadVersion])

  const openImage = async () => {
    try {
      const selected = await open({
        multiple: false,
        filters: [
          {
            name: 'Image',
            extensions: [
              'png',
              'jpeg',
              'jpg',
              'gif',
              'bmp',
              'webp',
              'mp4',
              'm4v',
              'MP4',
              'webm',
            ],
          },
        ],
      })

      if (!selected) return
      openGivenImage(selected)
    } catch (error) {
      console.error('Error opening image:', error)
    }
  }

  async function openGivenImage(path: string) {
    const folder = getFolderPath(path)
    setFolderPath(folder)

    const { items, index } = await getImageIndex(path, sort_by)

    setImageIndex(index)

    setLeftEnabled(index > 0)
    setRightEnabled(items.length > 1 && index < items.length - 1)

    setImagesState(items)
  }

  async function reOrder(newSortBy: SortByOptions) {
    if (imageIndex === null) return
    const current = imagesState[imageIndex]
    const { items, index } = await getImageIndex(current.path, newSortBy)

    setImageIndex(index)

    setLeftEnabled(index > 0)
    setRightEnabled(items.length > 1 && index < items.length - 1)

    setImagesState(items)
  }

  function onLeftClick() {
    lastDirection.current = 'left'
    const nextImage = (imageIndex || 0) - 1

    if (nextImage < 0) return
    setImageIndex(nextImage)

    setLeftEnabled(nextImage > 0)

    setRightEnabled(
      imagesState.length > 1 && nextImage < imagesState.length - 1
    )
  }

  function onHome(images?: MediaInfo[]) {
    let is = images ? images : imagesState

    lastDirection.current = 'left'
    const nextImage = 0

    if (nextImage < 0) return
    setImageIndex(nextImage)

    setLeftEnabled(nextImage > 0)

    setRightEnabled(is.length > 1 && nextImage < is.length - 1)
  }

  function onEnd() {
    lastDirection.current = 'right'
    let nextImage = imagesState.length - 1

    if (nextImage >= imagesState.length) return
    setImageIndex(nextImage)

    setLeftEnabled(nextImage > 0)

    setRightEnabled(
      imagesState.length > 1 && nextImage < imagesState.length - 1
    )
  }

  async function removeMedia() {
    if (imageIndex === null) return

    if (imageIndex === imagesState.length - 1) {
      if (imageIndex === 0) {
        setImageIndex(null)
      } else {
        setImageIndex(imageIndex - 1)
      }
    } else if (lastDirection.current === 'left' && imageIndex > 0) {
      setImageIndex(imageIndex - 1)
    }
    setImagesStateId(imagesStateId + 1)
    setImagesState(removeAtIndex(imagesState, imageIndex))
  }

  async function nukeImage() {
    if (imageIndex === null) return
    // will throw if index invalid, but keep same behaviour as original
    const success = await nukeFile(imagesState[imageIndex]?.path)

    //if (!success) return

    //removeMedia()
  }

  function onRightClick() {
    lastDirection.current = 'right'
    let nextImage = (imageIndex || 0) + 1

    if (nextImage >= imagesState.length) return
    setImageIndex(nextImage)

    setLeftEnabled(nextImage > 0)

    setRightEnabled(
      imagesState.length > 1 && nextImage < imagesState.length - 1
    )
  }

  type SavedPosition = {
    path: string
    type: OpenType
    index: number
    folder: string
  }

  function stringifyPosition(position: SavedPosition) {
    return JSON.stringify(position)
  }

  function savePosition() {
    if (imageIndex === null) return

    if (imagesState[imageIndex] === undefined) return
    if (folderPath === undefined || folderPath === null) return

    localStorage.setItem(
      'savedImage',
      stringifyPosition({
        folder: folderPath,
        path: imagesState[imageIndex].path,
        type: openType,
        index: imageIndex,
      })
    )
  }

  async function restorePosition() {
    const savedImage = localStorage.getItem('savedImage')
    if (savedImage === null) return

    const info = JSON.parse(savedImage) as SavedPosition
    const openType = info.type === 0 ? OpenType.Image : OpenType.Folder
    setOpenType(openType)

    if (openType === OpenType.Image) openGivenImage(info.path)
    else {
      setFolderPath(info.folder)
      listMediaFilesRecursive(info.folder, sort_by).then(files => {
        setImagesState(files)
        setImageIndex(info.index)

        if (info.index < 0) return
        if (info.index > files.length - 1) return

        setLeftEnabled(info.index > 0)

        setRightEnabled(info.index < files.length - 1)
      })
    }
  }

  function getFolderPath(path: string) {
    return path.substring(0, path.lastIndexOf('\\'))
  }

  function openFolderRecusive() {
    open({ multiple: false, directory: true }).then(folder => {
      if (!folder) return
      internalOpenFolderRecusive(folder)
    })
  }

  function openFolder(folder: string) {
    setFolderPath(folder)
    listMediaFiles(folder, sort_by).then(files => {
      setImagesState(files)

      debugger
      if (imageIndex === null) {
        onHome(files)
        return
      }

      if (imageIndex >= files.length) {
        if (imageIndex - 1 >= files.length || imageIndex - 1 < 0) {
          onHome(files)
          return
        }
        setImageIndex(imageIndex - 1)
        return
      }
    })
  }

  function internalOpenFolderRecusive(folder: string) {
    setFolderPath(folder)
    listMediaFilesRecursive(folder, sort_by).then(files => {
      setImagesState(files)
      onHome(files)
    })
  }

  async function updateRating(index: number, rating: number) {
    const item = imagesState[index]
    if (!item) return

    await saveRating(item.path, rating)

    setImagesState(prev => {
      const next = [...prev]
      if (next[index]) {
        next[index] = { ...next[index], rating }
      }
      return next
    })
  }

  async function moveImage(index: number, direction: 'forward' | 'backward') {
    if (imagesState.length < 2) return
    const neighborIndex = direction === 'forward' ? index - 1 : index + 1
    if (neighborIndex < 0 || neighborIndex >= imagesState.length) return

    const current = imagesState[index]
    const neighbor = imagesState[neighborIndex]

    let newRating: number
    if (direction === 'forward') {
      newRating = neighbor.rating + 1
    } else {
      newRating = neighbor.rating - 1
    }

    await saveRating(current.path, newRating)

    const updatedCurrent = { ...current, rating: newRating }
    setImagesState(prev => {
      const next = [...prev]
      const temp = updatedCurrent
      next[index] = next[neighborIndex]
      next[neighborIndex] = temp
      return next
    })
  }

  async function moveToExtreme(index: number, direction: 'front' | 'end') {
    if (imagesState.length < 2) return
    const current = imagesState[index]
    if (!current) return

    let newRating: number
    if (direction === 'front') {
      newRating = (imagesState[0]?.rating ?? 0) + 1
    } else {
      newRating = (imagesState[imagesState.length - 1]?.rating ?? 0) - 1
    }

    await saveRating(current.path, newRating)

    const updatedCurrent = { ...current, rating: newRating }
    setImagesState(prev => {
      const next = prev.filter((_, i) => i !== index)
      if (direction === 'front') {
        next.unshift(updatedCurrent)
      } else {
        next.push(updatedCurrent)
      }
      return next
    })
  }

  return {
    folderPath,
    imagesState,
    imagesStateId,
    imageIndex,
    leftEnabled,
    rightEnabled,
    openType,
    setOpenType,
    openImage,
    reOrder,
    onLeftClick,
    onRightClick,
    onHome,
    onEnd,
    nukeImage,
    removeMedia,
    savePosition,
    restorePosition,
    openFolder: openFolderRecusive,
    setFolderPath,
    setImagesState,
    setImageIndex,
    updateRating,
    moveImageForward: (index: number) => moveImage(index, 'forward'),
    moveImageBackward: (index: number) => moveImage(index, 'backward'),
    moveToFront: (index: number) => moveToExtreme(index, 'front'),
    moveToEnd: (index: number) => moveToExtreme(index, 'end'),
  }
}
