import mammoth from 'mammoth'
import { marked, type Token, type Tokens } from 'marked'
import type {
  DetectedInputFormat,
  ReportDocumentContent,
  ReportSection,
} from '../types/report'

export interface ParseResult {
  ok: boolean
  format: DetectedInputFormat
  content?: ReportDocumentContent
  errorCode?: 'INVALID_JSON' | 'EMPTY_CONTENT' | 'UNSUPPORTED_FILE' | 'DOCX_FAILED'
  errorDetail?: string
  isTruncatedJson?: boolean
}

const REFERENCES_HEADING_REGEX =
  /^(references|bibliography|works\s+cited|sources|المصادر|المراجع|المصادر\s+والمراجع|قائمة\s+المصادر|قائمة\s+المراجع)\s*:?$/i

const CALLOUT_PREFIX_REGEX =
  /^(note|important|key takeaway|summary|tip|ملاحظة|ملاحظة هامة|خلاصة|ملخص|تنبيه)\s*[:：]/i

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

function normalizeJsonSections(raw: unknown): ReportDocumentContent | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const obj = raw as Record<string, unknown>
  if (!Array.isArray(obj.sections)) return null

  const sections: ReportSection[] = []
  let imgCounter = 1

  for (const item of obj.sections) {
    if (!item || typeof item !== 'object') continue
    const block = item as Record<string, unknown>
    const type = typeof block.type === 'string' ? block.type.toLowerCase() : ''

    if (type === 'h1' || type === 'h2') {
      const text = typeof block.text === 'string' ? block.text.trim() : ''
      if (text) sections.push({ type, text })
    } else if (type === 'paragraph' || type === 'p') {
      const text = typeof block.text === 'string' ? block.text.trim() : ''
      if (text) {
        const isCallout =
          block.callout === true || CALLOUT_PREFIX_REGEX.test(text)
        sections.push({
          type: 'paragraph',
          text,
          ...(isCallout ? { callout: true } : {}),
        })
      }
    } else if (type === 'list') {
      const items = Array.isArray(block.items)
        ? block.items
            .map((entry) => (typeof entry === 'string' ? entry.trim() : String(entry ?? '').trim()))
            .filter(Boolean)
        : []
      if (items.length > 0) sections.push({ type: 'list', items })
    } else if (type === 'table') {
      const headers = Array.isArray(block.headers)
        ? block.headers.map((h) => String(h ?? '').trim())
        : []
      const rows = Array.isArray(block.rows)
        ? block.rows
            .filter((r): r is unknown[] => Array.isArray(r))
            .map((r) => r.map((cell) => String(cell ?? '').trim()))
        : []
      if (headers.length > 0 || rows.length > 0) {
        sections.push({ type: 'table', headers, rows })
      }
    } else if (type === 'code') {
      const content =
        typeof block.content === 'string'
          ? block.content
          : typeof block.text === 'string'
            ? block.text
            : ''
      if (content.trim()) {
        const language =
          typeof block.language === 'string' && block.language.trim()
            ? block.language.trim()
            : 'text'
        sections.push({ type: 'code', language, content })
      }
    } else if (type === 'image') {
      const id =
        typeof block.id === 'string' && block.id.trim()
          ? block.id.trim()
          : `img_${imgCounter}`
      imgCounter += 1
      const caption =
        typeof block.caption === 'string' && block.caption.trim()
          ? block.caption.trim()
          : `Figure ${imgCounter - 1}`
      sections.push({ type: 'image', id, caption })
    }
  }

  const references = Array.isArray(obj.references)
    ? obj.references
        .map((r) => (typeof r === 'string' ? r.trim() : String(r ?? '').trim()))
        .filter(Boolean)
    : []

  return { sections, references }
}

/**
 * Extracts a JSON candidate if input is raw JSON or fenced ```json ... ``` from an AI response.
 */
function extractJsonCandidate(raw: string): {
  isJsonAttempt: boolean
  jsonText: string
} {
  const trimmed = raw.trim()
  if (!trimmed) return { isJsonAttempt: false, jsonText: '' }

  // Explicit ```json ... ``` fence anywhere in pasted AI reply
  const fencedJsonMatch = trimmed.match(/```json\s*([\s\S]*?)```/i)
  if (fencedJsonMatch) {
    return { isJsonAttempt: true, jsonText: fencedJsonMatch[1].trim() }
  }

  // Generic ``` ... ``` fence whose body starts with {
  const genericFenceMatch = trimmed.match(/^```\s*\n?(\{[\s\S]*\})\s*```$/)
  if (genericFenceMatch) {
    return { isJsonAttempt: true, jsonText: genericFenceMatch[1].trim() }
  }

  // Unclosed ```json fence (common truncated AI output)
  if (/^```json\b/i.test(trimmed)) {
    return {
      isJsonAttempt: true,
      jsonText: trimmed.replace(/^```json\s*/i, '').replace(/```$/, '').trim(),
    }
  }

  // Starts with { (raw JSON)
  if (trimmed.startsWith('{')) {
    return { isJsonAttempt: true, jsonText: trimmed }
  }

  return { isJsonAttempt: false, jsonText: '' }
}

function looksLikeHtml(raw: string): boolean {
  const trimmed = raw.trim()
  if (!trimmed) return false
  // Ignore markdown code fences containing HTML snippets
  if (/^```/.test(trimmed)) return false
  return /<(h[1-6]|p|table|ul|ol|pre|div|article|section|body|html)\b[^>]*>[\s\S]*<\/(h[1-6]|p|table|ul|ol|pre|div|article|section|body|html)>/i.test(
    trimmed,
  )
}

export function parseHtmlToSchema(html: string): ReportDocumentContent {
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')

  // Remove unsafe/non-content elements
  doc
    .querySelectorAll('script, style, noscript, iframe, object, embed')
    .forEach((node) => node.remove())

  const sections: ReportSection[] = []
  const references: string[] = []
  let inReferences = false
  let imageCounter = 1

  const walkNode = (element: Element) => {
    const tag = element.tagName.toLowerCase()

    if (tag === 'h1') {
      const text = (element.textContent || '').replace(/\s+/g, ' ').trim()
      if (!text) return
      if (REFERENCES_HEADING_REGEX.test(text)) {
        inReferences = true
        return
      }
      inReferences = false
      sections.push({ type: 'h1', text })
      return
    }

    if (tag === 'h2' || tag === 'h3' || tag === 'h4' || tag === 'h5' || tag === 'h6') {
      const text = (element.textContent || '').replace(/\s+/g, ' ').trim()
      if (!text) return
      if (REFERENCES_HEADING_REGEX.test(text)) {
        inReferences = true
        return
      }
      inReferences = false
      sections.push({ type: 'h2', text })
      return
    }

    if (tag === 'pre') {
      const codeEl = element.querySelector('code')
      const content = (codeEl?.textContent ?? element.textContent ?? '').replace(
        /^\n+|\n+$/g,
        '',
      )
      if (!content.trim()) return
      const className = codeEl?.getAttribute('class') || ''
      const langMatch = className.match(/language-([a-z0-9_+-]+)/i)
      sections.push({
        type: 'code',
        language: langMatch ? langMatch[1] : 'text',
        content,
      })
      return
    }

    if (tag === 'blockquote') {
      const text = (element.textContent || '').replace(/\s+/g, ' ').trim()
      if (text) {
        sections.push({ type: 'paragraph', text, callout: true })
      }
      return
    }

    if (tag === 'ul' || tag === 'ol') {
      const items = Array.from(element.children)
        .filter((child) => child.tagName.toLowerCase() === 'li')
        .map((li) => (li.textContent || '').replace(/\s+/g, ' ').trim())
        .filter(Boolean)

      if (items.length === 0) return
      if (inReferences) {
        references.push(...items)
      } else {
        sections.push({ type: 'list', items })
      }
      return
    }

    if (tag === 'table') {
      const allRows = Array.from(element.querySelectorAll('tr'))
      if (allRows.length === 0) return

      const extractedRows = allRows
        .map((tr) =>
          Array.from(tr.querySelectorAll('th, td')).map((cell) =>
            (cell.textContent || '').replace(/\s+/g, ' ').trim(),
          ),
        )
        .filter((cells) => cells.some(Boolean))

      if (extractedRows.length === 0) return
      const headers = extractedRows[0]
      const rows = extractedRows.slice(1)
      sections.push({ type: 'table', headers, rows })
      return
    }

    if (tag === 'img') {
      const alt = (element.getAttribute('alt') || '').trim()
      sections.push({
        type: 'image',
        id: `img_${imageCounter}`,
        caption: alt || `Figure ${imageCounter}`,
      })
      imageCounter += 1
      return
    }

    if (tag === 'p') {
      // Check if paragraph wraps only a standalone image
      const nestedImgs = element.querySelectorAll('img')
      const text = (element.textContent || '').replace(/\s+/g, ' ').trim()
      if (!text && nestedImgs.length > 0) {
        nestedImgs.forEach((img) => walkNode(img))
        return
      }
      if (!text) return
      if (REFERENCES_HEADING_REGEX.test(text)) {
        inReferences = true
        return
      }
      if (inReferences) {
        references.push(text.replace(/^\[\d+\]\s*|^\d+[.)]\s*/, '').trim())
      } else {
        const isCallout = CALLOUT_PREFIX_REGEX.test(text)
        sections.push({
          type: 'paragraph',
          text,
          ...(isCallout ? { callout: true } : {}),
        })
      }
      return
    }

    // Container tags (div, section, article, main, figure, etc.)
    const children = Array.from(element.children)
    if (children.length > 0) {
      children.forEach((child) => walkNode(child))
    } else {
      const text = (element.textContent || '').replace(/\s+/g, ' ').trim()
      if (text) {
        if (inReferences) {
          references.push(text)
        } else {
          sections.push({ type: 'paragraph', text })
        }
      }
    }
  }

  Array.from(doc.body.children).forEach((child) => walkNode(child))

  // Fallback if body had bare text nodes
  if (sections.length === 0 && references.length === 0) {
    const bareText = (doc.body.textContent || '').trim()
    if (bareText) {
      bareText
        .split(/\n{2,}/)
        .map((chunk) => chunk.trim())
        .filter(Boolean)
        .forEach((text) => sections.push({ type: 'paragraph', text }))
    }
  }

  return { sections, references }
}

function parseMarkdownToSchema(markdown: string): ReportDocumentContent {
  const tokens = marked.lexer(markdown, { gfm: true, breaks: false })
  const sections: ReportSection[] = []
  const references: string[] = []
  let inReferences = false
  let imageCounter = 1

  const consumeTokens = (tokenList: Token[]) => {
    for (const token of tokenList) {
      switch (token.type) {
        case 'heading': {
          const heading = token as Tokens.Heading
          const text = stripInlineMarkdown(heading.text)
          if (!text) break
          if (REFERENCES_HEADING_REGEX.test(text)) {
            inReferences = true
            break
          }
          inReferences = false
          sections.push({
            type: heading.depth <= 1 ? 'h1' : 'h2',
            text,
          })
          break
        }
        case 'paragraph': {
          const para = token as Tokens.Paragraph
          // Check standalone markdown image syntax ![caption](...)
          const imageOnlyMatch = para.raw
            .trim()
            .match(/^!\[([^\]]*)\]\([^)]*\)$/)
          if (imageOnlyMatch) {
            sections.push({
              type: 'image',
              id: `img_${imageCounter}`,
              caption: imageOnlyMatch[1].trim() || `Figure ${imageCounter}`,
            })
            imageCounter += 1
            break
          }

          const text = stripInlineMarkdown(para.text)
          if (!text) break

          if (REFERENCES_HEADING_REGEX.test(text)) {
            inReferences = true
            break
          }

          if (inReferences) {
            text
              .split('\n')
              .map((line) => line.replace(/^\[\d+\]\s*|^\d+[.)]\s*|^[-*•]\s*/, '').trim())
              .filter(Boolean)
              .forEach((ref) => references.push(ref))
          } else {
            const isCallout = CALLOUT_PREFIX_REGEX.test(text)
            sections.push({
              type: 'paragraph',
              text,
              ...(isCallout ? { callout: true } : {}),
            })
          }
          break
        }
        case 'blockquote': {
          const quote = token as Tokens.Blockquote
          const text = stripInlineMarkdown(quote.text)
          if (text) {
            sections.push({ type: 'paragraph', text, callout: true })
          }
          break
        }
        case 'list': {
          const list = token as Tokens.List
          const items = list.items
            .map((item) => stripInlineMarkdown(item.text))
            .filter(Boolean)
          if (items.length === 0) break
          if (inReferences) {
            references.push(...items)
          } else {
            sections.push({ type: 'list', items })
          }
          break
        }
        case 'table': {
          const table = token as Tokens.Table
          const headers = table.header.map((cell) =>
            stripInlineMarkdown(cell.text),
          )
          const rows = table.rows.map((row) =>
            row.map((cell) => stripInlineMarkdown(cell.text)),
          )
          if (headers.length > 0 || rows.length > 0) {
            sections.push({ type: 'table', headers, rows })
          }
          break
        }
        case 'code': {
          const code = token as Tokens.Code
          if (code.text.trim()) {
            sections.push({
              type: 'code',
              language: (code.lang || 'text').trim(),
              content: code.text,
            })
          }
          break
        }
        case 'html': {
          const htmlToken = token as Tokens.HTML
          if (looksLikeHtml(htmlToken.raw)) {
            const parsed = parseHtmlToSchema(htmlToken.raw)
            sections.push(...parsed.sections)
            references.push(...parsed.references)
          }
          break
        }
        default:
          break
      }
    }
  }

  consumeTokens(tokens)
  return { sections, references }
}

function detectTruncatedJson(
  rawInput: string,
  candidateJson: string,
  errorMessage: string,
): boolean {
  if (
    /unexpected end|unterminated string|end of json|end of data|end of input|expected .* after/i.test(
      errorMessage,
    )
  ) {
    return true
  }

  const trimmedRaw = rawInput.trim()
  if (/^```json\b/i.test(trimmedRaw) && !/```\s*$/.test(trimmedRaw)) {
    return true
  }

  const trimmedCandidate = candidateJson.trim()
  if (trimmedCandidate.startsWith('{') && !trimmedCandidate.endsWith('}')) {
    return true
  }

  // Count braces/brackets outside string literals to catch cut-off JSON
  let inString = false
  let escaped = false
  let braceDepth = 0
  let bracketDepth = 0

  for (let i = 0; i < trimmedCandidate.length; i += 1) {
    const ch = trimmedCandidate[i]
    if (escaped) {
      escaped = false
      continue
    }
    if (ch === '\\' && inString) {
      escaped = true
      continue
    }
    if (ch === '"') {
      inString = !inString
      continue
    }
    if (!inString) {
      if (ch === '{') braceDepth += 1
      else if (ch === '}') braceDepth -= 1
      else if (ch === '[') bracketDepth += 1
      else if (ch === ']') bracketDepth -= 1
    }
  }

  return inString || braceDepth > 0 || bracketDepth > 0
}

export function parseUniversalContent(
  rawInput: string,
  sourceHint?: 'json' | 'markdown' | 'html' | 'txt',
): ParseResult {
  const trimmed = rawInput.trim()
  if (!trimmed) {
    return { ok: false, format: 'markdown', errorCode: 'EMPTY_CONTENT' }
  }

  // 1. JSON Detection (including ```json ... ``` fences)
  const jsonCandidate = extractJsonCandidate(trimmed)
  if (sourceHint === 'json' || jsonCandidate.isJsonAttempt) {
    const candidateText = jsonCandidate.isJsonAttempt
      ? jsonCandidate.jsonText
      : trimmed
    try {
      const parsed: unknown = JSON.parse(candidateText)
      const normalized = normalizeJsonSections(parsed)
      if (!normalized) {
        return {
          ok: false,
          format: 'json',
          errorCode: 'INVALID_JSON',
          errorDetail: 'JSON must contain a "sections" array.',
          isTruncatedJson: false,
        }
      }
      if (normalized.sections.length === 0 && normalized.references.length === 0) {
        return { ok: false, format: 'json', errorCode: 'EMPTY_CONTENT' }
      }
      return { ok: true, format: 'json', content: normalized }
    } catch (err) {
      const errorDetail =
        err instanceof Error ? err.message : 'Malformed JSON syntax'
      return {
        ok: false,
        format: 'json',
        errorCode: 'INVALID_JSON',
        errorDetail,
        isTruncatedJson: detectTruncatedJson(
          trimmed,
          candidateText,
          errorDetail,
        ),
      }
    }
  }

  // 2. Raw HTML Detection
  if (sourceHint === 'html' || looksLikeHtml(trimmed)) {
    const content = parseHtmlToSchema(trimmed)
    if (content.sections.length === 0 && content.references.length === 0) {
      return { ok: false, format: 'html', errorCode: 'EMPTY_CONTENT' }
    }
    return { ok: true, format: 'html', content }
  }

  // 3. Markdown / Plain Text via marked
  const content = parseMarkdownToSchema(trimmed)
  if (content.sections.length === 0 && content.references.length === 0) {
    return {
      ok: false,
      format: sourceHint === 'txt' ? 'txt' : 'markdown',
      errorCode: 'EMPTY_CONTENT',
    }
  }

  return {
    ok: true,
    format: sourceHint === 'txt' ? 'txt' : 'markdown',
    content,
  }
}

export interface FileParseResult extends ParseResult {
  rawPreviewText?: string
}

export async function parseUploadedFile(file: File): Promise<FileParseResult> {
  const lowerName = file.name.toLowerCase()

  if (lowerName.endsWith('.docx')) {
    try {
      const arrayBuffer = await file.arrayBuffer()
      const { value: html } = await mammoth.convertToHtml({ arrayBuffer })
      const content = parseHtmlToSchema(html)
      if (content.sections.length === 0 && content.references.length === 0) {
        return { ok: false, format: 'docx', errorCode: 'EMPTY_CONTENT' }
      }
      return {
        ok: true,
        format: 'docx',
        content,
        rawPreviewText: JSON.stringify(content, null, 2),
      }
    } catch (err) {
      return {
        ok: false,
        format: 'docx',
        errorCode: 'DOCX_FAILED',
        errorDetail:
          err instanceof Error ? err.message : 'Unable to extract DOCX content',
      }
    }
  }

  const supportedTextExt =
    lowerName.endsWith('.json') ||
    lowerName.endsWith('.md') ||
    lowerName.endsWith('.markdown') ||
    lowerName.endsWith('.txt') ||
    lowerName.endsWith('.html') ||
    lowerName.endsWith('.htm')

  if (!supportedTextExt) {
    return {
      ok: false,
      format: 'markdown',
      errorCode: 'UNSUPPORTED_FILE',
    }
  }

  const text = await file.text()
  const hint = lowerName.endsWith('.json')
    ? 'json'
    : lowerName.endsWith('.html') || lowerName.endsWith('.htm')
      ? 'html'
      : lowerName.endsWith('.txt')
        ? 'txt'
        : 'markdown'

  const result = parseUniversalContent(text, hint)
  return {
    ...result,
    rawPreviewText: text,
  }
}
