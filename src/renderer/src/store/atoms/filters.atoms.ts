import { atom } from 'jotai'
import { useAtom } from 'jotai'
import type { FilterOptions } from '../../components/FilterPanel'

export const filtersAtom = atom<FilterOptions>({
  chromaStatus: 'all',
  favoriteSkins: false,
  championTags: [],
  rarity: 'all'
})

export const useFilters = () => useAtom(filtersAtom)
