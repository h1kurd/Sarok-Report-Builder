import type { ReportLanguage } from '../types/report'

function sanitizeSegment(raw: string, maxLen: number): string {
  return raw
    .trim()
    .replace(/[<>:"/\\|?*]+/g, '')
    .replace(/[&،,]+/g, ' ')
    .replace(/\s+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, maxLen)
}

/**
 * Formats exported PDF filenames as `{ReportTitle}_{StudentName}.pdf`
 * (or `{ReportTitle}.pdf` if no student name is entered).
 */
export function buildPdfExportFileName(
  reportTitle: string,
  studentsFormatted: string,
  language: ReportLanguage,
): string {
  const fallbackTitle =
    language === 'ar' ? 'Academic_Report_Arabic' : 'Academic_Report'
  const titlePart = sanitizeSegment(reportTitle, 52) || fallbackTitle
  const studentPart = sanitizeSegment(studentsFormatted, 36)

  const base = studentPart ? `${titlePart}_${studentPart}` : titlePart
  return `${base}.pdf`
}

export function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.rel = 'noopener noreferrer'
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  window.setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 60_000)
}
