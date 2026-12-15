import { Link } from 'react-router-dom'

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <main className="auth-page">
      <section className="auth-panel" aria-labelledby="auth-title">
        <Link to="/" className="auth-brand" aria-label="TripSync home">
          TripSync
        </Link>
        <header className="auth-heading">
          <h1 id="auth-title">{title}</h1>
          <p>{subtitle}</p>
        </header>
        {children}
        <p className="auth-footer">{footer}</p>
      </section>
    </main>
  )
}
