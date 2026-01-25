import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import { useAtomValue } from 'jotai'
import { championDataAtom } from '../../store/atoms/champion.atoms'
import { useChampionData } from '../../hooks/useChampionData'

export const AppHeader = memo(() => {
  const { t } = useTranslation()
  const championData = useAtomValue(championDataAtom)

  const { fetchChampionData, isLoadingChampionData } = useChampionData()

  const loading = isLoadingChampionData

  if (championData) return null

  return (
    <div className="flex items-center justify-between px-10 py-6 bg-surface/80 border-b border-border backdrop-blur-sm">
      <div className="flex items-center gap-4 flex-1">
        {!championData && (
          <button
            className="px-5 py-2.5 text-sm bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-full border border-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_12px_24px_rgba(15,20,26,0.35)]"
            onClick={fetchChampionData}
            disabled={loading}
          >
            {t('champion.downloadData')}
          </button>
        )}
      </div>
    </div>
  )
})

AppHeader.displayName = 'AppHeader'
