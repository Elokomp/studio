import { useEffect, useState } from 'react'
import { LanguageSelector } from './components/LanguageSelector'
import { ProjectCard } from './components/ProjectCard'
import { ProjectPage } from './components/ProjectPage'
import { getLocaleFromPath, localeContent, type Locale } from './content/locales'
import type { Project } from './content/project'
import './App.css'

function App() {
  const [locale, setLocale] = useState<Locale>(() => getLocaleFromPath(window.location.pathname))
  const { copy, projects, services: packages } = localeContent[locale]
  const [activeProject, setActiveProject] = useState<Project | null>(() => {
    const slug = window.location.hash.replace('#project/', '')
    const initialLocale = getLocaleFromPath(window.location.pathname)
    return localeContent[initialLocale].projects.find((project) => project.slug === slug) ?? null
  })

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = copy.siteTitle
    const descriptionMeta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (descriptionMeta) descriptionMeta.content = copy.siteDescription
  }, [copy, locale])

  useEffect(() => {
    const syncRoute = () => {
      const currentLocale = getLocaleFromPath(window.location.pathname)
      const slug = window.location.hash.replace('#project/', '')
      setLocale(currentLocale)
      setActiveProject(localeContent[currentLocale].projects.find((project) => project.slug === slug) ?? null)
      if (window.location.hash.startsWith('#project/')) {
        window.scrollTo({ top: 0, behavior: 'instant' })
      }
    }

    window.addEventListener('hashchange', syncRoute)
    window.addEventListener('popstate', syncRoute)
    return () => {
      window.removeEventListener('hashchange', syncRoute)
      window.removeEventListener('popstate', syncRoute)
    }
  }, [])

  if (activeProject) {
    // Render the ProjectPage component when a project is active
    return <ProjectPage project={activeProject} projects={projects} copy={copy} locale={locale} />
  }

  return (
    <div className="portfolio">
      <header className="nav" aria-label={copy.navLabel}>
        <a className="brand" href={`/${locale === 'en' ? '' : `${locale}/`}`} aria-label={copy.homeLabel}>
          {copy.monogram.slice(0, 1)}<span>{copy.monogram.slice(1, 2)}</span>{copy.monogram.slice(2)}
        </a>
        <nav>
          <a href="#work">{copy.navWork}</a>
          <a href="#services">{copy.navServices}</a>
          <a href="#about">{copy.navAbout}</a>
          <a href="#contact">{copy.navContact}</a>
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

export default App
