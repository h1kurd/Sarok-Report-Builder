import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Copy, Image, Sparkles, X } from 'lucide-react'
import type { UiDictionary } from '../i18n/dictionary'
import type { ReportLanguage, UiLanguage } from '../types/report'
import { generateAcademicPrompt } from '../utils/promptGenerator'

interface AiPromptModalProps {
  onClose: () => void
  uiLang: UiLanguage
  reportLang: ReportLanguage
  topic: string
  onTopicChange: (nextTopic: string) => void
  t: UiDictionary
}

export function AiPromptModal({
  onClose,
  uiLang,
  reportLang,
  topic,
  onTopicChange,
  t,
}: AiPromptModalProps) {
  const [includeImages, setIncludeImages] = useState(false)
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const copyTimerRef = useRef<number | null>(null)

  const uiIsRtl = uiLang === 'ar' || uiLang === 'ku'

  useEffect(() => {
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus()
    }, 60)

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  // Prompt text strictly follows decoupled reportLang (Arabic or English)
  const generatedPrompt = useMemo(
    () => generateAcademicPrompt(topic, reportLang, includeImages),
    [topic, reportLang, includeImages],
  )

  const handleCopyPrompt = async () => {
    setCopyError(false)
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(generatedPrompt)
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = generatedPrompt
        textarea.setAttribute('readonly', '')
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        const ok = document.execCommand('copy')
        document.body.removeChild(textarea)
        if (!ok) {
          throw new Error('execCommand copy failed')
        }
      }
      setCopied(true)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false)
      }, 2200)
    } catch {
      setCopyError(true)
    }
  }

  const reportLangLabel =
    reportLang === 'ar'
      ? t.reportLanguageOptions.ar
      : t.reportLanguageOptions.en

  return (
    <div
      id="ai-prompt-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="no-print fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        id="ai-prompt-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-prompt-modal-title"
        className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border shadow-2xl sm:rounded-2xl"
        style={{
          backgroundColor: 'var(--card-bg)',
          borderColor: 'var(--card-border-strong)',
          color: 'var(--text-primary)',
        }}
      >
        {/* Modal Header */}
        <div
          className="flex items-start justify-between gap-3 border-b px-4 py-4 sm:px-6"
          style={{
            backgroundColor: 'var(--card-elevated)',
            borderColor: 'var(--card-border)',
          }}
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/25">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="ai-prompt-modal-title"
                className="text-base font-bold sm:text-lg"
              >
                {t.aiModal.title}
              </h2>
              <p
                className="mt-0.5 text-xs sm:text-sm"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.aiModal.subtitle(reportLangLabel)}
              </p>
            </div>
          </div>

          <button
            id="ai-prompt-modal-close"
            type="button"
            onClick={onClose}
            aria-label={t.aiModal.closeLabel}
            className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors hover:bg-white/10"
            style={{ color: 'var(--text-muted)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6">
          {/* Single Required User Input: Report Title / Topic */}
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="ai-prompt-topic-input"
                className="block text-sm font-bold"
              >
                {t.aiModal.topicLabel}
              </label>
              <span
                className="text-[11px] font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.aiModal.topicSyncedNote}
              </span>
            </div>
            <input
              ref={inputRef}
              id="ai-prompt-topic-input"
              type="text"
              dir={reportLang === 'ar' ? 'rtl' : 'ltr'}
              value={topic}
              onChange={(e) => {
                onTopicChange(e.target.value)
                setCopied(false)
              }}
              placeholder={t.aiModal.topicPlaceholder}
              className="ui-input min-h-[48px] w-full rounded-xl px-4 py-3 text-sm font-medium"
            />
            {!topic.trim() && (
              <p
                className="mt-1.5 text-xs"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.aiModal.enterTopicHint}
              </p>
            )}
          </div>

          {/* Optional Toggle: Include Image Suggestions (Default: OFF) */}
          <div className="ui-card-elevated flex items-center justify-between gap-4 px-4 py-3.5">
            <div className="flex min-w-0 items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/15 text-blue-500">
                <Image className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    id="include-images-label"
                    className="text-sm font-bold"
                  >
                    {t.aiModal.includeImagesLabel}
                  </span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[11px] font-bold"
                    style={{
                      backgroundColor: includeImages
                        ? 'var(--accent-blue-soft)'
                        : 'var(--badge-bg)',
                      color: includeImages
                        ? 'var(--accent-blue-text)'
                        : 'var(--badge-text)',
                    }}
                  >
                    {includeImages
                      ? t.aiModal.includeImagesOnTag
                      : t.aiModal.includeImagesOffTag}
                  </span>
                </div>
                <p
                  className="mt-0.5 text-xs leading-relaxed"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {t.aiModal.includeImagesHelp}
                </p>
              </div>
            </div>

            <button
              id="include-images-toggle"
              type="button"
              role="switch"
              aria-checked={includeImages}
              aria-labelledby="include-images-label"
              onClick={() => {
                setIncludeImages((prev) => !prev)
                setCopied(false)
              }}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                includeImages ? 'bg-blue-600' : 'bg-slate-600'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                  includeImages
                    ? uiIsRtl
                      ? '-translate-x-6'
                      : 'translate-x-6'
                    : uiIsRtl
                      ? '-translate-x-1'
                      : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Generated Strict Prompt Preview */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span
                className="text-xs font-bold tracking-wide uppercase"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.aiModal.outputLabel}
              </span>
              <span
                className="rounded-md px-2.5 py-0.5 text-[11px] font-bold"
                style={{
                  backgroundColor: 'var(--accent-blue-soft)',
                  color: 'var(--accent-blue-text)',
                }}
              >
                {t.aiModal.outputLanguageTag(reportLang)}
              </span>
            </div>

            <pre
              id="generated-ai-prompt-output"
              dir={reportLang === 'ar' ? 'rtl' : 'ltr'}
              className="max-h-64 overflow-y-auto rounded-xl border border-slate-700/70 bg-[#0B1120] p-4 text-xs leading-relaxed whitespace-pre-wrap text-slate-100 sm:text-[13px]"
            >
              {generatedPrompt}
            </pre>

            {copyError && (
              <p
                role="alert"
                className="mt-2 text-xs font-medium"
                style={{ color: 'var(--danger-text)' }}
              >
                {t.aiModal.copyFailedMessage}
              </p>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div
          className="flex flex-col gap-2.5 border-t px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
          style={{
            backgroundColor: 'var(--card-elevated)',
            borderColor: 'var(--card-border)',
          }}
        >
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {t.aiModal.worksWithNote}
          </p>

          <button
            id="copy-ai-prompt-btn"
            type="button"
            onClick={handleCopyPrompt}
            className={`inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
              copied
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                : 'btn-orange-cta'
            }`}
          >
            {copied ? (
              <>
                <Check className="h-4.5 w-4.5" />
                <span>{t.aiModal.copiedButton}</span>
              </>
            ) : (
              <>
                <Copy className="h-4.5 w-4.5" />
                <span>{t.aiModal.copyButton}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
