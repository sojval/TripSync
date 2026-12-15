import { useEffect, useState } from 'react'
import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  FileText,
  Sparkles,
  History,
  LayoutDashboard,
  LogOut,
  Plus,
  ShieldCheck,
  UsersRound,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch } from '../../store/hooks'
import { logout } from '../../store/slices/authSlice'

const SECTIONS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'itinerary', label: 'Itinerary', icon: CalendarDays },
  { id: 'expenses', label: 'Expenses', icon: CircleDollarSign },
  { id: 'members', label: 'Members', icon: UsersRound },
  { id: 'documents', label: 'Documents', icon: FileText },
]

export default function WorkspaceSidebar({
  activeView = 'my',
  activeSection = 'overview',
  onViewChange = () => {},
  onSectionChange = () => {},
  onAISectionChange,
  onCreateTrip,
}) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [openView, setOpenView] = useState(activeView)

  useEffect(() => setOpenView(activeView), [activeView])

  const openAISection = (section) => {
    setOpenView('ai')
    if (onAISectionChange) {
      onAISectionChange(section)
      return
    }
    navigate(section === 'home' ? '/ai-trip-planner' : `/ai-trip-planner?section=${section}`)
  }

  const renderView = (view, label, Icon) => {
    const isOpen = openView === view
    return (
      <div key={view} className={`dashboard-view-group${activeView === view ? ' is-current' : ''}`}>
        <button
          type="button"
          className="dashboard-view-toggle"
          aria-expanded={isOpen}
          onClick={() => {
            setOpenView(isOpen ? null : view)
            onViewChange(view)
          }}
        >
          <Icon size={16} /><span>{label}</span>{isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
        </button>
        {isOpen && (
          <div className="dashboard-view-links">
            {SECTIONS.map(({ id, label: sectionLabel, icon: SectionIcon }) => (
              <button
                key={id}
                type="button"
                className={`dashboard-view-section${activeView === view && activeSection === id ? ' is-active' : ''}`}
                aria-current={activeView === view && activeSection === id ? 'page' : undefined}
                onClick={() => onSectionChange(view, id)}
              >
                <SectionIcon size={15} /><span>{sectionLabel}</span>
              </button>
            ))}
            {view === 'admin' && onCreateTrip && (
              <button type="button" className="dashboard-sidebar-create" onClick={onCreateTrip}>
                <Plus size={15} /> Create a trip
              </button>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <aside className="dashboard-sidebar" aria-label="Trip workspace navigation">
      <Link to="/dashboard" className="dashboard-brand" aria-label="TripSync home">
        TripSync
      </Link>
      <div className="dashboard-sidebar-views">
        <p className="dashboard-sidebar-label">WORKSPACE</p>
        {renderView('my', 'My View', UsersRound)}
        {renderView('admin', 'Admin View', ShieldCheck)}
        <div className={`dashboard-view-group dashboard-ai-group${activeView === 'ai' ? ' is-current' : ''}`}>
          <button
            type="button"
            className="dashboard-view-toggle"
            aria-expanded={openView === 'ai'}
            onClick={() => openAISection('home')}
          >
            <Sparkles size={16} /><span>AI Trip Planner</span>{openView === 'ai' ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
          </button>
          {activeView === 'ai' && openView === 'ai' && (
            <div className="dashboard-view-links">
              <button type="button" className={`dashboard-view-section${activeSection === 'home' ? ' is-active' : ''}`} aria-current={activeSection === 'home' ? 'page' : undefined} onClick={() => openAISection('home')}>
                <LayoutDashboard size={15} /><span>Home</span>
              </button>
              <button type="button" className={`dashboard-view-section${activeSection === 'history' ? ' is-active' : ''}`} aria-current={activeSection === 'history' ? 'page' : undefined} onClick={() => openAISection('history')}>
                <History size={15} /><span>History</span>
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="dashboard-sidebar-bottom">
        <div className="dashboard-sidebar-tip"><span>TRIPSYNC</span><p>Good trips start with a plan everyone can see.</p></div>
        <button type="button" className="dashboard-logout" onClick={() => dispatch(logout())}><LogOut size={16} /> Sign out</button>
      </div>
    </aside>
  )
}
