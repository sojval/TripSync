import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout'
import Alert from '../components/ui/Alert'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  clearAuthError,
  clearRegisteredEmail,
  login,
  selectAuth,
  selectAuthLoading,
  selectIsAuthenticated,
} from '../store/slices/authSlice'

export default function LoginPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const loading = useAppSelector(selectAuthLoading)
  const { error, registeredEmail } = useAppSelector(selectAuth)
  const [form, setForm] = useState({
    email: location.state?.email || registeredEmail || '',
    password: '',
  })
  const registered = Boolean(location.state?.registered || registeredEmail)

  useEffect(() => () => {
    dispatch(clearAuthError())
    dispatch(clearRegisteredEmail())
  }, [dispatch])

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    dispatch(clearAuthError())

    const result = await dispatch(
      login({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      }),
    )

    if (login.fulfilled.match(result)) {
      const from = location.state?.from
      const redirectTo = from
        ? `${from.pathname || '/dashboard'}${from.search || ''}`
        : '/dashboard'
      navigate(redirectTo, { replace: true })
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Enter your credentials to access your account"
      footer={<>Don't have an account? <Link to="/register">Sign up</Link></>}
    >
      <form onSubmit={handleSubmit} className="auth-form">
        {registered && (
          <Alert type="success" className="auth-alert">Account created. You can log in now.</Alert>
        )}
        <Alert type="error" className="auth-alert">{error}</Alert>
        <label className="auth-field">
          <span className="auth-label">Email</span>
          <input
            className="auth-input"
            type="email"
            placeholder="name@company.com"
            required
            maxLength={100}
            autoComplete="email"
            value={form.email}
            onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
          />
        </label>
        <label className="auth-field">
          <span className="auth-label">Password</span>
          <input
            className="auth-input"
            type="password"
            placeholder="••••••••"
            required
            maxLength={72}
            autoComplete="current-password"
            value={form.password}
            onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
          />
        </label>
        <button type="submit" className="auth-submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </AuthLayout>
  )
}
