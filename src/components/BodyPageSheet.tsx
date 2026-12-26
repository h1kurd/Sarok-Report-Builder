import type { ReactNode } from 'react'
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

interface ContinuousPrintBodyProps {
  blocks: RenderBlock[]
  language: ReportLanguage
  interiorTheme: InteriorTheme
  fontDensity: FontDensity
  rt: ReportDictionary
}

function isHeadingKind(block: RenderBlock): boolean {
  return (
    block.kind === 'h1' ||
    block.kind === 'h2' ||
    block.kind === 'referencesHeading'
  )
}

/**
 * Only pairs a heading with a compact first following paragraph / reference item
 * (never wrapping multi-paragraph sections or giant blocks in break-inside: avoid).
 */
function canGroupWithPrecedingHeading(block: RenderBlock): boolean {
  if (block.kind === 'paragraph') {
    return block.text.length <= 750
  }
  if (block.kind === 'referenceItem') {
    return true
  }
  return false
}

function renderSingleBlock(block: RenderBlock, rt: ReportDictionary): ReactNode {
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

/**
 * Renders clean block-level HTML where each heading (or h1 -> h2 pair) is grouped
 * ONLY with its single immediately following first paragraph inside `.heading-keep-with-next`.
 * Remaining paragraphs, lists, tables, and code blocks stay ungrouped so content flows
 * naturally across pages with zero huge whitespace gaps.
 */
function renderGroupedReportBlocks(
  blocks: RenderBlock[],
  rt: ReportDictionary,
): ReactNode[] {
  const nodes: ReactNode[] = []
  let i = 0

  while (i < blocks.length) {
    const current = blocks[i]
    if (isHeadingKind(current)) {
      const group: RenderBlock[] = [current]
      let nextIdx = i + 1

      // Keep cascading consecutive headings (e.g. H1 directly followed by H2) together
      while (nextIdx < blocks.length && isHeadingKind(blocks[nextIdx])) {
        group.push(blocks[nextIdx])
        nextIdx += 1
      }

      // Attach ONLY the single first following compact paragraph or reference item
      if (
        nextIdx < blocks.length &&
        canGroupWithPrecedingHeading(blocks[nextIdx])
      ) {
        group.push(blocks[nextIdx])
        nextIdx += 1
        nodes.push(
          <div key={`keep-${current.id}`} className="heading-keep-with-next">
            {group.map((item) => renderSingleBlock(item, rt))}
          </div>,
        )
        i = nextIdx
        continue
      }

      // Otherwise render the heading(s) cleanly as bare block elements with break-after: avoid
      for (const headingBlock of group) {
        nodes.push(renderSingleBlock(headingBlock, rt))
      }
      i = nextIdx
      continue
    }

    nodes.push(renderSingleBlock(current, rt))
    i += 1
  }

  return nodes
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
      <div className="report-body-content flex-1 py-2">
        {renderGroupedReportBlocks(page.blocks, rt)}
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

/**
 * Unsplit, free-flowing semantic block-level interior container rendered ONLY during
 * native browser print and Hybrid Print / Save as PDF export (Page 2 onward).
 * Avoids rigid fixed-height .a4-page wrappers so Chromium paginates smoothly with
 * zero detached headings and zero large bottom whitespace gaps.
 */
export function ContinuousPrintBody({
  blocks,
  language,
  interiorTheme,
  fontDensity,
  rt,
}: ContinuousPrintBodyProps) {
  if (blocks.length === 0) return null

  const dir = language === 'ar' ? 'rtl' : 'ltr'
  const interiorFontClass =
    language === 'ar' ? 'font-interior-ar' : 'font-interior-en'

  return (
    <section
      id="continuous-print-body"
      dir={dir}
      lang={language}
      data-interior-theme={interiorTheme}
      data-density={fontDensity}
      className={`interior-page print-continuous-body hybrid-interior-flow ${interiorFontClass}`}
    >
      <div className="report-body-content">
        {renderGroupedReportBlocks(blocks, rt)}
      </div>
    </section>
  )
}
