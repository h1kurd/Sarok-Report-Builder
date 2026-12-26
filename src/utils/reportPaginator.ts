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

// Usable interior body budget in pt for A4 (841.9pt) - 44mm margins (124.7pt) - header/footer (~82pt) ≈ 635pt
const MAX_PAGE_HEIGHT = 590

function estimateTextLines(text: string, charsPerLine: number): number {
  const lines = text.split('\n')
  let total = 0
  for (const line of lines) {
    total += Math.max(1, Math.ceil(line.length / charsPerLine))
  }
  return total
}

function estimateBlockHeight(
  block: RenderBlock,
  language: ReportLanguage,
  densityScale: number,
): number {
  const isAr = language === 'ar'
  // 170mm printable width at 12pt body text
  const baseChars = isAr ? 64 : 74
  const charsPerLine = Math.max(36, Math.round(baseChars / densityScale))
  const bodyLinePt = 12 * (isAr ? 1.7 : 1.5)

  let raw = 0
  switch (block.kind) {
    case 'h1':
      // 16pt bold + vertical margins
      raw = 26 + estimateTextLines(block.text, Math.round(46 / densityScale)) * 22
      break
    case 'h2':
      // 13.5pt semi-bold + vertical margins
      raw = 20 + estimateTextLines(block.text, Math.round(54 / densityScale)) * 19
      break
    case 'paragraph': {
      const lines = estimateTextLines(
        block.text,
        block.callout ? charsPerLine - 8 : charsPerLine,
      )
      // 11pt bottom margin + body line height
      raw = (block.callout ? 26 : 11) + lines * bodyLinePt
      break
    }
    case 'list': {
      raw = 14
      for (const item of block.items) {
        raw += 5 + estimateTextLines(item, charsPerLine - 6) * bodyLinePt
      }
      break
    }
    case 'table': {
      const tableFontPt = isAr ? 10.5 : 10
      const tableLinePt = tableFontPt * 1.45
      raw = 36
      const colCount = Math.max(
        1,
        block.headers.length || block.rows[0]?.length || 1,
      )
      const cellChars = Math.max(11, Math.floor((charsPerLine - 6) / colCount))
      for (const row of block.rows) {
        const maxLines = Math.max(
          1,
          ...row.map((cell) => estimateTextLines(cell, cellChars)),
        )
        raw += 12 + maxLines * tableLinePt
      }
      raw += 14
      break
    }
    case 'code': {
      const codeFontPt = isAr ? 10.5 : 10
      const codeLines = block.content.split('\n').length
      raw = 42 + Math.min(codeLines, 30) * (codeFontPt * 1.45)
      break
    }
    case 'image':
      return 235
    case 'referencesHeading':
      raw = 46
      break
    case 'referenceItem':
      raw = 10 + estimateTextLines(block.text, charsPerLine - 4) * (11 * (isAr ? 1.65 : 1.5))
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
 * Converts unified ReportDocumentContent + uploaded optional images into
 * discrete A4 body pages starting at Page 3, with 100% synchronized TOC page numbers.
 * Respects FontDensity (compact 0.9x, normal 1.0x, relaxed 1.1x).
 */
export function paginateAcademicReport(
  content: ReportDocumentContent,
  uploadedImages: UploadedImageMap,
  language: ReportLanguage,
  fontDensity: FontDensity = 'normal',
): PaginatedReport {
  const densityScale = FONT_DENSITY_MULTIPLIER[fontDensity]
  const renderBlocks: RenderBlock[] = []
  let h1Count = 0
  let h2Count = 0
  let figureCount = 0

  content.sections.forEach((section: ReportSection, idx: number) => {
    switch (section.type) {
      case 'h1':
        h1Count += 1
        h2Count = 0
        renderBlocks.push({
          kind: 'h1',
          id: `sec-h1-${h1Count}-${idx}`,
          number: `${h1Count}`,
          text: section.text,
        })
        break
      case 'h2':
        if (h1Count === 0) h1Count = 1
        h2Count += 1
        renderBlocks.push({
          kind: 'h2',
          id: `sec-h2-${h1Count}-${h2Count}-${idx}`,
          number: `${h1Count}.${h2Count}`,
          text: section.text,
        })
        break
      case 'paragraph':
        renderBlocks.push({
          kind: 'paragraph',
          id: `sec-p-${idx}`,
          text: section.text,
          callout: section.callout,
        })
        break
      case 'list':
        if (section.items.length > 0) {
          renderBlocks.push({
            kind: 'list',
            id: `sec-list-${idx}`,
            items: section.items,
          })
        }
        break
      case 'table':
        if (section.headers.length > 0 || section.rows.length > 0) {
          renderBlocks.push({
            kind: 'table',
            id: `sec-table-${idx}`,
            headers: section.headers,
            rows: section.rows,
          })
        }
        break
      case 'code':
        if (section.content.trim()) {
          renderBlocks.push({
            kind: 'code',
            id: `sec-code-${idx}`,
            language: section.language || 'text',
            content: section.content,
          })
        }
        break
      case 'image': {
        // Zero-error guarantee: silently omit image blocks without an uploaded photo
        const uploaded = uploadedImages[section.id]
        if (uploaded && uploaded.dataUrl) {
          figureCount += 1
          renderBlocks.push({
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
    renderBlocks.push({
      kind: 'referencesHeading',
      id: 'sec-references-heading',
      title: language === 'ar' ? 'المصادر' : 'References',
    })
    content.references.forEach((ref, idx) => {
      renderBlocks.push({
        kind: 'referenceItem',
        id: `sec-ref-${idx}`,
        index: idx + 1,
        text: ref,
      })
    })
  }

  const bodyPages: PaginatedBodyPage[] = []
  const tocEntries: TocEntry[] = []

  if (renderBlocks.length === 0) {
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

  for (let i = 0; i < renderBlocks.length; i += 1) {
    const block = renderBlocks[i]
    const blockHeight = estimateBlockHeight(block, language, densityScale)
    const nextBlock = renderBlocks[i + 1]

    // Avoid orphan headings at the bottom of a page
    const minNeededHeight =
      isHeadingBlock(block) && nextBlock
        ? blockHeight +
          Math.min(
            95 * densityScale,
            estimateBlockHeight(nextBlock, language, densityScale),
          )
        : blockHeight

    if (
      currentBlocks.length > 0 &&
      currentHeight + minNeededHeight > MAX_PAGE_HEIGHT
    ) {
      flushPage()
    }

    currentBlocks.push(block)
    currentHeight += blockHeight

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
  }

  flushPage()

  const totalPages = 2 + bodyPages.length
  return { bodyPages, tocEntries, totalPages }
}
