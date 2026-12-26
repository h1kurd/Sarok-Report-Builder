import type { ReportDictionary } from '../i18n/dictionary'
import type {
  FontDensity,
  InteriorTheme,
  ReportLanguage,
} from '../types/report'
import type { PaginatedBodyPage, RenderBlock } from '../utils/reportPaginator'

interface BodyPageSheetProps {
  page: PaginatedBodyPage
  totalPages: number
  language: ReportLanguage
  interiorTheme: InteriorTheme
  fontDensity: FontDensity
  reportTitle: string
  studentsFormatted: string
  university: string
  department: string
  rt: ReportDictionary
}

export function BodyPageSheet({
  page,
  totalPages,
  language,
  interiorTheme,
  fontDensity,
  reportTitle,
  studentsFormatted,
  university,
  department,
  rt,
}: BodyPageSheetProps) {
  const dir = language === 'ar' ? 'rtl' : 'ltr'
  const interiorFontClass =
    language === 'ar' ? 'font-interior-ar' : 'font-interior-en'

  const footerInstitution = [university, department].filter(Boolean).join(' - ')

  const renderBlock = (block: RenderBlock) => {
    switch (block.kind) {
      case 'h1':
        return (
          <h2 key={block.id} className="report-h1">
            <span className="me-2 tabular-nums">{block.number}.</span>
            <span>{block.text}</span>
          </h2>
        )

      case 'h2':
        return (
          <h3 key={block.id} className="report-h2">
            <span className="me-2 tabular-nums">{block.number}</span>
            <span>{block.text}</span>
          </h3>
        )

      case 'paragraph':
        if (block.callout) {
          return (
            <div key={block.id} className="report-callout">
              {block.text}
            </div>
          )
        }
        return (
          <p key={block.id} className="report-paragraph">
            {block.text}
          </p>
        )

      case 'list':
        return (
          <ul key={block.id} className="report-list">
            {block.items.map((item, idx) => (
              <li key={`${block.id}-item-${idx}`}>{item}</li>
            ))}
          </ul>
        )

      case 'table':
        return (
          <div key={block.id} className="report-table-wrap">
            <table className="report-table">
              {block.headers.length > 0 && (
                <thead>
                  <tr>
                    {block.headers.map((header, idx) => (
                      <th key={`${block.id}-th-${idx}`}>{header}</th>
                    ))}
                  </tr>
                </thead>
              )}
              {block.rows.length > 0 && (
                <tbody>
                  {block.rows.map((row, rowIdx) => (
                    <tr key={`${block.id}-tr-${rowIdx}`}>
                      {row.map((cell, cellIdx) => (
                        <td key={`${block.id}-td-${rowIdx}-${cellIdx}`}>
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
          .replace(/^(?:Figure\s+\d+\s*[:：-]?\s*|الشكل\s+\d+\s*[:：-]?\s*)/i, '')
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
          <h2 key={block.id} className="report-h1 report-references-heading">
            {block.title}
          </h2>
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
  }

  return (
    <article
      id={`body-page-sheet-${page.pageNumber}`}
      dir={dir}
      lang={language}
      data-interior-theme={interiorTheme}
      data-density={fontDensity}
      className={`a4-page interior-page body-page ${interiorFontClass}`}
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

      {/* Body Content */}
      <div className="report-body-content flex-1 py-2.5">
        {page.blocks.map((block) => renderBlock(block))}
      </div>

      {/* Bottom Running Footer */}
      <footer className="interior-running-footer">
        <span className="py-0.5 leading-snug">{footerInstitution}</span>
        <span className="shrink-0 py-0.5 leading-snug font-medium text-[#4b5563] tabular-nums">
          {rt.pageOfLabel(page.pageNumber, totalPages)}
        </span>
      </footer>
    </article>
  )
}
