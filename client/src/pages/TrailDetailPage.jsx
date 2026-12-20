import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, Clock, MapPin, ShieldAlert, Users } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { TopoArtwork } from '../components/TopoArtwork.jsx';
import { WeatherWidget } from '../components/WeatherWidget.jsx';
import { AlertBanner } from '../components/AlertBanner.jsx';
import { FeedPostCard } from '../components/FeedPostCard.jsx';
import { BookingModal } from '../components/BookingModal.jsx';
import { ErrorBanner, LoadingState } from '../components/StatusStates.jsx';
import { formatTrekDate } from '../components/TrailCard.jsx';

export function TrailDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState('');

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getTrailDetail(slug);
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  async function handleLike(postId) {
    if (!user) {
      navigate('/auth');
      return;
    }
    try {
      const res = await api.toggleLike(postId);
      setData((prev) => ({
        ...prev,
        recentFeed: prev.recentFeed.map((p) =>
          p.id === postId ? { ...p, likesCount: res.likesCount, likedByMe: res.likedByMe } : p
        ),
      }));
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <div className="container section">
        <LoadingState message="Loading trail details, pickups & live weather..." />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="container section">
        <ErrorBanner message={error} onRetry={loadDetail} />
        <Link to="/trails" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to Trails
        </Link>
      </div>
    );
  }

  const { trail, weather, alerts, recentFeed } = data;
  const seatsLeft = trail.seatsAvailable ?? Math.max(0, trail.maxSeats - trail.seatsBooked);
  const canBook = trail.safetyStatus !== 'restricted' && seatsLeft > 0;

  return (
    <div className="container" style={{ paddingTop: '1.5rem' }}>
      <Link
        to="/trails"
        className="btn btn-ghost btn-sm"
        style={{ marginBottom: '0.9rem', paddingLeft: 0 }}
      >
        <ArrowLeft size={15} /> Back to all Sahyadri trails
      </Link>

      {bookingSuccess && <div className="success-banner">{bookingSuccess}</div>}
      {error && <ErrorBanner message={error} onRetry={loadDetail} />}

      <div
        className="detail-hero"
        style={{
          background: `linear-gradient(145deg, ${trail.themeColor || '#1f5e4b'} 0%, #0f1d18 100%)`,
        }}
      >
        <TopoArtwork seed={trail.elevationM} />
        <div className="detail-hero-inner">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.8rem' }}>
            <span className="badge badge-verified">
              <CheckCircle2 size={11} /> Verified Trail
            </span>
            <span className={`badge badge-${trail.difficulty}`}>{trail.difficulty}</span>
            <span className={`badge badge-${trail.safetyStatus}`}>Status: {trail.safetyStatus}</span>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}>
              {trail.bestSeason}
            </span>
          </div>

          <h1 style={{ fontSize: 'clamp(1.9rem, 3.6vw, 2.75rem)', marginBottom: '0.5rem' }}>
            {trail.name}
          </h1>
          <p style={{ opacity: 0.9, maxWidth: '680px', fontSize: '1.02rem' }}>{trail.summary}</p>

          <div className="kv-grid">
            <div className="kv-item">
              <div className="kv-label">Elevation</div>
              <div className="kv-val">{trail.elevationM} m</div>
            </div>
            <div className="kv-item">
              <div className="kv-label">Trail Distance</div>
              <div className="kv-val">{trail.distanceKm} km</div>
            </div>
            <div className="kv-item">
              <div className="kv-label">Duration</div>
              <div className="kv-val">{trail.durationHrs} hrs</div>
            </div>
            <div className="kv-item">
              <div className="kv-label">From Pune</div>
              <div className="kv-val">{trail.distanceFromPuneKm} km</div>
            </div>
          </div>
        </div>
      </div>

      <div className="detail-layout">
        <div className="stack" style={{ gap: '1.25rem' }}>
          {alerts.length > 0 && (
            <div className="panel">
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.2rem' }}>
                <ShieldAlert size={19} color="var(--saffron)" />
                Weather &amp; Forest Safety Alerts
              </h2>
              <div className="stack">
                {alerts.map((alert) => (
                  <AlertBanner key={alert.id} alert={alert} />
                ))}
              </div>
            </div>
          )}

          <div className="panel">
            <h2 style={{ fontSize: '1.2rem' }}>Trail Highlights &amp; Base Info</h2>
            <p style={{ color: 'var(--ink-muted)', marginBottom: '0.9rem', fontSize: '0.94rem' }}>
              <strong>Base Village:</strong> {trail.baseVillage} · <strong>Region:</strong> {trail.region} ·{' '}
              <strong>Type:</strong> {trail.fortType}
            </p>
            <div className="highlight-list">
              {trail.highlights.map((h) => (
                <span key={h} className="highlight-pill">
                  {h}
                </span>
              ))}
            </div>
          </div>

          <div className="panel">
            <h2 style={{ fontSize: '1.2rem' }}>Verified Pune Pickup Points</h2>
            <div className="stack" style={{ gap: '0.6rem' }}>
              {trail.pickupPoints.map((pt) => (
                <div key={pt.name} className="pickup-item">
                  <div>
                    <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <MapPin size={15} color="var(--forest)" />
                      {pt.name}
                    </div>
                    {pt.landmark && (
                      <div style={{ fontSize: '0.82rem', color: 'var(--ink-light)' }}>{pt.landmark}</div>
                    )}
                  </div>
                  <span className="badge badge-info">
                    <Clock size={12} /> {pt.time}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="section-header" style={{ marginBottom: '0.9rem' }}>
              <h2 style={{ fontSize: '1.2rem' }}>Recent Live Reports</h2>
              <Link to={`/feed?trailId=${trail.id}`} className="btn btn-outline btn-sm">
                Post update
              </Link>
            </div>
            {recentFeed.length === 0 ? (
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.92rem' }}>
                No reports yet for {trail.name}. Be the first trekker to share trail conditions!
              </p>
            ) : (
              <div className="stack">
                {recentFeed.map((post) => (
                  <FeedPostCard
                    key={post.id}
                    post={post}
                    currentUserId={user?.id}
                    onLike={handleLike}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="stack sticky-panel" style={{ gap: '1.1rem' }}>
          <WeatherWidget weather={weather} />

          <div className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.75rem' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 700 }}>
                ₹{trail.priceInr}
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.84rem', color: 'var(--ink-light)', fontWeight: 500 }}>
                  {' '}
                  / person
                </span>
              </div>
              <span className={`badge ${canBook ? 'badge-open' : 'badge-restricted'}`}>
                <Users size={12} />
                {trail.safetyStatus === 'restricted'
                  ? 'Paused'
                  : seatsLeft > 0
                    ? `${seatsLeft} / ${trail.maxSeats} open`
                    : 'Full'}
              </span>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink-muted)', marginBottom: '0.4rem' }}>
                UPCOMING WEEKEND BATCHES
              </div>
              <div className="chip-row">
                {trail.trekDates.map((d) => (
                  <span key={d} className="badge badge-neutral">
                    <Calendar size={11} /> {formatTrekDate(d)}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="btn btn-accent btn-lg"
              style={{ width: '100%' }}
              disabled={!canBook}
              onClick={() => {
                if (!user) {
                  navigate('/auth');
                  return;
                }
                setShowModal(true);
              }}
            >
              {trail.safetyStatus === 'restricted'
                ? 'Bookings Paused (Safety Alert)'
                : seatsLeft === 0
                  ? 'Batch Sold Out'
                  : user
                    ? 'Book Weekend Trek'
                    : 'Log in to Book Trek'}
            </button>

            <p style={{ fontSize: '0.8rem', color: 'var(--ink-light)', marginTop: '0.75rem', textAlign: 'center' }}>
              Seats are reserved atomically in MongoDB. Cancel anytime from My Bookings.
            </p>
          </div>
        </aside>
      </div>

      {showModal && (
        <BookingModal
          trail={trail}
          onClose={() => setShowModal(false)}
          onSuccess={(res) => {
            setShowModal(false);
            setBookingSuccess(
              `Booking confirmed! Code: ${res.booking.bookingCode} (${res.booking.seats} seat(s) from ${res.booking.pickupPoint}). View it under My Bookings.`
            );
            loadDetail();
          }}
        />
      )}
    </div>
  );
}
