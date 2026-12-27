import { asset } from '../lib/asset.js'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { MenuIcon, CloseIcon } from './Icons.jsx'
import { useAuth } from '../lib/auth.jsx'
import { onWaking } from '../lib/api.js'

const NAV = [
  { to: '/', label: 'Search', end: true },
  { to: '/how-it-works', label: 'How it works' },
  { to: '/help', label: 'Help' },
  { to: '/trips', label: 'My trips' },
]

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { user } = useAuth() || {}
  const [waking, setWaking] = useState(false)
  useEffect(() => { onWaking(setWaking); return () => onWaking(null) }, [])
  useEffect(() => { setOpen(false) }, [pathname])

  return (
    <>
      <ScrollToTop />
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      <header className="site-header">
        <div className="container header-row">
          <Link to="/" className="logo-link" aria-label="Triprite home"><img src={asset('images/logo.png')} alt="Triprite" width="112" height="30" /></Link>
          <nav className="nav" aria-label="Main">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className="nav-link">{n.label}</NavLink>
            ))}
          </nav>
          <div className="nav-actions">
            {user ? <Link to="/account" className="btn btn-small">{user.name ? user.name.split(' ')[0] : 'Account'}</Link> : <Link to="/account/sign-in" className="btn btn-small">Sign in</Link>}
            <button className="menu-btn" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
        <nav id="mobile-menu" className={`mobile-menu${open ? ' open' : ''}`} aria-label="Mobile">
          {NAV.map((n) => <Link key={n.to} to={n.to}>{n.label}</Link>)}
          {user ? <Link to="/account" className="btn">Account</Link> : <Link to="/account/sign-in" className="btn">Sign in</Link>}
        </nav>
        {waking && <div className="waking" role="status">Waking up our servers. This can take up to a minute the first time. Thanks for waiting...</div>}
      </header>

      <main id="main" tabIndex="-1"><Outlet /></main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <img src={asset('images/logo-white.png')} alt="Triprite" width="112" height="30" />
              <p className="footer-blurb">Find your next great fare. Search. Book. Go.</p>
            </div>
            <div>
              <h4>Triprite</h4>
              <ul>
                <li><Link to="/">Search flights</Link></li>
                <li><Link to="/how-it-works">How it works</Link></li>
                <li><Link to="/about">About</Link></li>
              </ul>
            </div>
            <div>
              <h4>Help</h4>
              <ul>
                <li><Link to="/help">Help and FAQ</Link></li>
                <li><Link to="/contact">Contact us</Link></li>
                <li><Link to="/trips">My trips</Link></li>
              </ul>
            </div>
            <div>
              <h4>Legal</h4>
              <ul>
                <li><Link to="/terms">Terms of use</Link></li>
                <li><Link to="/privacy">Privacy policy</Link></li>
                <li><Link to="/refunds">Refunds and cancellations</Link></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <span>&copy; {new Date().getFullYear()} Triprite. All rights reserved.</span>
            <span>Triprite is not an airline. Flights are operated by the airlines shown at booking.</span>
          </div>
        </div>
      </footer>
    </>
  )
}
