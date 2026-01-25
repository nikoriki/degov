import React, { useState } from 'react'
import { useAtom, useAtomValue, useSetAtom } from 'jotai'
import { useTranslation } from 'react-i18next'
import { filterPanelExpandedAtom, showFavoritesOnlyAtom } from '../store/atoms'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Switch } from './ui/switch'

export type ChromaFilter = 'all' | 'has-chromas' | 'no-chromas'

export type RarityFilter =
  | 'all'
  | 'kEpic'
  | 'kLegendary'
  | 'kUltimate'
  | 'kMythic'
  | 'kTranscendent'
  | 'kExalted'

export interface FilterOptions {
  chromaStatus: ChromaFilter
  favoriteSkins: boolean
  championTags: string[]
  rarity: RarityFilter
}

interface FilterPanelProps {
  filters: FilterOptions
  onFiltersChange: (filters: FilterOptions) => void
  resultsCount: number
  onClearFilters: () => void
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  onFiltersChange,
  onClearFilters
}) => {
  const { t } = useTranslation()
  const [isExpanded, setIsExpanded] = useAtom(filterPanelExpandedAtom)
  const showFavoritesOnly = useAtomValue(showFavoritesOnlyAtom)
  const setShowFavoritesOnly = useSetAtom(showFavoritesOnlyAtom)
  const [expandedSections, setExpandedSections] = useState({
    chromaStatus: true,
    favoriteSkins: true,
    rarity: true
  })

  const updateFilter = <K extends keyof FilterOptions>(key: K, value: FilterOptions[K]) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const toggleSection = (sectionKey: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey]
    }))
  }

  const SectionHeader: React.FC<{ title: string; isExpanded: boolean; onToggle: () => void }> = ({
    title,
    isExpanded,
    onToggle
  }) => (
    <button
      onClick={onToggle}
      className="flex items-center justify-between w-full text-left focus:outline-none group"
    >
      <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
        {title}
      </h3>
      <svg
        className={`w-3 h-3 text-text-secondary transition-transform group-hover:text-text-primary ${
          isExpanded ? 'rotate-180' : ''
        }`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </button>
  )

  const hasActiveFilters =
    filters.favoriteSkins || filters.chromaStatus !== 'all' || filters.rarity !== 'all'

  const activeFilterChips: Array<{ key: string; label: string; remove: () => void }> = []

  if (filters.favoriteSkins) {
    activeFilterChips.push({
      key: 'favoriteSkins',
      label: t('nav.favorites'),
      remove: () => updateFilter('favoriteSkins', false)
    })
  }

  if (filters.chromaStatus !== 'all') {
    activeFilterChips.push({
      key: 'chromaStatus',
      label:
        filters.chromaStatus === 'has-chromas' ? t('filters.hasChromas') : t('filters.noChromas'),
      remove: () => updateFilter('chromaStatus', 'all')
    })
  }

  if (filters.rarity !== 'all') {
    activeFilterChips.push({
      key: 'rarity',
      label: t(`filters.rarities.${filters.rarity.replace('k', '').toLowerCase()}`),
      remove: () => updateFilter('rarity', 'all')
    })
  }

  return (
    <div className="relative bg-surface border-b border-border">
      <div className="px-8 py-4">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-2 text-sm font-medium bg-elevated border border-border rounded-lg px-4 py-2.5 hover:bg-surface transition-colors"
          >
            <svg
              className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
            <span>{t('filters.title')}</span>
            {hasActiveFilters && (
              <Badge variant="default" className="bg-primary-500 hover:bg-primary-600 text-white">
                {t('filters.active')}
              </Badge>
            )}
          </Button>
          {hasActiveFilters && (
            <Button
              variant="link"
              onClick={onClearFilters}
              className="text-text-primary hover:underline font-medium h-auto p-0"
            >
              {t('actions.clearFilters')}
            </Button>
          )}
        </div>

        {/* Active filter chips summary (always visible when any filters active) */}
        {hasActiveFilters && activeFilterChips.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {activeFilterChips.map((chip) => (
              <button
                key={chip.key}
                onClick={chip.remove}
                className="group inline-flex items-center gap-1 rounded-sm bg-elevated border border-border hover:bg-surface px-2 py-[3px] text-[11px] font-medium text-text-secondary transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-border"
                title="Remove filter"
              >
                <span className="truncate max-w-[9rem]">{chip.label}</span>
                <svg
                  className="w-3 h-3 opacity-55 group-hover:opacity-80 transition-opacity"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                <span className="sr-only">Remove {chip.label}</span>
              </button>
            ))}
            <button
              onClick={onClearFilters}
              className="inline-flex items-center rounded-sm px-2 py-[3px] text-[11px] font-medium text-text-muted hover:text-text-secondary hover:underline focus:outline-none focus-visible:ring-1 focus-visible:ring-border"
            >
              {t('actions.clearFilters')}
            </button>
          </div>
        )}

        {isExpanded && (
          <div className="absolute top-full left-0 right-0 z-10 bg-surface border-b border-border max-h-[60vh] sm:max-h-[70vh] lg:max-h-[75vh] overflow-y-auto">
            <div className="px-4 sm:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6 animate-slide-down">
              {/* Favorite Skins */}
              <div>
                <div className="mb-2 sm:mb-3 flex items-center justify-between">
                  <SectionHeader
                    title={t('nav.favorites')}
                    isExpanded={expandedSections.favoriteSkins}
                    onToggle={() => toggleSection('favoriteSkins')}
                  />
                  <Switch
                    checked={showFavoritesOnly}
                    onCheckedChange={(checked: boolean) => {
                      setShowFavoritesOnly(checked)
                      updateFilter('favoriteSkins', checked)
                    }}
                  />
                </div>
              </div>

              {/* Chroma Status */}
              <div>
                <div className="mb-2 sm:mb-3">
                  <SectionHeader
                    title={t('filters.chromas')}
                    isExpanded={expandedSections.chromaStatus}
                    onToggle={() => toggleSection('chromaStatus')}
                  />
                </div>
                {expandedSections.chromaStatus && (
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {(['all', 'has-chromas', 'no-chromas'] as ChromaFilter[]).map((status) => (
                      <Button
                        key={status}
                        variant={filters.chromaStatus === status ? 'default' : 'secondary'}
                        size="sm"
                        onClick={() => updateFilter('chromaStatus', status)}
                        className={filters.chromaStatus === status ? 'bg-primary-500' : ''}
                      >
                        {status === 'all'
                          ? t('filters.all')
                          : status === 'has-chromas'
                            ? t('filters.hasChromas')
                            : t('filters.noChromas')}
                      </Button>
                    ))}
                  </div>
                )}
              </div>

              {/* Rarity Filter */}
              <div>
                <div className="mb-2 sm:mb-3">
                  <SectionHeader
                    title={t('filters.rarity')}
                    isExpanded={expandedSections.rarity}
                    onToggle={() => toggleSection('rarity')}
                  />
                </div>
                {expandedSections.rarity && (
                  <div className="flex flex-wrap gap-1.5 sm:gap-2">
                    {(
                      [
                        'all',
                        'kEpic',
                        'kLegendary',
                        'kUltimate',
                        'kMythic',
                        'kTranscendent',
                        'kExalted'
                      ] as RarityFilter[]
                    ).map((rarity) => (
                      <Button
                        key={rarity}
                        variant={filters.rarity === rarity ? 'default' : 'secondary'}
                        size="sm"
                        onClick={() => updateFilter('rarity', rarity)}
                        className={filters.rarity === rarity ? 'bg-primary-500' : ''}
                      >
                        {rarity === 'all'
                          ? t('filters.all')
                          : t(`filters.rarities.${rarity.replace('k', '').toLowerCase()}`)}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
