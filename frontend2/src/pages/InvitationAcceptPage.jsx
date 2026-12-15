import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import MyViewShell from '../components/layout/MyViewShell'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import * as invitationApi from '../api/invitations'
import { getErrorMessage } from '../api/client'
import { useAppSelector } from '../store/hooks'
import { selectIsAuthenticated } from '../store/slices/authSlice'

export default function InvitationAcceptPage() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const tripId = params.get('tripId')
  const token = params.get('token')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const ready = useMemo(() => Boolean(tripId && token), [tripId, token])

  if (!isAuthenticated) {
    return (
      <div className="auth-page">
        <section className="auth-panel" aria-labelledby="invite-title">
          <p className="auth-brand">TripSync</p>
          <header className="auth-heading">
            <h1 id="invite-title">Invitation waiting</h1>
            <p>Log in with the invited email address to accept or decline this trip invite.</p>
          </header>
          <div className="auth-invite-actions">
            <Link
              to="/login"
              state={{ from: { pathname: '/invitations/accept', search: `?${params.toString()}` } }}
              className="auth-submit"
            >
              Log in
            </Link>
            <Link to="/register" className="auth-secondary-link">Sign up</Link>
          </div>
        </section>
      </div>
    )
  }

  const accept = async () => {
    setLoading(true)
    setError('')
    setSuccess('')
    try {
      await invitationApi.acceptInvitation(tripId, token)
      setSuccess('Invitation accepted')
      setTimeout(() => navigate(`/trips/${tripId}`), 800)
    } catch (err) {
      setError(getErrorMessage(err, 'Could not accept invitation'))
    } finally {
      setLoading(false)
    }
  }

  const reject = async () => {
    setLoading(true)
    setError('')
    setSuccess('')
    try {
      await invitationApi.rejectInvitation(tripId, token)
      setSuccess('Invitation declined')
      setTimeout(() => navigate('/dashboard'), 800)
    } catch (err) {
      setError(getErrorMessage(err, 'Could not decline invitation'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <MyViewShell>
      <section className="myview-card myview-invite-card">
        <p className="myview-eyebrow">TRIP INVITATION</p>
        <h1>You’ve been invited</h1>
        <p>Review this invitation and choose whether to join the trip.</p>
        <div className="myview-invite-alerts">
          <Alert type="error">{error}</Alert>
          <Alert type="success">{success}</Alert>
          {!ready && (
            <Alert type="error">
              This invitation link is missing a trip id or token. Open the link from your email again.
            </Alert>
          )}
        </div>
        <div className="myview-quick-actions">
          <Button onClick={accept} disabled={!ready || loading}>
            {loading ? 'Working…' : 'Accept invite'}
          </Button>
          <Button variant="secondary" onClick={reject} disabled={!ready || loading}>
            Decline
          </Button>
          <Link to="/dashboard"><Button variant="ghost">Back to dashboard</Button></Link>
        </div>
      </section>
    </MyViewShell>
  )
}
