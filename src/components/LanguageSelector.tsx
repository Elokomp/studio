import { localeIds, localePath, type Locale, type SiteCopy } from '../content/locales'

const languageNames: Record<Locale, string> = {
  en: 'English',
  nl: 'Nederlands',
  pt: 'Português',
  es: 'Español',
  it: 'Italiano',
}

export function LanguageSelector({ locale, copy }: { locale: Locale; copy: SiteCopy }) {
  const handleChange = (nextLocale: string) => {
    const selectedLocale = localeIds.find((id) => id === nextLocale)
    if (!selectedLocale) return
    const nextPath = localePath(selectedLocale, window.location.pathname)
    window.location.assign(`${nextPath}${window.location.hash}`)
  }

  return (
    <label className="language-picker">
      <span className="sr-only">{copy.languageLabel}</span>
      <select value={locale} onChange={(event) => handleChange(event.target.value)}>
        {localeIds.map((id) => <option value={id} key={id}>{languageNames[id]}</option>)}
      </select>
    </label>
  )
}
