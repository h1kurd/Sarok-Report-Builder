import { AlertTriangle, CheckCircle2, FileText } from 'lucide-react'
import type { UiDictionary } from '../i18n/dictionary'

interface StatusBarProps {
  wordCount: number
  totalPages: number
  missingRequiredMeta: boolean
  onFixMissingMeta: () => void
  t: UiDictionary
}

export function StatusBar({
  wordCount,
  totalPages,
  missingRequiredMeta,
  onFixMissingMeta,
  t,
}: StatusBarProps) {
  return (
    <div
      id="compact-live-status-bar"
      className="no-print border-b"
      style={{
        backgroundColor: 'var(--card-subtle)',
        borderColor: 'var(--card-border)',
      }}
    >
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs sm:px-6">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
          {/* Auto-save indicator */}
          <span
            id="status-autosave-badge"
            className="inline-flex items-center gap-1.5 font-semibold"
            style={{ color: 'var(--success-text)' }}
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>{t.statusBar.autoSaved}</span>
          </span>

          <span
            className="h-3.5 w-px"
            style={{ backgroundColor: 'var(--card-border-strong)' }}
            aria-hidden="true"
          />

          {/* Live word count + total A4 page count */}
          <span
            id="status-metrics-readout"
            className="inline-flex items-center gap-1.5 font-medium tabular-nums"
            style={{ color: 'var(--text-secondary)' }}
          >
            <FileText className="h-3.5 w-3.5 shrink-0 text-blue-500" />
            <span>
              {t.statusBar.wordsCount(wordCount)} ·{' '}
              {t.statusBar.pagesCount(totalPages)}
            </span>
          </span>
        </div>

        {/* Clickable Amber Badge when Student Name or Instructor Name is empty */}
        {missingRequiredMeta && (
          <button
            id="status-missing-meta-btn"
            type="button"
            onClick={onFixMissingMeta}
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-transform hover:scale-[1.01]"
            style={{
              backgroundColor: 'var(--warn-bg)',
              borderColor: 'var(--warn-border)',
              color: 'var(--warn-text)',
            }}
          >
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>{t.statusBar.missingMetaWarning}</span>
          </button>
        )}
      </div>
    </div>
  )
}
