import { useCallback, useEffect, useMemo, useState } from 'react'
import { AiPromptModal } from './components/AiPromptModal'
import { ContentPanel } from './components/ContentPanel'
import { MyReportsDrawer } from './components/MyReportsDrawer'
import { PreviewPanel } from './components/PreviewPanel'
import { ReportInfoPanel } from './components/ReportInfoPanel'
import { StatusBar } from './components/StatusBar'
import { TabBar } from './components/TabBar'
import { TopNav } from './components/TopNav'
import { UniversitySettingsPanel } from './components/UniversitySettingsPanel'
import { SAMPLE_CYBERSECURITY_REPORT } from './data/sampleCybersecurityReport'
import { useLocalStorage } from './hooks/useLocalStorage'
import { REPORT_DICTIONARY, UI_DICTIONARY } from './i18n/dictionary'
import {
  DEFAULT_REPORT_INFO,
  DEFAULT_UNIVERSITY_PRESETS,
  countReportWords,
  createNewSavedReport,
  type AppTheme,
  type DetectedInputFormat,
  type FontDensity,
  type InteriorTheme,
  type ReportDocumentContent,
  type ReportInfo,
  type ReportLanguage,
  type SavedReport,
  type TabId,
  type UiLanguage,
  type UniversityPresets,
  type UploadedImageAsset,
} from './types/report'
import {
  parseUniversalContent,
  type ParseResult,
} from './utils/contentParser'
import { paginateAcademicReport } from './utils/reportPaginator'

const STORAGE_KEYS = {
  uiLang: 'arb_ui_lang_v4',
  appTheme: 'arb_app_theme_v4',
  universityPresets: 'arb_university_presets_v2',
  reportsLibrary: 'arb_reports_library_v4',
  activeReportId: 'arb_active_report_id_v4',
} as const

function loadInitialReports(): SavedReport[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.reportsLibrary)
    if (raw) {
      const parsed = JSON.parse(raw) as SavedReport[]
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item) => ({
          ...createNewSavedReport(item.reportLang || 'en'),
          ...item,
          reportInfo: {
            ...DEFAULT_REPORT_INFO,
            ...(item.reportInfo || {}),
            students:
              item.reportInfo?.students && item.reportInfo.students.length > 0
                ? item.reportInfo.students
                : [''],
          },
          interiorTheme: item.interiorTheme || 'plain',
          fontDensity: item.fontDensity || 'normal',
          uploadedImages: item.uploadedImages || {},
        }))
      }
    }
  } catch {
    // Fall back to fresh initial report
  }
  return [createNewSavedReport('en')]
}

function persistReportsSafely(
  reports: SavedReport[],
  activeId: string,
): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.reportsLibrary,
      JSON.stringify(reports),
    )
  } catch {
    // Fallback 1: strip large base64 images while keeping all text & parsed content intact
    try {
      const withoutImages = reports.map((r) => ({ ...r, uploadedImages: {} }))
      window.localStorage.setItem(
        STORAGE_KEYS.reportsLibrary,
        JSON.stringify(withoutImages),
      )
    } catch {
      // Fallback 2: preserve full active report intact, deduplicate rawInput on inactive reports that already have customContent
      try {
        const compacted = reports.map((r) =>
          r.id === activeId
            ? { ...r, uploadedImages: {} }
            : {
                ...r,
                uploadedImages: {},
                rawInput: r.customContent ? '' : r.rawInput,
              },
        )
        window.localStorage.setItem(
          STORAGE_KEYS.reportsLibrary,
          JSON.stringify(compacted),
        )
      } catch {
        // Ignore if storage completely unavailable; full state remains intact in memory
      }
    }
  }
}

export function App() {
  const [uiLang, setUiLang] = useLocalStorage<UiLanguage>(
    STORAGE_KEYS.uiLang,
    'en',
  )
  const [theme, setTheme] = useLocalStorage<AppTheme>(
    STORAGE_KEYS.appTheme,
    'dark',
  )
  const [presets, setPresets, presetsStorageError] =
    useLocalStorage<UniversityPresets>(
      STORAGE_KEYS.universityPresets,
      DEFAULT_UNIVERSITY_PRESETS,
    )

  const [reports, setReports] = useState<SavedReport[]>(loadInitialReports)
  const [activeReportId, setActiveReportId] = useState<string>(() => {
    try {
      const savedId = window.localStorage.getItem(STORAGE_KEYS.activeReportId)
      if (savedId) return savedId
    } catch {
      // Ignore
    }
    return ''
  })

  const [parseError, setParseError] = useState<ParseResult | null>(null)
  const [activeTab, setActiveTab] = useState<TabId>('settings')
  const [isAiModalOpen, setIsAiModalOpen] = useState(false)
  const [isLibraryOpen, setIsLibraryOpen] = useState(false)

  // Resolve current active report cleanly
  const activeReport = useMemo(() => {
    return reports.find((r) => r.id === activeReportId) ?? reports[0]
  }, [reports, activeReportId])

  // Auto-save reports library and active report ID to localStorage
  useEffect(() => {
    persistReportsSafely(reports, activeReport.id)
  }, [reports, activeReport.id])

  useEffect(() => {
    if (!activeReport) return
    try {
      window.localStorage.setItem(STORAGE_KEYS.activeReportId, activeReport.id)
    } catch {
      // Ignore
    }
  }, [activeReport])

  const t = UI_DICTIONARY[uiLang]
  const rt = REPORT_DICTIONARY[activeReport.reportLang]
  const samplePack = SAMPLE_CYBERSECURITY_REPORT[activeReport.reportLang]
  const activeContent = activeReport.customContent ?? samplePack.content

  // Synchronize document direction, lang, title (uiLang), and theme attribute (dark/light)
  useEffect(() => {
    const dir = uiLang === 'en' ? 'ltr' : 'rtl'
    document.documentElement.dir = dir
    document.documentElement.lang = uiLang
    document.documentElement.dataset.theme = theme
    document.title = t.appName
  }, [uiLang, theme, t.appName])

  // Helper to mutate active report with automatic timestamp update
  const updateActiveReport = useCallback(
    (updater: (current: SavedReport) => SavedReport) => {
      const targetId = activeReport.id
      setReports((prev) =>
        prev.map((item) =>
          item.id === targetId
            ? { ...updater(item), updatedAt: Date.now() }
            : item,
        ),
      )
    },
    [activeReport.id],
  )

  // Live pagination & metrics synced across StatusBar, TOC, Body Pages, and PDF export
  const { bodyPages, continuousBlocks, tocEntries, totalPages } = useMemo(
    () =>
      paginateAcademicReport(
        activeContent,
        activeReport.uploadedImages,
        activeReport.reportLang,
        activeReport.fontDensity,
      ),
    [
      activeContent,
      activeReport.uploadedImages,
      activeReport.reportLang,
      activeReport.fontDensity,
    ],
  )

  const wordCount = useMemo(
    () => countReportWords(activeContent),
    [activeContent],
  )

  const missingRequiredMeta = useMemo(() => {
    const hasStudent = (activeReport.reportInfo.students || []).some((s) =>
      s.trim(),
    )
    const hasInstructor = Boolean(
      activeReport.reportInfo.instructorName.trim(),
    )
    return !hasStudent || !hasInstructor
  }, [activeReport.reportInfo])

  // Library Actions
  const handleCreateNewReport = () => {
    const fresh = createNewSavedReport(activeReport.reportLang)
    setReports((prev) => [fresh, ...prev])
    setActiveReportId(fresh.id)
    setParseError(null)
  }

  const handleSelectReport = (id: string) => {
    setActiveReportId(id)
    setParseError(null)
  }

  const handleDuplicateReport = (id: string) => {
    const source = reports.find((r) => r.id === id)
    if (!source) return
    const now = Date.now()
    const baseTitle = source.reportInfo.title.trim()
    const cloned: SavedReport = {
      ...source,
      id: `rpt_${now}_${Math.random().toString(36).slice(2, 7)}`,
      reportInfo: {
        ...source.reportInfo,
        title: baseTitle ? `${baseTitle} (Copy)` : '',
        students: [...(source.reportInfo.students || [''])],
      },
      customContent: source.customContent
        ? {
            sections: source.customContent.sections.map((s) => ({ ...s })),
            references: [...source.customContent.references],
          }
        : null,
      uploadedImages: { ...source.uploadedImages },
      createdAt: now,
      updatedAt: now,
    }
    setReports((prev) => [cloned, ...prev])
    setActiveReportId(cloned.id)
    setParseError(null)
  }

  const handleDeleteReport = (id: string) => {
    setReports((prev) => {
      const remaining = prev.filter((r) => r.id !== id)
      if (remaining.length === 0) {
        const fresh = createNewSavedReport(activeReport.reportLang)
        setActiveReportId(fresh.id)
        return [fresh]
      }
      if (id === activeReport.id) {
        setActiveReportId(remaining[0].id)
      }
      return remaining
    })
    setParseError(null)
  }

  // Report Info Handlers
  const handleReportInfoChange = (
    updater: ReportInfo | ((prev: ReportInfo) => ReportInfo),
  ) => {
    updateActiveReport((curr) => ({
      ...curr,
      reportInfo:
        typeof updater === 'function' ? updater(curr.reportInfo) : updater,
    }))
  }

  const handleLoadSampleReportInfo = () => {
    updateActiveReport((curr) => ({
      ...curr,
      reportInfo: {
        ...curr.reportInfo,
        title: samplePack.sampleTitle,
        courseName: samplePack.sampleCourse,
        students: [...samplePack.sampleStudents],
        instructorName: samplePack.sampleInstructor,
        stageSemester: samplePack.sampleStage,
        showSubmissionDate: true,
        submissionDate:
          curr.reportInfo.submissionDate ||
          new Date().toISOString().slice(0, 10),
      },
    }))
  }

  const handleClearReportInfo = () => {
    updateActiveReport((curr) => ({
      ...curr,
      reportInfo: {
        ...DEFAULT_REPORT_INFO,
        students: [''],
        submissionDate: new Date().toISOString().slice(0, 10),
      },
    }))
  }

  const handleSyncedTitleChange = (nextTitle: string) => {
    updateActiveReport((curr) => ({
      ...curr,
      reportInfo: { ...curr.reportInfo, title: nextTitle },
    }))
  }

  // Content Handlers
  const handleRawInputChange = (nextRaw: string) => {
    if (!nextRaw.trim()) {
      setParseError(null)
      updateActiveReport((curr) => ({
        ...curr,
        rawInput: '',
        customContent: null,
        detectedFormat: 'sample',
      }))
      return
    }

    const result = parseUniversalContent(nextRaw)
    if (result.ok && result.content) {
      setParseError(null)
      updateActiveReport((curr) => ({
        ...curr,
        rawInput: nextRaw,
        customContent: result.content ?? null,
        detectedFormat: result.format,
      }))
    } else {
      setParseError(result)
      updateActiveReport((curr) => ({
        ...curr,
        rawInput: nextRaw,
      }))
    }
  }

  const handleVisualContentChange = (nextContent: ReportDocumentContent) => {
    setParseError(null)
    updateActiveReport((curr) => ({
      ...curr,
      customContent: nextContent,
      detectedFormat:
        curr.detectedFormat === 'sample' ? 'json' : curr.detectedFormat,
      rawInput:
        curr.detectedFormat === 'json' || curr.detectedFormat === 'sample'
          ? JSON.stringify(nextContent, null, 2)
          : curr.rawInput,
    }))
  }

  const handleFileImported = (
    _fileName: string,
    rawPreviewText: string,
    format: DetectedInputFormat,
    content: ReportDocumentContent,
  ) => {
    setParseError(null)
    updateActiveReport((curr) => ({
      ...curr,
      rawInput: rawPreviewText,
      customContent: content,
      detectedFormat: format,
    }))
  }

  const handleLoadFullSampleReport = () => {
    setParseError(null)
    const sample = SAMPLE_CYBERSECURITY_REPORT[activeReport.reportLang]
    updateActiveReport((curr) => ({
      ...curr,
      rawInput: JSON.stringify(sample.content, null, 2),
      customContent: {
        sections: sample.content.sections.map((s) => ({ ...s })),
        references: [...sample.content.references],
      },
      detectedFormat: 'json',
      reportInfo: {
        ...curr.reportInfo,
        title: curr.reportInfo.title.trim() || sample.sampleTitle,
        courseName: curr.reportInfo.courseName.trim() || sample.sampleCourse,
        students: curr.reportInfo.students.some((s) => s.trim())
          ? curr.reportInfo.students
          : [...sample.sampleStudents],
        instructorName:
          curr.reportInfo.instructorName.trim() || sample.sampleInstructor,
        stageSemester:
          curr.reportInfo.stageSemester.trim() || sample.sampleStage,
      },
    }))
  }

  const handleClearContent = () => {
    setParseError(null)
    updateActiveReport((curr) => ({
      ...curr,
      rawInput: '',
      customContent: null,
      detectedFormat: 'sample',
    }))
  }

  // Optional Image Handlers
  const handleUploadImageForSlot = (
    slotId: string,
    asset: UploadedImageAsset,
  ) => {
    updateActiveReport((curr) => ({
      ...curr,
      uploadedImages: { ...curr.uploadedImages, [slotId]: asset },
    }))
  }

  const handleRemoveImageForSlot = (slotId: string) => {
    updateActiveReport((curr) => {
      const next = { ...curr.uploadedImages }
      delete next[slotId]
      return { ...curr, uploadedImages: next }
    })
  }

  const handleDeleteImageSlot = (slotId: string) => {
    updateActiveReport((curr) => {
      const base = curr.customContent ?? samplePack.content
      const nextContent: ReportDocumentContent = {
        ...base,
        sections: base.sections.filter(
          (sec) => !(sec.type === 'image' && sec.id === slotId),
        ),
      }
      const nextImgs = { ...curr.uploadedImages }
      delete nextImgs[slotId]
      return {
        ...curr,
        customContent: nextContent,
        uploadedImages: nextImgs,
        rawInput:
          curr.detectedFormat === 'json'
            ? JSON.stringify(nextContent, null, 2)
            : curr.rawInput,
      }
    })
  }

  const handleInsertManualImage = (
    afterIndex: number,
    caption: string,
    asset: UploadedImageAsset,
  ) => {
    updateActiveReport((curr) => {
      const base = curr.customContent ?? samplePack.content
      const existingIds = new Set(
        base.sections
          .filter(
            (s): s is Extract<typeof s, { type: 'image' }> =>
              s.type === 'image',
          )
          .map((s) => s.id),
      )
      let counter = existingIds.size + 1
      while (existingIds.has(`img_${counter}`)) {
        counter += 1
      }
      const newId = `img_${counter}`

      const nextSections = [...base.sections]
      const insertAt = Math.min(
        Math.max(0, afterIndex + 1),
        nextSections.length,
      )
      nextSections.splice(insertAt, 0, {
        type: 'image',
        id: newId,
        caption,
      })

      const nextContent: ReportDocumentContent = {
        ...base,
        sections: nextSections,
      }

      return {
        ...curr,
        customContent: nextContent,
        uploadedImages: { ...curr.uploadedImages, [newId]: asset },
        rawInput:
          curr.detectedFormat === 'json'
            ? JSON.stringify(nextContent, null, 2)
            : curr.rawInput,
      }
    })
  }

  // Report Language, Theme, and Density setters on Active Report
  const handleReportLangChange = (nextLang: ReportLanguage) => {
    updateActiveReport((curr) => ({ ...curr, reportLang: nextLang }))
  }

  const handleInteriorThemeChange = (nextTheme: InteriorTheme) => {
    updateActiveReport((curr) => ({ ...curr, interiorTheme: nextTheme }))
  }

  const handleFontDensityChange = (nextDensity: FontDensity) => {
    updateActiveReport((curr) => ({ ...curr, fontDensity: nextDensity }))
  }

  const uiFontClass =
    uiLang === 'en'
      ? 'font-ui-en'
      : uiLang === 'ku'
        ? 'font-ui-ku'
        : 'font-ui-ar'

  return (
    <div
      dir={uiLang === 'en' ? 'ltr' : 'rtl'}
      lang={uiLang}
      data-theme={theme}
      className={`app-shell min-h-dvh ${uiFontClass}`}
    >
      <TopNav
        uiLang={uiLang}
        onUiLangChange={setUiLang}
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
        savedReportsCount={reports.length}
        onOpenMyReports={() => setIsLibraryOpen(true)}
        onOpenAiPrompt={() => setIsAiModalOpen(true)}
        t={t}
      />

      <TabBar activeTab={activeTab} onTabChange={setActiveTab} t={t} />

      <StatusBar
        wordCount={wordCount}
        totalPages={totalPages}
        missingRequiredMeta={missingRequiredMeta}
        onFixMissingMeta={() => setActiveTab('reportInfo')}
        t={t}
      />

      <main className="mx-auto max-w-5xl px-3 py-6 pb-16 sm:px-6 sm:py-8">
        {activeTab === 'settings' && (
          <UniversitySettingsPanel
            presets={presets}
            onChange={setPresets}
            onReset={() => setPresets(DEFAULT_UNIVERSITY_PRESETS)}
            storageError={presetsStorageError}
            reportLang={activeReport.reportLang}
            t={t}
          />
        )}

        {activeTab === 'reportInfo' && (
          <ReportInfoPanel
            reportInfo={activeReport.reportInfo}
            presets={presets}
            reportLang={activeReport.reportLang}
            uiLang={uiLang}
            onReportLangChange={handleReportLangChange}
            onChange={handleReportInfoChange}
            onLoadSample={handleLoadSampleReportInfo}
            onClear={handleClearReportInfo}
            onOpenAiPrompt={() => setIsAiModalOpen(true)}
            t={t}
          />
        )}

        {activeTab === 'content' && (
          <ContentPanel
            reportLang={activeReport.reportLang}
            onReportLangChange={handleReportLangChange}
            rawInput={activeReport.rawInput}
            onRawInputChange={handleRawInputChange}
            activeContent={activeContent}
            onVisualContentChange={handleVisualContentChange}
            detectedFormat={activeReport.detectedFormat}
            parseError={parseError}
            uploadedImages={activeReport.uploadedImages}
            onFileImported={handleFileImported}
            onUploadImageForSlot={handleUploadImageForSlot}
            onRemoveImageForSlot={handleRemoveImageForSlot}
            onDeleteImageSlot={handleDeleteImageSlot}
            onInsertManualImage={handleInsertManualImage}
            onLoadSampleReport={handleLoadFullSampleReport}
            onClearContent={handleClearContent}
            onOpenAiPrompt={() => setIsAiModalOpen(true)}
            onGoToPreview={() => setActiveTab('preview')}
            t={t}
          />
        )}

        {activeTab === 'preview' && (
          <PreviewPanel
            presets={presets}
            reportInfo={activeReport.reportInfo}
            reportLang={activeReport.reportLang}
            onReportLangChange={handleReportLangChange}
            interiorTheme={activeReport.interiorTheme}
            onInteriorThemeChange={handleInteriorThemeChange}
            fontDensity={activeReport.fontDensity}
            onFontDensityChange={handleFontDensityChange}
            bodyPages={bodyPages}
            continuousBlocks={continuousBlocks}
            tocEntries={tocEntries}
            totalPages={totalPages}
            fallbackTitle={samplePack.sampleTitle}
            t={t}
            rt={rt}
          />
        )}
      </main>

      {isAiModalOpen && (
        <AiPromptModal
          onClose={() => setIsAiModalOpen(false)}
          uiLang={uiLang}
          reportLang={activeReport.reportLang}
          topic={activeReport.reportInfo.title}
          onTopicChange={handleSyncedTitleChange}
          t={t}
        />
      )}

      <MyReportsDrawer
        isOpen={isLibraryOpen}
        onClose={() => setIsLibraryOpen(false)}
        reports={reports}
        activeReportId={activeReport.id}
        uiLang={uiLang}
        onCreateNew={handleCreateNewReport}
        onSelectReport={handleSelectReport}
        onDuplicateReport={handleDuplicateReport}
        onDeleteReport={handleDeleteReport}
        t={t}
      />
    </div>
  )
}

export default App
