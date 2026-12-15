import { Link, NavLink } from 'react-router-dom'
import Button from '../ui/Button'
import NotificationBell from '../notifications/NotificationBell'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import {
  logout,
  selectAuth,
  selectIsAuthenticated,
} from '../../store/slices/authSlice'

export default function Navbar({ variant = 'marketing' }) {
  const dispatch = useAppDispatch()
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const { name, email } = useAppSelector(selectAuth)
  const display = name || email?.split('@')[0] || 'Account'

  return (
    <header className={`sticky top-0 z-40 ${variant === 'marketing' ? 'marketing-navbar' : 'border-b border-[#efedf4] bg-[#f7f6fc]/90 backdrop-blur'}`}>
      <div className={`mx-auto flex h-[72px] max-w-[1240px] items-center justify-between px-5 sm:px-8 ${variant === 'marketing' ? 'marketing-nav-inner' : ''}`}>
        <Link to={isAuthenticated ? '/dashboard' : '/'} className="text-lg font-extrabold tracking-tight text-[#15151a]">
          TripSync
        </Link>

        {variant === 'marketing' && (
          <nav aria-label="Main navigation" className="hidden items-center gap-8 text-sm text-[#6b6b75] md:flex">
            <a href="#how-it-works" className="hover:text-[#111]">How it works</a>
            <a href="#features" className="hover:text-[#111]">What’s inside</a>
          </nav>
        )}

        <div className="flex items-center gap-2 sm:gap-3">
          {isAuthenticated ? (
            <>
              {variant === 'app' && <NotificationBell />}
              <NavLink
                to="/dashboard"
                className="hidden text-sm font-semibold text-[#6b6b75] hover:text-[#111] sm:inline"
              >
                {display}
              </NavLink>
              <Button variant="secondary" size="sm" onClick={() => dispatch(logout())}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">Sign in</Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Get started</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
