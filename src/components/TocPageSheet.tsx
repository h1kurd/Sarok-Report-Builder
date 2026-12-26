import type { ReportDictionary } from '../i18n/dictionary'
import type {
  FontDensity,
  InteriorTheme,
  ReportLanguage,
} from '../types/report'
import type { TocEntry } from '../utils/reportPaginator'

interface TocPageSheetProps {
  language: ReportLanguage
  interiorTheme: InteriorTheme
  fontDensity: FontDensity
  reportTitle: string
  studentsFormatted: string
  university: string
  department: string
  entries: TocEntry[]
  totalPages: number
  rt: ReportDictionary
}

export function TocPageSheet({
  language,
  interiorTheme,
  fontDensity,
  reportTitle,
  studentsFormatted,
  university,
  department,
  entries,
  totalPages,
  rt,
}: TocPageSheetProps) {
  const dir = language === 'ar' ? 'rtl' : 'ltr'
  const interiorFontClass =
    language === 'ar' ? 'font-interior-ar' : 'font-interior-en'

  const footerInstitution = [university, department].filter(Boolean).join(' - ')

  return (
    <article
      id="toc-page-sheet"
      dir={dir}
      lang={language}
      data-interior-theme={interiorTheme}
      data-density={fontDensity}
      className={`a4-page interior-page toc-page ${interiorFontClass}`}
    >
      {/* Top Running Header */}
      <header className="interior-running-header">
        <span className="interior-running-header-title max-w-[68%] py-0.5 text-[10pt] leading-snug font-bold">
          {reportTitle}
        </span>
        {studentsFormatted && (
          <span className="max-w-[30%] py-0.5 text-end text-[9.5pt] leading-snug text-[#6b7280]">
            <bdi>{studentsFormatted}</bdi>
          </span>
        )}
      </header>

      {/* Main TOC Body */}
      <div className="flex-1 py-7">
        <div className="mb-6 border-b border-[#d1d5db] pb-3">
          <h2
            className={`toc-accent text-[18pt] font-bold ${
              language === 'ar' ? 'tracking-normal' : 'tracking-tight'
            }`}
          >
            {rt.tocHeading}
          </h2>
          <p className="mt-1 text-[9.5pt] text-[#6b7280]">{rt.tocSubtitle}</p>
        </div>

        {/* Column Legend */}
        <div className="mb-3 flex items-center justify-between text-[9pt] font-semibold tracking-wide text-[#6b7280] uppercase">
          <span>{rt.tocSectionColumn}</span>
          <span>{rt.tocPageColumn}</span>
        </div>

        {entries.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#6b7280]">
            {rt.tocEmptyState}
          </p>
        ) : (
          <ol id="automatic-toc-list" className="space-y-2.5">
            {entries.map((entry) => {
              const isSubheading = entry.level === 2
              const isReferences = Boolean(entry.isReferences)

              return (
                <li
                  key={entry.id}
                  className={`${
                    isReferences
                      ? 'mt-4 border-t border-[#d1d5db] pt-3.5'
                      : isSubheading
                        ? 'ps-6'
                        : 'pt-1'
                  }`}
                >
                  <div className="toc-row">
                    <span
                      className={`shrink-0 ${
                        isSubheading
                          ? 'text-[10.5pt] font-normal text-[#374151]'
                          : 'text-[11.5pt] font-bold text-[#1f2937]'
                      }`}
                    >
                      {entry.number && (
                        <span
                          className={`me-2 inline-block tabular-nums ${
                            isSubheading
                              ? 'font-medium text-[#6b7280]'
                              : 'toc-accent'
                          }`}
                        >
                          {entry.number}
                        </span>
                      )}
                      <span>{entry.title}</span>
                    </span>

                    <span className="toc-leader" aria-hidden="true" />

                    <span
                      className={`shrink-0 tabular-nums ${
                        isSubheading
                          ? 'text-[10pt] font-medium text-[#4b5563]'
                          : 'toc-accent text-[10.5pt] font-bold'
                      }`}
                    >
                      {entry.pageNumber}
                    </span>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </div>

      {/* Bottom Running Footer */}
      <footer className="interior-running-footer">
        <span className="py-0.5 leading-snug">{footerInstitution}</span>
        <span className="shrink-0 py-0.5 leading-snug font-medium text-[#4b5563] tabular-nums">
          {rt.pageOfLabel(2, totalPages)}
        </span>
      </footer>
    </article>
  )
}
