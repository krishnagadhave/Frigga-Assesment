import { Mountain } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Mountain size={18} color="#f4d1b5" />
          <span>
            <strong style={{ color: '#fff' }}>SAHYADRI X</strong> — Verified Sahyadri trails, Pune pickups &amp; live trek safety.
          </span>
        </div>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to="/trails">Trails</Link>
          <Link to="/feed">Live Feed</Link>
          <Link to="/alerts">Safety Alerts</Link>
          <span style={{ opacity: 0.7 }}>MERN Stack Assessment Project</span>
        </div>
      </div>
    </footer>
  );
}
