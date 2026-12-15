import { ArrowUpRight, CalendarDays, ShieldCheck, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import DestinationPhoto from '../destinations/DestinationPhoto'
import { tripDateRange } from '../../utils/format'

export default function TripCard({ trip, index = 0, previous = false, isOwner = false, compact = false }) {
  if (compact) {
    return (
      <Link to={`/trips/${trip.id}`} className="dashboard-done-trip">
        <DestinationPhoto destination={trip.destination} title={trip.title} alt={`View of ${trip.title || trip.destination}`} />
        <span className="dashboard-done-trip-copy">
          <b>{trip.title}</b>
          <span>{tripDateRange(trip.startDate, trip.endDate)}</span>
        </span>
        <ArrowUpRight size={15} aria-hidden="true" />
      </Link>
    )
  }

  return (
    <Link to={`/trips/${trip.id}`} className={`dashboard-trip-card${previous ? ' is-previous' : ''}`}>
      <div className="dashboard-trip-photo">
        <DestinationPhoto destination={trip.destination} title={trip.title} alt={`View of ${trip.title || trip.destination}`} />
        <span className="dashboard-trip-number">TRIP #{String(index + 1).padStart(2, '0')}</span>
        <span className="dashboard-trip-open-icon" aria-hidden="true"><ArrowUpRight size={17} /></span>
      </div>
      <div className="dashboard-trip-card-body">
        <div className="dashboard-trip-card-heading"><h3>{trip.title}</h3><span>{trip.destination}</span></div>
        <p className="dashboard-trip-owner">{isOwner ? <ShieldCheck size={14} /> : <UsersRound size={14} />}{isOwner ? 'Owned by you' : `Hosted by ${trip.ownername || 'trip owner'}`}</p>
      </div>
      <div className="dashboard-trip-card-footer"><span><CalendarDays size={13} />{tripDateRange(trip.startDate, trip.endDate)}</span><span>{previous ? 'Completed' : 'Open trip'}<ArrowUpRight size={13} /></span></div>
    </Link>
  )
}
