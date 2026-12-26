import {
  FONT_DENSITY_MULTIPLIER,
  type FontDensity,
  type ReportDocumentContent,
  type ReportLanguage,
  type ReportSection,
  type UploadedImageMap,
} from '../types/report'

export interface TocEntry {
  id: string
  number: string
  title: string
  level: 1 | 2
  pageNumber: number
  isReferences?: boolean
}

export type RenderBlock =
  | { kind: 'h1'; id: string; number: string; text: string }
  | { kind: 'h2'; id: string; number: string; text: string }
  | { kind: 'paragraph'; id: string; text: string; callout?: boolean }
  | { kind: 'list'; id: string; items: string[] }
  | { kind: 'table'; id: string; headers: string[]; rows: string[][] }
  | { kind: 'code'; id: string; language: string; content: string }
  | {
      kind: 'image'
      id: string
      imageId: string
      figureNumber: number
      caption: string
      dataUrl: string
    }
  | { kind: 'referencesHeading'; id: string; title: string }
  | { kind: 'referenceItem'; id: string; index: number; text: string }

export interface PaginatedBodyPage {
  pageNumber: number
  blocks: RenderBlock[]
}

export interface PaginatedReport {
  bodyPages: PaginatedBodyPage[]
  tocEntries: TocEntry[]
  totalPages: number
}

// Usable interior body budget in pt for A4 (841.9pt) - 44mm margins (124.7pt) - header/footer (~78pt) ≈ 639pt
const MAX_PAGE_HEIGHT = 624

function estimateTextLines(text: string, charsPerLine: number): number {
  const lines = text.split('\n')
  let total = 0
  for (const line of lines) {
    total += Math.max(1, Math.ceil(line.length / charsPerLine))
  }
  return total
}

function getCharsPerLine(language: ReportLanguage, densityScale: number): number {
  const baseChars = language === 'ar' ? 68 : 78
  return Math.max(38, Math.round(baseChars / densityScale))
}

function getBodyLinePt(language: ReportLanguage): number {
  return 12 * (language === 'ar' ? 1.7 : 1.5)
}

function estimateTableRowHeight(
  row: string[],
  colCount: number,
  language: ReportLanguage,
  densityScale: number,
): number {
  const tableFontPt = language === 'ar' ? 10.5 : 10
  const tableLinePt = tableFontPt * 1.45
  const charsPerLine = getCharsPerLine(language, densityScale)
  const cellChars = Math.max(11, Math.floor((charsPerLine - 4) / colCount))
  const maxLines = Math.max(
    1,
    ...row.map((cell) => estimateTextLines(cell, cellChars)),
  )
  return (10 + maxLines * tableLinePt) * densityScale
}

function estimateBlockHeight(
  block: RenderBlock,
  language: ReportLanguage,
  densityScale: number,
): number {
  const isAr = language === 'ar'
  const charsPerLine = getCharsPerLine(language, densityScale)
  const bodyLinePt = getBodyLinePt(language)

  let raw = 0
  switch (block.kind) {
    case 'h1':
      raw = 19 + estimateTextLines(block.text, Math.round(48 / densityScale)) * 21.5
      break
    case 'h2':
      raw = 15 + estimateTextLines(block.text, Math.round(56 / densityScale)) * 18.5
      break
    case 'paragraph': {
      const lines = estimateTextLines(
        block.text,
        block.callout ? charsPerLine - 8 : charsPerLine,
      )
      raw = (block.callout ? 22 : 11) + lines * bodyLinePt
      break
    }
    case 'list': {
      raw = 10
      for (const item of block.items) {
        raw += 3.5 + estimateTextLines(item, charsPerLine - 6) * bodyLinePt
      }
      break
    }
    case 'table': {
      const colCount = Math.max(
        1,
        block.headers.length || block.rows[0]?.length || 1,
      )
      let total = 34 * densityScale
      for (const row of block.rows) {
        total += estimateTableRowHeight(row, colCount, language, densityScale)
      }
      return total + 10 * densityScale
    }
    case 'code': {
      const codeFontPt = isAr ? 10.5 : 10
      const codeLines = block.content.split('\n').length
      raw = 36 + Math.min(codeLines, 30) * (codeFontPt * 1.45)
      break
    }
    case 'image':
      return 225
    case 'referencesHeading':
      raw = 34
      break
    case 'referenceItem':
      raw =
        7 +
        estimateTextLines(block.text, charsPerLine - 4) *
          (11 * (isAr ? 1.65 : 1.5))
      break
  }

  return raw * densityScale
}

function isHeadingBlock(block: RenderBlock): boolean {
  return (
    block.kind === 'h1' ||
    block.kind === 'h2' ||
    block.kind === 'referencesHeading'
  )
}

/**
 * Splits a long paragraph cleanly at a word boundary when at least 3 orphan lines fit
 * on the current page and at least 3 widow lines remain for the next page.
 */
function trySplitParagraph(
  block: Extract<RenderBlock, { kind: 'paragraph' }>,
  remainingHeight: number,
  language: ReportLanguage,
  densityScale: number,
): [
  Extract<RenderBlock, { kind: 'paragraph' }>,
  Extract<RenderBlock, { kind: 'paragraph' }>,
] | null {
  if (block.callout) return null

  const charsPerLine = getCharsPerLine(language, densityScale)
  const lineHeight = getBodyLinePt(language) * densityScale
  const totalLines = estimateTextLines(block.text, charsPerLine)
  if (totalLines < 6) return null

  const usableLines = Math.floor((remainingHeight - 12 * densityScale) / lineHeight)
  if (usableLines < 3 || totalLines - usableLines < 3) return null

  const targetCharIdx = Math.min(
    block.text.length - 1,
    Math.floor(usableLines * charsPerLine * 0.94),
  )

  // Find clean word boundary before targetCharIdx
  let splitIdx = block.text.lastIndexOf(' ', targetCharIdx)
  if (splitIdx < Math.floor(charsPerLine * 2)) {
    splitIdx = block.text.indexOf(' ', targetCharIdx)
  }
  if (splitIdx <= 0 || splitIdx >= block.text.length - 10) return null

  const firstText = block.text.slice(0, splitIdx).trim()
  const restText = block.text.slice(splitIdx + 1).trim()
  if (!firstText || !restText) return null

  return [
    { ...block, id: `${block.id}-a`, text: firstText },
    { ...block, id: `${block.id}-b`, text: restText },
  ]
}

/**
 * Splits a multi-row table across pages, repeating the header row on the continuation page.
 */
function trySplitTable(
  block: Extract<RenderBlock, { kind: 'table' }>,
  remainingHeight: number,
  language: ReportLanguage,
  densityScale: number,
): [
  Extract<RenderBlock, { kind: 'table' }>,
  Extract<RenderBlock, { kind: 'table' }>,
] | null {
  if (block.rows.length < 3) return null
  const colCount = Math.max(
    1,
    block.headers.length || block.rows[0]?.length || 1,
  )
  let used = 44 * densityScale
  let splitRowIdx = 0

  for (let i = 0; i < block.rows.length; i += 1) {
    const rowH = estimateTableRowHeight(
      block.rows[i],
      colCount,
      language,
      densityScale,
    )
    if (used + rowH > remainingHeight) break
    used += rowH
    splitRowIdx = i + 1
  }

  // Keep at least 2 rows on current page and at least 1 row on next page
  if (splitRowIdx < 2 || splitRowIdx >= block.rows.length) return null

  return [
    { ...block, id: `${block.id}-a`, rows: block.rows.slice(0, splitRowIdx) },
    { ...block, id: `${block.id}-b`, rows: block.rows.slice(splitRowIdx) },
  ]
}

/**
 * Splits a long bullet list cleanly across pages when at least 2 items fit.
 */
function trySplitList(
  block: Extract<RenderBlock, { kind: 'list' }>,
  remainingHeight: number,
  language: ReportLanguage,
  densityScale: number,
): [
  Extract<RenderBlock, { kind: 'list' }>,
  Extract<RenderBlock, { kind: 'list' }>,
] | null {
  if (block.items.length < 3) return null
  const charsPerLine = getCharsPerLine(language, densityScale)
  const bodyLinePt = getBodyLinePt(language)
  let used = 12 * densityScale
  let splitIdx = 0

  for (let i = 0; i < block.items.length; i += 1) {
    const itemH =
      (3.5 + estimateTextLines(block.items[i], charsPerLine - 6) * bodyLinePt) *
      densityScale
    if (used + itemH > remainingHeight) break
    used += itemH
    splitIdx = i + 1
  }

  if (splitIdx < 2 || splitIdx >= block.items.length) return null

  return [
    { ...block, id: `${block.id}-a`, items: block.items.slice(0, splitIdx) },
    { ...block, id: `${block.id}-b`, items: block.items.slice(splitIdx) },
  ]
}

/**
 * Converts unified ReportDocumentContent + uploaded optional images into
 * discrete A4 body pages starting at Page 3, with 100% synchronized TOC page numbers.
 * Prevents orphaned headings (including cascading h1 -> h2 -> body) and splits
 * oversized paragraphs, lists, and tables evenly to eliminate bottom whitespace gaps.
 */
export function paginateAcademicReport(
  content: ReportDocumentContent,
  uploadedImages: UploadedImageMap,
  language: ReportLanguage,
  fontDensity: FontDensity = 'normal',
): PaginatedReport {
  const densityScale = FONT_DENSITY_MULTIPLIER[fontDensity]
  const queue: RenderBlock[] = []
  let h1Count = 0
  let h2Count = 0
  let figureCount = 0

  content.sections.forEach((section: ReportSection, idx: number) => {
    switch (section.type) {
      case 'h1':
        h1Count += 1
        h2Count = 0
        queue.push({
          kind: 'h1',
          id: `sec-h1-${h1Count}-${idx}`,
          number: `${h1Count}`,
          text: section.text,
        })
        break
      case 'h2':
        if (h1Count === 0) h1Count = 1
        h2Count += 1
        queue.push({
          kind: 'h2',
          id: `sec-h2-${h1Count}-${h2Count}-${idx}`,
          number: `${h1Count}.${h2Count}`,
          text: section.text,
        })
        break
      case 'paragraph':
        queue.push({
          kind: 'paragraph',
          id: `sec-p-${idx}`,
          text: section.text,
          callout: section.callout,
        })
        break
      case 'list':
        if (section.items.length > 0) {
          queue.push({
            kind: 'list',
            id: `sec-list-${idx}`,
            items: section.items,
          })
        }
        break
      case 'table':
        if (section.headers.length > 0 || section.rows.length > 0) {
          queue.push({
            kind: 'table',
            id: `sec-table-${idx}`,
            headers: section.headers,
            rows: section.rows,
          })
        }
        break
      case 'code':
        if (section.content.trim()) {
          queue.push({
            kind: 'code',
            id: `sec-code-${idx}`,
            language: section.language || 'text',
            content: section.content,
          })
        }
        break
      case 'image': {
        const uploaded = uploadedImages[section.id]
        if (uploaded && uploaded.dataUrl) {
          figureCount += 1
          queue.push({
            kind: 'image',
            id: `sec-img-${idx}`,
            imageId: section.id,
            figureNumber: figureCount,
            caption: section.caption,
            dataUrl: uploaded.dataUrl,
          })
        }
        break
      }
    }
  })

  if (content.references.length > 0) {
    queue.push({
      kind: 'referencesHeading',
      id: 'sec-references-heading',
      title: language === 'ar' ? 'المصادر' : 'References',
    })
    content.references.forEach((ref, idx) => {
      queue.push({
        kind: 'referenceItem',
        id: `sec-ref-${idx}`,
        index: idx + 1,
        text: ref,
      })
    })
  }

  const bodyPages: PaginatedBodyPage[] = []
  const tocEntries: TocEntry[] = []

  if (queue.length === 0) {
    return { bodyPages: [], tocEntries: [], totalPages: 2 }
  }

  let currentPageNumber = 3
  let currentBlocks: RenderBlock[] = []
  let currentHeight = 0

  const flushPage = () => {
    if (currentBlocks.length > 0) {
      bodyPages.push({
        pageNumber: currentPageNumber,
        blocks: currentBlocks,
      })
      currentPageNumber += 1
      currentBlocks = []
      currentHeight = 0
    }
  }

  const minBodyAnchorHeight = 3 * getBodyLinePt(language) * densityScale

  let i = 0
  while (i < queue.length) {
    const block = queue[i]
    const blockHeight = estimateBlockHeight(block, language, densityScale)
    const remaining = MAX_PAGE_HEIGHT - currentHeight

    if (isHeadingBlock(block)) {
      // Look ahead across consecutive headings + at least 3 lines of the first content block
      let combinedNeed = blockHeight
      let lookIdx = i + 1
      while (lookIdx < queue.length && isHeadingBlock(queue[lookIdx])) {
        combinedNeed += estimateBlockHeight(queue[lookIdx], language, densityScale)
        lookIdx += 1
      }
      if (lookIdx < queue.length) {
        const anchorBlock = queue[lookIdx]
        const anchorHeight = estimateBlockHeight(anchorBlock, language, densityScale)
        combinedNeed += Math.min(minBodyAnchorHeight + 16 * densityScale, anchorHeight)
      }

      if (currentBlocks.length > 0 && combinedNeed > remaining) {
        flushPage()
      }
    } else if (currentBlocks.length > 0 && blockHeight > remaining) {
      // Try splitting large paragraphs, tables, or lists cleanly instead of leaving a big bottom gap
      if (block.kind === 'paragraph') {
        const split = trySplitParagraph(block, remaining, language, densityScale)
        if (
          split &&
          estimateBlockHeight(split[0], language, densityScale) <= remaining
        ) {
          queue.splice(i, 1, split[0], split[1])
          continue
        }
      } else if (block.kind === 'table') {
        const split = trySplitTable(block, remaining, language, densityScale)
        if (
          split &&
          estimateBlockHeight(split[0], language, densityScale) <= remaining
        ) {
          queue.splice(i, 1, split[0], split[1])
          continue
        }
      } else if (block.kind === 'list') {
        const split = trySplitList(block, remaining, language, densityScale)
        if (
          split &&
          estimateBlockHeight(split[0], language, densityScale) <= remaining
        ) {
          queue.splice(i, 1, split[0], split[1])
          continue
        }
      }

      flushPage()
    }

    currentBlocks.push(block)
    currentHeight += estimateBlockHeight(block, language, densityScale)

    if (block.kind === 'h1') {
      tocEntries.push({
        id: `toc-${block.id}`,
        number: block.number,
        title: block.text,
        level: 1,
        pageNumber: currentPageNumber,
      })
    } else if (block.kind === 'h2') {
      tocEntries.push({
        id: `toc-${block.id}`,
        number: block.number,
        title: block.text,
        level: 2,
        pageNumber: currentPageNumber,
      })
    } else if (block.kind === 'referencesHeading') {
      tocEntries.push({
        id: 'toc-references',
        number: '',
        title: block.title,
        level: 1,
        pageNumber: currentPageNumber,
        isReferences: true,
      })
    }

    i += 1
  }

  flushPage()

  const totalPages = 2 + bodyPages.length
  return { bodyPages, tocEntries, totalPages }
}
