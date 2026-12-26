import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import type { ReportLanguage } from '../types/report'
import { buildPdfExportFileName, triggerBlobDownload } from './downloadBlob'

const A4_WIDTH_PX = 794
const A4_HEIGHT_PX = 1123

/**
 * Tailwind CSS v4 emits modern color functions (oklch / oklab / color-mix) in global rules.
 * html2canvas v1.4 throws when encountering these functions in cloned stylesheets.
 * Because our .a4-page sheets exclusively use hex colors, replacing unsupported color functions
 * inside cloned <style> nodes prevents crashes without changing any A4 sheet colors.
 */
function sanitizeClonedStylesForHtml2Canvas(clonedDoc: Document): void {
  const unsupportedColorFn = /(?:oklch|oklab|lab|lch|color-mix)\([^)]*\)/gi
  const styleNodes = clonedDoc.querySelectorAll('style')
  styleNodes.forEach((styleEl) => {
    if (styleEl.textContent && unsupportedColorFn.test(styleEl.textContent)) {
      styleEl.textContent = styleEl.textContent.replace(
        unsupportedColorFn,
        '#0f172a',
      )
    }
  })
}

async function waitForImagesInElement(container: HTMLElement): Promise<void> {
  const imgs = Array.from(container.querySelectorAll('img'))
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve()
            return
          }
          img.addEventListener('load', () => resolve(), { once: true })
          img.addEventListener('error', () => resolve(), { once: true })
        }),
    ),
  )
}

export async function exportA4PagesToPdf(
  pageElements: HTMLElement[],
  reportTitle: string,
  studentsFormatted: string,
  language: ReportLanguage,
): Promise<string> {
  if (pageElements.length === 0) {
    throw new Error('No A4 pages found to export.')
  }

  if (document.fonts?.ready) {
    await document.fonts.ready
  }

  // Off-screen unscaled 100% staging container so mobile zoom never affects capture fidelity
  const stagingHost = document.createElement('div')
  stagingHost.setAttribute('aria-hidden', 'true')
  stagingHost.style.position = 'fixed'
  stagingHost.style.left = '-12000px'
  stagingHost.style.top = '0'
  stagingHost.style.width = `${A4_WIDTH_PX}px`
  stagingHost.style.background = '#ffffff'
  stagingHost.style.pointerEvents = 'none'
  stagingHost.style.zIndex = '-1'
  document.body.appendChild(stagingHost)

  try {
    const pdf = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: 'a4',
      compress: true,
    })

    for (let i = 0; i < pageElements.length; i += 1) {
      const sourceEl = pageElements[i]
      const clonedPage = sourceEl.cloneNode(true) as HTMLElement

      // Force exact unscaled 100% A4 pixel dimensions with zero transform or shadow
      clonedPage.style.width = `${A4_WIDTH_PX}px`
      clonedPage.style.minWidth = `${A4_WIDTH_PX}px`
      clonedPage.style.maxWidth = `${A4_WIDTH_PX}px`
      clonedPage.style.height = `${A4_HEIGHT_PX}px`
      clonedPage.style.minHeight = `${A4_HEIGHT_PX}px`
      clonedPage.style.margin = '0'
      clonedPage.style.transform = 'none'
      clonedPage.style.boxShadow = 'none'

      stagingHost.innerHTML = ''
      stagingHost.appendChild(clonedPage)

      await waitForImagesInElement(clonedPage)

      const canvas = await html2canvas(clonedPage, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        width: A4_WIDTH_PX,
        height: A4_HEIGHT_PX,
        windowWidth: A4_WIDTH_PX,
        windowHeight: A4_HEIGHT_PX,
        scrollX: 0,
        scrollY: 0,
        logging: false,
        onclone: sanitizeClonedStylesForHtml2Canvas,
      })

      const imgData = canvas.toDataURL('image/png')
      if (i > 0) {
        pdf.addPage('a4', 'p')
      }
      pdf.addImage(imgData, 'PNG', 0, 0, 210, 297, undefined, 'FAST')
    }

    const fileName = buildPdfExportFileName(
      reportTitle,
      studentsFormatted,
      language,
    )
    const pdfBlob = pdf.output('blob')
    triggerBlobDownload(pdfBlob, fileName)
    return fileName
  } finally {
    document.body.removeChild(stagingHost)
  }
}

/**
 * Secondary Vector Print helper: opens a clean standalone printable HTML Blob in a new tab
 * using the unsplit continuous body flow so Chromium paginates cleanly with zero flex/grid
 * blockers, zero fixed content heights, and zero detached headings.
 */
export function openVectorPrintView(
  printElements: HTMLElement[],
  reportTitle: string,
  language: ReportLanguage,
): void {
  if (printElements.length === 0) {
    window.print()
    return
  }

  try {
    const dir = language === 'ar' ? 'rtl' : 'ltr'
    const baseHref = window.location.origin + '/'

    // Collect active stylesheets so the standalone tab renders identically
    const styleFragments: string[] = []
    document.querySelectorAll('link[rel="stylesheet"]').forEach((link) => {
      const href = link.getAttribute('href')
      if (href) {
        styleFragments.push(`<link rel="stylesheet" href="${href}" />`)
      }
    })
    document.querySelectorAll('style').forEach((style) => {
      if (style.textContent) {
        styleFragments.push(`<style>${style.textContent}</style>`)
      }
    })

    const pagesHtml = printElements
      .map((el) => {
        const clone = el.cloneNode(true) as HTMLElement
        clone.style.margin = '0 auto 16px auto'
        clone.style.transform = 'none'
        return clone.outerHTML
      })
      .join('\n')

    const safeTitle = reportTitle
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')

    const htmlDoc = `<!doctype html>
<html lang="${language}" dir="${dir}">
  <head>
    <meta charset="UTF-8" />
    <base href="${baseHref}" />
    <title>${safeTitle}</title>
    ${styleFragments.join('\n    ')}
    <style>
      body { margin: 0; padding: 16px; background: #e5e7eb; display: block; overflow: visible; }
      .print-continuous-body {
        display: block;
        width: 210mm;
        min-width: 210mm;
        height: auto;
        min-height: 0;
        padding: 22mm 20mm;
        overflow: visible;
      }
      @page { size: A4 portrait; margin: 22mm 20mm; }
      @page cover { size: A4 portrait; margin: 0; }
      @page toc { size: A4 portrait; margin: 0; }
      @media print {
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        html, body {
          display: block !important;
          overflow: visible !important;
          height: auto !important;
          min-height: 0 !important;
          margin: 0 !important;
          padding: 0 !important;
          background: #ffffff !important;
          width: auto !important;
        }
        .a4-page.cover-page {
          page: cover;
          display: flex !important;
          flex-direction: column !important;
          justify-content: space-between !important;
          width: 210mm !important;
          min-width: 210mm !important;
          height: 297mm !important;
          min-height: 297mm !important;
          padding: 26mm 24mm !important;
          margin: 0 !important;
          box-shadow: none !important;
          overflow: hidden !important;
          break-after: page !important;
          page-break-after: always !important;
        }
        .a4-page.toc-page {
          page: toc;
          display: block !important;
          overflow: visible !important;
          width: 210mm !important;
          min-width: 0 !important;
          height: auto !important;
          min-height: 0 !important;
          padding: 22mm 20mm !important;
          margin: 0 !important;
          box-shadow: none !important;
          break-after: page !important;
          page-break-after: always !important;
        }
        .a4-page.toc-page .interior-running-footer {
          display: none !important;
        }
        .a4-page.body-page,
        .print-continuous-body {
          width: 100% !important;
          min-width: 0 !important;
          height: auto !important;
          min-height: 0 !important;
          max-height: none !important;
          padding: 0 !important;
          margin: 0 !important;
          display: block !important;
          overflow: visible !important;
          box-shadow: none !important;
          break-after: auto !important;
          page-break-after: auto !important;
          break-inside: auto !important;
          page-break-inside: auto !important;
        }
        .a4-page.body-page .interior-running-header,
        .a4-page.body-page .interior-running-footer {
          display: none !important;
        }
        .report-body-content {
          display: block !important;
          overflow: visible !important;
          height: auto !important;
          min-height: 0 !important;
          padding: 0 !important;
          margin: 0 !important;
          break-inside: auto !important;
          page-break-inside: auto !important;
        }
        h1, h2, h3, h4, .report-h1, .report-h2, .report-references-heading, .section-title {
          break-after: avoid !important;
          page-break-after: avoid !important;
        }
        .heading-keep-with-next {
          display: block !important;
          overflow: visible !important;
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }
        p, .report-paragraph, .report-reference-item {
          orphans: 3 !important;
          widows: 3 !important;
        }
        img, figure, .report-figure, tr, .report-table tr, .report-callout {
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }
        .report-table-wrap, .report-list, .report-code-block {
          display: block !important;
          overflow: visible !important;
          break-inside: auto !important;
          page-break-inside: auto !important;
        }
        .report-table {
          display: table !important;
          overflow: visible !important;
          break-inside: auto !important;
          page-break-inside: auto !important;
        }
        .report-table thead {
          display: table-header-group !important;
        }
      }
    </style>
  </head>
  <body>
    ${pagesHtml}
    <script>
      window.addEventListener('load', function () {
        var ready = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
        ready.then(function () {
          setTimeout(function () { window.print(); }, 250);
        });
      });
    </script>
  </body>
</html>`

    const htmlBlob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' })
    const blobUrl = URL.createObjectURL(htmlBlob)
    const popup = window.open(blobUrl, '_blank', 'noopener,noreferrer')
    if (!popup) {
      URL.revokeObjectURL(blobUrl)
      window.print()
      return
    }
    window.setTimeout(() => {
      URL.revokeObjectURL(blobUrl)
    }, 120_000)
  } catch {
    window.print()
  }
}
