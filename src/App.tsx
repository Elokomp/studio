import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { LanguageSelector } from './components/LanguageSelector'
import { ProjectCard } from './components/ProjectCard'
import { ProjectPage } from './components/ProjectPage'
import { NotFound } from './components/NotFound'
import { localeIds, localeContent, type Locale } from './content/locales'
import './App.css'

type SectionHeaders = 'work' | 'services' | 'about' | 'contact'

export function Portfolio() {
  const params = useParams<{ locale?: string; projectSlug?: string }>()
  const location = useLocation()

  const locale = localeIds.includes(params.locale as Locale)
    ? params.locale as Locale
    : 'en'

  const invalidLocale = params.locale && !localeIds.includes(params.locale as Locale)
  const { copy, projects, services: packages } = localeContent[locale]
  const [activeSection, setActiveSection] = useState<SectionHeaders>('work')
  const activeProject = params.projectSlug
    ? projects.find((project) => project.slug === params.projectSlug) ?? null
    : null

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = copy.siteTitle
    const descriptionMeta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (descriptionMeta) descriptionMeta.content = copy.siteDescription
  }, [copy, locale])

  useEffect(() => {
    if (params.projectSlug) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }

    if (location.hash) {
      const id = location.hash.slice(1)
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [location.hash, params.projectSlug])

  useEffect(() => {
    if (activeProject) return

    const sections = ['work', 'services', 'about', 'contact']
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null)

    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]

      if (visible) setActiveSection(visible.target.id as SectionHeaders)
    }, { rootMargin: '-20% 0px -60% 0px', threshold: [0.1, 0.25, 0.5] })

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [activeProject])

  if (invalidLocale) return <NotFound />

  if (params.projectSlug && !activeProject) return <NotFound />

  if (activeProject) {
    // Render the ProjectPage component when a project is active
    return <ProjectPage project={activeProject} projects={projects} copy={copy} locale={locale} />
  }

  return (
    <div className="portfolio">
      <header className="nav" aria-label={copy.navLabel}>
        <Link className="brand" to={locale === 'en' ? '/' : `/${locale}/`} aria-label={copy.homeLabel}>
          {copy.monogram.slice(0, 1)}<span>{copy.monogram.slice(1, 2)}</span>{copy.monogram.slice(2)}
        </Link>
        <nav>
          {(['work', 'services', 'about', 'contact'] as SectionHeaders[]).map((section) => {
            const labels: Record<SectionHeaders, string> = {
              work: copy.navWork,
              services: copy.navServices,
              about: copy.navAbout,
              contact: copy.navContact,
            }

            return (
              <a
                key={section}
                href={`#${section}`}
                className={activeSection === section ? 'active' : undefined}
                aria-current={activeSection === section ? 'location' : undefined}
              >
                {labels[section]}
              </a>
            )
          })}
        </nav>
        <LanguageSelector locale={locale} copy={copy} />
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <p className="eyebrow">{copy.heroEyebrow}</p>
          <h1 id="hero-title">{copy.heroTitleFirst}<br /><em>{copy.heroTitleSecond}</em></h1>
          <div className="hero-footer">
            <p>{copy.heroDescription}</p>
            <a className="circle-link" href="#work" aria-label={copy.viewWorkLabel}>
              <span>{copy.viewWork}<br />{copy.navWork}</span>
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        </section>

        <section className="work" id="work" aria-labelledby="work-title">
          <div className="section-heading">
            <p>{copy.portfolioLabel}</p>
            <h2 id="work-title">{copy.projectsTitle}</h2>
          </div>
          <div className="project-grid">
            {projects.map((project) => (
              <ProjectCard key={project.slug} project={project} copy={copy} locale={locale} />
            ))}
          </div>
        </section>

        <section className="services" id="services" aria-labelledby="services-title">
          <div className="services-heading">
            <p className="eyebrow">{copy.servicesEyebrow}</p>
            <h2 id="services-title">{copy.servicesTitleFirst}<br /><em>{copy.servicesTitleSecond}</em></h2>
            <p className="services-intro">{copy.servicesDescription}</p>
          </div>
          <div className="package-list">
            {packages.map((item) => (
              <article className="package" key={item.number}>
                <div className="package-top">
                  <span>{item.number}</span>
                  <p className="timing">{item.timing}</p>
                </div>
                <h3>{item.name}</h3>
                <p className="package-description">{item.description}</p>
                <div className="package-includes">
                  <p>{copy.scopeIncludes}</p>
                  <ul>{item.scope.map((scope) => <li key={scope}>{scope}</li>)}</ul>
                </div>
                <div className="package-deliverable">
                  <p>{copy.youReceive}</p>
                  <span>{item.deliverable}</span>
                </div>
                <p className="package-price">{item.price}</p>
                <a href="#contact" aria-label={copy.requestPackageLabel.replace('{name}', item.name)}>
                  {copy.requestPackage} <span aria-hidden="true">↗</span>
                </a>
              </article>
            ))}
          </div>
          <p className="pricing-note">{copy.pricingNote}</p>
        </section>

        <section className="about" id="about" aria-labelledby="about-title">
          <p className="eyebrow">{copy.aboutEyebrow}</p>
          <div className="about-copy">
            <h2 id="about-title">{copy.aboutTitleFirst}<br /><em>{copy.aboutTitleSecond}</em></h2>
            <p>{copy.aboutDescription}</p>
          </div>
        </section>

        <section className="contact" id="contact" aria-labelledby="contact-title">
          <p className="eyebrow">{copy.contactEyebrow}</p>
          <h2 id="contact-title">{copy.contactTitleFirst}<br /><em>{copy.contactTitleSecond}</em></h2>
          <a className="mail-link" href={`mailto:${copy.email}`}>
            {copy.email} <span aria-hidden="true">↗</span>
          </a>
        </section>
      </main>

      <footer>
        <p>{copy.footerCopyright.replace('{year}', String(new Date().getFullYear()))}</p>
        <div>
          <a href="https://www.linkedin.com" target="_blank" rel="noreferrer">{copy.socialLinkedIn}</a>
          <a href="https://www.instagram.com" target="_blank" rel="noreferrer">{copy.socialInstagram}</a>
        </div>
      </footer>
    </div>
  )
}

export default Portfolio
