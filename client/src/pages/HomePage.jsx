import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  MapPin,
  MessageSquareText,
  ShieldAlert,
  TicketCheck,
} from 'lucide-react';
import { api } from '../api/client.js';
import { TrailCard } from '../components/TrailCard.jsx';
import { AlertBanner } from '../components/AlertBanner.jsx';
import { FeedPostCard } from '../components/FeedPostCard.jsx';
import { ErrorBanner, LoadingState } from '../components/StatusStates.jsx';

export function HomePage() {
  const [trails, setTrails] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [feed, setFeed] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadHome() {
    setLoading(true);
    setError('');
    try {
      const [trailsRes, alertsRes, feedRes, statsRes] = await Promise.all([
        api.getTrails(),
        api.getAlerts(),
        api.getFeed({ limit: 3 }),
        api.getStats(),
      ]);
      setTrails(trailsRes.trails.slice(0, 6));
      setAlerts(alertsRes.alerts.slice(0, 2));
      setFeed(feedRes.posts);
      setStats(statsRes);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHome();
  }, []);

  return (
    <div>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="hero-kicker">
              <MapPin size={14} />
              Pune &amp; Maharashtra · Sahyadri Range
            </div>
            <h1>Plan every Sahyadri fort trek without WhatsApp chaos.</h1>
            <p className="hero-lead">
              Verified weekend trek bookings with Pune pickup points, GPS-based nearby trail discovery,
              crowdsourced live trail reports, and real-time weather &amp; forest safety alerts in one place.
            </p>
            <div className="hero-actions">
              <Link to="/trails" className="btn btn-accent btn-lg">
                Explore Weekend Treks
                <ArrowRight size={17} />
              </Link>
              <Link to="/feed" className="btn btn-outline btn-lg" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}>
                Check Live Trail Feed
              </Link>
            </div>
          </div>

          <div className="hero-stats-card">
            <h3>Live Range Snapshot</h3>
            <div className="stat-grid">
              <div className="stat-box">
                <div className="stat-value">{stats ? stats.trailsCount : '—'}</div>
                <div className="stat-label">Verified Trails</div>
              </div>
              <div className="stat-box">
                <div className="stat-value">{stats ? stats.openTrailsCount : '—'}</div>
                <div className="stat-label">Open Right Now</div>
              </div>
              <div className="stat-box">
                <div className="stat-value">{stats ? stats.activeAlertsCount : '—'}</div>
                <div className="stat-label">Active Safety Alerts</div>
              </div>
              <div className="stat-box">
                <div className="stat-value">{stats ? stats.feedReportsCount : '—'}</div>
                <div className="stat-label">Live Scout Reports</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="feature-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <TicketCheck size={19} />
              </div>
              <h3>Verified Pune Pickups</h3>
              <p>Fixed departure timings from Swargate, FC Road, Wakad &amp; Pune Station with live seat counts.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <Compass size={19} />
              </div>
              <h3>GPS Nearby Discovery</h3>
              <p>Use your live coordinates (or Pune center) to sort forts by exact distance via MongoDB 2dsphere.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <MessageSquareText size={19} />
              </div>
              <h3>Live Condition Feed</h3>
              <p>Quick trekker reports on fog, crowd rush, slick steps, and base-village parking before you leave.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <ShieldAlert size={19} />
              </div>
              <h3>Weather &amp; Forest Alerts</h3>
              <p>Automatic Open-Meteo weather risk plus active Forest Dept restrictions pinned right on each trail.</p>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="container">
          <ErrorBanner message={error} onRetry={loadHome} />
        </div>
      )}

      {loading ? (
        <div className="container section">
          <LoadingState />
        </div>
      ) : (
        <>
          {alerts.length > 0 && (
            <section className="section" style={{ paddingTop: '0.5rem' }}>
              <div className="container">
                <div className="section-header">
                  <div>
                    <h2>Active Safety &amp; Forest Alerts</h2>
                    <p className="section-subtitle">Check before booking or starting early morning ghat travel.</p>
                  </div>
                  <Link to="/alerts" className="btn btn-outline btn-sm">
                    View all alerts
                  </Link>
                </div>
                <div className="stack">
                  {alerts.map((alert) => (
                    <AlertBanner key={alert.id} alert={alert} />
                  ))}
                </div>
              </div>
            </section>
          )}

          <section className="section" style={{ paddingTop: '1.25rem' }}>
            <div className="container">
              <div className="section-header">
                <div>
                  <h2>Upcoming Verified Weekend Treks</h2>
                  <p className="section-subtitle">Handpicked Sahyadri forts with transparent seats &amp; pickup points.</p>
                </div>
                <Link to="/trails" className="btn btn-outline btn-sm">
                  Browse all trails &amp; GPS
                </Link>
              </div>
              <div className="card-grid">
                {trails.map((trail, idx) => (
                  <TrailCard key={trail.id} trail={trail} index={idx} />
                ))}
              </div>
            </div>
          </section>

          <section className="section" style={{ paddingTop: '0.5rem' }}>
            <div className="container">
              <div className="section-header">
                <div>
                  <h2>Latest Live Trail Feed</h2>
                  <p className="section-subtitle">Ground updates shared by Sahyadri trekkers in the last 24 hours.</p>
                </div>
                <Link to="/feed" className="btn btn-primary btn-sm">
                  Open live feed &amp; post
                </Link>
              </div>
              <div className="card-grid">
                {feed.map((post) => (
                  <FeedPostCard key={post.id} post={post} />
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
