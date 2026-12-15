import { Link } from 'react-router-dom'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="home-footer">
      <div className="footer-main">
        <div className="footer-brand"><Link to="/" className="footer-wordmark">TripSync</Link><p>Good trips begin with a plan everyone can find.</p></div>
        <div className="footer-column"><h2>EXPLORE</h2><a href="#how-it-works">How it works</a><a href="#features">Features</a><a href="#inspiration">India inspiration</a></div>
        <div className="footer-column"><h2>YOUR ACCOUNT</h2><Link to="/login">Sign in</Link><Link to="/register">Create an account</Link><Link to="/dashboard">Your trips</Link></div>
        <div className="footer-note"><p>Made for the shared plans, long journeys and “what time are we leaving?” messages.</p><Link to="/register">Start a trip <span>↗</span></Link></div>
      </div>
      <div className="footer-bottom"><span>© {CURRENT_YEAR} TripSync</span><span>Plan together. Go together.</span></div>
    </footer>
  )
}
