import type { ReportDictionary } from '../i18n/dictionary'
import type { InteriorTheme, ReportLanguage } from '../types/report'
import type {
  PaginatedBodyPage,
  RenderBlock,
  TocEntry,
} from '../utils/reportPaginator'

interface MobileReportViewProps {
  language: ReportLanguage
  interiorTheme: InteriorTheme
  ministry: string
  university: string
  college: string
  department: string
  course: string
  logoSrc: string | null
  reportTitle: string
  studentsFormatted: string
  studentCount: number
  instructor: string
  stageSemester: string
  submissionDate: string
  showSubmissionDate: boolean
  tocEntries: TocEntry[]
  bodyPages: PaginatedBodyPage[]
  rt: ReportDictionary
}

export function MobileReportView({
  language,
  interiorTheme,
  ministry,
  university,
  college,
  department,
  course,
  logoSrc,
  reportTitle,
  studentsFormatted,
  studentCount,
  instructor,
  stageSemester,
  submissionDate,
  showSubmissionDate,
  tocEntries,
  bodyPages,
  rt,
}: MobileReportViewProps) {
  const dir = language === 'ar' ? 'rtl' : 'ltr'
  const interiorFontClass =
    language === 'ar' ? 'font-interior-ar' : 'font-interior-en'
  const coverFontClass = language === 'ar' ? 'font-cover-ar' : 'font-cover-en'

  const preparedByLabel =
    language === 'ar' && studentCount > 1
      ? rt.coverPreparedByPlural
      : rt.coverPreparedBySingular

  const allBlocks: RenderBlock[] = bodyPages.flatMap((page) => page.blocks)

  return (
    <div
      id="mobile-report-view"
      dir={dir}
      lang={language}
      data-interior-theme={interiorTheme}
      className={`mobile-interior-scope space-y-4 ${interiorFontClass}`}
    >
      {/* Isolated Pure-White Fluid Cover Summary Card */}
      <article
        className={`rounded-2xl border border-slate-200 bg-white p-5 text-black shadow-md sm:p-7 ${coverFontClass}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5 text-start text-sm leading-relaxed font-bold text-black">
            {ministry && <div>{ministry}</div>}
            {university && <div>{university}</div>}
            {college && <div>{college}</div>}
            {department && <div>{department}</div>}
            {course.trim() && (
              <div>
                {rt.coverCoursePrefix}: <bdi>{course.trim()}</bdi>
              </div>
            )}
          </div>
          {logoSrc && (
            <img
              src={logoSrc}
              alt={university || rt.logoAltFallback}
              className="h-16 w-16 shrink-0 object-contain sm:h-20 sm:w-20"
            />
          )}
        </div>

        <div className="my-7 text-center">
          <div className="text-xl leading-snug font-normal text-black sm:text-2xl">
            {reportTitle}
          </div>
        </div>

        <div className="space-y-1 text-start text-sm leading-relaxed text-black">
          {studentsFormatted && (
            <div>
              {preparedByLabel}: <bdi>{studentsFormatted}</bdi>
            </div>
          )}
          {instructor.trim() && (
            <div>
              {rt.coverInstructorPrefix}: <bdi>{instructor.trim()}</bdi>
            </div>
          )}
          {stageSemester.trim() && (
            <div>
              {rt.coverStagePrefix}: <bdi>{stageSemester.trim()}</bdi>
            </div>
          )}
          {showSubmissionDate && submissionDate.trim() && (
            <div>
              {rt.coverDatePrefix}: <bdi>{submissionDate.trim()}</bdi>
            </div>
          )}
        </div>
      </article>

      {/* Isolated Pure-White Table of Contents Card */}
      {tocEntries.length > 0 && (
        <article className="rounded-2xl border border-slate-200 bg-white p-5 text-[#1f2937] shadow-md sm:p-6">
          <h3 className="toc-accent border-b border-[#d1d5db] pb-2.5 text-base font-bold">
            {rt.tocHeading}
          </h3>
          <ol className="mt-3 space-y-2 text-sm">
            {tocEntries.map((entry) => (
              <li
                key={entry.id}
                className={
                  entry.isReferences
                    ? 'mt-3 border-t border-[#e5e7eb] pt-2.5'
                    : entry.level === 2
                      ? 'ps-5'
                      : ''
                }
              >
                <div className="toc-row">
                  <span
                    className={
                      entry.level === 2
                        ? 'font-normal text-[#374151]'
                        : 'font-bold text-[#1f2937]'
                    }
                  >
                    {entry.number && (
                      <span className="toc-accent me-1.5 tabular-nums">
                        {entry.number}
                      </span>
                    )}
                    {entry.title}
                  </span>
                  <span className="toc-leader" aria-hidden="true" />
                  <span className="toc-accent font-semibold tabular-nums">
                    {entry.pageNumber}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </article>
      )}

      {/* Isolated Pure-White Report Body Card */}
      <article className="rounded-2xl border border-slate-200 bg-white p-5 text-[#1f2937] shadow-md sm:p-7">
        <div className="space-y-3">
          {allBlocks.map((block) => {
            switch (block.kind) {
              case 'h1':
                return (
                  <h3 key={block.id} className="report-h1">
                    <span className="me-2 tabular-nums">{block.number}.</span>
                    <span>{block.text}</span>
                  </h3>
                )
              case 'h2':
                return (
                  <h4 key={block.id} className="report-h2">
                    <span className="me-2 tabular-nums">{block.number}</span>
                    <span>{block.text}</span>
                  </h4>
                )
              case 'paragraph':
                return block.callout ? (
                  <div key={block.id} className="report-callout">
                    {block.text}
                  </div>
                ) : (
                  <p key={block.id} className="report-paragraph">
                    {block.text}
                  </p>
                )
              case 'list':
                return (
                  <ul key={block.id} className="report-list">
                    {block.items.map((item, idx) => (
                      <li key={`${block.id}-${idx}`}>{item}</li>
                    ))}
                  </ul>
                )
              case 'table':
                return (
                  <div
                    key={block.id}
                    className="report-table-wrap overflow-x-auto"
                  >
                    <table className="report-table">
                      {block.headers.length > 0 && (
                        <thead>
                          <tr>
                            {block.headers.map((h, idx) => (
                              <th key={`${block.id}-th-${idx}`}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                      )}
                      {block.rows.length > 0 && (
                        <tbody>
                          {block.rows.map((row, rIdx) => (
                            <tr key={`${block.id}-tr-${rIdx}`}>
                              {row.map((cell, cIdx) => (
                                <td key={`${block.id}-td-${rIdx}-${cIdx}`}>
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      )}
                    </table>
                  </div>
                )
              case 'code':
                return (
                  <div key={block.id} dir="ltr" className="report-code-block">
                    <div className="report-code-header">
                      <span>{block.language || 'code'}</span>
                    </div>
                    <pre className="report-code-pre">
                      <code>{block.content}</code>
                    </pre>
                  </div>
                )
              case 'image': {
                const cleanCaption = block.caption
                  .replace(
                    /^(?:Figure\s+\d+\s*[:：-]?\s*|الشكل\s+\d+\s*[:：-]?\s*)/i,
                    '',
                  )
                  .trim()
                return (
                  <figure key={block.id} className="report-figure">
                    <img
                      src={block.dataUrl}
                      alt={cleanCaption || block.caption}
                      className="report-figure-img"
                    />
                    <figcaption className="report-figure-caption">
                      <strong>
                        {rt.figurePrefix} {block.figureNumber}:
                      </strong>{' '}
                      {cleanCaption || block.caption}
                    </figcaption>
                  </figure>
                )
              }
              case 'referencesHeading':
                return (
                  <h3
                    key={block.id}
                    className="report-h1 report-references-heading"
                  >
                    {block.title}
                  </h3>
                )
              case 'referenceItem':
                return (
                  <p key={block.id} className="report-reference-item">
                    <span className="report-reference-num me-1.5 font-semibold tabular-nums">
                      [{block.index}]
                    </span>
                    <bdi>{block.text}</bdi>
                  </p>
                )
            }
          })}
        </div>
      </article>
    </div>
  )
}
