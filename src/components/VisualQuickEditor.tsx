import {
  ArrowDown,
  ArrowUp,
  BookMarked,
  Code2,
  Heading1,
  Heading2,
  Image as ImageIcon,
  List,
  Pilcrow,
  Plus,
  Table2,
  Trash2,
} from 'lucide-react'
import type { UiDictionary } from '../i18n/dictionary'
import type {
  ReportDocumentContent,
  ReportLanguage,
  ReportSection,
  UploadedImageMap,
} from '../types/report'

interface VisualQuickEditorProps {
  content: ReportDocumentContent
  reportLang: ReportLanguage
  uploadedImages: UploadedImageMap
  onUpdateContent: (nextContent: ReportDocumentContent) => void
  t: UiDictionary
}

export function VisualQuickEditor({
  content,
  reportLang,
  uploadedImages,
  onUpdateContent,
  t,
}: VisualQuickEditorProps) {
  const v = t.content.visualEditor
  const textDir = reportLang === 'ar' ? 'rtl' : 'ltr'

  const updateSection = (index: number, nextSection: ReportSection) => {
    const nextSections = [...content.sections]
    nextSections[index] = nextSection
    onUpdateContent({ ...content, sections: nextSections })
  }

  const moveSection = (index: number, delta: -1 | 1) => {
    const target = index + delta
    if (target < 0 || target >= content.sections.length) return
    const nextSections = [...content.sections]
    const [moved] = nextSections.splice(index, 1)
    nextSections.splice(target, 0, moved)
    onUpdateContent({ ...content, sections: nextSections })
  }

  const deleteSection = (index: number) => {
    const nextSections = content.sections.filter((_, idx) => idx !== index)
    onUpdateContent({ ...content, sections: nextSections })
  }

  const addBlock = (kind: 'h1' | 'h2' | 'paragraph' | 'list' | 'table') => {
    const isAr = reportLang === 'ar'
    let newBlock: ReportSection

    switch (kind) {
      case 'h1':
        newBlock = {
          type: 'h1',
          text: isAr ? 'عنوان رئيسي جديد' : 'New Section Heading',
        }
        break
      case 'h2':
        newBlock = {
          type: 'h2',
          text: isAr ? 'عنوان فرعي جديد' : 'New Subheading',
        }
        break
      case 'paragraph':
        newBlock = {
          type: 'paragraph',
          text: isAr
            ? 'اكتب محتوى الفقرة الأكاديمية هنا...'
            : 'Write your academic paragraph here...',
        }
        break
      case 'list':
        newBlock = {
          type: 'list',
          items: [
            isAr ? 'النقطة الأولى' : 'First key point',
            isAr ? 'النقطة الثانية' : 'Second key point',
          ],
        }
        break
      case 'table':
        newBlock = {
          type: 'table',
          headers: isAr
            ? ['العمود 1', 'العمود 2']
            : ['Column 1', 'Column 2'],
          rows: [
            isAr ? ['قيمة 1', 'قيمة 2'] : ['Value 1', 'Value 2'],
          ],
        }
        break
    }

    onUpdateContent({
      ...content,
      sections: [...content.sections, newBlock],
    })
  }

  const updateReference = (idx: number, nextValue: string) => {
    const nextRefs = [...content.references]
    nextRefs[idx] = nextValue
    onUpdateContent({ ...content, references: nextRefs })
  }

  const addReference = () => {
    onUpdateContent({
      ...content,
      references: [...content.references, ''],
    })
  }

  const deleteReference = (idx: number) => {
    onUpdateContent({
      ...content,
      references: content.references.filter((_, i) => i !== idx),
    })
  }

  const getBadgeStyle = (type: ReportSection['type']) => {
    switch (type) {
      case 'h1':
      case 'h2':
        return { bg: 'rgba(37, 99, 235, 0.2)', color: '#60A5FA' }
      case 'table':
        return { bg: 'rgba(16, 185, 129, 0.18)', color: '#34D399' }
      case 'code':
        return { bg: 'rgba(249, 115, 22, 0.18)', color: '#FB923C' }
      case 'image':
        return { bg: 'rgba(168, 85, 247, 0.18)', color: '#C084FC' }
      default:
        return { bg: 'var(--badge-bg)', color: 'var(--badge-text)' }
    }
  }

  return (
    <div id="visual-quick-editor" className="space-y-4">
      <div>
        <h3
          className="text-base font-bold"
          style={{ color: 'var(--text-primary)' }}
        >
          {v.title}
        </h3>
        <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
          {v.subtitle}
        </p>
      </div>

      {/* Block Cards */}
      {content.sections.length === 0 ? (
        <div
          className="ui-card-elevated px-5 py-8 text-center text-sm"
          style={{ color: 'var(--text-muted)' }}
        >
          {v.emptyState}
        </div>
      ) : (
        <div className="space-y-3">
          {content.sections.map((section, idx) => {
            const badge = getBadgeStyle(section.type)
            return (
              <div
                key={`visual-block-${idx}-${section.type}`}
                data-visual-block-index={idx}
                className="ui-card-elevated p-4"
              >
                {/* Card Top Bar: Type Badge + Move Up / Move Down / Delete */}
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-flex items-center rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase"
                      style={{
                        backgroundColor: badge.bg,
                        color: badge.color,
                      }}
                    >
                      {v.blockTypes[section.type]}
                    </span>
                    <span
                      className="text-[11px] font-semibold tabular-nums"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      #{idx + 1}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSection(idx, -1)}
                      aria-label={v.moveUp}
                      title={v.moveUp}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border transition-colors hover:brightness-110 disabled:opacity-35"
                      style={{
                        backgroundColor: 'var(--card-bg)',
                        borderColor: 'var(--card-border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      disabled={idx === content.sections.length - 1}
                      onClick={() => moveSection(idx, 1)}
                      aria-label={v.moveDown}
                      title={v.moveDown}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border transition-colors hover:brightness-110 disabled:opacity-35"
                      style={{
                        backgroundColor: 'var(--card-bg)',
                        borderColor: 'var(--card-border-strong)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteSection(idx)}
                      aria-label={v.deleteBlock}
                      title={v.deleteBlock}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border transition-colors"
                      style={{
                        backgroundColor: 'var(--danger-bg)',
                        borderColor: 'var(--danger-border)',
                        color: 'var(--danger-text)',
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Inline Block Body */}
                {(section.type === 'h1' || section.type === 'h2') && (
                  <input
                    type="text"
                    dir={textDir}
                    value={section.text}
                    onChange={(e) =>
                      updateSection(idx, { ...section, text: e.target.value })
                    }
                    className={`ui-input w-full rounded-xl px-3.5 py-2.5 ${
                      section.type === 'h1'
                        ? 'text-base font-bold'
                        : 'text-sm font-semibold'
                    }`}
                  />
                )}

                {section.type === 'paragraph' && (
                  <div className="space-y-2.5">
                    <textarea
                      rows={3}
                      dir={textDir}
                      value={section.text}
                      onChange={(e) =>
                        updateSection(idx, { ...section, text: e.target.value })
                      }
                      className="ui-input w-full rounded-xl px-3.5 py-2.5 text-sm leading-relaxed"
                    />
                    <label
                      className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(section.callout)}
                        onChange={(e) =>
                          updateSection(idx, {
                            ...section,
                            callout: e.target.checked,
                          })
                        }
                        className="h-4 w-4 rounded accent-blue-600"
                      />
                      <span>{v.calloutToggle}</span>
                    </label>
                  </div>
                )}

                {section.type === 'list' && (
                  <div className="space-y-2">
                    {section.items.map((item, itemIdx) => (
                      <div key={itemIdx} className="flex items-center gap-2">
                        <span className="text-sm font-bold text-blue-500">•</span>
                        <input
                          type="text"
                          dir={textDir}
                          value={item}
                          onChange={(e) => {
                            const nextItems = [...section.items]
                            nextItems[itemIdx] = e.target.value
                            updateSection(idx, { ...section, items: nextItems })
                          }}
                          className="ui-input w-full rounded-xl px-3 py-2 text-sm"
                        />
                        {section.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateSection(idx, {
                                ...section,
                                items: section.items.filter(
                                  (_, i) => i !== itemIdx,
                                ),
                              })
                            }
                            aria-label={v.deleteBlock}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
                            style={{
                              backgroundColor: 'var(--danger-bg)',
                              borderColor: 'var(--danger-border)',
                              color: 'var(--danger-text)',
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        updateSection(idx, {
                          ...section,
                          items: [...section.items, ''],
                        })
                      }
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-blue-400 hover:bg-blue-600/15"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{v.addItemBtn}</span>
                    </button>
                  </div>
                )}

                {section.type === 'table' && (
                  <div className="space-y-2.5">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[420px] border-collapse text-xs">
                        <thead>
                          <tr>
                            {section.headers.map((header, colIdx) => (
                              <th key={colIdx} className="p-1">
                                <input
                                  type="text"
                                  dir={textDir}
                                  value={header}
                                  onChange={(e) => {
                                    const nextHeaders = [...section.headers]
                                    nextHeaders[colIdx] = e.target.value
                                    updateSection(idx, {
                                      ...section,
                                      headers: nextHeaders,
                                    })
                                  }}
                                  className="ui-input w-full rounded-lg px-2.5 py-2 font-bold"
                                />
                              </th>
                            ))}
                            <th className="w-9 p-1" />
                          </tr>
                        </thead>
                        <tbody>
                          {section.rows.map((row, rowIdx) => (
                            <tr key={rowIdx}>
                              {section.headers.map((_, colIdx) => (
                                <td key={colIdx} className="p-1">
                                  <input
                                    type="text"
                                    dir={textDir}
                                    value={row[colIdx] ?? ''}
                                    onChange={(e) => {
                                      const nextRows = section.rows.map((r) => [
                                        ...r,
                                      ])
                                      nextRows[rowIdx][colIdx] = e.target.value
                                      updateSection(idx, {
                                        ...section,
                                        rows: nextRows,
                                      })
                                    }}
                                    className="ui-input w-full rounded-lg px-2.5 py-2"
                                  />
                                </td>
                              ))}
                              <td className="p-1 text-center">
                                {section.rows.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateSection(idx, {
                                        ...section,
                                        rows: section.rows.filter(
                                          (_, rI) => rI !== rowIdx,
                                        ),
                                      })
                                    }
                                    aria-label={v.deleteBlock}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg"
                                    style={{ color: 'var(--danger-text)' }}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(idx, {
                            ...section,
                            rows: [
                              ...section.rows,
                              section.headers.map(() => ''),
                            ],
                          })
                        }
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-blue-600/15 px-3 py-1 text-xs font-semibold text-blue-400 hover:bg-blue-600/25"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>{v.addRowBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          updateSection(idx, {
                            ...section,
                            headers: [
                              ...section.headers,
                              `Col ${section.headers.length + 1}`,
                            ],
                            rows: section.rows.map((r) => [...r, '']),
                          })
                        }
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold"
                        style={{
                          borderColor: 'var(--card-border-strong)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <span>{v.addColBtn}</span>
                      </button>

                      {section.headers.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateSection(idx, {
                              ...section,
                              headers: section.headers.slice(0, -1),
                              rows: section.rows.map((r) => r.slice(0, -1)),
                            })
                          }
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold"
                          style={{
                            borderColor: 'var(--card-border-strong)',
                            color: 'var(--text-muted)',
                          }}
                        >
                          <span>{v.removeColBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {section.type === 'code' && (
                  <div className="space-y-2" dir="ltr">
                    <div className="flex items-center gap-2">
                      <Code2 className="h-4 w-4 text-orange-400" />
                      <input
                        type="text"
                        value={section.language}
                        onChange={(e) =>
                          updateSection(idx, {
                            ...section,
                            language: e.target.value,
                          })
                        }
                        placeholder={v.codeLanguageLabel}
                        className="ui-input w-36 rounded-lg px-2.5 py-1.5 font-mono text-xs"
                      />
                    </div>
                    <textarea
                      rows={4}
                      value={section.content}
                      onChange={(e) =>
                        updateSection(idx, {
                          ...section,
                          content: e.target.value,
                        })
                      }
                      className="ui-input w-full rounded-xl px-3.5 py-2.5 font-mono text-xs leading-relaxed"
                    />
                  </div>
                )}

                {section.type === 'image' && (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    {uploadedImages[section.id]?.dataUrl ? (
                      <img
                        src={uploadedImages[section.id].dataUrl}
                        alt={section.caption}
                        className="h-16 w-16 shrink-0 rounded-xl border object-cover"
                        style={{ borderColor: 'var(--card-border-strong)' }}
                      />
                    ) : (
                      <div
                        className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-dashed"
                        style={{
                          borderColor: 'var(--card-border-strong)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <ImageIcon className="h-5 w-5" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <label
                        className="mb-1 block text-xs font-semibold"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {v.imageCaptionLabel} ({section.id})
                      </label>
                      <input
                        type="text"
                        dir={textDir}
                        value={section.caption}
                        onChange={(e) =>
                          updateSection(idx, {
                            ...section,
                            caption: e.target.value,
                          })
                        }
                        className="ui-input w-full rounded-xl px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* + Add Block Bar */}
      <div
        id="visual-add-block-bar"
        className="ui-card p-4"
      >
        <p
          className="mb-2.5 text-xs font-bold tracking-wide uppercase"
          style={{ color: 'var(--text-muted)' }}
        >
          {v.addBlockLabel}
        </p>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <button
            id="visual-add-h1-btn"
            type="button"
            onClick={() => addBlock('h1')}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors hover:border-blue-500/50 hover:bg-blue-600/15"
            style={{
              backgroundColor: 'var(--card-elevated)',
              borderColor: 'var(--card-border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <Heading1 className="h-4 w-4 text-blue-500" />
            <span>+ {v.blockTypes.h1}</span>
          </button>

          <button
            id="visual-add-h2-btn"
            type="button"
            onClick={() => addBlock('h2')}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors hover:border-blue-500/50 hover:bg-blue-600/15"
            style={{
              backgroundColor: 'var(--card-elevated)',
              borderColor: 'var(--card-border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <Heading2 className="h-4 w-4 text-blue-500" />
            <span>+ {v.blockTypes.h2}</span>
          </button>

          <button
            id="visual-add-paragraph-btn"
            type="button"
            onClick={() => addBlock('paragraph')}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors hover:border-blue-500/50 hover:bg-blue-600/15"
            style={{
              backgroundColor: 'var(--card-elevated)',
              borderColor: 'var(--card-border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <Pilcrow className="h-4 w-4 text-blue-500" />
            <span>+ {v.blockTypes.paragraph}</span>
          </button>

          <button
            id="visual-add-list-btn"
            type="button"
            onClick={() => addBlock('list')}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors hover:border-blue-500/50 hover:bg-blue-600/15"
            style={{
              backgroundColor: 'var(--card-elevated)',
              borderColor: 'var(--card-border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <List className="h-4 w-4 text-blue-500" />
            <span>+ {v.blockTypes.list}</span>
          </button>

          <button
            id="visual-add-table-btn"
            type="button"
            onClick={() => addBlock('table')}
            className="col-span-2 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors hover:border-blue-500/50 hover:bg-blue-600/15 sm:col-span-1"
            style={{
              backgroundColor: 'var(--card-elevated)',
              borderColor: 'var(--card-border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <Table2 className="h-4 w-4 text-emerald-500" />
            <span>+ {v.blockTypes.table}</span>
          </button>
        </div>
      </div>

      {/* Editable References Card */}
      <div className="ui-card p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookMarked className="h-4 w-4 text-blue-500" />
            <h4
              className="text-sm font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              {v.referencesCardTitle}
            </h4>
          </div>
          <button
            id="visual-add-reference-btn"
            type="button"
            onClick={addReference}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-blue-600/15 px-3 py-1.5 text-xs font-bold text-blue-400 hover:bg-blue-600/25"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{v.addReferenceBtn}</span>
          </button>
        </div>

        <div className="space-y-2">
          {content.references.map((ref, idx) => (
            <div key={`ref-edit-${idx}`} className="flex items-center gap-2">
              <span
                className="w-7 shrink-0 text-xs font-bold tabular-nums"
                style={{ color: 'var(--text-muted)' }}
              >
                [{idx + 1}]
              </span>
              <input
                type="text"
                value={ref}
                onChange={(e) => updateReference(idx, e.target.value)}
                placeholder={v.referencePlaceholder}
                className="ui-input w-full rounded-xl px-3 py-2 text-xs sm:text-sm"
              />
              <button
                type="button"
                onClick={() => deleteReference(idx)}
                aria-label={v.deleteBlock}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
                style={{
                  backgroundColor: 'var(--danger-bg)',
                  borderColor: 'var(--danger-border)',
                  color: 'var(--danger-text)',
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
