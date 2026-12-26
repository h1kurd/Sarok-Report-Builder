import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  FileDown,
  FileText,
  Loader2,
  Minus,
  Palette,
  Plus,
  Printer,
  Smartphone,
  Type,
  X,
} from 'lucide-react'
import type { ReportDictionary, UiDictionary } from '../i18n/dictionary'
import {
  INTERIOR_THEMES,
  formatStudentNames,
  resolveUniversityLogoSrc,
  type FontDensity,
  type InteriorTheme,
  type ReportInfo,
  type ReportLanguage,
  type UniversityPresets,
} from '../types/report'
import type {
  PaginatedBodyPage,
  RenderBlock,
  TocEntry,
} from '../utils/reportPaginator'
import { BodyPageSheet, ContinuousPrintBody } from './BodyPageSheet'
import { CoverPageSheet } from './CoverPageSheet'
import { MobileReportView } from './MobileReportView'
import { ReportLanguagePill } from './ReportLanguagePill'
import { TocPageSheet } from './TocPageSheet'

interface PreviewPanelProps {
  presets: UniversityPresets
  reportInfo: ReportInfo
  reportLang: ReportLanguage
  onReportLangChange: (lang: ReportLanguage) => void
  interiorTheme: InteriorTheme
  onInteriorThemeChange: (theme: InteriorTheme) => void
  fontDensity: FontDensity
  onFontDensityChange: (density: FontDensity) => void
  bodyPages: PaginatedBodyPage[]
  continuousBlocks: RenderBlock[]
  tocEntries: TocEntry[]
  totalPages: number
  fallbackTitle: string
  t: UiDictionary
  rt: ReportDictionary
}

const A4_WIDTH_PX = 794
const A4_HEIGHT_PX = 1123
const MIN_ZOOM = 0.3
const MAX_ZOOM = 1.5
const ZOOM_STEP = 0.1

const THEME_ORDER: InteriorTheme[] = ['plain', 'navy', 'emerald', 'burgundy']
const DENSITY_ORDER: FontDensity[] = ['compact', 'normal', 'relaxed']

export function PreviewPanel({
  presets,
  reportInfo,
  reportLang,
  onReportLangChange,
  interiorTheme,
  onInteriorThemeChange,
  fontDensity,
  onFontDensityChange,
  bodyPages,
  continuousBlocks,
  tocEntries,
  totalPages,
  fallbackTitle,
  t,
  rt,
}: PreviewPanelProps) {
  const [isPrintLayout, setIsPrintLayout] = useState(true)
  const [zoomMode, setZoomMode] = useState<'fit' | 'manual'>('fit')
  const [manualScale, setManualScale] = useState(1)
  const [fitScale, setFitScale] = useState(1)

  const [isExportingPdf, setIsExportingPdf] = useState(false)
  const [exportSuccess, setExportSuccess] = useState<string | null>(null)
  const [exportError, setExportError] = useState<string | null>(null)

  const canvasRef = useRef<HTMLDivElement>(null)
  const a4SourceRootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const computeFitScale = () => {
      const container = canvasRef.current
      if (!container) return
      const availableWidth = container.clientWidth - 24
      if (availableWidth <= 0) return
      const ratio = Math.min(1, Math.max(MIN_ZOOM, availableWidth / A4_WIDTH_PX))
      setFitScale(Number(ratio.toFixed(4)))
    }

    computeFitScale()

    if (typeof ResizeObserver !== 'undefined' && canvasRef.current) {
      const observer = new ResizeObserver(() => computeFitScale())
      observer.observe(canvasRef.current)
      return () => observer.disconnect()
    }

    window.addEventListener('resize', computeFitScale)
    return () => window.removeEventListener('resize', computeFitScale)
  }, [isPrintLayout])

  const activeScale = zoomMode === 'fit' ? fitScale : manualScale
  const scaledWidthPx = Math.round(A4_WIDTH_PX * activeScale)
  const scaledHeightPx = Math.round(A4_HEIGHT_PX * activeScale)
  const zoomPercent = Math.round(activeScale * 100)

  const ministry =
    reportLang === 'ar'
      ? presets.ministryAr || presets.ministryEn
      : presets.ministryEn || presets.ministryAr
  const university =
    reportLang === 'ar'
      ? presets.universityAr || presets.universityEn
      : presets.universityEn || presets.universityAr
  const college =
    reportLang === 'ar'
      ? presets.collegeAr || presets.collegeEn
      : presets.collegeEn || presets.collegeAr

  const presetDepartment =
    reportLang === 'ar'
      ? presets.departmentAr || presets.departmentEn
      : presets.departmentEn || presets.departmentAr

  const customDepartment =
    reportLang === 'ar'
      ? reportInfo.departmentAr.trim()
      : reportInfo.departmentEn.trim()
  const effectiveDepartment = customDepartment || presetDepartment

  const effectiveTitle = reportInfo.title.trim() || fallbackTitle
  const logoSrc = resolveUniversityLogoSrc(presets)

  const { formatted: studentsFormatted, count: studentCount } = useMemo(
    () => formatStudentNames(reportInfo.students || [], reportLang),
    [reportInfo.students, reportLang],
  )

  const handleZoomOut = () => {
    const next = Math.max(MIN_ZOOM, Number((activeScale - ZOOM_STEP).toFixed(2)))
    setZoomMode('manual')
    setManualScale(next)
  }

  const handleZoomIn = () => {
    const next = Math.min(MAX_ZOOM, Number((activeScale + ZOOM_STEP).toFixed(2)))
    setZoomMode('manual')
    setManualScale(next)
  }

  // Discrete screen A4 sheets (Cover + TOC + paginated body pages) for html2canvas/jsPDF export
  const collectA4Elements = (): HTMLElement[] => {
    const root = a4SourceRootRef.current
    if (!root) return []
    return Array.from(
      root.querySelectorAll<HTMLElement>(
        '.a4-page:not(.print-continuous-body)',
      ),
    )
  }

  // Unsplit continuous print elements (Cover + TOC + single continuous body) for native Vector Print
  const collectVectorPrintElements = (): HTMLElement[] => {
    const root = a4SourceRootRef.current
    if (!root) return []
    const cover = root.querySelector<HTMLElement>('.a4-page.cover-page')
    const toc = root.querySelector<HTMLElement>('.a4-page.toc-page')
    const continuousBody = root.querySelector<HTMLElement>(
      '.a4-page.print-continuous-body',
    )
    return [cover, toc, continuousBody].filter(
      (el): el is HTMLElement => el !== null,
    )
  }

  const handleExportPdf = async () => {
    setExportError(null)
    setExportSuccess(null)
    setIsExportingPdf(true)
    try {
      const pageEls = collectA4Elements()
      const { exportA4PagesToPdf } = await import('../utils/pdfExporter')
      const fileName = await exportA4PagesToPdf(
        pageEls,
        effectiveTitle,
        studentsFormatted,
        reportLang,
      )
      setExportSuccess(t.preview.pdfExportSuccess(fileName))
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err)
      setExportError(`${t.preview.pdfExportErrorPrefix} ${detail}`)
    } finally {
      setIsExportingPdf(false)
    }
  }

  const handleVectorPrint = async () => {
    setExportError(null)
    try {
      const printEls = collectVectorPrintElements()
      const { openVectorPrintView } = await import('../utils/pdfExporter')
      openVectorPrintView(printEls, effectiveTitle, reportLang)
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err)
      setExportError(`${t.preview.pdfExportErrorPrefix} ${detail}`)
    }
  }

  const renderPageSlot = (
    key: string,
    pageNumber: number,
    subtitle: string,
    sheet: React.ReactNode,
    extraSlotClass = '',
  ) => (
    <div key={key} className={`scaled-page-slot ${extraSlotClass}`.trim()}>
      {/* Compact Page Badge Above Sheet */}
      <div
        className="no-print mx-auto mb-2 flex items-center justify-between gap-2 px-0.5"
        style={{ width: `${scaledWidthPx}px` }}
      >
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold shadow-xs"
          style={{
            backgroundColor: 'var(--card-bg)',
            borderColor: 'var(--card-border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          <span>{t.preview.pageBadge(pageNumber)}</span>
          <span
            className="font-normal"
            style={{ color: 'var(--text-muted)' }}
          >
            · {subtitle}
          </span>
        </span>
        <span
          className="hidden text-[11px] font-medium sm:inline"
          style={{ color: 'var(--text-muted)' }}
        >
          {t.preview.pageOfLabel(pageNumber, totalPages)}
        </span>
      </div>

      {/* Zero-Gap Scaled A4 Wrapper */}
      <div
        className="scaled-page-frame"
        style={{
          width: `${scaledWidthPx}px`,
          height: `${scaledHeightPx}px`,
        }}
      >
        <div
          className="scaled-page-inner"
          style={{
            transform: `translateX(-50%) scale(${activeScale})`,
          }}
        >
          {sheet}
        </div>
      </div>
    </div>
  )

  const allA4Sheets = (
    <>
      {renderPageSlot(
        'page-slot-1',
        1,
        t.preview.coverPageLabel,
        <CoverPageSheet
          language={reportLang}
          ministry={ministry}
          university={university}
          college={college}
          department={effectiveDepartment}
          course={reportInfo.courseName}
          logoSrc={logoSrc}
          reportTitle={effectiveTitle}
          studentsFormatted={studentsFormatted}
          studentCount={studentCount}
          instructor={reportInfo.instructorName}
          stageSemester={reportInfo.stageSemester}
          submissionDate={reportInfo.submissionDate}
          showSubmissionDate={reportInfo.showSubmissionDate}
          rt={rt}
        />,
      )}

      {renderPageSlot(
        'page-slot-2',
        2,
        t.preview.tocPageLabel,
        <TocPageSheet
          language={reportLang}
          interiorTheme={interiorTheme}
          fontDensity={fontDensity}
          reportTitle={effectiveTitle}
          studentsFormatted={studentsFormatted}
          university={university}
          department={effectiveDepartment}
          entries={tocEntries}
          totalPages={totalPages}
          rt={rt}
        />,
      )}

      {bodyPages.map((page) =>
        renderPageSlot(
          `page-slot-${page.pageNumber}`,
          page.pageNumber,
          t.preview.bodyPageLabel(page.pageNumber),
          <BodyPageSheet
            page={page}
            totalPages={totalPages}
            language={reportLang}
            interiorTheme={interiorTheme}
            fontDensity={fontDensity}
            reportTitle={effectiveTitle}
            studentsFormatted={studentsFormatted}
            university={university}
            department={effectiveDepartment}
            rt={rt}
          />,
          'screen-body-slot',
        ),
      )}

      {/* Unsplit continuous block-level body used ONLY during native print & Vector PDF export */}
      <div className="print-only-continuous-body">
        <ContinuousPrintBody
          blocks={continuousBlocks}
          language={reportLang}
          interiorTheme={interiorTheme}
          fontDensity={fontDensity}
          rt={rt}
        />
      </div>
    </>
  )

  return (
    <section
      id="panel-preview"
      role="tabpanel"
      aria-labelledby="tab-preview"
      className="space-y-4"
    >
      {/* Prominent 2-Option Report Language Segmented Pill */}
      <ReportLanguagePill
        reportLang={reportLang}
        onChange={onReportLangChange}
        t={t}
        idPrefix="preview"
      />

      {/* Export Action Bar: ONLY Two Crisp PDF Buttons — Export PDF (Vibrant Orange) & Print / Vector PDF (Royal Blue) */}
      <div className="no-print ui-card p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {/* Primary Vibrant Orange Export PDF */}
          <button
            id="export-pdf-btn"
            type="button"
            disabled={isExportingPdf}
            onClick={handleExportPdf}
            className="btn-orange-cta inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold disabled:cursor-wait disabled:opacity-75"
          >
            {isExportingPdf ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
                <span>{t.preview.exportingPdfBtn}</span>
              </>
            ) : (
              <>
                <FileDown className="h-4.5 w-4.5" />
                <span>{t.preview.exportPdfBtn}</span>
              </>
            )}
          </button>

          {/* Primary Royal Blue Print / Vector PDF */}
          <button
            id="print-vector-pdf-btn"
            type="button"
            disabled={isExportingPdf}
            onClick={handleVectorPrint}
            title={t.preview.printBgGraphicsHint}
            className="btn-blue-cta inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold disabled:opacity-60"
          >
            <Printer className="h-4.5 w-4.5" />
            <span>{t.preview.vectorPrintBtn}</span>
          </button>
        </div>

        {/* Visible Success Toast */}
        {exportSuccess && (
          <div
            id="export-success-banner"
            role="status"
            className="mt-3 flex items-start justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--success-bg)',
              borderColor: 'var(--success-border)',
              color: 'var(--success-text)',
            }}
          >
            <div className="flex min-w-0 items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="min-w-0 break-all">{exportSuccess}</span>
            </div>
            <button
              type="button"
              onClick={() => setExportSuccess(null)}
              aria-label="Dismiss"
              className="shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Visible Error Alert (Never Silent) */}
        {exportError && (
          <div
            id="export-error-banner"
            role="alert"
            className="mt-3 flex items-start justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--danger-bg)',
              borderColor: 'var(--danger-border)',
              color: 'var(--danger-text)',
            }}
          >
            <div className="flex min-w-0 items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="min-w-0 break-words">{exportError}</span>
            </div>
            <button
              type="button"
              onClick={() => setExportError(null)}
              aria-label="Dismiss"
              className="shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Preview Studio Controls: Print Layout + Zoom + Interior Theme + Font Density */}
      <div
        id="preview-layout-toolbar"
        className="no-print ui-card space-y-3.5 p-3.5 sm:p-4"
      >
        {/* Row 1: Print Layout / Mobile View Toggle & Zoom Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Preview display mode"
            className="inline-flex items-center rounded-xl p-1"
            style={{ backgroundColor: 'var(--card-subtle)' }}
          >
            <button
              id="toggle-print-layout-btn"
              type="button"
              aria-pressed={isPrintLayout}
              onClick={() => setIsPrintLayout(true)}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                isPrintLayout
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'hover:bg-white/5'
              }`}
              style={
                isPrintLayout ? undefined : { color: 'var(--text-secondary)' }
              }
            >
              <FileText className="h-3.5 w-3.5" />
              <span>{t.preview.printLayoutToggle}</span>
            </button>

            <button
              id="toggle-mobile-view-btn"
              type="button"
              aria-pressed={!isPrintLayout}
              onClick={() => setIsPrintLayout(false)}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                !isPrintLayout
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'hover:bg-white/5'
              }`}
              style={
                !isPrintLayout ? undefined : { color: 'var(--text-secondary)' }
              }
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>{t.preview.mobileViewToggle}</span>
            </button>
          </div>

          {isPrintLayout && (
            <div
              id="print-layout-zoom-controls"
              className="flex items-center gap-1.5"
            >
              <button
                id="zoom-out-btn"
                type="button"
                onClick={handleZoomOut}
                disabled={activeScale <= MIN_ZOOM}
                aria-label={t.preview.zoomOutLabel}
                className="flex h-10 w-10 items-center justify-center rounded-xl border transition-colors hover:brightness-110 disabled:opacity-40"
                style={{
                  backgroundColor: 'var(--card-elevated)',
                  borderColor: 'var(--card-border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <Minus className="h-4 w-4" />
              </button>

              <span
                id="zoom-percent-readout"
                className="min-w-[46px] text-center text-xs font-bold text-blue-400 tabular-nums"
              >
                {zoomPercent}%
              </span>

              <button
                id="zoom-in-btn"
                type="button"
                onClick={handleZoomIn}
                disabled={activeScale >= MAX_ZOOM}
                aria-label={t.preview.zoomInLabel}
                className="flex h-10 w-10 items-center justify-center rounded-xl border transition-colors hover:brightness-110 disabled:opacity-40"
                style={{
                  backgroundColor: 'var(--card-elevated)',
                  borderColor: 'var(--card-border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <Plus className="h-4 w-4" />
              </button>

              <button
                id="zoom-fit-btn"
                type="button"
                onClick={() => setZoomMode('fit')}
                className={`min-h-[40px] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                  zoomMode === 'fit'
                    ? 'bg-blue-600 text-white'
                    : 'border hover:brightness-110'
                }`}
                style={
                  zoomMode === 'fit'
                    ? undefined
                    : {
                        backgroundColor: 'var(--card-elevated)',
                        borderColor: 'var(--card-border-strong)',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                {t.preview.zoomFitLabel}
              </button>

              <button
                id="zoom-100-btn"
                type="button"
                onClick={() => {
                  setZoomMode('manual')
                  setManualScale(1)
                }}
                className={`min-h-[40px] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                  zoomMode === 'manual' && Math.abs(manualScale - 1) < 0.01
                    ? 'bg-blue-600 text-white'
                    : 'border hover:brightness-110'
                }`}
                style={
                  zoomMode === 'manual' && Math.abs(manualScale - 1) < 0.01
                    ? undefined
                    : {
                        backgroundColor: 'var(--card-elevated)',
                        borderColor: 'var(--card-border-strong)',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                {t.preview.zoom100Label}
              </button>
            </div>
          )}
        </div>

        {/* Row 2: Interior Color Theme Selector (Page 2+) & Smart Page Fit (Font Density) */}
        <div
          className="flex flex-col gap-3 border-t pt-3.5 lg:flex-row lg:items-center lg:justify-between"
          style={{ borderColor: 'var(--card-border)' }}
        >
          {/* Interior Color Theme Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 text-xs font-bold"
              style={{ color: 'var(--text-muted)' }}
            >
              <Palette className="h-3.5 w-3.5 text-blue-500" />
              <span>{t.preview.interiorThemeLabel}:</span>
            </span>

            <div
              id="interior-theme-selector"
              role="group"
              aria-label={t.preview.interiorThemeLabel}
              className="flex flex-wrap items-center gap-1.5"
            >
              {THEME_ORDER.map((themeId) => {
                const selected = interiorTheme === themeId
                const swatch = INTERIOR_THEMES[themeId].swatchHex
                return (
                  <button
                    key={themeId}
                    id={`interior-theme-${themeId}`}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onInteriorThemeChange(themeId)}
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                      selected
                        ? 'border-blue-500 bg-blue-600/20 text-blue-400'
                        : 'hover:brightness-110'
                    }`}
                    style={
                      selected
                        ? undefined
                        : {
                            backgroundColor: 'var(--card-elevated)',
                            borderColor: 'var(--card-border-strong)',
                            color: 'var(--text-secondary)',
                          }
                    }
                  >
                    <span
                      className="inline-block h-3 w-3 shrink-0 rounded-full ring-1 ring-white/40"
                      style={{ backgroundColor: swatch }}
                      aria-hidden="true"
                    />
                    <span>{t.preview.interiorThemes[themeId]}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Smart Page Fit / Font Density 3-Option Pill */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 text-xs font-bold"
              style={{ color: 'var(--text-muted)' }}
            >
              <Type className="h-3.5 w-3.5 text-orange-400" />
              <span>{t.preview.fontDensityLabel}:</span>
            </span>

            <div
              id="font-density-selector"
              role="group"
              aria-label={t.preview.fontDensityLabel}
              className="inline-flex items-center rounded-xl p-1"
              style={{ backgroundColor: 'var(--card-subtle)' }}
            >
              {DENSITY_ORDER.map((densityId) => {
                const selected = fontDensity === densityId
                return (
                  <button
                    key={densityId}
                    id={`font-density-${densityId}`}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onFontDensityChange(densityId)}
                    className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                      selected
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'hover:bg-white/5'
                    }`}
                    style={
                      selected ? undefined : { color: 'var(--text-secondary)' }
                    }
                  >
                    {t.preview.fontDensities[densityId]}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Print Layout Canvas (Dark Studio Charcoal / Light Neutral Gray) OR Fluid Mobile View */}
      {isPrintLayout ? (
        <div
          ref={canvasRef}
          id="print-layout-canvas"
          className="print-layout-canvas"
        >
          <div
            ref={a4SourceRootRef}
            id="a4-pages-container"
            className="pages-container"
          >
            {allA4Sheets}
          </div>
        </div>
      ) : (
        <>
          <MobileReportView
            language={reportLang}
            interiorTheme={interiorTheme}
            ministry={ministry}
            university={university}
            college={college}
            department={effectiveDepartment}
            course={reportInfo.courseName}
            logoSrc={logoSrc}
            reportTitle={effectiveTitle}
            studentsFormatted={studentsFormatted}
            studentCount={studentCount}
            instructor={reportInfo.instructorName}
            stageSemester={reportInfo.stageSemester}
            submissionDate={reportInfo.submissionDate}
            showSubmissionDate={reportInfo.showSubmissionDate}
            tocEntries={tocEntries}
            continuousBlocks={continuousBlocks}
            rt={rt}
          />

          <div
            ref={a4SourceRootRef}
            aria-hidden="true"
            className="print-source-host pointer-events-none fixed top-0 -left-[12000px] -z-10"
          >
            {allA4Sheets}
          </div>
        </>
      )}
    </section>
  )
}
