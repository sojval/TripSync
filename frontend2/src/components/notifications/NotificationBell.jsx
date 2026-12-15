import { useEffect, useState } from 'react'
import { Bell, MapPin, CalendarDays, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import * as notificationApi from '../../api/notifications'
import { getErrorMessage } from '../../api/client'
import { formatDateTime, tripDateRange } from '../../utils/format'
import Button from '../ui/Button'

export default function NotificationBell() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [actionId, setActionId] = useState(null)

  const load = async () => {
    try {
      const data = await notificationApi.getNotifications()
      setItems(data || [])
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load notifications'))
    }
  }

  useEffect(() => {
    load()
  }, [])

  const unread = items.filter((item) => !item.read).length

  const markRead = async (id) => {
    try {
      await notificationApi.markNotificationRead(id)
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, read: true } : item)),
      )
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const respond = async (item, action) => {
    setActionId(item.id)
    setError('')
    try {
      if (action === 'accept') {
        await notificationApi.acceptInvitationFromNotification(item.id)
        setItems((prev) =>
          prev.map((row) =>
            row.id === item.id
              ? { ...row, read: true, canRespond: false, invitationStatus: 'ACCEPTED' }
              : row,
          ),
        )
        setOpen(false)
        navigate(`/trips/${item.tripId}`)
      } else {
        await notificationApi.rejectInvitationFromNotification(item.id)
        setItems((prev) =>
          prev.map((row) =>
            row.id === item.id
              ? { ...row, read: true, canRespond: false, invitationStatus: 'REJECTED' }
              : row,
          ),
        )
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update invitation'))
      load()
    } finally {
      setActionId(null)
    }
  }

  return (
    <div className="relative notification-bell">
      <button
        type="button"
        className="notification-bell-trigger"
        aria-label="Notifications"
        aria-expanded={open}
        onClick={() => {
          setOpen((value) => !value)
          if (!open) load()
        }}
      >
        <Bell size={17} aria-hidden="true" />
        {unread > 0 && <span className="notification-bell-count">{unread > 9 ? '9+' : unread}</span>}
      </button>

      {open && (
        <div className="notification-panel">
          <div className="notification-panel-head">
            <div>
              <p className="notification-panel-title">Notifications</p>
              <p className="notification-panel-subtitle">
                {unread > 0 ? `${unread} unread` : 'All caught up'}
              </p>
            </div>
            <button type="button" className="notification-panel-close" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>

          <div className="notification-panel-list">
            {error && <p className="notification-error">{error}</p>}
            {!error && items.length === 0 && (
              <div className="notification-empty">
                <Bell size={22} />
                <p>No notifications yet</p>
                <span>Trip invites and updates will show up here.</span>
              </div>
            )}

            {items.map((item) => (
              <article
                key={item.id}
                className={`notification-card${item.read ? '' : ' is-unread'}${item.canRespond ? ' is-invite' : ''}`}
              >
                <div className="notification-card-top">
                  <div>
                    <p className="notification-card-title">{item.title}</p>
                    <p className="notification-card-message">{item.message}</p>
                  </div>
                  {!item.read && !item.canRespond && (
                    <button type="button" className="notification-mark-read" onClick={() => markRead(item.id)}>
                      Mark read
                    </button>
                  )}
                </div>

                {(item.tripTitle || item.tripDestination || item.ownerName) && (
                  <div className="notification-trip-box">
                    {item.tripTitle && <p className="notification-trip-name">{item.tripTitle}</p>}
                    <div className="notification-trip-meta">
                      {item.tripDestination && (
                        <span><MapPin size={12} /> {item.tripDestination}</span>
                      )}
                      {(item.startDate || item.endDate) && (
                        <span><CalendarDays size={12} /> {tripDateRange(item.startDate, item.endDate)}</span>
                      )}
                      {item.ownerName && (
                        <span><UserRound size={12} /> {item.ownerName}</span>
                      )}
                      {item.proposedRole && <span className="notification-role">{item.proposedRole}</span>}
                    </div>
                  </div>
                )}

                {item.canRespond ? (
                  <div className="notification-actions">
                    <Button
                      type="button"
                      size="sm"
                      disabled={actionId === item.id}
                      onClick={() => respond(item, 'accept')}
                    >
                      {actionId === item.id ? 'Working…' : 'Accept invite'}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      disabled={actionId === item.id}
                      onClick={() => respond(item, 'reject')}
                    >
                      Decline
                    </Button>
                  </div>
                ) : (
                  <div className="notification-card-footer">
                    {item.invitationStatus && item.type === 'INVITATION_RECEIVED' && (
                      <span className={`notification-status is-${String(item.invitationStatus).toLowerCase()}`}>
                        {item.invitationStatus === 'ACCEPTED' && 'Accepted'}
                        {item.invitationStatus === 'REJECTED' && 'Declined'}
                        {item.invitationStatus === 'PENDING' && 'Pending'}
                        {item.invitationStatus === 'CANCELLED' && 'Cancelled'}
                      </span>
                    )}
                    {item.tripId && (item.invitationStatus === 'ACCEPTED' || item.type !== 'INVITATION_RECEIVED') && (
                      <Link
                        to={`/trips/${item.tripId}`}
                        className="notification-open-link"
                        onClick={() => setOpen(false)}
                      >
                        Open trip
                      </Link>
                    )}
                    <time>{formatDateTime(item.createdAt)}</time>
                  </div>
                )}

                {item.canRespond && (
                  <time className="notification-time">{formatDateTime(item.createdAt)}</time>
                )}
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
