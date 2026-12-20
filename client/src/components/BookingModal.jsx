import { useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../api/client.js';
import { formatTrekDate } from './TrailCard.jsx';

export function BookingModal({ trail, onClose, onSuccess }) {
  const seatsLeft = trail.seatsAvailable ?? Math.max(0, trail.maxSeats - trail.seatsBooked);
  const maxSelectable = Math.min(8, Math.max(1, seatsLeft));

  const [trekDate, setTrekDate] = useState(trail.trekDates?.[0] || '');
  const [seats, setSeats] = useState(1);
  const [pickupPoint, setPickupPoint] = useState(trail.pickupPoints?.[0]?.name || '');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.createBooking({
        trailId: trail.id,
        trekDate,
        seats: Number(seats),
        pickupPoint,
        emergencyContact,
        notes,
      });
      onSuccess(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="booking-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="booking-modal-title">Book Verified Trek</h2>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
              {trail.name} · {seatsLeft} seats currently open
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="trek-date">Weekend Batch Date</label>
              <select
                id="trek-date"
                className="select"
                value={trekDate}
                onChange={(e) => setTrekDate(e.target.value)}
                required
              >
                {trail.trekDates.map((d) => (
                  <option key={d} value={d}>
                    {formatTrekDate(d)} ({d})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="trek-seats">Seats (max {maxSelectable})</label>
              <input
                id="trek-seats"
                type="number"
                className="input"
                min={1}
                max={maxSelectable}
                value={seats}
                onChange={(e) => setSeats(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="pickup-point">Pune Pickup Point</label>
            <select
              id="pickup-point"
              className="select"
              value={pickupPoint}
              onChange={(e) => setPickupPoint(e.target.value)}
              required
            >
              {trail.pickupPoints.map((pt) => (
                <option key={pt.name} value={pt.name}>
                  {pt.name} — {pt.time}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="emergency-contact">Emergency Contact Number</label>
            <input
              id="emergency-contact"
              type="tel"
              className="input"
              placeholder="+91 98220 11223"
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="booking-notes">Notes (optional)</label>
            <textarea
              id="booking-notes"
              className="textarea"
              rows={2}
              placeholder="First trek, rental poles needed, dietary preference..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="summary-box">
            <div>
              <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                ₹{trail.priceInr} × {Number(seats) || 1} trekker(s)
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-light)' }}>
                Includes transport from Pune, breakfast &amp; trek lead
              </div>
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 700 }}>
              ₹{trail.priceInr * (Number(seats) || 1)}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-accent" disabled={submitting}>
              {submitting ? 'Confirming...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
