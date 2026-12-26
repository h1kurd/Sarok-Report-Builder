import { Languages } from 'lucide-react'
import type { UiDictionary } from '../i18n/dictionary'
import type { ReportLanguage } from '../types/report'

interface ReportLanguagePillProps {
  reportLang: ReportLanguage
  onChange: (lang: ReportLanguage) => void
  t: UiDictionary
  idPrefix: string
}

export function ReportLanguagePill({
  reportLang,
  onChange,
  t,
  idPrefix,
}: ReportLanguagePillProps) {
  return (
    <div
      id={`${idPrefix}-report-lang-bar`}
      className="no-print ui-card flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5"
    >
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600/15 text-blue-500">
          <Languages className="h-4 w-4" />
        </div>
        <div>
          <span
            className="text-xs font-bold tracking-wide uppercase sm:text-sm"
            style={{ color: 'var(--text-primary)' }}
          >
            {t.reportLanguageLabel}
          </span>
        </div>
      </div>

      <div
        role="group"
        aria-label={t.reportLanguageLabel}
        className="grid grid-cols-2 gap-1.5 rounded-xl p-1 sm:inline-flex"
        style={{ backgroundColor: 'var(--card-subtle)' }}
      >
        <button
          id={`${idPrefix}-report-lang-ar`}
          type="button"
          aria-pressed={reportLang === 'ar'}
          onClick={() => onChange('ar')}
          className={`min-h-[44px] rounded-lg px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
            reportLang === 'ar'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25'
              : 'hover:bg-white/5'
          }`}
          style={
            reportLang === 'ar' ? undefined : { color: 'var(--text-secondary)' }
          }
        >
          {t.reportLanguageOptions.ar}
        </button>

        <button
          id={`${idPrefix}-report-lang-en`}
          type="button"
          aria-pressed={reportLang === 'en'}
          onClick={() => onChange('en')}
          className={`min-h-[44px] rounded-lg px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
            reportLang === 'en'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25'
              : 'hover:bg-white/5'
          }`}
          style={
            reportLang === 'en' ? undefined : { color: 'var(--text-secondary)' }
          }
        >
          {t.reportLanguageOptions.en}
        </button>
      </div>
    </div>
  )
}
