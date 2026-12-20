import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users } from 'lucide-react';
import { api } from '../api/client.js';
import { EmptyState, ErrorBanner, LoadingState } from '../components/StatusStates.jsx';
import { formatTrekDate } from '../components/TrailCard.jsx';

export function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getMyBookings();
      setBookings(res.bookings);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  async function handleCancel(bookingId) {
    setCancellingId(bookingId);
    setError('');
    try {
      const res = await api.cancelBooking(bookingId);
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: res.booking.status } : b))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>My Weekend Trek Bookings</h1>
          <p className="section-subtitle">
            View booking codes, selected Pune pickup points, and manage seat cancellations.
          </p>
        </div>
      </div>

      <div className="container">
        {error && <ErrorBanner message={error} onRetry={loadBookings} />}

        {loading ? (
          <LoadingState message="Loading your trek bookings..." />
        ) : bookings.length === 0 ? (
          <EmptyState
            title="No trek bookings yet"
            description="Browse verified Sahyadri weekend treks and reserve your seat with a Pune pickup point."
            action={
              <Link to="/trails" className="btn btn-accent">
                Explore Trails
              </Link>
            }
          />
        ) : (
          <div className="stack">
            {bookings.map((booking) => (
              <article key={booking.id} className="booking-card">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: '1.18rem' }}>
                      {booking.trail?.slug ? (
                        <Link to={`/trails/${booking.trail.slug}`}>{booking.trail.name}</Link>
                      ) : (
                        'Sahyadri Trek'
                      )}
                    </h3>
                    <span className={`badge ${booking.status === 'confirmed' ? 'badge-open' : 'badge-restricted'}`}>
                      {booking.status}
                    </span>
                    <span className="badge badge-neutral">#{booking.bookingCode}</span>
                  </div>

                  <div className="trail-meta-row">
                    <span className="trail-meta-item">
                      <Calendar size={14} /> {formatTrekDate(booking.trekDate)} ({booking.trekDate})
                    </span>
                    <span className="trail-meta-item">
                      <Users size={14} /> {booking.seats} seat(s)
                    </span>
                    <span className="trail-meta-item">
                      <MapPin size={14} /> Pickup: {booking.pickupPoint}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.84rem', color: 'var(--ink-light)' }}>
                    Emergency contact: {booking.emergencyContact}
                    {booking.notes ? ` · Notes: ${booking.notes}` : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', gap: '0.6rem' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700 }}>
                    ₹{booking.totalInr}
                  </div>

                  {booking.status === 'confirmed' && (
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancel(booking.id)}
                    >
                      {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
