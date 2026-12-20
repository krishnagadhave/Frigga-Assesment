import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { AlertBanner } from '../components/AlertBanner.jsx';
import { EmptyState, ErrorBanner, LoadingState } from '../components/StatusStates.jsx';

export function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [severity, setSeverity] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAlerts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getAlerts({ severity, category });
      setAlerts(res.alerts);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [severity, category]);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Weather &amp; Forest Safety Alerts</h1>
          <p className="section-subtitle">
            Active advisories, wind/mist warnings, and Maharashtra Forest Department restrictions across the Sahyadri belt.
          </p>
        </div>
      </div>

      <div className="container">
        <div className="toolbar">
          <div className="chip-row">
            {['', 'critical', 'warning', 'advisory', 'info'].map((sev) => (
              <button
                key={sev || 'all'}
                type="button"
                className={`chip${severity === sev ? ' active' : ''}`}
                onClick={() => setSeverity(sev)}
              >
                {sev ? sev.toUpperCase() : 'All Severities'}
              </button>
            ))}
          </div>

          <select
            className="select"
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{ marginLeft: 'auto' }}
          >
            <option value="">All categories</option>
            <option value="weather">Weather</option>
            <option value="forest">Forest Dept</option>
            <option value="route">Route Safety</option>
            <option value="crowd">Crowd &amp; Traffic</option>
          </select>
        </div>

        {error && <ErrorBanner message={error} onRetry={loadAlerts} />}

        {loading ? (
          <LoadingState message="Checking active safety alerts..." />
        ) : alerts.length === 0 ? (
          <EmptyState
            title="No alerts match this filter"
            description="No active advisories found for the selected severity or category."
          />
        ) : (
          <div className="stack">
            {alerts.map((alert) => (
              <AlertBanner key={alert.id} alert={alert} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
