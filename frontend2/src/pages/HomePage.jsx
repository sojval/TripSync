import { useEffect, useState } from 'react'
import { ArrowDown, ArrowRight, Bell, CalendarDays, ChevronLeft, ChevronRight, CircleDollarSign, FileText, MapPin, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import Footer from '../components/layout/Footer'
import Navbar from '../components/layout/Navbar'
import DestinationPhoto from '../components/destinations/DestinationPhoto'
import { DESTINATIONS } from '../data/destinations'
import { useAppSelector } from '../store/hooks'
import { selectIsAuthenticated } from '../store/slices/authSlice'

const journalStories = [
  { category: 'CITY NOTES', title: 'Jaipur before the day gets loud', detail: 'A slow start through the old city, one shared plan at a time.', destination: DESTINATIONS.find((item) => item.id === 'jaipur'), alt: 'Pink sandstone architecture in Jaipur' },
  { category: 'TAKE THE SCENIC ROUTE', title: 'A few days by Kerala’s water', detail: 'Leave some room between the boat ride and dinner.', destination: DESTINATIONS.find((item) => item.id === 'kerala'), alt: 'A Kerala houseboat on the backwaters' },
  { category: 'GO A LITTLE FURTHER', title: 'Kashmir is best taken slowly', detail: 'Give the high passes, open skies and long drives their time.', destination: DESTINATIONS.find((item) => item.id === 'kashmir'), alt: 'High-altitude Kashmir landscape' },
]

export default function HomePage() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const [activeSlide, setActiveSlide] = useState(0)
  const [paused, setPaused] = useState(false)
  const start = isAuthenticated ? '/dashboard' : '/register'
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const timer = window.setInterval(() => setActiveSlide((current) => (current + 1) % DESTINATIONS.length), 5500)
    return () => window.clearInterval(timer)
  }, [paused])
  const moveSlide = (delta) => setActiveSlide((current) => (current + delta + DESTINATIONS.length) % DESTINATIONS.length)
  const featured = DESTINATIONS[activeSlide]

  return (
    <div className="min-h-screen bg-canvas home-page">
      <Navbar />
      <main>
        <section className="landing-hero" aria-label="Plan a trip together">
          <div className="landing-hero-copy">
            <h1>Make the plan.<br /><em>Make it together.</em></h1>
            <p>Trips are better when everyone knows the plan. Keep your people, day-by-day itinerary and shared costs in sync.</p>
            <div className="landing-actions"><Link to={start} className="landing-primary">{isAuthenticated ? 'Open your trips' : 'Start planning'} <ArrowRight size={16} /></Link><a href="#how-it-works" className="see-how"><span><Play size={12} fill="currentColor" /></span> See how it works</a></div>
          </div>

          <div className="product-mockups" aria-label="Illustrative TripSync app previews">
            <article className="mini-device device-itinerary" aria-label="Sample itinerary preview">
              <div className="device-top"><span>9:41</span><span className="device-signal">●●●</span></div><div className="device-app-label">TRIPSYNC <span>•••</span></div>
              <p className="device-greeting">Your itinerary</p><h2>Jaipur, together</h2><p className="device-date">12—16 September <span>· 4 days</span></p>
              <div className="device-place-thumb">
                <DestinationPhoto destination="Jaipur" image="/images/destinations/jaipur.jpg" alt="Sample Jaipur trip" />
              </div>
              <div className="device-day-label">FRI, SEPT 13 </div><div className="device-timeline"><i /><div><b>08:30</b><span>Breakfast in the old city</span></div><div><b>11:00</b><span>Hawa Mahal &amp; the bazaar</span></div><div><b>17:45</b><span>Sunset at Nahargarh</span></div></div>
            </article>

            <article className="hero-photo-device" aria-label={`Featured destination: ${featured.name}`}>
              <div className="photo-device-image">
                <DestinationPhoto destination={featured.name} image={featured.image} alt={`${featured.name}, India`} />
                <div className="photo-device-controls">
                  <button type="button" aria-label="Previous destination" onClick={() => moveSlide(-1)}><ChevronLeft size={16} /></button>
                  <button type="button" aria-label="Next destination" onClick={() => moveSlide(1)}><ChevronRight size={16} /></button>
                </div>
              </div>
              <div className="photo-device-destination"><div><span>{featured.vibe.toUpperCase()} · INDIA</span><h2>{featured.name}</h2></div></div>
              <div className="device-pagination">{DESTINATIONS.map((destination, index) => <button key={destination.id} type="button" aria-label={`Show ${destination.name}`} aria-current={index === activeSlide ? 'true' : undefined} className={index === activeSlide ? 'active' : ''} onClick={() => setActiveSlide(index)} />)}</div>
            </article>

            <article className="mini-device device-balance" aria-label="Sample expense balance preview">
              <div className="device-top"><span>9:41</span><span className="device-signal">●●●</span></div><div className="device-app-label">TRIPSYNC <span>•••</span></div>
              <p className="device-greeting">Trip overview</p><h2>Kerala, together</h2>
              <div className="balance-preview"><span>GROUP BALANCE</span> <b>₹ 4,850</b><small>Shared across 4 members</small><div><i /><i /><i /><i /></div></div>
              <div className="preview-row"><span><CalendarDays size={14} /> Days planned</span><b>04</b></div><div className="preview-row"><span><FileText size={14} /> Shared files</span><b>03</b></div><div className="preview-row"><span><Bell size={14} /> Trip updates</span><b className="preview-dot" /></div>
            </article>
          </div>
          <a className="hero-down" href="#how-it-works" aria-label="Scroll to how it works"><ArrowDown size={16} /></a>
        </section>

        <section className="feature-ticker" id="features" aria-label="TripSync features">
          <span><CalendarDays size={14} /> COLLABORATIVE ITINERARIES</span><i />
          <span><CircleDollarSign size={15} /> EXPENSE BALANCES</span><i />
          <span><FileText size={14} /> SHARED DOCUMENTS</span><i />
          <span><Bell size={14} /> TRIP NOTIFICATIONS</span>
          <span><Bell size={14} /> AI TRIP PLANNER</span>
        </section>

        <section className="process-section" id="how-it-works"><div className="process-heading"><div><p className="section-overline">A good trip takes a little coordination</p><h2>From “we should go”<br />to <em>on our way.</em></h2></div><p>All the essentials, easy to find. The group can focus on the place, not on chasing the plan.</p></div>
          <div className="process-grid">
            <article className="process-card process-card-main"><div className="process-copy"><span>01 / START WITH A PLACE</span><h3>Make a trip that feels like yours.</h3><ul><li>Every memorable journey starts with an idea. Let's turn yours into a plan.</li><li>Add your destination, travel dates, departure location and a few details about the journey.</li><li>Give your trip a name, invite your travel companions and bring everyone's ideas together in one place.</li></ul></div></article>
            <article className="process-card"><div className="process-copy"><span>02 / BRING YOUR PEOPLE</span><h3>Better trips start together.</h3><ul><li>Invite friends and family by email and bring everyone into one shared travel space.</li><li>Assign Owner, Editor or Viewer roles to control who can manage, update or simply view trip details.</li><li>Everyone stays connected, involved and on the same page throughout the journey.</li></ul></div></article>
            <article className="process-card"><div className="process-copy"><span>03 / MAKE IT A GROUP PLAN</span><h3>Everything in one place.</h3><ul><li>Build day-by-day itineraries.</li><li>Track shared expenses.</li><li>Keep important travel documents organized.</li><li>Everyone can stay updated, follow the plan and enjoy a smoother journey without scattered messages or files.</li></ul></div></article>
          </div>
        </section>

        <section className="itinerary-feature">
          <div className="itinerary-visual">
            <DestinationPhoto destination="Kerala" image="/images/destinations/kerala.jpg" alt="Kerala backwaters, a sample trip destination" />
          </div>
          <div className="itinerary-copy">
            <p className="section-overline">A day in the shared plan</p>
            <h2>Kerala,<br /><em>at an easy pace.</em></h2>
            <div className="itinerary-meta"><span><MapPin size={14} /> Alleppey, India</span><span><CalendarDays size={14} /> 12—16 September</span></div>
            <div className="itinerary-list"><div><time>08:30</time><p><b>Breakfast on the water</b><span>Houseboat · take it slow</span></p></div><div><time>11:00</time><p><b>Through the village canals</b><span>Kuttanad · a quieter route</span></p></div><div><time>18:30</time><p><b>Back on deck for sunset</b><span>Dinner together</span></p></div></div>
          </div>
        </section>

        <section className="story-section" id="inspiration">
          <div className="story-heading">
            <div>
              <p className="section-overline">A few notes from the road</p>
              <h2>Places worth<br /><em>making time for.</em></h2>
            </div>
            <p>Start with a place. Let the group make the trip its own.</p>
          </div>
          <div className="story-grid">
            {journalStories.map((story, index) => (
              <article key={story.title} className={`story-card story-card-${index + 1}`}>
                <div className="story-image">
                  <DestinationPhoto
                    destination={story.destination?.name}
                    image={story.destination?.image}
                    alt={story.alt}
                  />
                  <span>{story.category}</span>
                </div>
                <div className="story-copy"><h3>{story.title}</h3><p>{story.detail}</p></div>
              </article>
            ))}
          </div>
        </section>

        <section className="closing-banner">
          <div>
            <p className="section-overline">The group chat has a destination</p>
            <h2>Give the plan<br />a place to live.</h2>
            <p>Start a trip, invite your people, and figure out the details as you go.</p>
            <div className="landing-actions">
              <Link to={start} className="landing-primary">{isAuthenticated ? 'Go to your trips' : 'Get started'} <ArrowRight size={16} /></Link>
              {!isAuthenticated && <Link to="/login" className="landing-secondary">Sign in</Link>}
            </div>
          </div>
          <div className="closing-photo">
            <DestinationPhoto destination="Rishikesh" image="/images/destinations/rishikesh.jpg" alt="Rishikesh on the Ganges" />
            <span>WHERE TO NEXT?</span>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
