import { useRef, useState } from 'react'
import {
  Building2,
  CheckCircle2,
  ChevronDown,
  ImagePlus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react'
import type { UiDictionary } from '../i18n/dictionary'
import {
  resolveUniversityLogoSrc,
  type ReportLanguage,
  type UniversityPresets,
} from '../types/report'

interface UniversitySettingsPanelProps {
  presets: UniversityPresets
  onChange: (
    updater:
      | UniversityPresets
      | ((prev: UniversityPresets) => UniversityPresets),
  ) => void
  onReset: () => void
  storageError: string | null
  reportLang: ReportLanguage
  t: UiDictionary
}

const MAX_LOGO_BYTES = 1.5 * 1024 * 1024
const ACCEPTED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/svg+xml',
  'image/webp',
])

export function UniversitySettingsPanel({
  presets,
  onChange,
  onReset,
  storageError,
  reportLang,
  t,
}: UniversitySettingsPanelProps) {
  const [isExpanded, setIsExpanded] = useState(true)
  const [logoError, setLogoError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const activeLogoSrc = resolveUniversityLogoSrc(presets)

  const updateField = <K extends keyof UniversityPresets>(
    field: K,
    value: UniversityPresets[K],
  ) => {
    onChange((prev) => ({ ...prev, [field]: value }))
  }

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
      setLogoError(t.settings.fields.logoInvalidTypeError)
      event.target.value = ''
      return
    }

    if (file.size > MAX_LOGO_BYTES) {
      setLogoError(t.settings.fields.logoTooLargeError)
      event.target.value = ''
      return
    }

    setLogoError(null)
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange((prev) => ({
          ...prev,
          logoMode: 'custom',
          logoBase64: reader.result as string,
          logoFileName: file.name,
        }))
      }
    }
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  const handleRestoreDefaultLogo = () => {
    setLogoError(null)
    onChange((prev) => ({
      ...prev,
      logoMode: 'default',
      logoBase64: null,
      logoFileName: 'university-logo.png',
    }))
  }

  const handleRemoveLogo = () => {
    setLogoError(null)
    onChange((prev) => ({
      ...prev,
      logoMode: 'none',
      logoBase64: null,
      logoFileName: null,
    }))
  }

  const activeMinistry =
    reportLang === 'ar'
      ? presets.ministryAr || presets.ministryEn
      : presets.ministryEn || presets.ministryAr
  const activeUniversity =
    reportLang === 'ar'
      ? presets.universityAr || presets.universityEn
      : presets.universityEn || presets.universityAr
  const activeCollege =
    reportLang === 'ar'
      ? presets.collegeAr || presets.collegeEn
      : presets.collegeEn || presets.collegeAr
  const activeDepartment =
    reportLang === 'ar'
      ? presets.departmentAr || presets.departmentEn
      : presets.departmentEn || presets.departmentAr

  const hasAnyPreset = Boolean(
    presets.ministryAr ||
      presets.ministryEn ||
      presets.universityAr ||
      presets.universityEn ||
      presets.collegeAr ||
      presets.collegeEn ||
      presets.departmentAr ||
      presets.departmentEn ||
      activeLogoSrc,
  )

  return (
    <section
      id="panel-settings"
      role="tabpanel"
      aria-labelledby="tab-settings"
      className="space-y-5"
    >
      {/* Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            className="text-xl font-bold tracking-tight sm:text-2xl"
            style={{ color: 'var(--text-primary)' }}
          >
            {t.settings.pageTitle}
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            {t.settings.pageSubtitle}
          </p>
        </div>
        <div
          className="inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--success-bg)',
            borderColor: 'var(--success-border)',
            color: 'var(--success-text)',
          }}
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>{t.settings.savedAutomatically}</span>
        </div>
      </div>

      {/* Collapsible University Settings Panel */}
      <div className="ui-card overflow-hidden">
        <button
          id="university-settings-toggle"
          type="button"
          aria-expanded={isExpanded}
          aria-controls="university-settings-body"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="flex min-h-[68px] w-full items-center justify-between gap-3 px-4 py-4 text-start transition-colors hover:bg-white/5 sm:px-6"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600/15 text-blue-500">
              <Building2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3
                className="text-base font-bold"
                style={{ color: 'var(--text-primary)' }}
              >
                {t.settings.panelTitle}
              </h3>
              <p
                className="mt-0.5 text-xs sm:text-sm"
                style={{ color: 'var(--text-muted)' }}
              >
                {t.settings.panelDescription}
              </p>
            </div>
          </div>

          <span
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--card-elevated)',
              borderColor: 'var(--card-border-strong)',
              color: 'var(--text-secondary)',
            }}
          >
            <span className="hidden sm:inline">
              {isExpanded ? t.settings.collapsePanel : t.settings.expandPanel}
            </span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${
                isExpanded ? 'rotate-180' : ''
              }`}
            />
          </span>
        </button>

        {/* Collapsed compact summary */}
        {!isExpanded && (
          <div
            className="border-t px-4 py-3.5 sm:px-6"
            style={{
              backgroundColor: 'var(--card-subtle)',
              borderColor: 'var(--card-border)',
            }}
          >
            {hasAnyPreset ? (
              <div className="flex flex-wrap items-center gap-3">
                {activeLogoSrc && (
                  <img
                    src={activeLogoSrc}
                    alt={t.settings.fields.logoLabel}
                    className="h-10 w-10 rounded-lg border bg-white object-contain p-1"
                    style={{ borderColor: 'var(--card-border-strong)' }}
                  />
                )}
                <div className="min-w-0 flex-1 text-sm">
                  <div
                    className="font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {activeUniversity || t.settings.notSetYet}
                  </div>
                  <div
                    className="truncate text-xs"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {[activeMinistry, activeCollege, activeDepartment]
                      .filter(Boolean)
                      .join(' · ') || t.settings.collapsedEmptyHint}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {t.settings.collapsedEmptyHint}
              </p>
            )}
          </div>
        )}

        {/* Expanded Form Body */}
        {isExpanded && (
          <div
            id="university-settings-body"
            className="border-t px-4 py-5 sm:px-6 sm:py-6"
            style={{ borderColor: 'var(--card-border)' }}
          >
            {storageError && (
              <div
                role="alert"
                className="mb-5 rounded-xl border px-4 py-3 text-sm"
                style={{
                  backgroundColor: 'var(--danger-bg)',
                  borderColor: 'var(--danger-border)',
                  color: 'var(--danger-text)',
                }}
              >
                {t.settings.storageQuotaError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Arabic Presets Column */}
              <div className="ui-card-elevated space-y-4 p-4">
                <div
                  className="flex items-center justify-between border-b pb-2.5"
                  style={{ borderColor: 'var(--card-border)' }}
                >
                  <span className="text-xs font-bold tracking-wide text-blue-500 uppercase">
                    {t.settings.groupLabels.arabicColumn}
                  </span>
                  <span
                    className="rounded-md px-2 py-0.5 text-[11px] font-bold"
                    style={{
                      backgroundColor: 'var(--accent-blue-soft)',
                      color: 'var(--accent-blue-text)',
                    }}
                  >
                    AR · RTL
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="preset-ministry-ar"
                    className="mb-1.5 block text-xs font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t.settings.fields.ministryAr}
                  </label>
                  <input
                    id="preset-ministry-ar"
                    type="text"
                    dir="rtl"
                    value={presets.ministryAr}
                    onChange={(e) => updateField('ministryAr', e.target.value)}
                    placeholder={t.settings.fields.ministryArPlaceholder}
                    className="ui-input font-ui-ar min-h-[44px] w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="preset-university-ar"
                    className="mb-1.5 block text-xs font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t.settings.fields.universityAr}
                  </label>
                  <input
                    id="preset-university-ar"
                    type="text"
                    dir="rtl"
                    value={presets.universityAr}
                    onChange={(e) =>
                      updateField('universityAr', e.target.value)
                    }
                    placeholder={t.settings.fields.universityArPlaceholder}
                    className="ui-input font-ui-ar min-h-[44px] w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="preset-college-ar"
                    className="mb-1.5 block text-xs font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t.settings.fields.collegeAr}
                  </label>
                  <input
                    id="preset-college-ar"
                    type="text"
                    dir="rtl"
                    value={presets.collegeAr}
                    onChange={(e) => updateField('collegeAr', e.target.value)}
                    placeholder={t.settings.fields.collegeArPlaceholder}
                    className="ui-input font-ui-ar min-h-[44px] w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="preset-department-ar"
                    className="mb-1.5 block text-xs font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t.settings.fields.departmentAr}
                  </label>
                  <input
                    id="preset-department-ar"
                    type="text"
                    dir="rtl"
                    value={presets.departmentAr}
                    onChange={(e) =>
                      updateField('departmentAr', e.target.value)
                    }
                    placeholder={t.settings.fields.departmentArPlaceholder}
                    className="ui-input font-ui-ar min-h-[44px] w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              {/* English Presets Column */}
              <div className="ui-card-elevated space-y-4 p-4">
                <div
                  className="flex items-center justify-between border-b pb-2.5"
                  style={{ borderColor: 'var(--card-border)' }}
                >
                  <span className="text-xs font-bold tracking-wide text-blue-500 uppercase">
                    {t.settings.groupLabels.englishColumn}
                  </span>
                  <span
                    className="rounded-md px-2 py-0.5 text-[11px] font-bold"
                    style={{
                      backgroundColor: 'var(--accent-blue-soft)',
                      color: 'var(--accent-blue-text)',
                    }}
                  >
                    EN · LTR
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="preset-ministry-en"
                    className="mb-1.5 block text-xs font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t.settings.fields.ministryEn}
                  </label>
                  <input
                    id="preset-ministry-en"
                    type="text"
                    dir="ltr"
                    value={presets.ministryEn}
                    onChange={(e) => updateField('ministryEn', e.target.value)}
                    placeholder={t.settings.fields.ministryEnPlaceholder}
                    className="ui-input font-ui-en min-h-[44px] w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="preset-university-en"
                    className="mb-1.5 block text-xs font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t.settings.fields.universityEn}
                  </label>
                  <input
                    id="preset-university-en"
                    type="text"
                    dir="ltr"
                    value={presets.universityEn}
                    onChange={(e) =>
                      updateField('universityEn', e.target.value)
                    }
                    placeholder={t.settings.fields.universityEnPlaceholder}
                    className="ui-input font-ui-en min-h-[44px] w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="preset-college-en"
                    className="mb-1.5 block text-xs font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t.settings.fields.collegeEn}
                  </label>
                  <input
                    id="preset-college-en"
                    type="text"
                    dir="ltr"
                    value={presets.collegeEn}
                    onChange={(e) => updateField('collegeEn', e.target.value)}
                    placeholder={t.settings.fields.collegeEnPlaceholder}
                    className="ui-input font-ui-en min-h-[44px] w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="preset-department-en"
                    className="mb-1.5 block text-xs font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {t.settings.fields.departmentEn}
                  </label>
                  <input
                    id="preset-department-en"
                    type="text"
                    dir="ltr"
                    value={presets.departmentEn}
                    onChange={(e) =>
                      updateField('departmentEn', e.target.value)
                    }
                    placeholder={t.settings.fields.departmentEnPlaceholder}
                    className="ui-input font-ui-en min-h-[44px] w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* University Logo Control */}
            <div className="ui-card-elevated mt-5 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="text-sm font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {t.settings.fields.logoLabel}
                  </span>
                  {presets.logoMode === 'default' && (
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                      style={{
                        backgroundColor: 'var(--accent-blue-soft)',
                        color: 'var(--accent-blue-text)',
                      }}
                    >
                      {t.settings.fields.logoDefaultBadge}
                    </span>
                  )}
                  {presets.logoMode === 'custom' && (
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                      style={{
                        backgroundColor: 'var(--warn-bg)',
                        color: 'var(--warn-text)',
                      }}
                    >
                      {t.settings.fields.logoCustomBadge}
                    </span>
                  )}
                </div>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {t.settings.fields.logoHint}
                </span>
              </div>

              <div className="mt-4 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                {activeLogoSrc ? (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-300 bg-white p-1.5 shadow-xs">
                    <img
                      src={activeLogoSrc}
                      alt={t.settings.fields.logoLabel}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                ) : (
                  <div
                    className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-dashed"
                    style={{
                      borderColor: 'var(--card-border-strong)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <ImagePlus className="h-7 w-7" strokeWidth={1.6} />
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-3">
                  <p
                    className="text-xs"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {presets.logoMode === 'default'
                      ? t.settings.fields.defaultLogoActiveText
                      : activeLogoSrc
                        ? presets.logoFileName || t.settings.fields.logoLabel
                        : t.settings.fields.noLogoSelected}
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      id="university-logo-input"
                      type="file"
                      accept="image/png,image/jpeg,image/svg+xml,image/webp"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <button
                      id="upload-logo-btn"
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-blue-500/40 bg-blue-600/15 px-4 py-2 text-xs font-bold text-blue-400 transition-colors hover:bg-blue-600/25"
                    >
                      <Upload className="h-4 w-4" />
                      <span>
                        {activeLogoSrc
                          ? t.settings.fields.changeLogo
                          : t.settings.fields.uploadLogo}
                      </span>
                    </button>

                    {presets.logoMode !== 'default' && (
                      <button
                        id="restore-default-logo-btn"
                        type="button"
                        onClick={handleRestoreDefaultLogo}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors hover:brightness-110"
                        style={{
                          backgroundColor: 'var(--card-bg)',
                          borderColor: 'var(--card-border-strong)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>{t.settings.fields.restoreDefaultLogo}</span>
                      </button>
                    )}

                    {activeLogoSrc && (
                      <button
                        id="remove-logo-btn"
                        type="button"
                        onClick={handleRemoveLogo}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors"
                        style={{
                          backgroundColor: 'var(--danger-bg)',
                          borderColor: 'var(--danger-border)',
                          color: 'var(--danger-text)',
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{t.settings.fields.removeLogo}</span>
                      </button>
                    )}
                  </div>

                  {logoError && (
                    <p
                      role="alert"
                      className="text-xs font-medium"
                      style={{ color: 'var(--danger-text)' }}
                    >
                      {logoError}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div
              className="mt-5 flex justify-end border-t pt-4"
              style={{ borderColor: 'var(--card-border)' }}
            >
              <button
                id="reset-presets-btn"
                type="button"
                onClick={() => {
                  setLogoError(null)
                  onReset()
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors hover:bg-white/5"
                style={{ color: 'var(--text-muted)' }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.settings.resetPresets}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Isolated Pure-White Active Report Header Preview Card */}
      <div className="ui-card p-4 sm:p-5">
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b pb-3"
          style={{ borderColor: 'var(--card-border)' }}
        >
          <div>
            <h3
              className="text-sm font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {t.settings.activeHeaderCardTitle}
            </h3>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {t.settings.activeHeaderCardSubtitle}
            </p>
          </div>
          <span
            className="rounded-lg px-2.5 py-1 text-[11px] font-bold"
            style={{
              backgroundColor: 'var(--badge-bg)',
              color: 'var(--badge-text)',
            }}
          >
            {reportLang === 'ar'
              ? 'AR · RTL · Amiri'
              : 'EN · LTR · Times New Roman'}
          </span>
        </div>

        <div
          dir={reportLang === 'ar' ? 'rtl' : 'ltr'}
          className={`mt-4 flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-5 text-black ${
            reportLang === 'ar' ? 'font-cover-ar' : 'font-cover-en'
          }`}
        >
          <div className="space-y-0.5 text-start text-sm leading-relaxed font-bold text-black">
            <p>{activeMinistry || t.settings.notSetYet}</p>
            <p>{activeUniversity || t.settings.notSetYet}</p>
            <p>{activeCollege || t.settings.notSetYet}</p>
            <p>{activeDepartment || t.settings.notSetYet}</p>
          </div>

          {activeLogoSrc && (
            <img
              src={activeLogoSrc}
              alt={t.settings.fields.logoLabel}
              className="h-16 w-16 shrink-0 object-contain"
            />
          )}
        </div>
      </div>
    </section>
  )
}
