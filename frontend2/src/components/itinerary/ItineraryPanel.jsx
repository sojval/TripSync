import { useEffect, useState } from 'react'
import * as itineraryApi from '../../api/itinerary'
import { getErrorMessage } from '../../api/client'
import { toDateTimeLocal, toLocalDateTime } from '../../utils/datetime'
import { formatDate, formatDateTime, formatMoney } from '../../utils/format'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import EmptyState from '../ui/EmptyState'
import Input from '../ui/Input'
import Modal from '../ui/Modal'
import Spinner from '../ui/Spinner'
import Textarea from '../ui/Textarea'

const emptyActivity = {
  title: '',
  description: '',
  location: '',
  startTime: '',
  endtime: '',
  estimatedCost: '',
  displayOrder: 0,
}

export default function ItineraryPanel({ tripId, canEdit }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dayForm, setDayForm] = useState({ date: '', note: '' })
  const [activityModal, setActivityModal] = useState(null)
  const [activityForm, setActivityForm] = useState(emptyActivity)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await itineraryApi.getItineraries(tripId)
      setItems(data || [])
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load itineraries'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [tripId])

  const createDay = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await itineraryApi.createItinerary(tripId, {
        date: dayForm.date,
        note: dayForm.note.trim() || null,
      })
      setDayForm({ date: '', note: '' })
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create day'))
    }
  }

  const removeDay = async (itineraryId) => {
    if (!window.confirm('Delete this day and its activities?')) return
    try {
      await itineraryApi.deleteItinerary(tripId, itineraryId)
      await load()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const openActivityModal = (itineraryId, activity = null) => {
    if (activity) {
      setActivityForm({
        title: activity.title || '',
        description: activity.description || '',
        location: activity.location || '',
        startTime: toDateTimeLocal(activity.startTime),
        endtime: toDateTimeLocal(activity.endTime || activity.endtime),
        estimatedCost: activity.estimatedCost ?? '',
        displayOrder: activity.displayOrder ?? 0,
      })
      setActivityModal({ itineraryId, activityId: activity.id })
    } else {
      setActivityForm(emptyActivity)
      setActivityModal({ itineraryId, activityId: null })
    }
  }

  const saveActivity = async (event) => {
    event.preventDefault()
    if (!activityModal) return
    const title = activityForm.title.trim()
    const startTime = toLocalDateTime(activityForm.startTime)
    const endTimeValue = toLocalDateTime(activityForm.endtime)
    if (!title) {
      setError('Activity title is required')
      return
    }
    if (!startTime || !endTimeValue) {
      setError('Start and end times are required')
      return
    }
    if (endTimeValue < startTime) {
      setError('End time cannot be before the start time')
      return
    }

    const basePayload = {
      title,
      description: activityForm.description.trim() || null,
      location: activityForm.location.trim() || null,
      estimatedCost: activityForm.estimatedCost === '' ? 0 : Number(activityForm.estimatedCost),
      displayOrder: Number(activityForm.displayOrder || 0),
    }

    try {
      if (activityModal.activityId) {
        await itineraryApi.updateActivity(
          tripId,
          activityModal.itineraryId,
          activityModal.activityId,
          {
            ...basePayload,
            startTime,
            endTime: endTimeValue,
          },
        )
      } else {
        await itineraryApi.createActivity(
          tripId,
          activityModal.itineraryId,
          {
            ...basePayload,
            startTime,
            endtime: endTimeValue,
          },
        )
      }
      setActivityModal(null)
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save activity'))
    }
  }

  const removeActivity = async (itineraryId, activityId) => {
    if (!window.confirm('Delete this activity?')) return
    try {
      await itineraryApi.deleteActivity(tripId, itineraryId, activityId)
      await load()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  if (loading) return <Spinner label="Loading itinerary…" />

  return (
    <div className="space-y-5">
      <Alert type="error">{error}</Alert>

      {canEdit && (
        <form
          onSubmit={createDay}
          className="myview-card grid gap-3 sm:grid-cols-[1fr_2fr_auto] sm:items-end"
        >
          <Input
            label="Day"
            type="date"
            required
            value={dayForm.date}
            onChange={(event) => setDayForm((prev) => ({ ...prev, date: event.target.value }))}
          />
          <Input
            label="Note"
            maxLength={1000}
            value={dayForm.note}
            onChange={(event) => setDayForm((prev) => ({ ...prev, note: event.target.value }))}
            placeholder="Optional note for the day"
          />
          <Button type="submit">Add day</Button>
        </form>
      )}

      {items.length === 0 ? (
        <EmptyState
          title="No itinerary days yet"
          description="Add a day to start planning activities for this trip."
        />
      ) : (
        items.map((day) => (
          <section key={day.id} className="myview-card">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-ink">{formatDate(day.date)}</h3>
                <p className="mt-1 text-sm text-muted">{day.note || 'No note'}</p>
              </div>
              {canEdit && (
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => openActivityModal(day.id)}>
                    Add activity
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => removeDay(day.id)}>
                    Delete day
                  </Button>
                </div>
              )}
            </div>

            <div className="mt-4 space-y-3">
              {(day.activities || []).length === 0 && (
                <p className="text-sm text-muted">No activities scheduled.</p>
              )}
              {(day.activities || []).map((activity) => (
                <div
                  key={activity.id}
                  className="rounded-xl border border-line bg-canvas/60 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-ink">{activity.title}</p>
                      <p className="mt-1 text-sm text-muted">
                        {formatDateTime(activity.startTime)} – {formatDateTime(activity.endTime)}
                      </p>
                      {activity.location && (
                        <p className="mt-1 text-sm text-ink-soft">{activity.location}</p>
                      )}
                      {activity.description && (
                        <p className="mt-2 text-sm text-ink-soft">{activity.description}</p>
                      )}
                      <p className="mt-2 text-sm text-muted">
                        Est. {formatMoney(activity.estimatedCost)}
                      </p>
                    </div>
                    {canEdit && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openActivityModal(day.id, activity)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => removeActivity(day.id, activity.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))
      )}

      <Modal
        open={Boolean(activityModal)}
        title={activityModal?.activityId ? 'Edit activity' : 'Add activity'}
        onClose={() => setActivityModal(null)}
        wide
      >
        <form onSubmit={saveActivity} className="space-y-4">
          <Input
            label="Title"
            required
            maxLength={150}
            value={activityForm.title}
            onChange={(event) => setActivityForm((prev) => ({ ...prev, title: event.target.value }))}
          />
          <Textarea
            label="Description"
            maxLength={1000}
            value={activityForm.description}
            onChange={(event) => setActivityForm((prev) => ({ ...prev, description: event.target.value }))}
          />
          <Input
            label="Location"
            maxLength={100}
            value={activityForm.location}
            onChange={(event) => setActivityForm((prev) => ({ ...prev, location: event.target.value }))}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Start"
              type="datetime-local"
              required
              value={activityForm.startTime}
              onChange={(event) => setActivityForm((prev) => ({ ...prev, startTime: event.target.value }))}
            />
            <Input
              label="End"
              type="datetime-local"
              required
              value={activityForm.endtime}
              onChange={(event) => setActivityForm((prev) => ({ ...prev, endtime: event.target.value }))}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Estimated cost"
              type="number"
              min="0"
              step="0.01"
              value={activityForm.estimatedCost}
              onChange={(event) => setActivityForm((prev) => ({ ...prev, estimatedCost: event.target.value }))}
            />
            <Input
              label="Display order"
              type="number"
              min="0"
              value={activityForm.displayOrder}
              onChange={(event) => setActivityForm((prev) => ({ ...prev, displayOrder: event.target.value }))}
            />
          </div>
          <Button type="submit">Save activity</Button>
        </form>
      </Modal>
    </div>
  )
}
