import { useEffect, useState } from 'react'
import {
  Clock,
  Copy,
  FilePlus2,
  FileText,
  FolderOpen,
  Trash2,
  X,
} from 'lucide-react'
import type { UiDictionary } from '../i18n/dictionary'
import {
  INTERIOR_THEMES,
  type SavedReport,
  type UiLanguage,
} from '../types/report'

interface MyReportsDrawerProps {
  isOpen: boolean
  onClose: () => void
  reports: SavedReport[]
  activeReportId: string
  uiLang: UiLanguage
  onCreateNew: () => void
  onSelectReport: (id: string) => void
  onDuplicateReport: (id: string) => void
  onDeleteReport: (id: string) => void
  t: UiDictionary
}

function formatEditedTime(timestamp: number, uiLang: UiLanguage): string {
  try {
    const locale =
      uiLang === 'ar' ? 'ar-IQ' : uiLang === 'ku' ? 'ckb-IQ' : 'en-US'
    return new Intl.DateTimeFormat(locale, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp))
  } catch {
    return new Date(timestamp).toLocaleString()
  }
}

export function MyReportsDrawer({
  isOpen,
  onClose,
  reports,
  activeReportId,
  uiLang,
  onCreateNew,
  onSelectReport,
  onDuplicateReport,
  onDeleteReport,
  t,
}: MyReportsDrawerProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = prevOverflow
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const sortedReports = [...reports].sort((a, b) => b.updatedAt - a.updatedAt)

  return (
    <div
      id="my-reports-drawer-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setConfirmDeleteId(null)
          onClose()
        }
      }}
      className="no-print fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
    >
      <aside
        id="my-reports-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="my-reports-drawer-title"
        className="flex h-full w-full max-w-md flex-col border-s shadow-2xl"
        style={{
          backgroundColor: 'var(--card-bg)',
          borderColor: 'var(--card-border-strong)',
          color: 'var(--text-primary)',
        }}
      >
        {/* Drawer Header */}
        <div
          className="flex items-start justify-between gap-3 border-b px-5 py-4"
          style={{ borderColor: 'var(--card-border)' }}
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600/15 text-blue-500">
              <FolderOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  id="my-reports-drawer-title"
                  className="text-base font-bold"
                >
                  {t.library.drawerTitle}
                </h2>
                <span
                  className="rounded-full px-2 py-0.5 text-[11px] font-bold"
                  style={{
                    backgroundColor: 'var(--badge-bg)',
                    color: 'var(--badge-text)',
                  }}
                >
                  {t.library.countLabel(reports.length)}
                </span>
              </div>
              <p
                className="mt-0.5 text-xs"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.library.drawerSubtitle}
              </p>
            </div>
          </div>

          <button
            id="close-my-reports-btn"
            type="button"
            onClick={() => {
              setConfirmDeleteId(null)
              onClose()
            }}
            aria-label={t.library.closeLabel}
            className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors hover:bg-white/10"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* + New Report Action */}
        <div
          className="border-b px-5 py-3.5"
          style={{ borderColor: 'var(--card-border)' }}
        >
          <button
            id="library-new-report-btn"
            type="button"
            onClick={() => {
              setConfirmDeleteId(null)
              onCreateNew()
              onClose()
            }}
            className="btn-orange-cta flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
          >
            <FilePlus2 className="h-4.5 w-4.5" />
            <span>{t.library.newReportBtn}</span>
          </button>
        </div>

        {/* Saved Reports Cards */}
        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {sortedReports.map((report) => {
            const isActive = report.id === activeReportId
            const titleText =
              report.reportInfo.title.trim() || t.library.untitledReport
            const themeSwatch =
              INTERIOR_THEMES[report.interiorTheme]?.swatchHex ?? '#111827'
            const isConfirmingDelete = confirmDeleteId === report.id

            return (
              <div
                key={report.id}
                data-report-card-id={report.id}
                className="rounded-2xl border p-4 transition-all"
                style={{
                  backgroundColor: isActive
                    ? 'var(--accent-blue-soft)'
                    : 'var(--card-elevated)',
                  borderColor: isActive
                    ? 'rgba(59, 130, 246, 0.5)'
                    : 'var(--card-border)',
                }}
              >
                {/* Clickable Header to Open Report */}
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeleteId(null)
                    onSelectReport(report.id)
                    onClose()
                  }}
                  className="flex w-full items-start gap-3 text-start"
                >
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600/15 text-blue-500">
                    <FileText className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase"
                        style={{
                          backgroundColor: 'var(--badge-bg)',
                          color: 'var(--badge-text)',
                        }}
                      >
                        {report.reportLang.toUpperCase()}
                      </span>
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-full ring-1 ring-white/30"
                        style={{ backgroundColor: themeSwatch }}
                        aria-hidden="true"
                      />
                      {isActive && (
                        <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          {t.library.activeBadge}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 line-clamp-2 text-sm font-bold">
                      {titleText}
                    </h3>
                    <div
                      className="mt-1 flex items-center gap-1.5 text-[11px]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Clock className="h-3 w-3 shrink-0" />
                      <span>
                        {t.library.editedLabel}:{' '}
                        {formatEditedTime(report.updatedAt, uiLang)}
                      </span>
                    </div>
                  </div>
                </button>

                {/* Quick Actions: Duplicate / Delete (with confirmation) */}
                <div
                  className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t pt-3"
                  style={{ borderColor: 'var(--card-border)' }}
                >
                  {isConfirmingDelete ? (
                    <div className="flex w-full items-center justify-between gap-2">
                      <span
                        className="text-xs font-semibold"
                        style={{ color: 'var(--danger-text)' }}
                      >
                        {t.library.confirmDeletePrompt}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold"
                          style={{
                            backgroundColor: 'var(--badge-bg)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          {t.library.confirmCancel}
                        </button>
                        <button
                          id={`confirm-delete-report-${report.id}`}
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null)
                            onDeleteReport(report.id)
                          }}
                          className="min-h-[38px] rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                        >
                          {t.library.confirmYes}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <button
                        id={`duplicate-report-${report.id}`}
                        type="button"
                        onClick={() => onDuplicateReport(report.id)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors hover:brightness-110"
                        style={{
                          backgroundColor: 'var(--card-bg)',
                          borderColor: 'var(--card-border-strong)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <Copy className="h-3.5 w-3.5 text-blue-500" />
                        <span>{t.library.duplicateBtn}</span>
                      </button>

                      <button
                        id={`delete-report-${report.id}`}
                        type="button"
                        onClick={() => setConfirmDeleteId(report.id)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
                        style={{
                          backgroundColor: 'var(--danger-bg)',
                          borderColor: 'var(--danger-border)',
                          color: 'var(--danger-text)',
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{t.library.deleteBtn}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </aside>
    </div>
  )
}
