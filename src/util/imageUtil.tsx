import { invoke } from '@tauri-apps/api/core'
import { MediaInfo, SortByOptions } from '../types/media'

export type IndexedMediaList = {
  items: MediaInfo[]
  index: number
}

export async function getImageIndex(
  current_file: string,
  sort_by: SortByOptions
): Promise<IndexedMediaList> {
  try {
    const result: IndexedMediaList = await invoke('list_image_index', {
      fp: current_file,
      sb: sort_by,
    })
    return result
  } catch (err) {
    console.error('Error reading images:', err)
  }

  return { items: [], index: 0 }
}
