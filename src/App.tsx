import { useEffect, useState } from 'react'
import { en, type Project } from './i18n'
import './App.css'

const { packages, projects } = en

function ProjectPage({ project }: { project: Project }) {
  const currentIndex = projects.findIndex((item) => item.slug === project.slug)
  const nextProject = projects[(currentIndex + 1) % projects.length]

  return (
    <main className="project-page">
      <header className="project-page-nav">
        <a className="brand" href="#top" aria-label={en.brand.homeLabel}>
          {en.brand.monogram.slice(0, 1)}<span>{en.brand.monogram.slice(1, 2)}</span>{en.brand.monogram.slice(2)}
        </a>
        <a className="back-link" href="#work">{en.navigation.backToWork}</a>
      </header>

      <section className="case-hero">
        <div>
          <p className="eyebrow">{en.caseStudy.caseStudyLabel(project.number)}</p>
          <h1>{project.title}</h1>
        </div>
        <p>{project.discipline}</p>
      </section>

      <section className={`case-cover ${project.tone}`} aria-label={en.caseStudy.coverLabel}>
        <div className="shape shape-one" />
        <div className="shape shape-two" />
      </section>

      <section className="case-overview">
        <h2>{en.caseStudy.overview}</h2>
        <div>
          <p className="case-summary">{project.summary}</p>
          <dl>
            <div><dt>{en.caseStudy.client}</dt><dd>{project.client}</dd></div>
            <div><dt>{en.caseStudy.role}</dt><dd>{project.role}</dd></div>
            <div><dt>{en.caseStudy.year}</dt><dd>{project.year}</dd></div>
            {project.duration && <div><dt>{en.caseStudy.duration}</dt><dd>{project.duration}</dd></div>}
            {project.collaborators && <div><dt>{en.caseStudy.collaborators}</dt><dd>{project.collaborators}</dd></div>}
          </dl>
        </div>
      </section>

      {project.challenge && (
        <section className="case-section">
          <p className="eyebrow">{en.caseStudy.challengeEyebrow}</p>
          <h2>{en.caseStudy.challengeTitleFirst} <em>{en.caseStudy.challengeTitleSecond}</em></h2>
          <p>{project.challenge}</p>
        </section>
      )}

      {(project.constraints || project.contribution) && (
        <section className="case-constraints">
          <div>
            <p className="eyebrow">{en.caseStudy.contextEyebrow}</p>
            <h2>{en.caseStudy.constraintsTitleFirst}<br /><em>{en.caseStudy.constraintsTitleSecond}</em></h2>
          </div>
          <div className="constraint-details">
            {project.constraints && (
              <article>
                <h3>{en.caseStudy.shapedBy}</h3>
                <ul>{project.constraints.map((constraint) => <li key={constraint}>{constraint}</li>)}</ul>
              </article>
            )}
            {project.contribution && (
              <article>
                <h3>{en.caseStudy.contribution}</h3>
                <p>{project.contribution}</p>
              </article>
            )}
          </div>
        </section>
      )}

      {project.process && project.process.length > 0 && (
        <section className="case-process">
          <div className="case-process-heading">
            <p className="eyebrow">{en.caseStudy.approachEyebrow}</p>
            <h2>{en.caseStudy.approachTitleFirst} <em>{en.caseStudy.approachTitleSecond}</em></h2>
          </div>
          <div className="process-grid">
            {project.process.map((step, index) => (
              <article key={step.title}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {(project.designBuild || project.deliverables) && (
        <section className="case-build">
          <div>
            <p className="eyebrow">{en.caseStudy.designBuildEyebrow}</p>
            <h2>{en.caseStudy.designBuildTitleFirst}<br /><em>{en.caseStudy.designBuildTitleSecond}</em></h2>
          </div>
          <div>
            {project.designBuild && <p>{project.designBuild}</p>}
            {project.deliverables && (
              <>
                <h3>{en.caseStudy.deliverables}</h3>
                <ul>{project.deliverables.map((deliverable) => <li key={deliverable}>{deliverable}</li>)}</ul>
              </>
            )}
          </div>
        </section>
      )}

      {project.gallery && project.gallery.length > 0 && (
        <section className="case-gallery">
          {project.gallery.map((item, index) => (
            <figure className={`gallery-item${index === 0 ? ' wide' : ''}`} key={item}>
              <div className={`gallery-placeholder${index === 2 ? ' blue' : ''}`}><span>{en.caseStudy.addImage}</span></div>
              <figcaption>{item}</figcaption>
            </figure>
          ))}
        </section>
      )}

      {project.outcome && (
        <section className="case-section outcome">
          <p className="eyebrow">{en.caseStudy.outcomeEyebrow}</p>
          <h2>{en.caseStudy.outcomeTitleFirst}<br /><em>{en.caseStudy.outcomeTitleSecond}</em></h2>
          <p>{project.outcome}</p>
        </section>
      )}

      {project.evidence && project.evidence.length > 0 && (
        <section className="case-evidence">
          <p className="eyebrow">{en.caseStudy.evidence}</p>
          <ul>{project.evidence.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      )}

      {project.reflection && (
        <section className="case-reflection">
          <p className="eyebrow">{en.caseStudy.reflection}</p>
          <p>{project.reflection}</p>
        </section>
      )}

      <section className="next-project">
        <p className="eyebrow">{en.caseStudy.nextProject}</p>
        <a href={`#project/${nextProject.slug}`}>
          <span>{nextProject.title}</span>
          <span aria-hidden="true">↗</span>
        </a>
      </section>
    </main>
  )
}

function App() {
  const [activeProject, setActiveProject] = useState<(typeof projects)[number] | null>(() => {
    const slug = window.location.hash.replace('#project/', '')
    return projects.find((project) => project.slug === slug) ?? null
  })

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash
      const isProjectRoute = hash.startsWith('#project/')
      const slug = hash.replace('#project/', '')
      setActiveProject(projects.find((project) => project.slug === slug) ?? null)
      if (isProjectRoute) {
        window.scrollTo({ top: 0, behavior: 'instant' })
      }
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  if (activeProject) return <ProjectPage project={activeProject} />

  return (
    <div className="portfolio">
      <header className="nav" aria-label={en.navigation.primaryLabel}>
        <a className="brand" href="#top" aria-label={en.brand.homeLabel}>
          {en.brand.monogram.slice(0, 1)}<span>{en.brand.monogram.slice(1, 2)}</span>{en.brand.monogram.slice(2)}
        </a>
        <nav>
          <a href="#work">{en.navigation.work}</a>
          <a href="#services">{en.navigation.services}</a>
          <a href="#about">{en.navigation.about}</a>
          <a href="#contact">{en.navigation.contact}</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <p className="eyebrow">{en.home.heroEyebrow}</p>
          <h1 id="hero-title">{en.home.heroTitleFirst}<br /><em>{en.home.heroTitleSecond}</em></h1>
          <div className="hero-footer">
            <p>{en.home.heroDescription}</p>
            <a className="circle-link" href="#work" aria-label={en.home.viewWorkLabel}>
              <span>{en.home.viewWork}<br />{en.navigation.work}</span>
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        </section>

        <section className="work" id="work" aria-labelledby="work-title">
          <div className="section-heading">
            <p>{en.home.portfolioLabel}</p>
            <h2 id="work-title">{en.home.projectsTitle}</h2>
          </div>
          <div className="project-grid">
            {projects.map((project) => (
              <article className="project" key={project.number}>
                <a href={`#project/${project.slug}`} aria-label={en.home.viewProjectLabel(project.title)}>
                  <div className={`project-image ${project.tone}`}>
                    <span className="project-number">{project.number}</span>
                    <div className="shape shape-one" />
                    <div className="shape shape-two" />
                  </div>
                  <div className="project-meta">
                    <h3>{project.title}</h3>
                    <p>{project.discipline}</p>
                  </div>
                </a>
              </article>
            ))}
          </div>
        </section>

        <section className="services" id="services" aria-labelledby="services-title">
          <div className="services-heading">
            <p className="eyebrow">{en.home.servicesEyebrow}</p>
            <h2 id="services-title">{en.home.servicesTitleFirst}<br /><em>{en.home.servicesTitleSecond}</em></h2>
            <p className="services-intro">{en.home.servicesDescription}</p>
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
                  <p>{en.home.scopeIncludes}</p>
                  <ul>
                    {item.scope.map((scope) => <li key={scope}>{scope}</li>)}
                  </ul>
                </div>
                <div className="package-deliverable">
                  <p>{en.home.youReceive}</p>
                  <span>{item.deliverable}</span>
                </div>
                <p className="package-price">{item.price}</p>
                <a href="#contact" aria-label={en.home.requestPackageLabel(item.name)}>{en.home.requestPackage} <span aria-hidden="true">↗</span></a>
              </article>
            ))}
          </div>
          <p className="pricing-note">{en.home.pricingNote}</p>
        </section>

        <section className="about" id="about" aria-labelledby="about-title">
          <p className="eyebrow">{en.home.aboutEyebrow}</p>
          <div className="about-copy">
            <h2 id="about-title">{en.home.aboutTitleFirst}<br /><em>{en.home.aboutTitleSecond}</em></h2>
            <p>{en.home.aboutDescription}</p>
          </div>
        </section>

        <section className="contact" id="contact" aria-labelledby="contact-title">
          <p className="eyebrow">{en.home.contactEyebrow}</p>
          <h2 id="contact-title">{en.home.contactTitleFirst}<br /><em>{en.home.contactTitleSecond}</em></h2>
          <a className="mail-link" href={`mailto:${en.home.email}`}>{en.home.email} <span aria-hidden="true">↗</span></a>
        </section>
      </main>

      <footer>
        <p>{en.home.footerCopyright(new Date().getFullYear())}</p>
        <div>
          <a href="https://www.linkedin.com" target="_blank" rel="noreferrer">{en.home.socialLinkedIn}</a>
          <a href="https://www.instagram.com" target="_blank" rel="noreferrer">{en.home.socialInstagram}</a>
        </div>
      </footer>
    </div>
  )
}

export default App
