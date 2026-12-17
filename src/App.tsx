import { useEffect, useState } from 'react'
import './App.css'

const packages = [
  {
    number: '01',
    name: 'UX/UI Crit',
    timing: '60–90 min · 1 session',
    price: 'From €[price]',
    description: 'A live walkthrough of one user flow or interface, with direct feedback on usability, visual hierarchy and next steps.',
    scope: ['1 user flow or screen', 'Live 60–90 minute call', 'Up to 5 supplied screens'],
    deliverable: 'Recorded call and 1-page summary',
  },
  {
    number: '02',
    name: 'UX/UI Review',
    timing: '5 working days',
    price: 'From €[price]',
    description: 'A structured review of a defined product area, combining usability, interface and visual-design feedback with practical recommendations.',
    scope: ['1 product area', 'Up to 10 key screens', '1 written findings deck', '1 team alignment call'],
    deliverable: 'Annotated screens and prioritized findings',
  },
  {
    number: '03',
    name: 'Design + Build',
    timing: 'Scoped per project',
    price: 'Custom quote',
    description: 'A focused product project from idea to working prototype, pairing UI design with AI-assisted prototyping and front-end development.',
    scope: ['One agreed feature or small site', 'Design direction and UI', 'AI-assisted prototype where useful', 'Front-end build and responsive pass', 'Up to 2 review rounds'],
    deliverable: 'Working prototype or agreed front-end pages',
  },
]

type Project = {
  slug: string
  number: string
  title: string
  discipline: string
  tone: string
  year: string
  role: string
  client: string
  summary: string
  duration?: string
  collaborators?: string
  challenge?: string
  constraints?: string[]
  contribution?: string
  process?: { title: string; description: string }[]
  designBuild?: string
  deliverables?: string[]
  outcome?: string
  evidence?: string[]
  reflection?: string
  gallery?: string[]
}

const projects: Project[] = [
  {
    slug: 'project-one',
    number: '01',
    title: 'Project title',
    discipline: 'Brand identity · Digital',
    tone: 'peach',
    year: '2026',
    role: 'Design & direction',
    client: 'Project client',
    summary: 'A short, clear introduction to what this project set out to change—and why it mattered.',
    duration: 'Add project duration',
    collaborators: 'Add collaborators or note that you worked independently',
    challenge: 'Describe the user or business problem, who it affected, and why it mattered.',
    constraints: ['Add the timeline, technical, content, or business constraints that shaped the work.'],
    contribution: 'State what you personally owned, what you contributed, and what was handled by others.',
    process: [
      { title: 'Understand', description: 'Add the research, audit, or conversations that helped define the problem.' },
      { title: 'Explore', description: 'Add the key concepts, experiments, and decisions that shaped the direction.' },
      { title: 'Make', description: 'Add how the chosen direction was designed, tested, and delivered.' },
    ],
    designBuild: 'Explain the relevant UX, UI, prototyping, AI-assisted exploration, or front-end work. Remove anything that did not apply.',
    deliverables: ['Add the final deliverables, such as a prototype, design system, or shipped interface.'],
    outcome: 'Describe what changed or shipped. Keep this factual and distinguish completed outcomes from proposed next steps.',
    evidence: ['Add a verified metric, user or stakeholder feedback, or a concrete launch detail. Remove this item if no evidence is available.'],
    reflection: 'Add one useful learning or what you would explore next.',
    gallery: ['Add hero image / key screen', 'Add flow or prototype detail', 'Add implementation detail'],
  },
  {
    slug: 'project-two',
    number: '02',
    title: 'Project title',
    discipline: 'Art direction · Editorial',
    tone: 'blue',
    year: '2026',
    role: 'Art direction',
    client: 'Project client',
    summary: 'A short, clear introduction to the idea, audience and creative ambition behind this project.',
    duration: 'Add project duration',
    collaborators: 'Add collaborators or note that you worked independently',
    challenge: 'Describe the user or business problem, who it affected, and why it mattered.',
    constraints: ['Add the timeline, technical, content, or business constraints that shaped the work.'],
    contribution: 'State what you personally owned, what you contributed, and what was handled by others.',
    process: [
      { title: 'Understand', description: 'Add the research, audit, or conversations that helped define the problem.' },
      { title: 'Explore', description: 'Add the key concepts, experiments, and decisions that shaped the direction.' },
      { title: 'Make', description: 'Add how the chosen direction was designed, tested, and delivered.' },
    ],
    designBuild: 'Explain the relevant UX, UI, prototyping, AI-assisted exploration, or front-end work. Remove anything that did not apply.',
    deliverables: ['Add the final deliverables, such as a prototype, design system, or shipped interface.'],
    outcome: 'Describe what changed or shipped. Keep this factual and distinguish completed outcomes from proposed next steps.',
    evidence: ['Add a verified metric, user or stakeholder feedback, or a concrete launch detail. Remove this item if no evidence is available.'],
    reflection: 'Add one useful learning or what you would explore next.',
    gallery: ['Add hero image / key screen', 'Add flow or prototype detail', 'Add implementation detail'],
  },
  {
    slug: 'project-three',
    number: '03',
    title: 'Project title',
    discipline: 'Web experience · Strategy',
    tone: 'yellow',
    year: '2026',
    role: 'UX & front-end',
    client: 'Project client',
    summary: 'A short, clear introduction to the problem, experience and result delivered for this project.',
    duration: 'Add project duration',
    collaborators: 'Add collaborators or note that you worked independently',
    challenge: 'Describe the user or business problem, who it affected, and why it mattered.',
    constraints: ['Add the timeline, technical, content, or business constraints that shaped the work.'],
    contribution: 'State what you personally owned, what you contributed, and what was handled by others.',
    process: [
      { title: 'Understand', description: 'Add the research, audit, or conversations that helped define the problem.' },
      { title: 'Explore', description: 'Add the key concepts, experiments, and decisions that shaped the direction.' },
      { title: 'Make', description: 'Add how the chosen direction was designed, tested, and delivered.' },
    ],
    designBuild: 'Explain the relevant UX, UI, prototyping, AI-assisted exploration, or front-end work. Remove anything that did not apply.',
    deliverables: ['Add the final deliverables, such as a prototype, design system, or shipped interface.'],
    outcome: 'Describe what changed or shipped. Keep this factual and distinguish completed outcomes from proposed next steps.',
    evidence: ['Add a verified metric, user or stakeholder feedback, or a concrete launch detail. Remove this item if no evidence is available.'],
    reflection: 'Add one useful learning or what you would explore next.',
    gallery: ['Add hero image / key screen', 'Add flow or prototype detail', 'Add implementation detail'],
  },
]

function ProjectPage({ project }: { project: Project }) {
  const currentIndex = projects.findIndex((item) => item.slug === project.slug)
  const nextProject = projects[(currentIndex + 1) % projects.length]

  return (
    <main className="project-page">
      <header className="project-page-nav">
        <a className="brand" href="#top" aria-label="DeCode Studio — home">D<span>:</span>C</a>
        <a className="back-link" href="#work">← Back to work</a>
      </header>

      <section className="case-hero">
        <div>
          <p className="eyebrow">Case study · {project.number}</p>
          <h1>{project.title}</h1>
        </div>
        <p>{project.discipline}</p>
      </section>

      <section className={`case-cover ${project.tone}`} aria-label="Project visual placeholder">
        <div className="shape shape-one" />
        <div className="shape shape-two" />
      </section>

      <section className="case-overview">
        <h2>Overview</h2>
        <div>
          <p className="case-summary">{project.summary}</p>
          <dl>
            <div><dt>Client</dt><dd>{project.client}</dd></div>
            <div><dt>Role</dt><dd>{project.role}</dd></div>
            <div><dt>Year</dt><dd>{project.year}</dd></div>
            {project.duration && <div><dt>Duration</dt><dd>{project.duration}</dd></div>}
            {project.collaborators && <div><dt>Collaborators</dt><dd>{project.collaborators}</dd></div>}
          </dl>
        </div>
      </section>

      {project.challenge && (
        <section className="case-section">
          <p className="eyebrow">01 · The challenge</p>
          <h2>What needed to <em>change?</em></h2>
          <p>{project.challenge}</p>
        </section>
      )}

      {(project.constraints || project.contribution) && (
        <section className="case-constraints">
          <div>
            <p className="eyebrow">Project context</p>
            <h2>Constraints<br /><em>and ownership.</em></h2>
          </div>
          <div className="constraint-details">
            {project.constraints && (
              <article>
                <h3>What shaped the work</h3>
                <ul>{project.constraints.map((constraint) => <li key={constraint}>{constraint}</li>)}</ul>
              </article>
            )}
            {project.contribution && (
              <article>
                <h3>My contribution</h3>
                <p>{project.contribution}</p>
              </article>
            )}
          </div>
        </section>
      )}

      {project.process && project.process.length > 0 && (
        <section className="case-process">
          <div className="case-process-heading">
            <p className="eyebrow">02 · The approach</p>
            <h2>How the work <em>took shape.</em></h2>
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
            <p className="eyebrow">03 · Design & build</p>
            <h2>From idea to<br /><em>interface.</em></h2>
          </div>
          <div>
            {project.designBuild && <p>{project.designBuild}</p>}
            {project.deliverables && (
              <>
                <h3>Deliverables</h3>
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
              <div className={`gallery-placeholder${index === 2 ? ' blue' : ''}`}><span>Add image</span></div>
              <figcaption>{item}</figcaption>
            </figure>
          ))}
        </section>
      )}

      {project.outcome && (
        <section className="case-section outcome">
          <p className="eyebrow">04 · The outcome</p>
          <h2>What changed<br /><em>because of the work?</em></h2>
          <p>{project.outcome}</p>
        </section>
      )}

      {project.evidence && project.evidence.length > 0 && (
        <section className="case-evidence">
          <p className="eyebrow">Evidence</p>
          <ul>{project.evidence.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      )}

      {project.reflection && (
        <section className="case-reflection">
          <p className="eyebrow">A note on the process</p>
          <p>{project.reflection}</p>
        </section>
      )}

      <section className="next-project">
        <p className="eyebrow">Next project</p>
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
      <header className="nav" aria-label="Primary navigation">
        <a className="brand" href="#top" aria-label="DeCode Studio — home">D<span>:</span>C</a>
        <nav>
          <a href="#work">Work</a>
        <a href="#services">Services</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <p className="eyebrow">DeCode Studio · UX, UI & front-end development</p>
          <h1 id="hero-title">Design in.<br /><em>Code out.</em></h1>
          <div className="hero-footer">
            <p>I design clearer digital experiences, prototype ideas quickly and build them into working front ends.</p>
            <a className="circle-link" href="#work" aria-label="View selected work">
              <span>View<br />work</span>
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        </section>

        <section className="work" id="work" aria-labelledby="work-title">
          <div className="section-heading">
            <p>Portfolio · For hiring teams</p>
            <h2 id="work-title">Selected projects</h2>
          </div>
          <div className="project-grid">
            {projects.map((project) => (
              <article className="project" key={project.number}>
                <a href={`#project/${project.slug}`} aria-label={`View ${project.title} case study`}>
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
            <p className="eyebrow">Studio services · For clients</p>
            <h2 id="services-title">A clear scope.<br /><em>A useful result.</em></h2>
            <p className="services-intro">From a focused UX/UI review to a designed, AI-prototyped and front-end-built project. Scope, timing and outputs are agreed before work begins.</p>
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
                  <p>Scope includes</p>
                  <ul>
                    {item.scope.map((scope) => <li key={scope}>{scope}</li>)}
                  </ul>
                </div>
                <div className="package-deliverable">
                  <p>You receive</p>
                  <span>{item.deliverable}</span>
                </div>
                <p className="package-price">{item.price}</p>
                <a href="#contact" aria-label={`Ask about ${item.name}`}>Request this package <span aria-hidden="true">↗</span></a>
              </article>
            ))}
          </div>
          <p className="pricing-note">Replace the bracketed amounts before publishing. Final fees depend on the agreed scope; taxes and third-party costs are confirmed in the proposal.</p>
        </section>

        <section className="about" id="about" aria-labelledby="about-title">
          <p className="eyebrow">About DeCode</p>
          <div className="about-copy">
            <h2 id="about-title">A designer who<br /><em>speaks code.</em></h2>
            <p>I’m Eloisa: a product designer and front-end developer turning complex problems into clear, characterful digital experiences. I work across UX, UI, AI-assisted prototyping and front-end development—bringing ideas from first sketch to working interface.</p>
          </div>
        </section>

        <section className="contact" id="contact" aria-labelledby="contact-title">
          <p className="eyebrow">New projects & collaborations</p>
          <h2 id="contact-title">Let’s make<br /><em>something good.</em></h2>
          <a className="mail-link" href="mailto:hello@example.com">hello@example.com <span aria-hidden="true">↗</span></a>
        </section>
      </main>

      <footer>
        <p>© {new Date().getFullYear()} DeCode Studio · Eloisa Kompier</p>
        <div>
          <a href="https://www.linkedin.com" target="_blank" rel="noreferrer">LinkedIn</a>
          <a href="https://www.instagram.com" target="_blank" rel="noreferrer">Instagram</a>
        </div>
      </footer>
    </div>
  )
}

export default App
