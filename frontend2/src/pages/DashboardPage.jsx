import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight, ArrowUpRight, CalendarDays, Check, Compass, MapPin, Plus, ShieldCheck, Sparkles, UsersRound,
} from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import MyViewNavbar from '../components/layout/MyViewNavbar'
import DestinationPhoto from '../components/destinations/DestinationPhoto'
import TripForm from '../components/trips/TripForm'
import Alert from '../components/ui/Alert'
import Modal from '../components/ui/Modal'
import Spinner from '../components/ui/Spinner'
import { DESTINATIONS } from '../data/destinations'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { clearTripsError, createTrip, fetchMyTrips, selectTrips } from '../store/slices/tripsSlice'
import { tripDateRange } from '../utils/format'

const getLocalDate = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function getTripPhase(trip, today) {
  if (trip.endDate && trip.endDate < today) return 'completed'
  if (trip.startDate && trip.startDate > today) return 'upcoming'
  if (trip.startDate && trip.startDate <= today && (!trip.endDate || trip.endDate >= today)) return 'live'
  return 'upcoming'
}

function ViewerTripCard({ trip, phase }) {
  const live = phase === 'live'
  return (
    <article className={`viewer-trip-card${live ? ' is-live' : ''}`}>
      <div className="viewer-trip-photo">
        <DestinationPhoto destination={trip.destination} title={trip.title} alt={trip.title || trip.destination} />
        <span className={`viewer-trip-status${live ? ' live' : ''}`}>{live ? 'Live now' : 'Upcoming'}</span>
      </div>
      <div className="viewer-trip-body">
        <p className="viewer-trip-role"><UsersRound size={13} /> Viewing as guest</p>
        <h3>{trip.title}</h3>
        <p>{trip.destination}</p>
        <div className="viewer-trip-meta">
          <span><CalendarDays size={14} />{tripDateRange(trip.startDate, trip.endDate)}</span>
          <Link to={`/trips/${trip.id}`} className="viewer-trip-link">Open trip <ArrowUpRight size={14} /></Link>
        </div>
      </div>
    </article>
  )
}

function ViewerCompletedTrip({ trip }) {
  return (
    <Link to={`/trips/${trip.id}`} className="myview-completed-item">
      <span className="myview-completed-thumb">
        <DestinationPhoto destination={trip.destination} title={trip.title} alt="" />
      </span>
      <span className="myview-completed-copy">
        <b>{trip.destination}</b>
        <span>{trip.title}</span>
        <small>COMPLETED | {tripDateRange(trip.startDate, trip.endDate)}</small>
      </span>
      <span className="myview-completed-check"><Check size={13} /></span>
    </Link>
  )
}

function AdminTripCard({ trip, phase }) {
  return (
    <Link to={`/trips/${trip.id}`} className={`admin-trip-card${phase === 'live' ? ' is-live' : ''}`}>
      <div className="admin-trip-photo">
        <DestinationPhoto destination={trip.destination} title={trip.title} alt={trip.title || trip.destination} />
        <span className="admin-trip-badge"><ShieldCheck size={12} /> Owner</span>
      </div>
      <div className="admin-trip-body">
        <div className="admin-trip-top">
          <h3>{trip.title}</h3>
          <span>{phase === 'live' ? 'Live' : phase === 'completed' ? 'Done' : 'Upcoming'}</span>
        </div>
        <p><MapPin size={14} /> {trip.destination}</p>
        <div className="admin-trip-footer">
          <span>{tripDateRange(trip.startDate, trip.endDate)}</span>
          <b>Manage trip <ArrowUpRight size={14} /></b>
        </div>
      </div>
    </Link>
  )
}

export default function DashboardPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { items: trips, status, error } = useAppSelector(selectTrips)
  const [openCreate, setOpenCreate] = useState(false)
  const selectedView = searchParams.get('view') === 'admin' ? 'admin' : 'my'
  const [today, setToday] = useState(getLocalDate)
  const adminTrips = useMemo(() => trips.filter((trip) => trip.currentUserRole === 'OWNER'), [trips])
  const shownTrips = selectedView === 'admin' ? adminTrips : trips
  const { activeTrips, completedTrips } = useMemo(() => shownTrips.reduce((groups, trip) => {
    const phase = getTripPhase(trip, today)
    if (phase === 'completed') groups.completedTrips.push(trip)
    else groups.activeTrips.push({ trip, phase })
    return groups
  }, { activeTrips: [], completedTrips: [] }), [shownTrips, today])

  useEffect(() => {
    dispatch(fetchMyTrips())
    return () => dispatch(clearTripsError())
  }, [dispatch])

  useEffect(() => {
    const now = new Date()
    const nextLocalMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
    const timer = window.setTimeout(() => setToday(getLocalDate()), nextLocalMidnight.getTime() - now.getTime() + 50)
    return () => window.clearTimeout(timer)
  }, [today])

  const changeView = (view) => {
    setSearchParams(view === 'admin' ? { view: 'admin' } : {})
  }

  const handleCreateTrip = async (payload) => {
    const result = await dispatch(createTrip(payload))
    if (createTrip.fulfilled.match(result)) {
      setOpenCreate(false)
      navigate(`/trips/${result.payload.id}`)
      return
    }
    throw new Error(result.payload || 'Could not create trip')
  }

  return (
    <div className={`myview-page${selectedView === 'admin' ? ' is-admin-dashboard' : ''}`}>
      <div className="myview-container">
        <MyViewNavbar selectedView={selectedView} onViewChange={changeView} />

        <main className="myview-main">
          <Alert type="error">{error}</Alert>

          {status === 'loading' ? (
            <div className="myview-loading"><Spinner label="Loading your trips..." /></div>
          ) : status === 'failed' ? (
            <div className="myview-no-active myview-load-error">
              <Compass size={19} />
              <span>Your trips could not be loaded. Please try again in a moment.</span>
              <button type="button" onClick={() => dispatch(fetchMyTrips())}>Retry</button>
            </div>
          ) : selectedView === 'admin' ? (
            <section className="admin-dashboard">
              <div className="admin-hero">
                <div>
                  <p className="myview-eyebrow">ADMIN WORKSPACE</p>
                  <h1>Trips you manage</h1>
                  <p>Create trips, invite people, and keep every plan on track.</p>
                </div>
                <button type="button" className="myview-primary-button" onClick={() => setOpenCreate(true)}>
                  <Plus size={16} /> Create trip
                </button>
              </div>

              <div className="admin-stats">
                <article><b>{adminTrips.length}</b><span>Owned trips</span></article>
                <article><b>{activeTrips.length}</b><span>Active now</span></article>
                <article><b>{completedTrips.length}</b><span>Completed</span></article>
              </div>

              {adminTrips.length === 0 ? (
                <div className="myview-empty-state">
                  <span className="myview-empty-icon"><ShieldCheck size={26} /></span>
                  <h3>No trips to manage yet.</h3>
                  <p>Create a trip to start inviting members and building the plan.</p>
                  <button type="button" className="myview-primary-button" onClick={() => setOpenCreate(true)}>
                    Create your first trip <ArrowRight size={16} />
                  </button>
                </div>
              ) : (
                <div className="admin-trip-grid">
                  {[...activeTrips.map(({ trip, phase }) => ({ trip, phase })), ...completedTrips.map((trip) => ({ trip, phase: 'completed' }))].map(({ trip, phase }) => (
                    <AdminTripCard key={trip.id} trip={trip} phase={phase} />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <>
              <section className="myview-hero-heading">
                <div>
                  <p className="myview-eyebrow">YOUR TRIPS, IN GOOD COMPANY</p>
                  <h1>Trips shared with you</h1>
                </div>
                <span className="myview-heading-mark"><Compass size={19} /> VIEWER MODE</span>
              </section>

              <section className="myview-trips-layout">
                <div className="myview-your-trips">
                  <div className="myview-section-heading">
                    <div>
                      <span className="myview-eyebrow">TRIP OVERVIEW</span>
                      <h2>Your Trips</h2>
                      <p>Browse every journey you can join — shown here as a viewer.</p>
                    </div>
                  </div>
                  {trips.length === 0 ? (
                    <div className="myview-empty-state">
                      <span className="myview-empty-icon"><Compass size={26} /></span>
                      <h3>No adventures planned yet.</h3>
                      <p>When someone invites you, or you create a trip in Admin View, it will appear here.</p>
                      <Link to="/dashboard?view=admin" className="myview-primary-button">
                        Go to Admin View <ArrowRight size={16} />
                      </Link>
                    </div>
                  ) : activeTrips.length > 0 ? (
                    <div className="viewer-trip-grid">
                      {activeTrips.map(({ trip, phase }) => (
                        <ViewerTripCard key={trip.id} trip={trip} phase={phase} />
                      ))}
                    </div>
                  ) : (
                    <div className="myview-no-active">
                      <CalendarDays size={19} />
                      <span>Nothing on the calendar right now. Your past journeys are in Completed Trips.</span>
                    </div>
                  )}
                </div>

                <aside className="myview-completed-panel">
                  <div className="myview-completed-heading">
                    <div>
                      <span className="myview-eyebrow">THE GOOD MEMORIES</span>
                      <h2>Completed Trips</h2>
                    </div>
                    <span className="myview-completed-count">{String(completedTrips.length).padStart(2, '0')}</span>
                  </div>
                  <div className="myview-completed-list">
                    {completedTrips.length
                      ? completedTrips.map((trip) => <ViewerCompletedTrip key={trip.id} trip={trip} />)
                      : (
                        <div className="myview-completed-empty">
                          <Compass size={22} />
                          <p>Completed trips will collect here after their end date.</p>
                        </div>
                      )}
                  </div>
                </aside>
              </section>

              <section className="myview-destinations">
                <div className="myview-discovery-heading">
                  <div>
                    <span className="myview-eyebrow">A LITTLE INSPIRATION</span>
                    <h2>Find your next escape</h2>
                    <p>Discover places worth travelling to across India.</p>
                  </div>
                  <Link to="/ai-trip-planner">Plan with AI <ArrowRight size={15} /></Link>
                </div>
                <div className="myview-destination-grid">
                  {DESTINATIONS.map((destination) => (
                    <Link
                      key={destination.id}
                      to={`/ai-trip-planner?destination=${encodeURIComponent(destination.name)}`}
                      className="myview-destination-card"
                    >
                      <DestinationPhoto
                        destination={destination.name}
                        state={destination.state}
                        image={destination.image}
                        alt={`${destination.name}, ${destination.state}`}
                      />
                      <span className="myview-destination-vibe">{destination.vibe}</span>
                      <span className="myview-destination-copy">
                        <small>{destination.state}</small>
                        <b>{destination.name}</b>
                        <span>{destination.blurb}</span>
                        <i>Plan this trip <ArrowUpRight size={14} /></i>
                      </span>
                    </Link>
                  ))}
                </div>
              </section>

              <section className="myview-ai-cta" id="myview-ai-planner">
                <div className="myview-ai-cta-copy">
                  <span className="myview-ai-kicker"><Sparkles size={14} /> TRIPSYNC AI PLANNER</span>
                  <h2>Your next adventure starts with AI.</h2>
                  <p>Enter a destination, trip length, budget and preferences. TripSync AI builds a day-by-day plan for you.</p>
                  <Link to="/ai-trip-planner" className="myview-primary-button">
                    Plan a Trip with AI <ArrowRight size={16} />
                  </Link>
                </div>
                <div className="myview-ai-visual">
                  <DestinationPhoto
                    destination={DESTINATIONS[0].name}
                    image={DESTINATIONS[0].image}
                    alt={`${DESTINATIONS[0].name}, India`}
                  />
                  <span className="myview-ai-orbit orbit-one" />
                  <span className="myview-ai-orbit orbit-two" />
                  <span className="myview-ai-floating-card">
                    <Sparkles size={15} />
                    <span><b>A plan that feels like you</b><small>Personalized, day by day</small></span>
                  </span>
                </div>
              </section>
            </>
          )}
        </main>
      </div>
      <Modal open={openCreate} title="Create a trip" onClose={() => setOpenCreate(false)}>
        <TripForm onSubmit={handleCreateTrip} submitLabel="Create trip" />
      </Modal>
    </div>
  )
}
