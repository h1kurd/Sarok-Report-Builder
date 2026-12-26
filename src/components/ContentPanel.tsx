import { useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ClipboardPaste,
  Code,
  Eye,
  FileUp,
  ImagePlus,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react'
import type { UiDictionary } from '../i18n/dictionary'
import type {
  DetectedInputFormat,
  ReportDocumentContent,
  ReportLanguage,
  UploadedImageAsset,
  UploadedImageMap,
} from '../types/report'
import { parseUploadedFile, type ParseResult } from '../utils/contentParser'
import { ReportLanguagePill } from './ReportLanguagePill'
import { VisualQuickEditor } from './VisualQuickEditor'

interface ContentPanelProps {
  reportLang: ReportLanguage
  onReportLangChange: (lang: ReportLanguage) => void
  rawInput: string
  onRawInputChange: (nextRaw: string) => void
  activeContent: ReportDocumentContent
  onVisualContentChange: (nextContent: ReportDocumentContent) => void
  detectedFormat: DetectedInputFormat
  parseError: ParseResult | null
  uploadedImages: UploadedImageMap
  onFileImported: (
    fileName: string,
    rawPreviewText: string,
    format: DetectedInputFormat,
    content: ReportDocumentContent,
  ) => void
  onUploadImageForSlot: (slotId: string, asset: UploadedImageAsset) => void
  onRemoveImageForSlot: (slotId: string) => void
  onDeleteImageSlot: (slotId: string) => void
  onInsertManualImage: (
    afterIndex: number,
    caption: string,
    asset: UploadedImageAsset,
  ) => void
  onLoadSampleReport: () => void
  onClearContent: () => void
  onOpenAiPrompt: () => void
  onGoToPreview: () => void
  t: UiDictionary
}

const MAX_IMAGE_BYTES = 4 * 1024 * 1024
const ACCEPTED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
])

function readImageFile(file: File): Promise<UploadedImageAsset> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('read failed'))
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('invalid dataUrl'))
        return
      }
      const dataUrl = reader.result
      const img = new window.Image()
      img.onload = () => {
        resolve({
          dataUrl,
          fileName: file.name,
          width: img.naturalWidth || 640,
          height: img.naturalHeight || 400,
        })
      }
      img.onerror = () => {
        resolve({
          dataUrl,
          fileName: file.name,
        })
      }
      img.src = dataUrl
    }
    reader.readAsDataURL(file)
  })
}

export function ContentPanel({
  reportLang,
  onReportLangChange,
  rawInput,
  onRawInputChange,
  activeContent,
  onVisualContentChange,
  detectedFormat,
  parseError,
  uploadedImages,
  onFileImported,
  onUploadImageForSlot,
  onRemoveImageForSlot,
  onDeleteImageSlot,
  onInsertManualImage,
  onLoadSampleReport,
  onClearContent,
  onOpenAiPrompt,
  onGoToPreview,
  t,
}: ContentPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const manualPhotoInputRef = useRef<HTMLInputElement>(null)

  const [editorMode, setEditorMode] = useState<'raw' | 'visual'>('raw')
  const [statusBanner, setStatusBanner] = useState<string | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)

  const [showManualInsert, setShowManualInsert] = useState(false)
  const [insertAfterIndex, setInsertAfterIndex] = useState<number>(0)
  const [manualCaption, setManualCaption] = useState('')
  const [manualAsset, setManualAsset] = useState<UploadedImageAsset | null>(null)
  const [manualError, setManualError] = useState<string | null>(null)

  const imageSlots = useMemo(
    () =>
      activeContent.sections.filter(
        (s): s is Extract<typeof s, { type: 'image' }> => s.type === 'image',
      ),
    [activeContent.sections],
  )

  const stats = useMemo(() => {
    const headings = activeContent.sections.filter(
      (s) => s.type === 'h1' || s.type === 'h2',
    ).length
    return {
      headings,
      blocks: activeContent.sections.length,
      refs: activeContent.references.length,
    }
  }, [activeContent])

  const sectionOptions = useMemo(() => {
    return activeContent.sections.map((sec, idx) => {
      let snippet = ''
      if (sec.type === 'h1' || sec.type === 'h2' || sec.type === 'paragraph') {
        snippet = sec.text
      } else if (sec.type === 'list') {
        snippet = sec.items[0] || 'List'
      } else if (sec.type === 'table') {
        snippet = sec.headers.join(' | ') || 'Table'
      } else if (sec.type === 'code') {
        snippet = `${sec.language} code`
      } else if (sec.type === 'image') {
        snippet = sec.caption
      }
      const trimmed = snippet.length > 48 ? `${snippet.slice(0, 48)}…` : snippet
      return {
        index: idx,
        label: `${idx + 1}. [${sec.type.toUpperCase()}] ${trimmed}`,
      }
    })
  }, [activeContent.sections])

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setStatusBanner(null)
    setFileError(null)

    const result = await parseUploadedFile(file)
    if (!result.ok || !result.content) {
      if (result.errorCode === 'UNSUPPORTED_FILE') {
        setFileError(t.content.errors.unsupportedFile)
      } else if (result.errorCode === 'DOCX_FAILED') {
        setFileError(t.content.errors.docxFailed)
      } else if (result.errorCode === 'INVALID_JSON') {
        setFileError(
          `${t.content.errors.invalidJsonTitle}: ${result.errorDetail || t.content.errors.invalidJsonHint}`,
        )
      } else {
        setFileError(t.content.errors.emptyContent)
      }
      return
    }

    setStatusBanner(t.content.fileLoadedBanner(file.name))
    onFileImported(
      file.name,
      result.rawPreviewText ?? '',
      result.format,
      result.content,
    )
  }

  const handleSlotPhotoChange = async (
    slotId: string,
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
      setImageError(t.content.errors.imageInvalidType)
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setImageError(t.content.errors.imageTooLarge)
      return
    }

    setImageError(null)
    try {
      const asset = await readImageFile(file)
      onUploadImageForSlot(slotId, asset)
    } catch {
      setImageError(t.content.errors.imageInvalidType)
    }
  }

  const handleManualPhotoSelect = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
      setManualError(t.content.errors.imageInvalidType)
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setManualError(t.content.errors.imageTooLarge)
      return
    }

    setManualError(null)
    try {
      const asset = await readImageFile(file)
      setManualAsset(asset)
      if (!manualCaption.trim()) {
        setManualCaption(file.name.replace(/\.[^.]+$/, ''))
      }
    } catch {
      setManualError(t.content.errors.imageInvalidType)
    }
  }

  const handleConfirmManualInsert = () => {
    if (!manualAsset) {
      setManualError(t.content.manualImage.noFileSelectedError)
      return
    }
    onInsertManualImage(
      insertAfterIndex,
      manualCaption.trim() || manualAsset.fileName.replace(/\.[^.]+$/, ''),
      manualAsset,
    )
    setShowManualInsert(false)
    setManualCaption('')
    setManualAsset(null)
    setManualError(null)
  }

  const isCodeContent = useMemo(() => {
    if (
      detectedFormat === 'json' ||
      detectedFormat === 'html' ||
      parseError?.format === 'json'
    ) {
      return true
    }
    const trimmed = rawInput.trim()
    if (!trimmed) return false
    if (trimmed.startsWith('{') || /^```json\b/i.test(trimmed)) return true
    return /<(h[1-6]|p|table|ul|ol|pre|div|article|section|body|html)\b[^>]*>/i.test(
      trimmed,
    )
  }, [detectedFormat, parseError, rawInput])

  const handlePasteFromClipboard = async () => {
    setStatusBanner(null)
    setFileError(null)
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.readText !== 'function') {
        setFileError(t.content.errors.clipboardDenied)
        return
      }
      const clipText = await navigator.clipboard.readText()
      if (!clipText || !clipText.trim()) {
        setFileError(t.content.errors.clipboardEmpty)
        return
      }
      onRawInputChange(clipText)
      setStatusBanner(t.content.clipboardPastedBanner(clipText.length))
    } catch {
      setFileError(t.content.errors.clipboardDenied)
    }
  }

  return (
    <section
      id="panel-content"
      role="tabpanel"
      aria-labelledby="tab-content"
      className="space-y-5"
    >
      {/* Prominent 2-Option Report Language Segmented Pill */}
      <ReportLanguagePill
        reportLang={reportLang}
        onChange={onReportLangChange}
        t={t}
        idPrefix="content"
      />

      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            className="text-xl font-bold tracking-tight sm:text-2xl"
            style={{ color: 'var(--text-primary)' }}
          >
            {t.content.pageTitle}
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            {t.content.pageSubtitle}
          </p>
        </div>

        <button
          id="content-open-preview-btn"
          type="button"
          onClick={onGoToPreview}
          className="btn-blue-cta inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold sm:w-auto"
        >
          <Eye className="h-4 w-4" />
          <span>{t.content.viewPreviewBtn}</span>
        </button>
      </div>

      {/* Hero Action Card: Standout Vibrant Orange AI Prompt CTA + Load Sample Report */}
      <div className="ui-card p-4 sm:p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-400">
              <Sparkles className="h-4 w-4" />
              <span>{t.content.aiCardTitle}</span>
            </div>
            <p
              className="text-xs leading-relaxed sm:text-sm"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.content.aiCardDescription}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <button
              id="content-generate-ai-prompt-btn"
              type="button"
              onClick={onOpenAiPrompt}
              className="btn-orange-cta inline-flex min-h-[50px] w-full shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold sm:w-auto"
            >
              <Sparkles className="h-4.5 w-4.5" />
              <span>{t.content.aiCardAction}</span>
            </button>

            <button
              id="use-sample-content-btn"
              type="button"
              onClick={() => {
                setFileError(null)
                onLoadSampleReport()
                setStatusBanner(t.content.sampleLoadedBanner)
              }}
              className="inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors hover:brightness-110 sm:w-auto"
              style={{
                backgroundColor: 'var(--card-elevated)',
                borderColor: 'var(--card-border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <Wand2 className="h-4 w-4 text-blue-500" />
              <span>{t.content.loadSampleBtn}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2-Tab Mode Switcher: Raw Input / Import vs Visual Quick Edit */}
      <div className="ui-card p-4 sm:p-6">
        <div
          className="mb-5 flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between"
          style={{ borderColor: 'var(--card-border)' }}
        >
          <div
            role="tablist"
            aria-label="Content editing mode"
            className="grid grid-cols-2 gap-1.5 rounded-xl p-1 sm:inline-flex"
            style={{ backgroundColor: 'var(--card-subtle)' }}
          >
            <button
              id="content-mode-raw-btn"
              type="button"
              role="tab"
              aria-selected={editorMode === 'raw'}
              onClick={() => setEditorMode('raw')}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                editorMode === 'raw'
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25'
                  : 'hover:bg-white/5'
              }`}
              style={
                editorMode === 'raw'
                  ? undefined
                  : { color: 'var(--text-secondary)' }
              }
            >
              <Code className="h-4 w-4 shrink-0" />
              <span>{t.content.modeRawTab}</span>
            </button>

            <button
              id="content-mode-visual-btn"
              type="button"
              role="tab"
              aria-selected={editorMode === 'visual'}
              onClick={() => setEditorMode('visual')}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                editorMode === 'visual'
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25'
                  : 'hover:bg-white/5'
              }`}
              style={
                editorMode === 'visual'
                  ? undefined
                  : { color: 'var(--text-secondary)' }
              }
            >
              <Layers className="h-4 w-4 shrink-0" />
              <span>{t.content.modeVisualTab}</span>
            </button>
          </div>

          {/* Detected Format & Stats */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              id="detected-format-badge"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--accent-blue-soft)',
                color: 'var(--accent-blue-text)',
              }}
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>{t.content.formatLabels[detectedFormat]}</span>
            </span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {t.content.statsSummary(stats.headings, stats.blocks, stats.refs)}
            </span>
          </div>
        </div>

        {statusBanner && (
          <div
            role="status"
            className="mb-4 flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--success-bg)',
              borderColor: 'var(--success-border)',
              color: 'var(--success-text)',
            }}
          >
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {fileError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs font-medium"
            style={{
              backgroundColor: 'var(--danger-bg)',
              borderColor: 'var(--danger-border)',
              color: 'var(--danger-text)',
            }}
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{fileError}</span>
          </div>
        )}

        {editorMode === 'raw' ? (
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  id="universal-file-upload-input"
                  type="file"
                  accept=".json,.md,.markdown,.txt,.html,.htm,.docx"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  id="upload-content-file-btn"
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-blue-500/40 bg-blue-600/15 px-4 py-2 text-xs font-bold text-blue-400 transition-colors hover:bg-blue-600/25 sm:text-sm"
                >
                  <FileUp className="h-4 w-4" />
                  <span>{t.content.uploadFileBtn}</span>
                </button>

                {/* Paste from Clipboard (bypasses mobile keyboard paste length limits) */}
                <button
                  id="paste-clipboard-btn"
                  type="button"
                  onClick={handlePasteFromClipboard}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-orange-500/40 bg-orange-500/15 px-4 py-2 text-xs font-bold text-orange-400 transition-colors hover:bg-orange-500/25 sm:text-sm"
                >
                  <ClipboardPaste className="h-4 w-4" />
                  <span>{t.content.pasteClipboardBtn}</span>
                </button>

                {rawInput.trim() && (
                  <button
                    id="clear-content-btn"
                    type="button"
                    onClick={() => {
                      setStatusBanner(null)
                      setFileError(null)
                      onClearContent()
                    }}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: 'var(--danger-bg)',
                      borderColor: 'var(--danger-border)',
                      color: 'var(--danger-text)',
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>{t.content.clearContentBtn}</span>
                  </button>
                )}
              </div>

              <span
                className="text-[11px]"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.content.acceptedFilesHint}
              </span>
            </div>

            {parseError && parseError.errorCode === 'INVALID_JSON' && (
              <div
                id="json-parse-error-banner"
                role="alert"
                className="mb-3 rounded-xl border px-4 py-3.5 text-xs"
                style={{
                  backgroundColor: 'var(--warn-bg)',
                  borderColor: 'var(--warn-border)',
                  color: 'var(--warn-text)',
                }}
              >
                <div className="flex items-center gap-2 font-bold">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>
                    {parseError.isTruncatedJson
                      ? t.content.errors.truncatedJsonTitle
                      : t.content.errors.invalidJsonTitle}
                  </span>
                </div>
                {parseError.errorDetail && (
                  <p className="mt-1 font-mono text-[11px] opacity-90" dir="ltr">
                    {parseError.errorDetail}
                  </p>
                )}
                <p className="mt-1.5 leading-relaxed opacity-95">
                  {parseError.isTruncatedJson
                    ? t.content.errors.truncatedJsonHint
                    : t.content.errors.invalidJsonHint}
                </p>

                {parseError.isTruncatedJson && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      id="truncation-hint-paste-btn"
                      type="button"
                      onClick={handlePasteFromClipboard}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-orange-600"
                    >
                      <ClipboardPaste className="h-3.5 w-3.5" />
                      <span>{t.content.pasteClipboardBtn}</span>
                    </button>
                    <button
                      id="truncation-hint-upload-btn"
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-blue-700"
                    >
                      <FileUp className="h-3.5 w-3.5" />
                      <span>{t.content.uploadFileBtn}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            <label
              htmlFor="universal-content-textarea"
              className="mb-1.5 block text-xs font-semibold"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.content.textareaLabel}
            </label>
            <textarea
              id="universal-content-textarea"
              rows={10}
              dir={isCodeContent ? 'ltr' : reportLang === 'ar' ? 'rtl' : 'ltr'}
              spellCheck={!isCodeContent}
              value={rawInput}
              onChange={(e) => {
                setStatusBanner(null)
                setFileError(null)
                onRawInputChange(e.target.value)
              }}
              placeholder={t.content.textareaPlaceholder}
              className={`ui-input w-full rounded-xl p-3.5 text-xs leading-relaxed sm:text-[13px] ${
                isCodeContent
                  ? 'text-left font-mono'
                  : reportLang === 'ar'
                    ? 'font-ui-ar'
                    : 'font-ui-en'
              }`}
            />

            {/* Character Counter & Active Direction/Code Mode Indicator */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span
                id="content-char-counter"
                className="font-semibold tabular-nums"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.content.charCountLabel(rawInput.length)}
              </span>

              {isCodeContent && (
                <span
                  id="textarea-code-ltr-badge"
                  className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'var(--badge-bg)',
                    color: 'var(--badge-text)',
                  }}
                >
                  <Code className="h-3 w-3 text-blue-400" />
                  <span>{t.content.codeLtrBadge}</span>
                </span>
              )}
            </div>
          </div>
        ) : (
          <VisualQuickEditor
            content={activeContent}
            reportLang={reportLang}
            uploadedImages={uploadedImages}
            onUpdateContent={onVisualContentChange}
            t={t}
          />
        )}

        {/* Manual "+ Insert Image After Section" Control */}
        <div
          className="mt-5 border-t pt-4"
          style={{ borderColor: 'var(--card-border)' }}
        >
          {!showManualInsert ? (
            <button
              id="open-manual-image-insert-btn"
              type="button"
              onClick={() => {
                setInsertAfterIndex(
                  Math.max(0, activeContent.sections.length - 1),
                )
                setManualError(null)
                setShowManualInsert(true)
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-colors hover:brightness-110 sm:text-sm"
              style={{
                backgroundColor: 'var(--card-elevated)',
                borderColor: 'var(--card-border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <ImagePlus className="h-4 w-4 text-blue-500" />
              <span>{t.content.manualImage.triggerBtn}</span>
            </button>
          ) : (
            <div
              id="manual-image-insert-panel"
              className="ui-card-elevated p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <h4
                  className="text-xs font-bold sm:text-sm"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {t.content.manualImage.panelTitle}
                </h4>
                <button
                  type="button"
                  onClick={() => setShowManualInsert(false)}
                  aria-label={t.content.manualImage.cancelBtn}
                  style={{ color: 'var(--text-muted)' }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="manual-image-section-select"
                    className="mb-1 block text-xs font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t.content.manualImage.afterSectionLabel}
                  </label>
                  <select
                    id="manual-image-section-select"
                    value={insertAfterIndex}
                    onChange={(e) =>
                      setInsertAfterIndex(Number(e.target.value))
                    }
                    className="ui-input min-h-[44px] w-full rounded-xl px-3 py-2 text-xs"
                  >
                    <option value={-1}>
                      {t.content.manualImage.sectionStartOption}
                    </option>
                    {sectionOptions.map((opt) => (
                      <option key={opt.index} value={opt.index}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="manual-image-caption-input"
                    className="mb-1 block text-xs font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t.content.manualImage.captionLabel}
                  </label>
                  <input
                    id="manual-image-caption-input"
                    type="text"
                    value={manualCaption}
                    onChange={(e) => setManualCaption(e.target.value)}
                    placeholder={t.content.manualImage.captionPlaceholder}
                    className="ui-input min-h-[44px] w-full rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <input
                  ref={manualPhotoInputRef}
                  id="manual-image-file-input"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleManualPhotoSelect}
                  className="hidden"
                />
                <button
                  id="manual-image-choose-btn"
                  type="button"
                  onClick={() => manualPhotoInputRef.current?.click()}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-blue-500/40 bg-blue-600/15 px-3.5 py-2 text-xs font-bold text-blue-400 hover:bg-blue-600/25"
                >
                  <Upload className="h-4 w-4" />
                  <span>{t.content.manualImage.choosePhotoLabel}</span>
                </button>

                {manualAsset && (
                  <div className="flex items-center gap-2">
                    <img
                      src={manualAsset.dataUrl}
                      alt={manualCaption || manualAsset.fileName}
                      className="h-10 w-10 rounded-lg border object-cover"
                      style={{ borderColor: 'var(--card-border-strong)' }}
                    />
                    <span
                      className="max-w-[180px] truncate text-xs"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {manualAsset.fileName}
                    </span>
                  </div>
                )}
              </div>

              {manualError && (
                <p
                  role="alert"
                  className="mt-2 text-xs font-medium"
                  style={{ color: 'var(--danger-text)' }}
                >
                  {manualError}
                </p>
              )}

              <div className="mt-4 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowManualInsert(false)}
                  className="min-h-[42px] rounded-xl px-3.5 py-2 text-xs font-semibold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {t.content.manualImage.cancelBtn}
                </button>
                <button
                  id="confirm-manual-image-insert-btn"
                  type="button"
                  onClick={handleConfirmManualInsert}
                  className="btn-blue-cta inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.content.manualImage.insertBtn}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Safe Optional Image Slots: Rendered ONLY when parsed sections contain image blocks */}
      {imageSlots.length > 0 && (
        <div id="optional-image-slots-panel" className="ui-card p-4 sm:p-6">
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-b pb-3"
            style={{ borderColor: 'var(--card-border)' }}
          >
            <div>
              <div className="flex items-center gap-2">
                <h3
                  className="text-base font-bold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {t.content.imageSlots.sectionTitle}
                </h3>
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'var(--badge-bg)',
                    color: 'var(--badge-text)',
                  }}
                >
                  {t.content.imageSlots.optionalBadge}
                </span>
              </div>
              <p
                className="mt-0.5 text-xs"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.content.imageSlots.sectionSubtitle}
              </p>
            </div>
          </div>

          {imageError && (
            <p
              role="alert"
              className="mt-3 text-xs font-medium"
              style={{ color: 'var(--danger-text)' }}
            >
              {imageError}
            </p>
          )}

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {imageSlots.map((slot) => {
              const asset = uploadedImages[slot.id]
              const inputId = `slot-upload-${slot.id}`

              return (
                <div
                  key={slot.id}
                  className="ui-card-elevated flex flex-col justify-between gap-3 p-4"
                >
                  <div className="flex items-start gap-3">
                    {asset ? (
                      <img
                        src={asset.dataUrl}
                        alt={slot.caption}
                        className="h-16 w-16 shrink-0 rounded-xl border object-cover"
                        style={{ borderColor: 'var(--card-border-strong)' }}
                      />
                    ) : (
                      <div
                        className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-dashed"
                        style={{
                          borderColor: 'var(--card-border-strong)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <ImagePlus className="h-5 w-5" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold"
                          style={{
                            backgroundColor: 'var(--accent-blue-soft)',
                            color: 'var(--accent-blue-text)',
                          }}
                        >
                          {slot.id}
                        </span>
                        {asset && (
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                            style={{
                              backgroundColor: 'var(--success-bg)',
                              color: 'var(--success-text)',
                            }}
                          >
                            {t.content.imageSlots.uploadedBadge}
                          </span>
                        )}
                      </div>
                      <p
                        className="mt-1 text-xs font-bold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {slot.caption}
                      </p>
                      <p
                        className="mt-0.5 text-[11px]"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {asset
                          ? asset.fileName
                          : t.content.imageSlots.skippedNote}
                      </p>
                    </div>
                  </div>

                  <div
                    className="flex flex-wrap items-center gap-2 border-t pt-3"
                    style={{ borderColor: 'var(--card-border)' }}
                  >
                    <input
                      id={inputId}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(e) => handleSlotPhotoChange(slot.id, e)}
                      className="hidden"
                    />
                    <label
                      htmlFor={inputId}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-600/15 px-3 py-1.5 text-xs font-bold text-blue-400 hover:bg-blue-600/25"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>
                        {asset
                          ? t.content.imageSlots.changePhotoBtn
                          : t.content.imageSlots.uploadPhotoBtn}
                      </span>
                    </label>

                    {asset && (
                      <button
                        type="button"
                        onClick={() => onRemoveImageForSlot(slot.id)}
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold"
                        style={{
                          borderColor: 'var(--card-border-strong)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>{t.content.imageSlots.removePhotoBtn}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onDeleteImageSlot(slot.id)}
                      className="ms-auto inline-flex min-h-[40px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                      style={{ color: 'var(--danger-text)' }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{t.content.imageSlots.deleteSlotBtn}</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}
