import { useState } from 'react'
import * as tripApi from '../../api/trips'
import { getErrorMessage } from '../../api/client'
import { formatDateTime } from '../../utils/format'
import Alert from '../ui/Alert'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import Select from '../ui/Select'

const initialsFor = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'T'

export default function MemberList({
  tripId,
  members,
  canManage,
  onChanged,
}) {
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  const updateRole = async (userId, role) => {
    setBusyId(userId)
    setError('')
    try {
      await tripApi.updateMemberRole(tripId, userId, role)
      onChanged?.()
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update role'))
    } finally {
      setBusyId(null)
    }
  }

  const remove = async (userId) => {
    if (!window.confirm('Remove this member from the trip?')) return
    setBusyId(userId)
    setError('')
    try {
      await tripApi.removeMember(tripId, userId)
      onChanged?.()
    } catch (err) {
      setError(getErrorMessage(err, 'Could not remove member'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-3">
      <Alert type="error">{error}</Alert>
      {members.map((member) => (
        <div
          key={member.userId}
          className="myview-list-row flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="member-profile-row">
            <span className="member-avatar" aria-hidden="true">{initialsFor(member.fullName)}</span>
            <div>
              <p className="font-medium text-ink">{member.fullName}</p>
              <p className="text-sm text-muted">{member.email}</p>
              <p className="mt-1 text-xs text-muted">
                Joined {formatDateTime(member.joinedAt)}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {canManage && member.role !== 'OWNER' ? (
              <>
                <Select
                  value={member.role}
                  disabled={busyId === member.userId}
                  onChange={(event) => updateRole(member.userId, event.target.value)}
                  className="min-w-32"
                >
                  <option value="EDITOR">EDITOR</option>
                  <option value="VIEWER">VIEWER</option>
                </Select>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={busyId === member.userId}
                  onClick={() => remove(member.userId)}
                >
                  Remove
                </Button>
              </>
            ) : (
              <Badge tone={member.role === 'OWNER' ? 'teal' : 'sand'}>
                {member.role}
              </Badge>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
