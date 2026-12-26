export type UiLanguage = 'en' | 'ar' | 'ku'
export type ReportLanguage = 'en' | 'ar'
/** @deprecated Alias kept for internal compatibility with report-only utilities */
export type Language = ReportLanguage

export type AppTheme = 'dark' | 'light'

export type InteriorTheme = 'plain' | 'navy' | 'emerald' | 'burgundy'

export type FontDensity = 'compact' | 'normal' | 'relaxed'

export type TabId = 'settings' | 'reportInfo' | 'content' | 'preview'

export type LogoMode = 'default' | 'custom' | 'none'

export type DetectedInputFormat =
  | 'sample'
  | 'json'
  | 'markdown'
  | 'html'
  | 'docx'
  | 'txt'

export const DEFAULT_UNIVERSITY_LOGO_PATH = `${import.meta.env.BASE_URL}university-logo.png`

export interface InteriorThemePalette {
  id: InteriorTheme
  accentHex: string
  borderHex: string
  softBorderHex: string
  tintHex: string
  swatchHex: string
}

export const INTERIOR_THEMES: Record<InteriorTheme, InteriorThemePalette> = {
  plain: {
    id: 'plain',
    accentHex: '#111827',
    borderHex: '#374151',
    softBorderHex: '#D1D5DB',
    tintHex: '#F3F4F6',
    swatchHex: '#111827',
  },
  navy: {
    id: 'navy',
    accentHex: '#1E3A8A',
    borderHex: '#1E3A8A',
    softBorderHex: '#D1D5DB',
    tintHex: '#EFF6FF',
    swatchHex: '#1E3A8A',
  },
  emerald: {
    id: 'emerald',
    accentHex: '#0F6E62',
    borderHex: '#115E59',
    softBorderHex: '#CBD5E1',
    tintHex: '#F4F7F6',
    swatchHex: '#0F6E62',
  },
  burgundy: {
    id: 'burgundy',
    accentHex: '#7F1D1D',
    borderHex: '#7F1D1D',
    softBorderHex: '#D1D5DB',
    tintHex: '#FEF2F2',
    swatchHex: '#7F1D1D',
  },
}

export const FONT_DENSITY_MULTIPLIER: Record<FontDensity, number> = {
  compact: 0.9,
  normal: 1.0,
  relaxed: 1.1,
}

export interface UniversityPresets {
  ministryAr: string
  ministryEn: string
  universityAr: string
  universityEn: string
  collegeAr: string
  collegeEn: string
  departmentAr: string
  departmentEn: string
  logoMode: LogoMode
  logoBase64: string | null
  logoFileName: string | null
}

export interface ReportInfo {
  title: string
  departmentEn: string
  departmentAr: string
  courseName: string
  students: string[]
  instructorName: string
  stageSemester: string
  submissionDate: string
  showSubmissionDate: boolean
}

export type ReportSection =
  | { type: 'h1'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'paragraph'; text: string; callout?: boolean }
  | { type: 'list'; items: string[] }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'code'; language: string; content: string }
  | { type: 'image'; id: string; caption: string }

export interface ReportDocumentContent {
  sections: ReportSection[]
  references: string[]
}

export interface UploadedImageAsset {
  dataUrl: string
  fileName: string
  width?: number
  height?: number
}

export type UploadedImageMap = Record<string, UploadedImageAsset>

export interface SavedReport {
  id: string
  reportInfo: ReportInfo
  reportLang: ReportLanguage
  interiorTheme: InteriorTheme
  fontDensity: FontDensity
  rawInput: string
  customContent: ReportDocumentContent | null
  detectedFormat: DetectedInputFormat
  uploadedImages: UploadedImageMap
  createdAt: number
  updatedAt: number
}

export const DEFAULT_UNIVERSITY_PRESETS: UniversityPresets = {
  ministryEn: 'Ministry of Higher Education and Scientific Research',
  universityEn: 'Baba Gurgur University',
  collegeEn: 'College of Engineering Technologies',
  departmentEn: 'Department of Cybersecurity',
  ministryAr: 'وزارة التعليم العالي والبحث العلمي',
  universityAr: 'جامعة باباكركر الأهلية',
  collegeAr: 'الكلية التقنية الهندسية',
  departmentAr: 'قسم هندسة الأمن السيبراني',
  logoMode: 'default',
  logoBase64: null,
  logoFileName: 'university-logo.png',
}

export const DEFAULT_REPORT_INFO: ReportInfo = {
  title: '',
  departmentEn: '',
  departmentAr: '',
  courseName: '',
  students: [''],
  instructorName: '',
  stageSemester: '',
  submissionDate: new Date().toISOString().slice(0, 10),
  showSubmissionDate: true,
}

export function createNewSavedReport(
  reportLang: ReportLanguage = 'en',
): SavedReport {
  const now = Date.now()
  return {
    id: `rpt_${now}_${Math.random().toString(36).slice(2, 7)}`,
    reportInfo: {
      ...DEFAULT_REPORT_INFO,
      students: [''],
      submissionDate: new Date().toISOString().slice(0, 10),
    },
    reportLang,
    interiorTheme: 'emerald',
    fontDensity: 'normal',
    rawInput: '',
    customContent: null,
    detectedFormat: 'sample',
    uploadedImages: {},
    createdAt: now,
    updatedAt: now,
  }
}

export function resolveUniversityLogoSrc(
  presets: UniversityPresets,
): string | null {
  if (presets.logoMode === 'none') return null
  if (presets.logoMode === 'custom') {
    return presets.logoBase64 || null
  }
  return DEFAULT_UNIVERSITY_LOGO_PATH
}

export function formatStudentNames(
  students: string[],
  language: ReportLanguage,
): { formatted: string; count: number } {
  const cleaned = students.map((s) => s.trim()).filter(Boolean)
  if (cleaned.length === 0) {
    return { formatted: '', count: 0 }
  }
  const separator = language === 'ar' ? ' و ' : ' & '
  const formatted = cleaned.join(separator)
  const inferredMultiple =
    cleaned.length > 1 ||
    (language === 'en' && /\s&\s/.test(formatted)) ||
    (language === 'ar' && /\sو\s/.test(formatted))
  return {
    formatted,
    count: inferredMultiple ? Math.max(2, cleaned.length) : 1,
  }
}

export function countReportWords(content: ReportDocumentContent): number {
  let words = 0
  const countStr = (str: string) => {
    const trimmed = str.trim()
    if (!trimmed) return 0
    return trimmed.split(/\s+/).length
  }

  for (const section of content.sections) {
    if (
      section.type === 'h1' ||
      section.type === 'h2' ||
      section.type === 'paragraph'
    ) {
      words += countStr(section.text)
    } else if (section.type === 'list') {
      for (const item of section.items) words += countStr(item)
    } else if (section.type === 'table') {
      for (const h of section.headers) words += countStr(h)
      for (const r of section.rows) {
        for (const c of r) words += countStr(c)
      }
    } else if (section.type === 'code') {
      words += countStr(section.content)
    } else if (section.type === 'image') {
      words += countStr(section.caption)
    }
  }

  for (const ref of content.references) {
    words += countStr(ref)
  }

  return words
}
