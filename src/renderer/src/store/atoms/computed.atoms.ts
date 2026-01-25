import { atom } from 'jotai'
import { selectAtom } from 'jotai/utils'
import memoizeOne from 'memoize-one'
import {
  championSearchQueryAtom,
  selectedChampionKeyAtom,
  skinSearchQueryAtom,
  filtersAtom,
  showFavoritesOnlyAtom
} from '../atoms'
import { selectedChampionAtom, championDataAtom } from './champion.atoms'
import { favoritesAtom, downloadedSkinsAtom } from './skin.atoms'
import type { Champion, Skin } from '../../App'
import { getChampionDisplayName } from '../../utils/championUtils'

// Helper function to check if a skin or any of its chromas are favorited
function isSkinOrChromaFavorited(
  favorites: Set<string>,
  championKey: string,
  skinId: string
): boolean {
  // Check if base skin is favorited
  if (favorites.has(`${championKey}_${skinId}_base`)) {
    return true
  }

  // Check if any chroma is favorited
  for (const key of favorites) {
    if (key.startsWith(`${championKey}_${skinId}_`) && !key.endsWith('_base')) {
      return true
    }
  }

  return false
}

interface DisplaySkin {
  champion: Champion
  skin: Skin
}

// Filtered champions based on search
export const filteredChampionsAtom = atom((get) => {
  const championData = get(championDataAtom)
  const searchQuery = get(championSearchQueryAtom)

  if (!championData?.champions) return []

  if (!searchQuery.trim()) return championData.champions

  const searchLower = searchQuery.toLowerCase()
  return championData.champions.filter((champ) => {
    const displayName = getChampionDisplayName(champ)
    return displayName.toLowerCase().includes(searchLower)
  })
})

// All unique champion tags
export const allChampionTagsAtom = atom((get) => {
  const championData = get(championDataAtom)
  if (!championData?.champions) return []

  const tagSet = new Set<string>()
  championData.champions.forEach((champ) => {
    champ.tags.forEach((tag) => tagSet.add(tag))
  })
  return Array.from(tagSet).sort()
})

// 1. Create champion-to-skins lookup (expensive, cache once)
export const championSkinsMapAtom = atom((get) => {
  const championData = get(championDataAtom)
  const downloadedSkins = get(downloadedSkinsAtom)

  if (!championData) return new Map<string, DisplaySkin[]>()

  const map = new Map<string, DisplaySkin[]>()

  // Build map for regular champions
  for (const champion of championData.champions) {
    const skins = champion.skins
      .filter((skin) => skin.num !== 0)
      .map((skin) => ({ champion, skin }))
    map.set(champion.key, skins)
  }

  // Build map for custom skins
  const customSkins: DisplaySkin[] = []
  const championCustomSkins = new Map<string, DisplaySkin[]>()

  downloadedSkins.forEach((downloadedSkin) => {
    if (downloadedSkin.skinName.includes('[User]')) {
      const category = downloadedSkin.category || downloadedSkin.metadata?.category || 'skins'
      if (category !== 'skins') {
        return
      }

      let champion: Champion | undefined

      if (downloadedSkin.championName && downloadedSkin.championName !== 'Custom') {
        champion = championData.champions.find(
          (c) => c.key.toLowerCase() === downloadedSkin.championName.toLowerCase()
        )
      }

      if (!champion) {
        champion = {
          id: -1,
          key: 'Custom',
          name: 'Custom',
          nameEn: 'Custom',
          title: 'Imported Mods',
          image: '',
          skins: [],
          tags: []
        }
      }

      const displayName = downloadedSkin.skinName
        .replace('[User] ', '')
        .replace(/\.(wad|zip|fantome|wad\.client)$/i, '')

      const customSkin: Skin = {
        id: `custom_${downloadedSkin.skinName}`,
        num: -1,
        name: displayName,
        nameEn: displayName,
        chromas: false,
        rarity: 'kNoRarity',
        rarityGemPath: null,
        isLegacy: false,
        skinType: 'custom',
        description: 'Custom imported mod',
        author: downloadedSkin.author
      }

      const displaySkin = { champion, skin: customSkin }

      // Always add to customSkins array (for "Custom" section in sidebar)
      customSkins.push(displaySkin)

      // Also add to champion-specific list if assigned to a real champion
      if (champion.key !== 'Custom') {
        const existing = championCustomSkins.get(champion.key) || []
        existing.push(displaySkin)
        championCustomSkins.set(champion.key, existing)
      }
    }
  })

  // Merge custom skins with champion skins
  championCustomSkins.forEach((customSkinsForChamp, championKey) => {
    const existing = map.get(championKey) || []
    map.set(championKey, [...existing, ...customSkinsForChamp])
  })

  // Add pure custom skins
  map.set('Custom', customSkins)

  return map
})

// 2. Base filtered skins (select champion's skins only)
export const baseFilteredSkinsAtom = atom((get) => {
  const championSkinsMap = get(championSkinsMapAtom)
  const selectedChampion = get(selectedChampionAtom)
  const selectedChampionKey = get(selectedChampionKeyAtom)

  if (selectedChampion) {
    return championSkinsMap.get(selectedChampion.key) || []
  } else if (selectedChampionKey === 'all') {
    // Flatten all skins
    return Array.from(championSkinsMap.values()).flat()
  } else if (selectedChampionKey === 'custom') {
    return championSkinsMap.get('Custom') || []
  }

  return []
})

// 3. Search filter (only active when searching)
export const searchFilteredSkinsAtom = atom((get) => {
  const championSkinsMap = get(championSkinsMapAtom)
  const skins = get(baseFilteredSkinsAtom)
  const searchQuery = get(skinSearchQueryAtom)

  // If searching globally, search all skins
  if (searchQuery.trim()) {
    const searchLower = searchQuery.toLowerCase()
    const allSkins = Array.from(championSkinsMap.values()).flat()
    return allSkins.filter(({ skin }) => skin.name.toLowerCase().includes(searchLower))
  }

  return skins
})

// 4. Favorites filter (only active when enabled)
export const favoritesFilteredSkinsAtom = atom((get) => {
  const skins = get(searchFilteredSkinsAtom)
  const showFavoritesOnly = get(showFavoritesOnlyAtom)

  if (!showFavoritesOnly) return skins

  const favorites = get(favoritesAtom)
  return skins.filter(({ champion, skin }) =>
    isSkinOrChromaFavorited(favorites, champion.key, skin.id)
  )
})

// 5. Rarity filter
export const rarityFilteredSkinsAtom = atom((get) => {
  const skins = get(favoritesFilteredSkinsAtom)
  const filters = get(filtersAtom)

  if (filters.rarity === 'all') return skins

  return skins.filter(({ skin }) => skin.rarity === filters.rarity)
})

// 6. Chroma filter
export const chromaFilteredSkinsAtom = atom((get) => {
  const skins = get(rarityFilteredSkinsAtom)
  const filters = get(filtersAtom)

  if (filters.chromaStatus === 'all') return skins

  return skins.filter(({ skin }) => {
    const hasChromas = skin.chromas && skin.chromaList && skin.chromaList.length > 0
    return filters.chromaStatus === 'has-chromas' ? hasChromas : !hasChromas
  })
})

// 7. Champion tag filter
export const tagFilteredSkinsAtom = atom((get) => {
  const skins = get(chromaFilteredSkinsAtom)
  const filters = get(filtersAtom)

  if (filters.championTags.length === 0) return skins

  return skins.filter(({ champion }) =>
    filters.championTags.some((tag: string) => champion.tags.includes(tag))
  )
})

// 8. Sorting (using memoize-one)
const sortSkins = memoizeOne((skins: DisplaySkin[]) => {
  return [...skins].sort((a, b) => {
    // Default sort: name ascending
    return (a.skin.nameEn || a.skin.name).localeCompare(b.skin.nameEn || b.skin.name)
  })
})

export const displaySkinsAtom = atom((get) => {
  const skins = get(tagFilteredSkinsAtom)
  return sortSkins(skins)
})

// Skin statistics
export const skinStatsAtom = atom((get) => {
  const championData = get(championDataAtom)
  const downloadedSkins = get(downloadedSkinsAtom)

  let total = 0
  let downloaded = 0

  if (championData) {
    championData.champions.forEach((champion) => {
      champion.skins.forEach((skin) => {
        if (skin.num !== 0) {
          total++
          const skinFileName = `${skin.nameEn || skin.name}.zip`.replace(/:/g, '')
          if (
            downloadedSkins.some(
              (ds) => ds.championName === champion.key && ds.skinName === skinFileName
            )
          ) {
            downloaded++
          }
        }
      })
    })
  }

  return { total, downloaded }
})

// Create selector for specific stats
export const downloadedCountAtom = selectAtom(skinStatsAtom, (stats) => stats.downloaded)
export const totalCountAtom = selectAtom(skinStatsAtom, (stats) => stats.total)
