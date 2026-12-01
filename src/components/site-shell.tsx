import '../shell.css'
import { Link } from '@tanstack/react-router'
import { Asterisk, Menu, X } from 'lucide-react'
import { useState } from 'react'

export function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="portfolio-mast">
      <div className="site-header page-width">
        <Link
          to="/"
          className="wordmark"
          aria-label="Adam Spice home"
          onClick={() => setOpen(false)}
        >
          spicey
          <span className="wordmark-star">
            <Asterisk strokeWidth={2.7} />
          </span>
        </Link>
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="main-navigation"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          id="main-navigation"
          className={`main-nav ${open ? 'is-open' : ''}`}
          aria-label="Main navigation"
        >
          <Link
            to="/"
            hash="projects"
            activeOptions={{ includeHash: true }}
            onClick={() => setOpen(false)}
          >
            Work
          </Link>
          <Link
            to="/"
            hash="about"
            activeOptions={{ includeHash: true }}
            onClick={() => setOpen(false)}
          >
            About
          </Link>
          <Link
            to="/blog"
            onClick={() => setOpen(false)}
            activeProps={{ className: 'active' }}
          >
            Stories
          </Link>
          <Link
            to="/"
            hash="contact"
            activeOptions={{ includeHash: true }}
            className="nav-contact"
            onClick={() => setOpen(false)}
          >
            Say hello
          </Link>
        </nav>
      </div>
    </header>
  )
}
export function Footer() {
  return (
    <footer className="portfolio-colophon">
      <div className="page-width site-footer">
        <div className="colophon-signature">
          <Link to="/" className="wordmark" aria-label="Adam Spice home">
            spicey
            <Asterisk aria-hidden="true" />
          </Link>
          <p>Made with curiosity &amp; a little spice.</p>
        </div>
        <div className="colophon-links">
          <Link to="/admin" className="text-link">
            Story studio
          </Link>
          <a href="#top" className="text-link">
            Back to top
          </a>
        </div>
      </div>
    </footer>
  )
}
export function NotFound() {
  return (
    <main id="main-content" className="page-width error-page">
      <h1 className="section-title">Nothing plugged in here.</h1>
      <p className="mt-6 mb-8">
        404. That page doesn’t exist, or the story hasn’t been published yet.
      </p>
      <Link to="/" className="button button-primary">
        Back home
      </Link>
    </main>
  )
}
