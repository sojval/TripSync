import { useState } from 'react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Textarea from '../ui/Textarea'
import Alert from '../ui/Alert'

const empty = {
  title: '',
  destination: '',
  description: '',
  startDate: '',
  endDate: '',
}

export default function TripForm({
  initialValues,
  onSubmit,
  submitLabel = 'Save trip',
}) {
  const [form, setForm] = useState({ ...empty, ...initialValues })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const title = form.title.trim()
    const destination = form.destination.trim()
    const description = form.description.trim()
    const { startDate, endDate } = form

    if (!title) {
      setError('Trip name is required')
      return
    }
    if (!destination) {
      setError('Destination is required')
      return
    }
    if (!startDate) {
      setError('Start date is required')
      return
    }
    if (endDate && endDate < startDate) {
      setError('End date cannot be before the start date')
      return
    }

    setLoading(true)
    try {
      await onSubmit({
        title,
        destination,
        description: description || null,
        startDate,
        endDate: endDate || null,
      })
    } catch (err) {
      setError(err.message || 'Could not save trip')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Alert type="error">{error}</Alert>
      <Input
        label="Trip title"
        name="title"
        required
        maxLength={150}
        value={form.title}
        onChange={update('title')}
        placeholder="Beach week with friends"
      />
      <Input
        label="Destination"
        name="destination"
        required
        maxLength={200}
        value={form.destination}
        onChange={update('destination')}
        placeholder="Goa, India"
        list="india-destination-suggestions"
      />
      <datalist id="india-destination-suggestions">
        <option value="Goa, India" />
        <option value="Manali, Himachal Pradesh, India" />
        <option value="Jaipur, Rajasthan, India" />
        <option value="Delhi, India" />
        <option value="Lonavala, Maharashtra, India" />
        <option value="Kerala, India" />
        <option value="Mumbai, Maharashtra, India" />
        <option value="Udaipur, Rajasthan, India" />
        <option value="Rishikesh, Uttarakhand, India" />
        <option value="Kashmir, India" />
      </datalist>
      <Textarea
        label="Description"
        name="description"
        maxLength={1000}
        value={form.description || ''}
        onChange={update('description')}
        placeholder="What is this trip about?"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Start date"
          type="date"
          name="startDate"
          required
          value={form.startDate || ''}
          onChange={update('startDate')}
        />
        <Input
          label="End date"
          type="date"
          name="endDate"
          min={form.startDate || undefined}
          value={form.endDate || ''}
          onChange={update('endDate')}
        />
      </div>
      <Button type="submit" disabled={loading} className="w-full sm:w-auto">
        {loading ? 'Saving…' : submitLabel}
      </Button>
    </form>
  )
}
