import { useState } from 'react'
import * as invitationApi from '../../api/invitations'
import { getErrorMessage } from '../../api/client'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Select from '../ui/Select'

export default function InviteForm({ tripId, onInvited }) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('EDITOR')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [inviteUrl, setInviteUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setInviteUrl('')
    setCopied(false)
    setLoading(true)
    try {
      const inviteEmail = email.trim().toLowerCase()
      const result = await invitationApi.inviteMember(tripId, { email: inviteEmail, role })
      const link = result?.inviteUrl || ''
      setInviteUrl(link)
      setSuccess(
        result?.message
          || (result?.emailSent
            ? `Invitation emailed to ${inviteEmail}`
            : `Invitation created for ${inviteEmail}.`),
      )
      setEmail('')
      onInvited?.()
    } catch (err) {
      setError(getErrorMessage(err, 'Could not send invitation'))
    } finally {
      setLoading(false)
    }
  }

  const copyLink = async () => {
    if (!inviteUrl) return
    try {
      await navigator.clipboard.writeText(inviteUrl)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="myview-card space-y-4">
      <div>
        <h3 className="font-semibold text-ink">Invite a member</h3>
        <p className="mt-1 text-sm text-muted">
          Existing TripSync users get an in-app notification. New users get an email invite link.
        </p>
      </div>
      <Alert type="error">{error}</Alert>
      <Alert type="success">{success}</Alert>
      {inviteUrl ? (
        <div className="space-y-2 rounded-xl border border-[#e8e7ee] bg-[#f8fafc] p-3">
          <p className="text-xs font-semibold text-[#4a4a55]">Invite link</p>
          <p className="break-all text-xs text-[#60606c]">{inviteUrl}</p>
          <Button type="button" variant="secondary" onClick={copyLink}>
            {copied ? 'Copied' : 'Copy link'}
          </Button>
        </div>
      ) : null}
      <Input
        label="Email"
        type="email"
        required
        maxLength={150}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="friend@email.com"
      />
      <Select
        label="Role"
        value={role}
        onChange={(event) => setRole(event.target.value)}
      >
        <option value="EDITOR">Editor</option>
        <option value="VIEWER">Viewer</option>
      </Select>
      <Button type="submit" disabled={loading}>
        {loading ? 'Sending…' : 'Send invite'}
      </Button>
    </form>
  )
}
