import React, { forwardRef, useCallback, useImperativeHandle, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { VariableSizeList as List } from 'react-window'
import type { Champion } from '../App'
import { getChampionDisplayName, getRomanizedFirstLetter } from '../utils/championUtils'
import {
  Tooltip,
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipTrigger
} from './ui/tooltip'

interface VirtualizedChampionListProps {
  champions: Champion[]
  selectedChampion: Champion | null
  selectedChampionKey: string | null
  onChampionSelect: (champion: Champion | null, key: string) => void
  height: number
  width: number
  isCollapsed?: boolean
}

export interface VirtualizedChampionListRef {
  scrollToLetter: (letter: string) => void
  getAvailableLetters: () => Set<string>
}

const VirtualizedChampionListComponent = forwardRef<
  VirtualizedChampionListRef,
  VirtualizedChampionListProps
>(
  (
    {
      champions,
      selectedChampion,
      selectedChampionKey,
      onChampionSelect,
      height,
      width,
      isCollapsed = false
    },
    ref
  ) => {
    const { t } = useTranslation()
    const listRef = useRef<List>(null)

    // Group champions by first letter and create letter indices
    const { groupedChampions, letterIndices, availableLetters } = React.useMemo(() => {
      const items: Array<{
        type: 'all' | 'custom' | 'divider' | 'letter' | 'champion'
        data?: any
      }> = []
      const indices: Record<string, number> = {}
      const letters = new Set<string>()

      // Add "All Champions" option
      items.push({ type: 'all' })
      items.push({ type: 'custom' })
      items.push({ type: 'divider' })

      if (isCollapsed) {
        // In collapsed mode, just add all champions without letter headers
        champions.forEach((champion) => {
          items.push({ type: 'champion', data: champion })
          const firstLetter = getRomanizedFirstLetter(champion)
          letters.add(firstLetter)
        })
      } else {
        // In expanded mode, group by letter
        let lastLetter = ''
        champions.forEach((champion) => {
          const firstLetter = getRomanizedFirstLetter(champion)
          if (firstLetter !== lastLetter) {
            indices[firstLetter] = items.length
            items.push({ type: 'letter', data: firstLetter })
            lastLetter = firstLetter
            letters.add(firstLetter)
          }
          items.push({ type: 'champion', data: champion })
        })
      }

      return { groupedChampions: items, letterIndices: indices, availableLetters: letters }
    }, [champions, isCollapsed])

    // Expose methods via ref
    useImperativeHandle(
      ref,
      () => ({
        scrollToLetter: (letter: string) => {
          if (!isCollapsed && letterIndices[letter] !== undefined && listRef.current) {
            listRef.current.scrollToItem(letterIndices[letter], 'start')
          }
        },
        getAvailableLetters: () => availableLetters
      }),
      [letterIndices, availableLetters, isCollapsed]
    )

    const getItemHeight = (index: number) => {
      const item = groupedChampions[index]
      switch (item.type) {
        case 'all':
        case 'custom':
          return 72 // Same height for both modes
        case 'divider':
          return 17 // Height for divider
        case 'letter':
          return 36 // Height for letter header (not shown in collapsed)
        case 'champion':
          return 72 // Same height for both modes
        default:
          return 0
      }
    }

    const Row = useCallback(
      ({ index, style }) => {
        const item = groupedChampions[index]

        switch (item.type) {
          case 'all':
            return (
              <div style={style} className="py-1">
                {isCollapsed ? (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div
                          data-sound="click"
                          className={`flex items-center justify-center px-3 py-3 cursor-pointer transition-colors mx-2 rounded-lg border
                        ${
                          selectedChampion === null && selectedChampionKey === 'all'
                            ? 'bg-elevated text-text-primary border-primary-500'
                            : 'text-text-secondary border-transparent hover:border-border hover:bg-elevated'
                        }`}
                          onClick={() => onChampionSelect(null, 'all')}
                        >
                          <div className="w-10 h-10 rounded-lg flex items-center justify-center">
                            <span className="text-lg font-bold">A</span>
                          </div>
                        </div>
                      </TooltipTrigger>
                      <TooltipPortal>
                        <TooltipContent side="right" sideOffset={5}>
                          <p>{t('champion.allChampions')}</p>
                        </TooltipContent>
                      </TooltipPortal>
                    </Tooltip>
                  </TooltipProvider>
                ) : (
                  <div
                    data-sound="click"
                    className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors mx-3 rounded-lg border
                  ${
                    selectedChampion === null && selectedChampionKey === 'all'
                      ? 'bg-elevated text-text-primary border-primary-500'
                      : 'text-text-secondary border-transparent hover:border-border hover:bg-elevated'
                  }`}
                    onClick={() => onChampionSelect(null, 'all')}
                  >
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center">
                      <span className="text-lg font-bold">A</span>
                    </div>
                    <span className="text-sm font-medium">{t('champion.allChampions')}</span>
                  </div>
                )}
              </div>
            )

          case 'custom':
            return (
              <div style={style} className="py-1">
                {isCollapsed ? (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div
                          data-sound="click"
                          className={`flex items-center justify-center px-3 py-3 cursor-pointer transition-colors mx-2 rounded-lg border
                        ${
                          selectedChampion === null && selectedChampionKey === 'custom'
                            ? 'bg-elevated text-text-primary border-primary-500'
                            : 'text-text-secondary border-transparent hover:border-border hover:bg-elevated'
                        }`}
                          onClick={() => onChampionSelect(null, 'custom')}
                        >
                          <div className="w-10 h-10 rounded-lg flex items-center justify-center">
                            <span className="text-lg font-bold">C</span>
                          </div>
                        </div>
                      </TooltipTrigger>
                      <TooltipPortal>
                        <TooltipContent side="right" sideOffset={5}>
                          <p>{t('champion.customMods')}</p>
                        </TooltipContent>
                      </TooltipPortal>
                    </Tooltip>
                  </TooltipProvider>
                ) : (
                  <div
                    data-sound="click"
                    className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors mx-3 rounded-lg border
                  ${
                    selectedChampion === null && selectedChampionKey === 'custom'
                      ? 'bg-elevated text-text-primary border-primary-500'
                      : 'text-text-secondary border-transparent hover:border-border hover:bg-elevated'
                  }`}
                    onClick={() => onChampionSelect(null, 'custom')}
                  >
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center">
                      <span className="text-lg font-bold">C</span>
                    </div>
                    <span className="text-sm font-medium">{t('champion.customMods')}</span>
                  </div>
                )}
              </div>
            )

          case 'divider':
            return (
              <div style={style} className="py-1">
                <div className="mx-6 my-2 border-b border-border"></div>
              </div>
            )

          case 'letter':
            return (
              <div style={style}>
                <div className="px-6 py-3 text-xs font-bold text-text-secondary uppercase tracking-wider">
                  {item.data}
                </div>
              </div>
            )

          case 'champion': {
            const champion = item.data as Champion
            return (
              <div style={style} className="py-1">
                {isCollapsed ? (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div
                          data-sound="click"
                          className={`flex items-center justify-center px-3 py-3 cursor-pointer transition-colors mx-2 rounded-lg border
                        ${
                          selectedChampion?.key === champion.key
                            ? 'bg-elevated text-text-primary border-primary-500'
                            : 'text-text-secondary border-transparent hover:border-border hover:bg-elevated'
                        }`}
                          onClick={() => onChampionSelect(champion, champion.key)}
                        >
                          <img
                            src={champion.image}
                            alt={getChampionDisplayName(champion)}
                            className="w-10 h-10 rounded-lg object-cover"
                            loading="lazy"
                          />
                        </div>
                      </TooltipTrigger>
                      <TooltipPortal>
                        <TooltipContent side="right" sideOffset={5}>
                          <p className="font-medium">{champion.name}</p>
                          <p className="text-xs text-muted-foreground">{champion.title}</p>
                        </TooltipContent>
                      </TooltipPortal>
                    </Tooltip>
                  </TooltipProvider>
                ) : (
                  <div
                    data-sound="click"
                    className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors mx-3 rounded-lg border
                  ${
                    selectedChampion?.key === champion.key
                      ? 'bg-elevated text-text-primary border-primary-500'
                      : 'text-text-secondary border-transparent hover:border-border hover:bg-elevated'
                  }`}
                    onClick={() => onChampionSelect(champion, champion.key)}
                  >
                    <img
                      src={champion.image}
                      alt={getChampionDisplayName(champion)}
                      className="w-10 h-10 rounded-lg"
                      loading="lazy"
                    />
                    <span className="text-sm font-medium">{champion.name}</span>
                  </div>
                )}
              </div>
            )
          }

          default:
            return null
        }
      },
      [groupedChampions, selectedChampion, selectedChampionKey, t, onChampionSelect, isCollapsed]
    )

    // Calculate total height based on dynamic item heights
    const totalHeight = groupedChampions.reduce((sum, _, index) => sum + getItemHeight(index), 0)

    return (
      <List
        ref={listRef}
        height={Math.min(height, totalHeight)}
        itemCount={groupedChampions.length}
        itemSize={getItemHeight}
        width={width}
        className="scrollbar-thin scrollbar-thumb-charcoal-300 dark:scrollbar-thumb-charcoal-700 scrollbar-track-transparent"
        style={{ overflow: 'auto' }}
      >
        {Row}
      </List>
    )
  }
)

// Add display name for debugging
VirtualizedChampionListComponent.displayName = 'VirtualizedChampionList'

// Export the component
export const VirtualizedChampionList = VirtualizedChampionListComponent
