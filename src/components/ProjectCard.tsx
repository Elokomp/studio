import type { Project } from '../content/project'
import { localePath, type Locale, type SiteCopy } from '../content/locales'

export function ProjectCard({ project, copy, locale }: { project: Project; copy: SiteCopy; locale: Locale }) {
  return (
    <article className="project">
      <a
        href={`${localePath(locale, window.location.pathname)}#project/${project.slug}`}
        aria-label={copy.viewProjectLabel.replace('{title}', project.title)}
      >
        <div className={`project-image ${project.tone}`}>
          {project.coverImage ? (
            <img
              src={project.coverImage.src}
              alt={project.coverImage.alt}
              loading="lazy"
              onError={(event) => { event.currentTarget.hidden = true }}
            />
          ) : null}
          {!project.coverImage && (
            <>
              <span className="project-number">{project.number}</span>
              <div className="shape shape-one" />
              <div className="shape shape-two" />
            </>
          )}
        </div>
        <div className="project-meta">
          <h1>{project.title}</h1>
          <p>{project.discipline}</p>
        </div>
      </a>
    </article>
  )
}
