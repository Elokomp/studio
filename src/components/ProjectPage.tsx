import { Link } from 'react-router-dom'
import type { Project } from '../content/project'
import { type Locale, type SiteCopy } from '../content/locales'
import { LanguageSelector } from './LanguageSelector'

export function ProjectPage({ project, projects, copy, locale }: {
  project: Project
  projects: Project[]
  copy: SiteCopy
  locale: Locale
}) {
  const currentIndex = projects.findIndex((item) => item.slug === project.slug)
  const nextProject = projects[(currentIndex + 1) % projects.length]

  return (
    <main className="project-page">
      <header className="project-page-nav">
        <Link className="brand" to={locale === 'en' ? '/' : `/${locale}/`} aria-label={copy.homeLabel}>
          {copy.monogram.slice(0, 1)}<span>{copy.monogram.slice(1, 2)}</span>{copy.monogram.slice(2)}
        </Link>
        <Link className="back-link" to={locale === 'en' ? '/#work' : `/${locale}/#work`}>{copy.backToWork}</Link>
        <LanguageSelector locale={locale} copy={copy} />
      </header>

      <section className="case-hero">
        <div>
          <p className="eyebrow">{copy.caseStudyLabel.replace('{number}', project.number)}</p>
          <h1>{project.title}</h1>
          <h1>Hi I am Elo
          </h1>
        </div>
        <p>{project.discipline}</p>
      </section>

      <section className={`case-cover ${project.tone}`} aria-label={project.coverImage?.alt ?? copy.coverLabel}>
        {project.coverImage ? (
          <img
            src={project.coverImage.src}
            alt={project.coverImage.alt}
            onError={(event) => { event.currentTarget.hidden = true }}
          />
        ) : (
          <>
            <div className="shape shape-one" />
            <div className="shape shape-two" />
          </>
        )}
      </section>

      <section className="case-overview">
        <h2>{copy.overview}</h2>
        <div>
          <p className="case-summary">{project.summary}</p>
          <dl>
            <div><dt>{copy.client}</dt><dd>{project.client}</dd></div>
            <div><dt>{copy.role}</dt><dd>{project.role}</dd></div>
            <div><dt>{copy.year}</dt><dd>{project.year}</dd></div>
            {project.duration && <div><dt>{copy.duration}</dt><dd>{project.duration}</dd></div>}
            {project.collaborators && <div><dt>{copy.collaborators}</dt><dd>{project.collaborators}</dd></div>}
          </dl>
        </div>
      </section>

      {project.challenge && (
        <section className="case-section">
          <p className="eyebrow">{copy.challengeEyebrow}</p>
          <h2>{copy.challengeTitleFirst} <em>{copy.challengeTitleSecond}</em></h2>
          <p>{project.challenge}</p>
        </section>
      )}

      {(project.constraints || project.contribution) && (
        <section className="case-constraints">
          <div>
            <p className="eyebrow">{copy.contextEyebrow}</p>
            <h2>{copy.constraintsTitleFirst}<br /><em>{copy.constraintsTitleSecond}</em></h2>
          </div>
          <div className="constraint-details">
            {project.constraints && (
              <article>
                <h3>{copy.shapedBy}</h3>
                <ul>{project.constraints.map((constraint) => <li key={constraint}>{constraint}</li>)}</ul>
              </article>
            )}
            {project.contribution && (
              <article>
                <h3>{copy.contribution}</h3>
                <p>{project.contribution}</p>
              </article>
            )}
          </div>
        </section>
      )}

      {project.process && project.process.length > 0 && (
        <section className="case-process">
          <div className="case-process-heading">
            <p className="eyebrow">{copy.approachEyebrow}</p>
            <h2>{copy.approachTitleFirst} <em>{copy.approachTitleSecond}</em></h2>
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
            <p className="eyebrow">{copy.designBuildEyebrow}</p>
            <h2>{copy.designBuildTitleFirst}<br /><em>{copy.designBuildTitleSecond}</em></h2>
          </div>
          <div>
            {project.designBuild && <p>{project.designBuild}</p>}
            {project.deliverables && (
              <>
                <h3>{copy.deliverables}</h3>
                <ul>{project.deliverables.map((deliverable) => <li key={deliverable}>{deliverable}</li>)}</ul>
              </>
            )}
          </div>
        </section>
      )}

      {project.gallery && project.gallery.length > 0 && (
        <section className="case-gallery">
          {project.gallery.map((image, index) => (
            <figure className={`gallery-item${index === 0 ? ' wide' : ''}`} key={image.src}>
              <div className={`gallery-placeholder${index === 2 ? ' blue' : ''}`}>
                <span>{copy.addImage}</span>
                <img
                  src={image.src}
                  alt={image.alt}
                  loading="lazy"
                  onError={(event) => { event.currentTarget.hidden = true }}
                />
              </div>
              {image.caption && <figcaption>{image.caption}</figcaption>}
            </figure>
          ))}
        </section>
      )}

      {project.outcome && (
        <section className="case-section outcome">
          <p className="eyebrow">{copy.outcomeEyebrow}</p>
          <h2>{copy.outcomeTitleFirst}<br /><em>{copy.outcomeTitleSecond}</em></h2>
          <p>{project.outcome}</p>
        </section>
      )}

      {project.evidence && project.evidence.length > 0 && (
        <section className="case-evidence">
          <p className="eyebrow">{copy.evidence}</p>
          <ul>{project.evidence.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      )}

      {project.reflection && (
        <section className="case-reflection">
          <p className="eyebrow">{copy.reflection}</p>
          <p>{project.reflection}</p>
        </section>
      )}

      {nextProject && (
        <section className="next-project">
          <p className="eyebrow">{copy.nextProject}</p>
          <Link to={locale === 'en' ? `/project/${nextProject.slug}` : `/${locale}/project/${nextProject.slug}`}>
            <span>{nextProject.title}</span>
            <span aria-hidden="true">↗</span>
          </Link>
        </section>
      )}
    </main>
  )
}
