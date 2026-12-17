import type { Project, ServicePackage } from './project'

export const localeIds = ['en', 'nl', 'pt', 'es', 'it'] as const
export type Locale = (typeof localeIds)[number]

export type SiteCopy = {
  brandName: string
  monogram: string
  homeLabel: string
  siteTitle: string
  siteDescription: string
  navLabel: string
  navWork: string
  navServices: string
  navAbout: string
  navContact: string
  backToWork: string
  languageLabel: string
  heroEyebrow: string
  heroTitleFirst: string
  heroTitleSecond: string
  heroDescription: string
  viewWork: string
  viewWorkLabel: string
  viewProjectLabel: string
  portfolioLabel: string
  projectsTitle: string
  servicesEyebrow: string
  servicesTitleFirst: string
  servicesTitleSecond: string
  servicesDescription: string
  scopeIncludes: string
  youReceive: string
  requestPackage: string
  requestPackageLabel: string
  pricingNote: string
  aboutEyebrow: string
  aboutTitleFirst: string
  aboutTitleSecond: string
  aboutDescription: string
  contactEyebrow: string
  contactTitleFirst: string
  contactTitleSecond: string
  email: string
  footerCopyright: string
  socialLinkedIn: string
  socialInstagram: string
  caseStudyLabel: string
  coverLabel: string
  overview: string
  client: string
  role: string
  year: string
  duration: string
  collaborators: string
  challengeEyebrow: string
  challengeTitleFirst: string
  challengeTitleSecond: string
  contextEyebrow: string
  constraintsTitleFirst: string
  constraintsTitleSecond: string
  shapedBy: string
  contribution: string
  approachEyebrow: string
  approachTitleFirst: string
  approachTitleSecond: string
  designBuildEyebrow: string
  designBuildTitleFirst: string
  designBuildTitleSecond: string
  deliverables: string
  addImage: string
  outcomeEyebrow: string
  outcomeTitleFirst: string
  outcomeTitleSecond: string
  evidence: string
  reflection: string
  nextProject: string
}

export type LocaleContent = {
  copy: SiteCopy
  projects: Project[]
  services: ServicePackage[]
}

const copyFiles = import.meta.glob<SiteCopy>('./locales/*.json', {
  eager: true,
  import: 'default',
})
const projectFiles = import.meta.glob<Project>('./projects/*/*.json', {
  eager: true,
  import: 'default',
})
const serviceFiles = import.meta.glob<ServicePackage[]>('./services/*.json', {
  eager: true,
  import: 'default',
})

function createLocaleContent(locale: Locale): LocaleContent {
  const copy = copyFiles[`./locales/${locale}.json`]
  const services = serviceFiles[`./services/${locale}.json`]
  if (!copy || !services) {
    throw new Error(`Missing locale copy or services for "${locale}"`)
  }

  const projects = Object.entries(projectFiles)
    .filter(([path]) => path.endsWith(`/${locale}.json`))
    .map(([, project]) => project)
    .sort((a, b) => a.number.localeCompare(b.number))

  return { copy, projects, services }
}

export const localeContent: Record<Locale, LocaleContent> = {
  en: createLocaleContent('en'),
  nl: createLocaleContent('nl'),
  pt: createLocaleContent('pt'),
  es: createLocaleContent('es'),
  it: createLocaleContent('it'),
}

const englishSlugs = localeContent.en.projects.map((project) => project.slug).sort()
const englishCopyKeys = Object.keys(localeContent.en.copy).sort()
const englishPackageNumbers = localeContent.en.services.map((service) => service.number).sort()
for (const locale of localeIds) {
  const localizedSlugs = localeContent[locale].projects.map((project) => project.slug).sort()
  if (localizedSlugs.join('|') !== englishSlugs.join('|')) {
    throw new Error(`Project translations are incomplete for locale "${locale}"`)
  }
  const localizedCopyKeys = Object.keys(localeContent[locale].copy).sort()
  if (localizedCopyKeys.join('|') !== englishCopyKeys.join('|')) {
    throw new Error(`Interface copy keys are incomplete for locale "${locale}"`)
  }
  const localizedPackageNumbers = localeContent[locale].services
    .map((service) => service.number)
    .sort()
  if (localizedPackageNumbers.join('|') !== englishPackageNumbers.join('|')) {
    throw new Error(`Service packages are incomplete for locale "${locale}"`)
  }
}

export function getLocaleFromPath(pathname: string): Locale {
  const segment = pathname.split('/').filter(Boolean)[0]
  return localeIds.find((locale) => locale === segment) ?? 'en'
}

export function localePath(locale: Locale, pathname: string): string {
  const segments = pathname.split('/').filter(Boolean)
  const pathWithoutLocale = localeIds.some((id) => id === segments[0])
    ? segments.slice(1)
    : segments
  const localizedPath = pathWithoutLocale.length ? `/${pathWithoutLocale.join('/')}/` : '/'
  return locale === 'en' ? localizedPath : `/${locale}${localizedPath}`
}
