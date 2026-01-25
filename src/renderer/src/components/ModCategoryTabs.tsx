import { useTranslation } from 'react-i18next'
import { useAtom } from 'jotai'
import { Sparkles, Map, Monitor, Volume2, Layers } from 'lucide-react'
import { activeModCategoryAtom } from '../store/atoms'
import type { ModCategory } from '../../../main/types'

const categories: Array<{
  value: ModCategory
  labelKey: string
  defaultLabel: string
  Icon: typeof Sparkles
}> = [
  { value: 'skins', labelKey: 'mods.tabs.skins', defaultLabel: 'Skins', Icon: Sparkles },
  { value: 'maps', labelKey: 'mods.tabs.maps', defaultLabel: 'Maps', Icon: Map },
  { value: 'hud', labelKey: 'mods.tabs.hud', defaultLabel: 'HUD', Icon: Monitor },
  { value: 'announcer', labelKey: 'mods.tabs.announcer', defaultLabel: 'Announcer', Icon: Volume2 },
  { value: 'misc', labelKey: 'mods.tabs.misc', defaultLabel: 'Misc', Icon: Layers }
]

export function ModCategoryTabs() {
  const { t } = useTranslation()
  const [activeCategory, setActiveCategory] = useAtom(activeModCategoryAtom)

  return (
    <div className="px-10 pt-2">
      <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {categories.map(({ value, labelKey, defaultLabel, Icon }) => {
          const isActive = activeCategory === value
          return (
            <button
              key={value}
              type="button"
              onClick={() => setActiveCategory(value)}
              className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors rounded-2xl border text-left w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2
                ${
                  isActive
                    ? 'bg-elevated text-text-primary border-primary-500 shadow-[0_12px_24px_rgba(15,20,26,0.35)]'
                    : 'bg-surface/80 text-text-secondary border-border hover:bg-elevated'
                }`}
            >
              <div className="w-10 h-10 rounded-xl bg-background/70 border border-border flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-sm font-medium">{t(labelKey, defaultLabel)}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
