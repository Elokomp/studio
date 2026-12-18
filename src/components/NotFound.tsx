import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <main className="project-page">
      <section className="case-hero">
        <h1>Page not found</h1>
        <Link to="/">Back to home</Link>
      </section>
    </main>
  )
}
