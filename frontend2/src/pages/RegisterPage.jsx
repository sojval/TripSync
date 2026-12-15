import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout'
import Alert from '../components/ui/Alert'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  clearAuthError,
  register,
  selectAuth,
  selectAuthLoading,
  selectIsAuthenticated,
} from '../store/slices/authSlice'

export default function RegisterPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const loading = useAppSelector(selectAuthLoading)
  const { error } = useAppSelector(selectAuth)
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [localError, setLocalError] = useState('')

  useEffect(() => () => {
    dispatch(clearAuthError())
  }, [dispatch])

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLocalError('')
    dispatch(clearAuthError())

    const fullName = form.fullName.trim()
    const email = form.email.trim().toLowerCase()
    const password = form.password

    if (!fullName) {
      setLocalError('Full name is required')
      return
    }
    if (!email) {
      setLocalError('Email is required')
      return
    }
    if (password.length < 8) {
      setLocalError('Password must be at least 8 characters')
      return
    }
    if (password !== form.confirmPassword) {
      setLocalError('Passwords do not match')
      return
    }

    const result = await dispatch(register({ fullName, email, password }))
    if (register.fulfilled.match(result)) {
      navigate('/login', {
        replace: true,
        state: {
          registered: true,
          email,
        },
      })
    }
  }

  return (
    <AuthLayout
      title="Create account"
      subtitle="Enter your details to create your account"
      footer={<>Already have an account? <Link to="/login">Sign in</Link></>}
    >
      <form onSubmit={handleSubmit} className="auth-form auth-register-form">
        <Alert type="error" className="auth-alert">{localError || error}</Alert>
        <label className="auth-field">
          <span className="auth-label">Full name</span>
          <input
            className="auth-input"
            name="fullName"
            placeholder="Your name"
            required
            maxLength={100}
            autoComplete="name"
            value={form.fullName}
            onChange={(event) => setForm((prev) => ({ ...prev, fullName: event.target.value }))}
          />
        </label>
        <label className="auth-field">
          <span className="auth-label">Email</span>
          <input
            className="auth-input"
            name="email"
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
            name="password"
            type="password"
            placeholder="At least 8 characters"
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            value={form.password}
            onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
          />
        </label>
        <label className="auth-field">
          <span className="auth-label">Confirm password</span>
          <input
            className="auth-input"
            name="confirmPassword"
            type="password"
            placeholder="Re-enter your password"
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(event) => setForm((prev) => ({ ...prev, confirmPassword: event.target.value }))}
          />
        </label>
        <p className="auth-hint">Use at least 8 characters.</p>
        <button type="submit" className="auth-submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  )
}
