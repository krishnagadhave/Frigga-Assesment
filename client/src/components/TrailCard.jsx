import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, Compass, MapPin, Users } from 'lucide-react';
import { TopoArtwork } from './TopoArtwork.jsx';

export function formatTrekDate(isoDate) {
  if (!isoDate) return 'TBD';
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function TrailCard({ trail, index = 0 }) {
  const nextDate = trail.trekDates?.[0];
  const seatsLeft = trail.seatsAvailable ?? Math.max(0, trail.maxSeats - trail.seatsBooked);
  const distanceLabel =
    trail.distanceFromUserKm !== undefined
      ? `${trail.distanceFromUserKm} km away`
      : trail.distanceFromPuneKm !== undefined
        ? `${trail.distanceFromPuneKm} km from Pune`
        : null;

  return (
    <article className="trail-card">
      <Link to={`/trails/${trail.slug}`}>
        <div
          className="trail-visual"
          style={{
            background: `linear-gradient(145deg, ${trail.themeColor || '#1f5e4b'} 0%, #10201a 100%)`,
          }}
        >
          <TopoArtwork seed={index + trail.elevationM} />
          <div className="trail-visual-top">
            <span className="badge badge-verified">
              <CheckCircle2 size={11} />
              Verified
            </span>
            <span className={`badge badge-${trail.safetyStatus}`}>{trail.safetyStatus}</span>
          </div>
          <div className="trail-visual-bottom">
            <div>
              <div className="trail-elevation">{trail.elevationM} m</div>
              <div className="trail-region-tag">{trail.region}</div>
            </div>
            {distanceLabel && (
              <span className="trail-distance-pill">
                <Compass size={12} />
                {distanceLabel}
              </span>
            )}
          </div>
        </div>
      </Link>

      <div className="trail-body">
        <div className="trail-title-row">
          <h3>
            <Link to={`/trails/${trail.slug}`}>{trail.name}</Link>
          </h3>
          <span className={`badge badge-${trail.difficulty}`}>{trail.difficulty}</span>
        </div>

        <p className="trail-summary">{trail.summary}</p>

        <div className="trail-meta-row">
          <span className="trail-meta-item">
            <MapPin size={13} />
            {trail.baseVillage}
          </span>
          <span className="trail-meta-item">
            <Clock size={13} />
            {trail.durationHrs} hrs · {trail.distanceKm} km
          </span>
        </div>

        <div className="trail-meta-row">
          <span className="trail-meta-item">
            <Calendar size={13} />
            {formatTrekDate(nextDate)}
          </span>
          <span className="trail-meta-item">
            <Users size={13} />
            {trail.safetyStatus === 'restricted'
              ? 'Paused'
              : seatsLeft > 0
                ? `${seatsLeft} seats left`
                : 'Sold out'}
          </span>
        </div>

        <div className="trail-footer">
          <div className="trail-price">
            ₹{trail.priceInr} <span>/ trekker</span>
          </div>
          <Link to={`/trails/${trail.slug}`} className="btn btn-primary btn-sm">
            View &amp; Book
          </Link>
        </div>
      </div>
    </article>
  );
}
