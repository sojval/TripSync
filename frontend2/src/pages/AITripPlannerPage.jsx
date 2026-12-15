import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  History as HistoryIcon,
  Lightbulb,
  LoaderCircle,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react'
import MyViewShell from '../components/layout/MyViewShell'
import Alert from '../components/ui/Alert'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Textarea from '../components/ui/Textarea'
import { planAITrip } from '../api/aiTripPlanner'
import { getErrorMessage } from '../api/client'

const HISTORY_KEY = 'tripsync-ai-trip-history'

function readHistory() {
  try {
    const items = JSON.parse(window.localStorage.getItem(HISTORY_KEY) || '[]')
    return Array.isArray(items)
      ? items.filter((item) => item?.id && item.request?.destination && item.result)
      : []
  } catch {
    return []
  }
}

function writeHistory(items) {
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(items))
    return true
  } catch {
    return false
  }
}

function formatMoney(value) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(value) || 0)
}

function PlanResults({ result }) {
  const { request, research, budget, itinerary, review } = result
  return (
    <section className="ai-plan-results" aria-live="polite">
      <div className="ai-result-heading">
        <div>
          <span className="ai-result-kicker"><Sparkles size={14} /> YOUR TRIP PLAN</span>
          <h2>{request.destination}</h2>
          <p>{request.numberOfDays} days · {formatMoney(request.budget)} budget</p>
        </div>
        <span className={`ai-status-chip ${result.status === 'COMPLETED' ? 'is-complete' : 'is-review'}`}>
          <Check size={13} /> {result.status === 'COMPLETED' ? 'Ready to explore' : String(result.status || '').replaceAll('_', ' ').toLowerCase()}
        </span>
      </div>
      {review?.summary && <p className="ai-review-summary">{review.summary}</p>}
      <div className="ai-budget-strip">
        <b>{formatMoney(budget?.totalCost)}</b><span>estimated total</span>
        <span>Accommodation {formatMoney(budget?.accommodationCost)}</span>
        <span>Transport {formatMoney(budget?.transportCost)}</span>
        <span>Food {formatMoney(budget?.foodCost)}</span>
      </div>
      {itinerary?.days?.length > 0 && (
        <div className="ai-days-list">
          <h3>Your itinerary</h3>
          {itinerary.days.map((day) => (
            <article key={day.day} className="ai-day-card">
              <span className="ai-day-number">DAY {String(day.day).padStart(2, '0')}</span>
              <div>
                <b>Morning</b><p>{day.morning}</p>
                <b>Afternoon</b><p>{day.afternoon}</p>
                <b>Evening</b><p>{day.evening}</p>
              </div>
              <span className="ai-day-cost">{formatMoney(day.estimatedCost)}</span>
            </article>
          ))}
        </div>
      )}
      {research && (
        <div className="ai-research-grid">
          <div>
            <h3><MapPin size={15} /> Places to see</h3>
            <ul>{research.attractions?.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
          <div>
            <h3><Lightbulb size={15} /> Local notes</h3>
            <ul>{[...(research.travelTips || []), ...(research.foodOptions || [])].map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        </div>
      )}
    </section>
  )
}

const emptyForm = {
  destination: '',
  numberOfDays: '3',
  budget: '',
  preferences: '',
}

export default function AITripPlannerPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeSection = searchParams.get('section') === 'history' ? 'history' : 'home'
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    destination: searchParams.get('destination') || '',
  }))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState(readHistory)

  const changeSection = (section) => setSearchParams(section === 'home' ? {} : { section })

  const resetPlanner = () => {
    setForm(emptyForm)
    setResult(null)
    setError('')
    changeSection('home')
  }

  const updateField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const submitPlan = async (event) => {
    event.preventDefault()
    if (busy) return

    const destination = form.destination.trim()
    const numberOfDays = Number(form.numberOfDays)
    const budget = Number(form.budget)
    const preferences = form.preferences.trim()

    if (!destination) {
      setError('Destination is required.')
      return
    }
    if (!Number.isInteger(numberOfDays) || numberOfDays < 1 || numberOfDays > 30) {
      setError('Number of days must be a whole number between 1 and 30.')
      return
    }
    if (!Number.isFinite(budget) || budget <= 0) {
      setError('Budget must be a number greater than 0.')
      return
    }

    const request = {
      destination,
      numberOfDays,
      budget,
      preferences: preferences || null,
    }

    setBusy(true)
    setError('')
    try {
      const data = await planAITrip(request)
      setResult(data)
      const updatedHistory = [{
        id: Date.now(),
        title: `${destination} · ${numberOfDays} days`,
        request,
        result: data,
        createdAt: new Date().toISOString(),
      }, ...history].slice(0, 30)
      setHistory(updatedHistory)
      if (!writeHistory(updatedHistory)) {
        setError('Your trip plan is ready, but this browser could not save it to history.')
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'The planner could not make a trip plan right now. Please try again.'))
    } finally {
      setBusy(false)
    }
  }

  const openHistoryItem = (item) => {
    setForm({
      destination: item.request.destination || '',
      numberOfDays: String(item.request.numberOfDays || '3'),
      budget: String(item.request.budget || ''),
      preferences: item.request.preferences || '',
    })
    setResult(item.result)
    setError('')
    changeSection('home')
  }

  const deleteHistoryItem = (id) => {
    const updatedHistory = history.filter((item) => item.id !== id)
    if (!writeHistory(updatedHistory)) {
      setError('This browser could not update your saved trip history.')
      return
    }
    setHistory(updatedHistory)
    setError('')
  }

  return (
    <MyViewShell selectedView="my">
      <div className="ai-form-page">
        <div className="ai-form-toolbar">
          <div>
            <p className="myview-eyebrow">TRIPSYNC AI</p>
            <h1>{activeSection === 'history' ? 'Trip history' : 'Plan a trip with AI'}</h1>
            <p>Fill in the trip details below. The planner uses destination, days, budget and preferences.</p>
          </div>
          <div className="ai-form-toolbar-actions">
            <button type="button" className={activeSection === 'home' ? 'is-active' : ''} onClick={resetPlanner}>
              <Plus size={14} /> New plan
            </button>
            <button type="button" className={activeSection === 'history' ? 'is-active' : ''} onClick={() => changeSection('history')}>
              <HistoryIcon size={14} /> History
            </button>
          </div>
        </div>

        {activeSection === 'history' ? (
          <section className="ai-history-page myview-ai-history">
            {error && <Alert type="error">{error}</Alert>}
            {history.length ? (
              <div className="ai-history-list">
                {history.map((item) => (
                  <article className="ai-history-item" key={item.id}>
                    <button type="button" className="ai-history-select" onClick={() => openHistoryItem(item)}>
                      <span className="ai-history-icon"><HistoryIcon size={17} /></span>
                      <span className="ai-history-copy">
                        <b>{item.request.destination}</b>
                        <small>{item.title}</small>
                        <small>
                          {item.request.numberOfDays} days · {formatMoney(item.request.budget)} · {new Date(item.createdAt).toLocaleDateString()}
                        </small>
                      </span>
                      <span className="ai-history-open">Open plan <ArrowRight size={14} /></span>
                    </button>
                    <button
                      type="button"
                      className="ai-history-delete"
                      aria-label={`Delete ${item.request.destination} trip from history`}
                      onClick={() => deleteHistoryItem(item.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="ai-history-empty">
                <span><HistoryIcon size={20} /></span>
                <b>No trip plans yet</b>
                <p>Your saved AI trip plans will show up here.</p>
                <button type="button" onClick={resetPlanner}>Start planning <ArrowRight size={14} /></button>
              </div>
            )}
          </section>
        ) : (
          <div className="ai-form-layout">
            <form className="ai-plan-form myview-card" onSubmit={submitPlan}>
              <div>
                <h2>Trip request</h2>
                <p>Matches the backend TripRequest fields.</p>
              </div>
              <Alert type="error">{error}</Alert>
              <Input
                label="Destination"
                name="destination"
                required
                maxLength={200}
                value={form.destination}
                onChange={updateField('destination')}
                placeholder="e.g. Manali"
              />
              <div className="ai-plan-form-row">
                <Input
                  label="Number of days"
                  name="numberOfDays"
                  type="number"
                  min="1"
                  max="30"
                  step="1"
                  required
                  value={form.numberOfDays}
                  onChange={updateField('numberOfDays')}
                />
                <Input
                  label="Budget (₹)"
                  name="budget"
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  value={form.budget}
                  onChange={updateField('budget')}
                  placeholder="e.g. 50000"
                />
              </div>
              <Textarea
                label="Preferences"
                name="preferences"
                maxLength={1000}
                rows={4}
                value={form.preferences}
                onChange={updateField('preferences')}
                placeholder="Food, pace, interests, must-see places…"
              />
              <Button type="submit" disabled={busy} className="w-full sm:w-auto">
                {busy ? <><LoaderCircle className="ai-spin" size={16} /> Planning…</> : <><Sparkles size={16} /> Generate trip plan</>}
              </Button>
            </form>

            <div className="ai-form-result">
              {busy && (
                <div className="ai-thinking myview-card">
                  <LoaderCircle className="ai-spin" size={18} /> Building your travel plan…
                </div>
              )}
              {!busy && !result && (
                <div className="ai-form-placeholder myview-card">
                  <Sparkles size={22} />
                  <b>Your plan will appear here</b>
                  <p>Submit the form to generate a day-by-day itinerary, budget split and local tips.</p>
                </div>
              )}
              {!busy && result && <PlanResults result={result} />}
            </div>
          </div>
        )}
      </div>
    </MyViewShell>
  )
}
