import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight, ChevronDown, LogOut, Settings, UserRound,
} from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import NotificationBell from '../notifications/NotificationBell'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { logout, selectAuth } from '../../store/slices/authSlice'

function initialsFor(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'T'
}

export default function MyViewNavbar({
  selectedView = 'my',
  onViewChange,
}) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { name, email } = useAppSelector(selectAuth)
  const [profileOpen, setProfileOpen] = useState(false)
  const [profilePanel, setProfilePanel] = useState('')
  const profileRef = useRef(null)
  const display = name || email?.split('@')[0] || 'Traveler'

  useEffect(() => {
    const dismiss = (event) => {
      if (!profileRef.current?.contains(event.target)) {
        setProfileOpen(false)
        setProfilePanel('')
      }
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [])

  const changeView = (view) => {
    if (onViewChange) onViewChange(view)
    else navigate(view === 'admin' ? '/dashboard?view=admin' : '/dashboard')
  }

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  return (
    <header className="myview-navbar-wrap">
      <div className="myview-navbar">
        <Link to="/dashboard" className="myview-brand" aria-label="TripSync dashboard">
          TripSync
        </Link>
        <nav className="myview-nav-links" aria-label="Workspace navigation">
          <NavLink
            to="/dashboard"
            end
            className={({ isActive }) => `myview-nav-link${isActive && selectedView !== 'admin' ? ' is-active' : ''}`}
            onClick={() => changeView('my')}
          >
            MyView
          </NavLink>
          <NavLink
            to="/dashboard?view=admin"
            className={() => `myview-nav-link${selectedView === 'admin' ? ' is-active' : ''}`}
            onClick={() => changeView('admin')}
          >
            Admin View
          </NavLink>
          <NavLink
            to="/ai-trip-planner"
            className={({ isActive }) => `myview-nav-link${isActive ? ' is-active' : ''}`}
          >
            AI Trip Planner
          </NavLink>
        </nav>
        <div className="myview-nav-actions">
          <div className="myview-notification-wrap"><NotificationBell /></div>
          <div className="myview-profile" ref={profileRef}>
            <button
              type="button"
              className="myview-profile-trigger"
              aria-haspopup="true"
              aria-expanded={profileOpen}
              onClick={() => {
                setProfileOpen((open) => !open)
                setProfilePanel('')
              }}
            >
              <span className="myview-avatar">{initialsFor(display)}</span>
              <ChevronDown size={14} />
            </button>
            {profileOpen && (
              <div className="myview-profile-menu">
                {!profilePanel ? (
                  <>
                    <div className="myview-profile-summary">
                      <span className="myview-avatar">{initialsFor(display)}</span>
                      <div>
                        <b>{display}</b>
                        <span>{email || 'TripSync account'}</span>
                      </div>
                    </div>
                    <button type="button" onClick={() => setProfilePanel('profile')}><UserRound size={16} /> Profile</button>
                    <button type="button" onClick={() => setProfilePanel('settings')}><Settings size={16} /> Settings</button>
                    <button type="button" className="myview-menu-logout" onClick={handleLogout}><LogOut size={16} /> Logout</button>
                  </>
                ) : (
                  <>
                    <button type="button" className="myview-menu-back" onClick={() => setProfilePanel('')}><ArrowRight size={14} /> Back</button>
                    <b className="myview-menu-panel-title">{profilePanel === 'profile' ? 'Profile' : 'Settings'}</b>
                    <p className="myview-menu-note">
                      {profilePanel === 'profile'
                        ? `${display}${email ? ` · ${email}` : ''}`
                        : 'Account profile and preference controls are not available in this TripSync version.'}
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="myview-mobile-nav" aria-label="Mobile workspace navigation">
        <NavLink
          to="/dashboard"
          end
          className={() => `myview-nav-link${selectedView !== 'admin' ? ' is-active' : ''}`}
          onClick={() => changeView('my')}
        >
          MyView
        </NavLink>
        <NavLink
          to="/dashboard?view=admin"
          className={() => `myview-nav-link${selectedView === 'admin' ? ' is-active' : ''}`}
          onClick={() => changeView('admin')}
        >
          Admin View
        </NavLink>
        <NavLink to="/ai-trip-planner" className={({ isActive }) => `myview-nav-link${isActive ? ' is-active' : ''}`}>
          AI Trip Planner
        </NavLink>
      </div>
    </header>
  )
}
