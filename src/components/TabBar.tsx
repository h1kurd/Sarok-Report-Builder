import { Eye, FileSpreadsheet, FileText, Settings } from 'lucide-react'
import type { UiDictionary } from '../i18n/dictionary'
import type { TabId } from '../types/report'

interface TabBarProps {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
  t: UiDictionary
}

const TAB_ITEMS: Array<{
  id: TabId
  icon: typeof Settings
}> = [
  { id: 'settings', icon: Settings },
  { id: 'reportInfo', icon: FileText },
  { id: 'content', icon: FileSpreadsheet },
  { id: 'preview', icon: Eye },
]

export function TabBar({ activeTab, onTabChange, t }: TabBarProps) {
  return (
    <nav
      aria-label="Workspace sections"
      className="no-print sticky top-[61px] z-20 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'var(--tabbar-bg)',
        borderColor: 'var(--card-border)',
      }}
    >
      <div className="mx-auto max-w-5xl px-2 sm:px-6">
        <div
          role="tablist"
          className="grid grid-cols-4 gap-1.5 py-2 sm:flex sm:gap-2 sm:py-2.5"
        >
          {TAB_ITEMS.map(({ id, icon: Icon }) => {
            const isActive = activeTab === id
            return (
              <button
                key={id}
                id={`tab-${id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`panel-${id}`}
                onClick={() => onTabChange(id)}
                className={`flex min-h-[46px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-bold transition-all sm:flex-row sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                    : 'hover:bg-white/5'
                }`}
                style={
                  isActive
                    ? undefined
                    : { color: 'var(--text-secondary)' }
                }
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-white' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{t.tabs[id]}</span>
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
