import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  CalendarDays,
  CircleDollarSign,
  FileText,
  LayoutDashboard,
  LogOut,
  MapPin,
  Plus,
  UsersRound,
} from 'lucide-react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import DocumentsPanel from '../components/documents/DocumentsPanel'
import ExpensesPanel from '../components/expenses/ExpensesPanel'
import ItineraryPanel from '../components/itinerary/ItineraryPanel'
import InviteForm from '../components/trips/InviteForm'
import MemberList from '../components/trips/MemberList'
import TripForm from '../components/trips/TripForm'
import Alert from '../components/ui/Alert'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import Spinner from '../components/ui/Spinner'
import NotificationBell from '../components/notifications/NotificationBell'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { logout, selectAuth } from '../store/slices/authSlice'
import {
  clearCurrentTrip,
  clearTripsError,
  createTrip,
  deleteTrip,
  fetchTripDetail,
  selectTrips,
  updateTrip,
} from '../store/slices/tripsSlice'
import DestinationPhoto from '../components/destinations/DestinationPhoto'
import { findDestinationMeta } from '../utils/destinations'
import { tripDateRange } from '../utils/format'

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'itinerary', label: 'Itinerary', icon: CalendarDays },
  { id: 'expenses', label: 'Expenses', icon: CircleDollarSign },
  { id: 'members', label: 'Members', icon: UsersRound },
  { id: 'documents', label: 'Documents', icon: FileText },
]

export default function TripDetailPage() {
  const { tripId } = useParams()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const dispatch = useAppDispatch()
  const { name, email } = useAppSelector(selectAuth)
  const { current: trip, members, detailStatus, error } = useAppSelector(selectTrips)
  const [tab, setTab] = useState(() => TABS.find((item) => item.id === searchParams.get('section'))?.id || 'overview')
  const [editOpen, setEditOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)

  useEffect(() => {
    dispatch(fetchTripDetail(tripId))
    return () => {
      dispatch(clearCurrentTrip())
      dispatch(clearTripsError())
    }
  }, [dispatch, tripId])

  const currentMember = useMemo(
    () => members.find((member) => member.email?.trim().toLowerCase() === email?.trim().toLowerCase()),
    [members, email],
  )

  const currentRole = currentMember?.role || trip?.currentUserRole
  const isOwner = currentRole === 'OWNER'
  const canEdit = currentRole === 'OWNER' || currentRole === 'EDITOR'
  const coverMeta = findDestinationMeta(trip?.destination) || findDestinationMeta(trip?.title)
  const backTo = `/dashboard?view=${isOwner ? 'admin' : 'my'}`

  const changeTab = (section) => {
    setTab(section)
    const nextParams = new URLSearchParams(searchParams)
    if (section === 'overview') nextParams.delete('section')
    else nextParams.set('section', section)
    setSearchParams(nextParams, { replace: true })
  }

  const reload = () => dispatch(fetchTripDetail(tripId))

  const saveTrip = async (payload) => {
    const result = await dispatch(updateTrip({ tripId, payload }))
    if (updateTrip.fulfilled.match(result)) {
      setEditOpen(false)
      return
    }
    throw new Error(result.payload || 'Could not update trip')
  }

  const createAnotherTrip = async (payload) => {
    const result = await dispatch(createTrip(payload))
    if (createTrip.fulfilled.match(result)) {
      setCreateOpen(false)
      navigate(`/trips/${result.payload.id}`)
      return
    }
    throw new Error(result.payload || 'Could not create trip')
  }

  const removeTrip = async () => {
    if (!window.confirm('Delete this trip permanently?')) return
    const result = await dispatch(deleteTrip(tripId))
    if (deleteTrip.fulfilled.match(result)) {
      navigate('/dashboard?view=admin')
    }
  }

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  if (detailStatus === 'loading' || detailStatus === 'idle') {
    return (
      <div className="trip-workspace-page">
        <div className="myview-loading"><Spinner label="Loading trip…" /></div>
      </div>
    )
  }

  if (!trip) {
    return (
      <div className="trip-workspace-page">
        <div className="trip-workspace-empty">
          <Alert type="error">{error || 'Trip not found'}</Alert>
          <Link to="/dashboard"><Button variant="secondary">Back to dashboard</Button></Link>
        </div>
      </div>
    )
  }

  return (
    <div className="trip-workspace-page">
      <aside className="trip-workspace-sidebar" aria-label="Trip sections">
        <Link to={backTo} className="trip-workspace-brand">
          TripSync
        </Link>

        <Link to={backTo} className="trip-workspace-back">
          <ArrowLeft size={15} /> All trips
        </Link>

        <p className="trip-workspace-label">TRIP SECTIONS</p>
        <nav className="trip-workspace-nav">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`trip-workspace-link${tab === id ? ' is-active' : ''}`}
              onClick={() => changeTab(id)}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="trip-workspace-side-card">
          <span className="trip-workspace-side-thumb">
            <DestinationPhoto destination={trip.destination} title={trip.title} alt={trip.title || trip.destination} />
          </span>
          <div>
            <b>{trip.destination}</b>
            <small>{tripDateRange(trip.startDate, trip.endDate)}</small>
          </div>
        </div>

        <div className="trip-workspace-side-footer">
          <div className="trip-workspace-user">
            <NotificationBell />
            <div>
              <b>{name || email?.split('@')[0] || 'Traveler'}</b>
              <small>{currentRole || 'MEMBER'}</small>
            </div>
          </div>
          <button type="button" className="trip-workspace-logout" onClick={handleLogout}>
            <LogOut size={15} /> Sign out
          </button>
        </div>
      </aside>

      <div className="trip-workspace-main">
        <section className="trip-workspace-hero">
          <DestinationPhoto
            className="trip-workspace-hero-image"
            destination={trip.destination}
            title={trip.title}
            alt={trip.title || trip.destination}
          />
          <div className="trip-workspace-hero-wash" />
          <div className="trip-workspace-hero-copy">
            <p className="myview-eyebrow">{isOwner ? 'OWNER WORKSPACE' : 'TRIP WORKSPACE'}</p>
            <div className="trip-workspace-hero-title">
              <h1>{trip.title}</h1>
              <Badge tone="teal">{currentMember?.role || 'Member'}</Badge>
            </div>
            <p className="trip-workspace-destination"><MapPin size={16} /> {trip.destination}</p>
            <p className="trip-workspace-meta">
              {tripDateRange(trip.startDate, trip.endDate)} · Owner {trip.ownername}
            </p>
            {trip.description && <p className="trip-workspace-description">{trip.description}</p>}
            {isOwner && (
              <div className="trip-workspace-hero-actions">
                <Button variant="secondary" onClick={() => setEditOpen(true)}>Edit trip</Button>
                <Button variant="danger" onClick={removeTrip}>Delete</Button>
                <Button onClick={() => setCreateOpen(true)}><Plus size={16} /> Create trip</Button>
              </div>
            )}
          </div>
        </section>

        <Alert type="error">{error}</Alert>

        <section className="trip-workspace-panel" aria-label={TABS.find((item) => item.id === tab)?.label || 'Trip overview'}>
          {tab === 'overview' && (
            <div className="trip-overview-grid">
              <div className="myview-card">
                <h2>Trip snapshot</h2>
                <dl className="myview-snapshot">
                  <div><dt>Destination</dt><dd>{trip.destination}</dd></div>
                  <div><dt>Dates</dt><dd>{tripDateRange(trip.startDate, trip.endDate)}</dd></div>
                  <div><dt>Members</dt><dd>{members.length}</dd></div>
                  <div><dt>Your role</dt><dd>{currentRole || 'MEMBER'}</dd></div>
                </dl>
              </div>
              <div className="myview-card trip-overview-cover">
                <DestinationPhoto destination={trip.destination} title={trip.title} alt={trip.title || trip.destination} />
                <div>
                  <span>{coverMeta?.vibe || 'Destination'}</span>
                  <b>{trip.destination}</b>
                  <p>{coverMeta?.blurb || 'Your shared journey, ready to explore together.'}</p>
                </div>
              </div>
              <div className="myview-card trip-overview-actions">
                <h2>Jump to a section</h2>
                <div className="myview-quick-actions">
                  <Button variant="secondary" onClick={() => changeTab('itinerary')}>Plan itinerary</Button>
                  <Button variant="secondary" onClick={() => changeTab('expenses')}>Track expenses</Button>
                  <Button variant="secondary" onClick={() => changeTab('members')}>
                    {isOwner ? 'Manage members' : 'View members'}
                  </Button>
                  <Button variant="secondary" onClick={() => changeTab('documents')}>Open documents</Button>
                </div>
              </div>
            </div>
          )}

          {tab === 'itinerary' && <ItineraryPanel tripId={tripId} canEdit={canEdit} />}
          {tab === 'expenses' && <ExpensesPanel tripId={tripId} members={members} canEdit={canEdit} />}
          {tab === 'members' && (
            <div className="myview-members-layout">
              <div>
                <h2 className="myview-panel-title">Members</h2>
                <MemberList tripId={tripId} members={members} canManage={isOwner} onChanged={reload} />
              </div>
              {isOwner && <InviteForm tripId={tripId} onInvited={reload} />}
            </div>
          )}
          {tab === 'documents' && <DocumentsPanel tripId={tripId} canEdit={canEdit} />}
        </section>
      </div>

      <Modal open={editOpen} title="Edit trip" onClose={() => setEditOpen(false)}>
        <TripForm initialValues={trip} onSubmit={saveTrip} submitLabel="Save changes" />
      </Modal>
      <Modal open={createOpen} title="Create a trip" onClose={() => setCreateOpen(false)}>
        <TripForm onSubmit={createAnotherTrip} submitLabel="Create trip" />
      </Modal>
    </div>
  )
}
