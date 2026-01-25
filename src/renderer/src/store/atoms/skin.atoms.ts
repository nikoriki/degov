import { atom } from 'jotai'

import type { ModCategory, SkinMetadata } from '../../../../main/types'

export interface DownloadedSkin {
  championName: string
  skinName: string
  url: string
  localPath?: string
  source?: 'repository' | 'user' | 'p2p'
  metadata?: SkinMetadata
  author?: string // Author for custom/user mods
  category?: ModCategory
}

// Downloaded skins atom
export const downloadedSkinsAtom = atom<DownloadedSkin[]>([])

// Favorites atom
export const favoritesAtom = atom<Set<string>>(new Set<string>())
