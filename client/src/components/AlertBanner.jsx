import { AlertTriangle, CloudRain, Info, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

const SEVERITY_ICON = {
  critical: ShieldAlert,
  warning: AlertTriangle,
  advisory: CloudRain,
  info: Info,
};

export function AlertBanner({ alert }) {
  const Icon = SEVERITY_ICON[alert.severity] || Info;

  return (
    <div className={`alert-card alert-${alert.severity}`}>
      <Icon size={20} style={{ flexShrink: 0, marginTop: '0.15rem' }} />
      <div className="alert-body">
        <div className="alert-top">
          <span className="alert-title">{alert.title}</span>
          <span className="badge badge-neutral">{alert.category}</span>
          {alert.trail?.name ? (
            <Link
              to={`/trails/${alert.trail.slug}`}
              className="badge"
              style={{ background: 'rgba(255,255,255,0.65)', color: 'inherit' }}
            >
              {alert.trail.name}
            </Link>
          ) : (
            <span className="badge" style={{ background: 'rgba(255,255,255,0.6)', color: 'inherit' }}>
              All Sahyadri
            </span>
          )}
        </div>
        <p className="alert-message">{alert.message}</p>
        <div className="alert-meta">Source: {alert.source}</div>
      </div>
    </div>
  );
}
