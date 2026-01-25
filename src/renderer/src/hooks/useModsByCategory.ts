import { useMemo } from 'react'
import { useAtomValue } from 'jotai'
import { downloadedSkinsAtom } from '../store/atoms/skin.atoms'
import type { ModCategory } from '../../../main/types'

export function useModsByCategory(category: ModCategory) {
  const downloadedSkins = useAtomValue(downloadedSkinsAtom)

  return useMemo(
    () =>
      downloadedSkins.filter((skin) => {
        const modCategory = skin.category || skin.metadata?.category || 'skins'
        return modCategory === category
      }),
    [downloadedSkins, category]
  )
}
