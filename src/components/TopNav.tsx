import { useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  Check,
  ChevronDown,
  FolderOpen,
  Globe,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react'
import type { UiDictionary } from '../i18n/dictionary'
import type { AppTheme, UiLanguage } from '../types/report'

interface TopNavProps {
  uiLang: UiLanguage
  onUiLangChange: (lang: UiLanguage) => void
  theme: AppTheme
  onToggleTheme: () => void
  savedReportsCount: number
  onOpenMyReports: () => void
  onOpenAiPrompt: () => void
  t: UiDictionary
}

const UI_LANG_OPTIONS: Array<{
  id: UiLanguage
  label: string
  shortLabel: string
  sublabel: string
  dir: 'rtl' | 'ltr'
}> = [
  {
    id: 'ar',
    label: 'العربية',
    shortLabel: 'عربي',
    sublabel: 'Arabic · RTL',
    dir: 'rtl',
  },
  {
    id: 'ku',
    label: 'کوردی',
    shortLabel: 'کوردی',
    sublabel: 'Sorani Kurdish · RTL',
    dir: 'rtl',
  },
  {
    id: 'en',
    label: 'English',
    shortLabel: 'EN',
    sublabel: 'English · LTR',
    dir: 'ltr',
  },
]

export function TopNav({
  uiLang,
  onUiLangChange,
  theme,
  onToggleTheme,
  savedReportsCount,
  onOpenMyReports,
  onOpenAiPrompt,
  t,
}: TopNavProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const activeOption =
    UI_LANG_OPTIONS.find((opt) => opt.id === uiLang) ?? UI_LANG_OPTIONS[2]

  return (
    <header
      className="no-print sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'var(--nav-bg)',
        borderColor: 'var(--card-border)',
      }}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
        {/* Brand Identity */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-md shadow-blue-600/25"
            aria-hidden="true"
          >
            <BookOpen className="h-5 w-5" strokeWidth={2.1} />
          </div>
          <div className="min-w-0">
            <h1
              className="truncate text-sm font-bold tracking-tight sm:text-base"
              style={{ color: 'var(--text-primary)' }}
            >
              {t.appName}
            </h1>
            <p
              className="hidden truncate text-xs sm:block"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.appTagline}
            </p>
          </div>
        </div>

        {/* Right Controls: My Reports, AI Prompt CTA, Theme Toggle, App Language Dropdown */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* My Reports Library Button */}
          <button
            id="nav-my-reports-btn"
            type="button"
            onClick={onOpenMyReports}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors hover:brightness-110 sm:px-3.5 sm:text-sm"
            style={{
              backgroundColor: 'var(--card-elevated)',
              borderColor: 'var(--card-border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <FolderOpen className="h-4 w-4 shrink-0 text-blue-500" />
            <span className="hidden md:inline">{t.myReportsBtn}</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600/20 px-1.5 text-[11px] font-bold text-blue-400">
              {savedReportsCount}
            </span>
          </button>

          {/* Vibrant Orange AI Prompt CTA */}
          <button
            id="nav-generate-ai-prompt-btn"
            type="button"
            onClick={onOpenAiPrompt}
            className="btn-orange-cta inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold sm:px-4 sm:text-sm"
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span className="hidden lg:inline">{t.generateAiPromptBtn}</span>
            <span className="lg:hidden">{t.generateAiPromptShort}</span>
          </button>

          {/* Sun/Moon Theme Toggle */}
          <button
            id="theme-toggle-btn"
            type="button"
            onClick={onToggleTheme}
            title={
              theme === 'dark'
                ? t.themeToggle.switchToLight
                : t.themeToggle.switchToDark
            }
            aria-label={
              theme === 'dark'
                ? t.themeToggle.switchToLight
                : t.themeToggle.switchToDark
            }
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors hover:brightness-110"
            style={{
              backgroundColor: 'var(--card-elevated)',
              borderColor: 'var(--card-border-strong)',
              color: theme === 'dark' ? '#FBBF24' : '#2563EB',
            }}
          >
            {theme === 'dark' ? (
              <Sun className="h-4.5 w-4.5" />
            ) : (
              <Moon className="h-4.5 w-4.5" />
            )}
          </button>

          {/* App Interface Language Dropdown (AR / KU / EN) */}
          <div className="relative" ref={dropdownRef}>
            <button
              id="language-dropdown-trigger"
              type="button"
              aria-haspopup="listbox"
              aria-expanded={dropdownOpen}
              aria-label={t.appLanguageLabel}
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-colors hover:brightness-110 sm:px-3 sm:text-sm"
              style={{
                backgroundColor: 'var(--card-elevated)',
                borderColor: 'var(--card-border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <Globe className="h-4 w-4 shrink-0 text-blue-500" />
              <span className="hidden sm:inline">{activeOption.label}</span>
              <span className="sm:hidden">{activeOption.shortLabel}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
                style={{ color: 'var(--text-muted)' }}
              />
            </button>

            {dropdownOpen && (
              <div
                id="language-dropdown-menu"
                role="listbox"
                aria-label={t.appLanguageLabel}
                className="absolute end-0 mt-2 w-56 overflow-hidden rounded-2xl border p-1.5 shadow-2xl"
                style={{
                  backgroundColor: 'var(--card-bg)',
                  borderColor: 'var(--card-border-strong)',
                }}
              >
                <div
                  className="px-2.5 py-1.5 text-[11px] font-bold tracking-wide uppercase"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {t.appLanguageLabel}
                </div>

                {UI_LANG_OPTIONS.map((opt) => {
                  const selected = uiLang === opt.id
                  return (
                    <button
                      key={opt.id}
                      id={`lang-option-${opt.id}`}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      dir={opt.dir}
                      onClick={() => {
                        onUiLangChange(opt.id)
                        setDropdownOpen(false)
                      }}
                      className="mt-1 flex min-h-[44px] w-full items-center justify-between rounded-xl px-3 py-2 text-start text-sm transition-colors first:mt-0"
                      style={{
                        backgroundColor: selected
                          ? 'var(--accent-blue-soft)'
                          : 'transparent',
                        color: selected
                          ? 'var(--accent-blue-text)'
                          : 'var(--text-primary)',
                      }}
                    >
                      <span className="flex flex-col">
                        <span
                          className={`text-sm font-bold ${
                            opt.id === 'en' ? 'font-ui-en' : 'font-ui-ku'
                          }`}
                        >
                          {opt.label}
                        </span>
                        <span
                          className="font-ui-en text-[11px] font-normal"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {opt.sublabel}
                        </span>
                      </span>
                      {selected && (
                        <Check className="h-4 w-4 shrink-0 text-blue-500" />
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
