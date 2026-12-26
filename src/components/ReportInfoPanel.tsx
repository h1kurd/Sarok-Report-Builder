import {
  Calendar,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react'
import type { UiDictionary } from '../i18n/dictionary'
import {
  formatStudentNames,
  type ReportInfo,
  type ReportLanguage,
  type UiLanguage,
  type UniversityPresets,
} from '../types/report'
import { ReportLanguagePill } from './ReportLanguagePill'

interface ReportInfoPanelProps {
  reportInfo: ReportInfo
  presets: UniversityPresets
  reportLang: ReportLanguage
  uiLang: UiLanguage
  onReportLangChange: (lang: ReportLanguage) => void
  onChange: (
    updater: ReportInfo | ((prev: ReportInfo) => ReportInfo),
  ) => void
  onLoadSample: () => void
  onClear: () => void
  onOpenAiPrompt: () => void
  t: UiDictionary
}

export function ReportInfoPanel({
  reportInfo,
  presets,
  reportLang,
  uiLang,
  onReportLangChange,
  onChange,
  onLoadSample,
  onClear,
  onOpenAiPrompt,
  t,
}: ReportInfoPanelProps) {
  const updateField = <K extends keyof ReportInfo>(
    field: K,
    value: ReportInfo[K],
  ) => {
    onChange((prev) => ({ ...prev, [field]: value }))
  }

  const presetDepartment =
    reportLang === 'ar'
      ? presets.departmentAr || presets.departmentEn
      : presets.departmentEn || presets.departmentAr

  const activeDepartmentField: 'departmentAr' | 'departmentEn' =
    reportLang === 'ar' ? 'departmentAr' : 'departmentEn'
  const customDepartment = reportInfo[activeDepartmentField]
  const displayedDepartment =
    customDepartment !== '' ? customDepartment : presetDepartment

  const students =
    reportInfo.students && reportInfo.students.length > 0
      ? reportInfo.students
      : ['']

  const handleStudentChange = (index: number, value: string) => {
    onChange((prev) => {
      const current =
        prev.students && prev.students.length > 0 ? [...prev.students] : ['']
      current[index] = value
      return { ...prev, students: current }
    })
  }

  const handleAddStudent = () => {
    onChange((prev) => ({
      ...prev,
      students: [
        ...(prev.students && prev.students.length > 0 ? prev.students : ['']),
        '',
      ],
    }))
  }

  const handleRemoveStudent = (index: number) => {
    onChange((prev) => {
      const current =
        prev.students && prev.students.length > 0 ? [...prev.students] : ['']
      const next = current.filter((_, i) => i !== index)
      return { ...prev, students: next.length > 0 ? next : [''] }
    })
  }

  const { formatted: formattedStudents, count: studentCount } =
    formatStudentNames(students, reportLang)
  const uiIsRtl = uiLang === 'ar' || uiLang === 'ku'

  return (
    <section
      id="panel-reportInfo"
      role="tabpanel"
      aria-labelledby="tab-reportInfo"
      className="space-y-5"
    >
      {/* Prominent 2-Option Report Language Segmented Pill */}
      <ReportLanguagePill
        reportLang={reportLang}
        onChange={onReportLangChange}
        t={t}
        idPrefix="report-info"
      />

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            className="text-xl font-bold tracking-tight sm:text-2xl"
            style={{ color: 'var(--text-primary)' }}
          >
            {t.reportInfo.pageTitle}
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            {t.reportInfo.pageSubtitle}
          </p>
        </div>
        <button
          id="load-sample-report-info-btn"
          type="button"
          onClick={onLoadSample}
          className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-colors hover:brightness-110 sm:text-sm"
          style={{
            backgroundColor: 'var(--card-elevated)',
            borderColor: 'var(--card-border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          <Wand2 className="h-4 w-4 text-orange-400" />
          <span>{t.reportInfo.loadSampleBtn}</span>
        </button>
      </div>

      {/* Form Card */}
      <div className="ui-card p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Report Title */}
          <div className="sm:col-span-2">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="report-title-input"
                className="block text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.reportInfo.fields.title}
              </label>
              <span
                className="inline-flex items-center gap-1 text-[11px] font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                <Sparkles className="h-3 w-3 text-orange-400" />
                <span>{t.reportInfo.fields.titleSyncedHint}</span>
              </span>
            </div>
            <input
              id="report-title-input"
              type="text"
              dir={reportLang === 'ar' ? 'rtl' : 'ltr'}
              value={reportInfo.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder={t.reportInfo.fields.titlePlaceholder}
              className="ui-input min-h-[46px] w-full rounded-xl px-4 py-2.5 text-sm font-medium"
            />
          </div>

          {/* Department Name */}
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="report-department-input"
                className="block text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.reportInfo.fields.department}
              </label>
              {customDepartment === '' && presetDepartment ? (
                <span
                  className="rounded px-2 py-0.5 text-[10px] font-bold"
                  style={{
                    backgroundColor: 'var(--accent-blue-soft)',
                    color: 'var(--accent-blue-text)',
                  }}
                >
                  {t.reportInfo.fields.departmentFromSettingsTag}
                </span>
              ) : customDepartment !== '' &&
                customDepartment !== presetDepartment ? (
                <button
                  id="reset-department-preset-btn"
                  type="button"
                  onClick={() => updateField(activeDepartmentField, '')}
                  className="text-[11px] font-semibold text-blue-400 hover:underline"
                >
                  {t.reportInfo.fields.departmentResetToPreset}
                </button>
              ) : null}
            </div>
            <input
              id="report-department-input"
              type="text"
              dir={reportLang === 'ar' ? 'rtl' : 'ltr'}
              value={displayedDepartment}
              onChange={(e) =>
                updateField(activeDepartmentField, e.target.value)
              }
              placeholder={t.reportInfo.fields.departmentPlaceholder}
              className="ui-input min-h-[46px] w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          {/* Course / Subject */}
          <div>
            <label
              htmlFor="report-course-input"
              className="mb-1.5 block text-xs font-semibold"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.reportInfo.fields.courseName}
            </label>
            <input
              id="report-course-input"
              type="text"
              dir={reportLang === 'ar' ? 'rtl' : 'ltr'}
              value={reportInfo.courseName}
              onChange={(e) => updateField('courseName', e.target.value)}
              placeholder={t.reportInfo.fields.courseNamePlaceholder}
              className="ui-input min-h-[46px] w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          {/* Student Name(s) */}
          <div className="sm:col-span-2">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="report-student-input-0"
                className="block text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.reportInfo.fields.studentsLabel}
              </label>
              <button
                id="add-student-btn"
                type="button"
                onClick={handleAddStudent}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-600/15 px-3 py-1.5 text-xs font-bold text-blue-400 hover:bg-blue-600/25"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t.reportInfo.fields.addStudentBtn}</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {students.map((student, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    id={`report-student-input-${idx}`}
                    type="text"
                    dir={reportLang === 'ar' ? 'rtl' : 'ltr'}
                    value={student}
                    onChange={(e) => handleStudentChange(idx, e.target.value)}
                    placeholder={
                      idx === 0
                        ? t.reportInfo.fields.studentPlaceholder
                        : t.reportInfo.fields.studentExtraPlaceholder
                    }
                    className="ui-input min-h-[46px] w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                  {students.length > 1 && (
                    <button
                      id={`remove-student-btn-${idx}`}
                      type="button"
                      onClick={() => handleRemoveStudent(idx)}
                      aria-label={t.reportInfo.fields.removeStudentLabel}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
                      style={{
                        backgroundColor: 'var(--danger-bg)',
                        borderColor: 'var(--danger-border)',
                        color: 'var(--danger-text)',
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {studentCount > 1 && (
              <p
                className="mt-2 text-xs"
                style={{ color: 'var(--text-muted)' }}
              >
                <span className="font-semibold">
                  {t.reportInfo.fields.studentsJoinedPreview}
                </span>{' '}
                <span style={{ color: 'var(--text-primary)' }}>
                  {formattedStudents}
                </span>
              </p>
            )}
          </div>

          {/* Instructor */}
          <div>
            <label
              htmlFor="report-instructor-input"
              className="mb-1.5 block text-xs font-semibold"
              style={{ color: 'var(--text-secondary)' }}
            >
              {t.reportInfo.fields.instructorName}
            </label>
            <input
              id="report-instructor-input"
              type="text"
              dir={reportLang === 'ar' ? 'rtl' : 'ltr'}
              value={reportInfo.instructorName}
              onChange={(e) => updateField('instructorName', e.target.value)}
              placeholder={t.reportInfo.fields.instructorNamePlaceholder}
              className="ui-input min-h-[46px] w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          {/* Stage / Semester */}
          <div>
            <div className="mb-1.5 flex items-center gap-2">
              <label
                htmlFor="report-stage-input"
                className="block text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.reportInfo.fields.stageSemester}
              </label>
              <span
                className="rounded px-1.5 py-0.5 text-[10px] font-medium"
                style={{
                  backgroundColor: 'var(--badge-bg)',
                  color: 'var(--badge-text)',
                }}
              >
                {t.reportInfo.fields.stageSemesterOptional}
              </span>
            </div>
            <input
              id="report-stage-input"
              type="text"
              dir={reportLang === 'ar' ? 'rtl' : 'ltr'}
              value={reportInfo.stageSemester}
              onChange={(e) => updateField('stageSemester', e.target.value)}
              placeholder={t.reportInfo.fields.stageSemesterPlaceholder}
              className="ui-input min-h-[46px] w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          {/* Submission Date with Show/Hide Toggle */}
          <div className="sm:col-span-2">
            <div className="ui-card-elevated p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-blue-500" />
                  <label
                    htmlFor="report-date-input"
                    className="text-xs font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {t.reportInfo.fields.submissionDate}
                  </label>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                    style={{
                      backgroundColor: reportInfo.showSubmissionDate
                        ? 'var(--accent-blue-soft)'
                        : 'var(--badge-bg)',
                      color: reportInfo.showSubmissionDate
                        ? 'var(--accent-blue-text)'
                        : 'var(--badge-text)',
                    }}
                  >
                    {reportInfo.showSubmissionDate
                      ? t.reportInfo.fields.showDateToggle
                      : t.reportInfo.fields.hideDateToggle}
                  </span>
                </div>

                <button
                  id="toggle-submission-date"
                  type="button"
                  role="switch"
                  aria-checked={reportInfo.showSubmissionDate}
                  aria-label={t.reportInfo.fields.submissionDate}
                  onClick={() =>
                    updateField(
                      'showSubmissionDate',
                      !reportInfo.showSubmissionDate,
                    )
                  }
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                    reportInfo.showSubmissionDate
                      ? 'bg-blue-600'
                      : 'bg-slate-600'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                      reportInfo.showSubmissionDate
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

              {reportInfo.showSubmissionDate && (
                <div className="mt-3 max-w-xs">
                  <input
                    id="report-date-input"
                    type="date"
                    value={reportInfo.submissionDate}
                    onChange={(e) =>
                      updateField('submissionDate', e.target.value)
                    }
                    className="ui-input min-h-[44px] w-full rounded-xl px-3.5 py-2 text-sm"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div
          className="mt-6 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between"
          style={{ borderColor: 'var(--card-border)' }}
        >
          <button
            id="report-info-open-prompt-btn"
            type="button"
            onClick={onOpenAiPrompt}
            className="btn-orange-cta inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold"
          >
            <Sparkles className="h-4 w-4" />
            <span>{t.generateAiPromptBtn}</span>
          </button>

          <button
            id="clear-report-info-btn"
            type="button"
            onClick={onClear}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors hover:bg-white/5"
            style={{ color: 'var(--text-muted)' }}
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t.reportInfo.clearInfo}</span>
          </button>
        </div>
      </div>
    </section>
  )
}
