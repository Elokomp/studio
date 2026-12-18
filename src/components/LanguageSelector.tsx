import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { localeIds, type Locale, type SiteCopy } from '../content/locales'

const languageNames: Record<Locale, string> = {
  en: 'English',
  nl: 'Nederlands',
  pt: 'Português',
  es: 'Español',
  it: 'Italiano',
}

export function LanguageSelector({ locale, copy }: { locale: Locale; copy: SiteCopy }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { projectSlug } = useParams<{ projectSlug?: string }>()
  const [isOpen, setIsOpen] = useState(false)
  const pickerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!pickerRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('mousedown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  const handleChange = (nextLocale: string) => {
    const selectedLocale = localeIds.find((id) => id === nextLocale)
    if (!selectedLocale) return

    const projectPath = projectSlug ? `/project/${projectSlug}` : ''
    const nextPath = selectedLocale === 'en'
      ? projectPath || '/'
      : `/${selectedLocale}${projectPath || ''}`

    navigate(`${nextPath}${location.hash}`)
    setIsOpen(false)
  }

  return (
    <div className="language-picker" ref={pickerRef}>
      <span className="sr-only">{copy.languageLabel}</span>
      <button
        type="button"
        className="language-toggle"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className="language-globe" aria-hidden="true">◎</span>
        <span>{locale.toUpperCase()}</span>
        <span className="language-chevron" aria-hidden="true">⌄</span>
      </button>

      {isOpen && (
        <div className="language-menu" role="menu" aria-label={copy.languageLabel}>
          {localeIds.map((id) => (
            <button
              type="button"
              role="menuitem"
              key={id}
              className={locale === id ? 'language-option active' : 'language-option'}
              onClick={() => handleChange(id)}
            >
              <span className="language-code">{id.toUpperCase()}</span>
              <span>{languageNames[id]}</span>
              {locale === id && <span className="language-check" aria-hidden="true">●</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
