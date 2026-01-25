import { useEffect, useMemo, useState } from 'react'
import { useAtom, useSetAtom } from 'jotai'
import { useTranslation } from 'react-i18next'
import { FileDown } from 'lucide-react'
import type { Champion } from '../../App'
import type { ModCategory } from '../../../../main/types'
import type { DownloadedSkin } from '../../store/atoms/skin.atoms'
import type { SelectedSkin } from '../../store/atoms'
import { showDownloadedSkinsDialogAtom } from '../../store/atoms/ui.atoms'
import { favoritesAtom } from '../../store/atoms/skin.atoms'
import { useModsByCategory } from '../../hooks/useModsByCategory'
import { useStyles } from '../../hooks/useOptimizedState'
import { FileUploadButton } from '../FileUploadButton'

interface ModsBrowserSectionProps {
  category: ModCategory
  champions: Champion[]
  selectedSkins: SelectedSkin[]
  onToggleMod: (mod: DownloadedSkin) => void
  onModsImported: () => void
  fileUploadRef: React.MutableRefObject<any>
}

const removeUserPrefix = (name: string) => name.replace(/^\[User\]\s*/, '')

const stripModExtension = (name: string) => name.replace(/\.(wad|wad\.client|zip|fantome)$/i, '')

const placeholderImage =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzA4IiBoZWlnaHQ9IjU2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMzA4IiBoZWlnaHQ9IjU2MCIgZmlsbD0iIzAwMDAwMCIvPgogIDx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iNDgiIGZpbGw9IiNmZmZmZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiPk1vZDwvdGV4dD4KPC9zdmc+'

const categoryLabels: Array<{ value: ModCategory; labelKey: string; defaultLabel: string }> = [
  { value: 'skins', labelKey: 'mods.tabs.skins', defaultLabel: 'Skins' },
  { value: 'maps', labelKey: 'mods.tabs.maps', defaultLabel: 'Maps' },
  { value: 'hud', labelKey: 'mods.tabs.hud', defaultLabel: 'HUD' },
  { value: 'announcer', labelKey: 'mods.tabs.announcer', defaultLabel: 'Announcer' },
  { value: 'misc', labelKey: 'mods.tabs.misc', defaultLabel: 'Misc' }
]

export function ModsBrowserSection({
  category,
  champions,
  selectedSkins,
  onToggleMod,
  onModsImported,
  fileUploadRef
}: ModsBrowserSectionProps) {
  const { t } = useTranslation()
  const [searchQuery, setSearchQuery] = useState('')
  const [customImages, setCustomImages] = useState<Record<string, string>>({})
  const setShowDownloadedSkinsDialog = useSetAtom(showDownloadedSkinsDialogAtom)
  const [favorites, setFavorites] = useAtom(favoritesAtom)
  const styles = useStyles()
  const mods = useModsByCategory(category)

  const getCategoryLabel = (value: ModCategory) => {
    const match = categoryLabels.find((item) => item.value === value)
    if (!match) return value
    return t(match.labelKey, match.defaultLabel)
  }

  const getModImageUrl = (mod: DownloadedSkin) => {
    if (mod.localPath && customImages[mod.localPath]) {
      return customImages[mod.localPath]
    }
    return placeholderImage
  }

  const toggleModFavorite = async (mod: DownloadedSkin) => {
    const skinId = `custom_${mod.skinName}`
    const favoriteKey = `Custom_${skinId}_base`
    const displayName = stripModExtension(removeUserPrefix(mod.skinName))

    if (favorites.has(favoriteKey)) {
      await window.api.removeFavorite('Custom', skinId)
      setFavorites((prev) => {
        const next = new Set(prev)
        next.delete(favoriteKey)
        return next
      })
    } else {
      await window.api.addFavorite('Custom', skinId, displayName)
      setFavorites((prev) => new Set(prev).add(favoriteKey))
    }
  }

  const filteredMods = useMemo(() => {
    if (!searchQuery.trim()) return mods

    const query = searchQuery.toLowerCase()
    return mods.filter((mod) => {
      const displayName = stripModExtension(removeUserPrefix(mod.skinName)).toLowerCase()
      const author = mod.author?.toLowerCase() || ''
      return displayName.includes(query) || author.includes(query)
    })
  }, [mods, searchQuery])

  useEffect(() => {
    const modPaths = Array.from(
      new Set(mods.map((mod) => mod.localPath).filter((path): path is string => !!path))
    )
    if (modPaths.length === 0) return

    window.api.getCustomSkinImages(modPaths).then((result) => {
      if (result.success) {
        setCustomImages((prev) => ({
          ...prev,
          ...result.images
        }))
      }
    })
  }, [mods])

  return (
    <div className="flex-1 flex flex-col bg-background overflow-hidden">
      <div className="px-8 pt-6 pb-4 flex items-center justify-between gap-4">
        <input
          type="text"
          placeholder={t('mods.searchPlaceholder', 'Search mods')}
          aria-label={t('mods.searchPlaceholder', 'Search mods')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.searchInput.className}
        />
        <div className="flex items-center gap-2">
          <FileUploadButton
            ref={fileUploadRef}
            champions={champions}
            onSkinImported={onModsImported}
          />
          <button
            onClick={() => setShowDownloadedSkinsDialog(true)}
            className={styles.manageButton.className}
            title={t('skins.manageDownloaded')}
          >
            <FileDown className="w-4 h-4" />
            {t('skins.manage')}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 pb-6">
        {filteredMods.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {filteredMods.map((mod) => {
              const displayName = stripModExtension(removeUserPrefix(mod.skinName))
              const selectionKey = `custom_${mod.skinName}`
              const isSelected = selectedSkins.some(
                (skin) => skin.championKey === 'Custom' && skin.skinId === selectionKey
              )
              const favoriteKey = `Custom_${selectionKey}_base`
              const isFavorite = favorites.has(favoriteKey)
              const categoryLabel = getCategoryLabel(mod.category || category)

              return (
                <div
                  key={`${mod.championName}_${mod.skinName}`}
                  className={`group relative bg-surface rounded-xl overflow-hidden transition-all duration-200 border hover:-translate-y-1 hover:shadow-md
                    ${
                      isSelected ? 'border-primary-500' : 'border-border hover:border-border-strong'
                    }`}
                >
                  <div
                    data-sound="click"
                    className="relative aspect-[0.67] overflow-hidden bg-black cursor-pointer"
                    onClick={() => onToggleMod(mod)}
                  >
                    <img
                      src={getModImageUrl(mod)}
                      alt={displayName}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                    <div className="absolute top-2 left-2 px-2 py-1 bg-black/80 rounded-lg text-xs text-white font-medium">
                      {categoryLabel}
                    </div>
                    {isSelected && (
                      <div className="absolute top-2 right-2 w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                    )}
                    <button
                      type="button"
                      className={`absolute bottom-2 left-2 w-8 h-8 rounded-full transition-colors border border-border flex items-center justify-center
                        ${
                          isFavorite
                            ? 'bg-elevated text-red-400'
                            : 'bg-surface text-text-secondary hover:text-text-primary'
                        }`}
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleModFavorite(mod)
                      }}
                      title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      {isFavorite ? '❤️' : '🤍'}
                    </button>
                  </div>
                  <div className="p-4">
                    <p className="text-sm font-semibold text-text-primary">{displayName}</p>
                    {mod.author && (
                      <p className="text-xs text-text-secondary mt-1">
                        {t('mods.byAuthor', { defaultValue: 'by {{author}}', author: mod.author })}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-16 h-16 bg-elevated border border-border rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-text-secondary"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <p className="text-text-secondary mb-2">
                {t('mods.noModsFound', 'No mods match your search')}
              </p>
              {mods.length > 0 && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-sm text-text-primary hover:underline font-medium"
                >
                  {t('mods.clearSearch', 'Clear search')}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
