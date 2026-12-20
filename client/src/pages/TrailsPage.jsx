import { useCallback, useEffect, useState } from 'react';
import { Compass, RotateCcw, Search, X } from 'lucide-react';
import { api } from '../api/client.js';
import { TrailCard } from '../components/TrailCard.jsx';
import { EmptyState, ErrorBanner, LoadingState } from '../components/StatusStates.jsx';

const PUNE_FALLBACK = { lat: 18.5204, lng: 73.8567, label: 'Pune City Center (Shivajinagar)' };

export function TrailsPage() {
  const [trails, setTrails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [season, setSeason] = useState('');
  const [sort, setSort] = useState('');
  const [openOnly, setOpenOnly] = useState(false);

  const [nearbyOrigin, setNearbyOrigin] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('');

  const fetchTrails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (nearbyOrigin) {
        const res = await api.getNearbyTrails({
          lat: nearbyOrigin.lat,
          lng: nearbyOrigin.lng,
          maxKm: 250,
        });
        let filtered = res.trails;
        if (difficulty) filtered = filtered.filter((t) => t.difficulty === difficulty);
        if (season) filtered = filtered.filter((t) => t.bestSeason === season);
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          filtered = filtered.filter(
            (t) =>
              t.name.toLowerCase().includes(q) ||
              t.region.toLowerCase().includes(q) ||
              t.baseVillage.toLowerCase().includes(q)
          );
        }
        setTrails(openOnly ? filtered.filter((trail) => trail.safetyStatus === 'open') : filtered);
      } else {
        const res = await api.getTrails({ search, difficulty, season, sort });
        setTrails(openOnly ? res.trails.filter((trail) => trail.safetyStatus === 'open') : res.trails);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, difficulty, season, sort, nearbyOrigin, openOnly]);

  useEffect(() => {
    const timer = setTimeout(fetchTrails, 180);
    return () => clearTimeout(timer);
  }, [fetchTrails]);

  function handleUseGps() {
    setGpsStatus('Detecting your location...');
    if (!navigator.geolocation) {
      setNearbyOrigin(PUNE_FALLBACK);
      setGpsStatus('GPS unavailable in this browser — sorted from Pune City Center.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setNearbyOrigin({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: `Your GPS (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`,
        });
        setGpsStatus('');
      },
      () => {
        setNearbyOrigin(PUNE_FALLBACK);
        setGpsStatus('Location permission skipped — showing trails nearest to Pune City Center.');
      },
      { timeout: 6000 }
    );
  }

  function handleReset() {
    setSearch('');
    setDifficulty('');
    setSeason('');
    setSort('');
    setOpenOnly(false);
    setNearbyOrigin(null);
    setGpsStatus('');
  }

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Verified Sahyadri Trails &amp; GPS Discovery</h1>
          <p className="section-subtitle">
            Filter forts around Pune by difficulty, season, or sort by exact geospatial distance from your GPS.
          </p>
        </div>
      </div>

      <div className="container">
        <div className="toolbar">
          <div className="search-wrap">
            <Search size={16} />
            <input
              type="search"
              className="input"
              placeholder="Search fort, base village, or region (e.g. Rajgad, Velhe)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select"
            aria-label="Filter by difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="">All difficulties</option>
            <option value="easy">Easy</option>
            <option value="moderate">Moderate</option>
            <option value="hard">Hard</option>
          </select>

          <select
            className="select"
            aria-label="Filter by best season"
            value={season}
            onChange={(e) => setSeason(e.target.value)}
          >
            <option value="">All seasons</option>
            <option value="Post-Monsoon">Post-Monsoon</option>
            <option value="Winter">Winter</option>
            <option value="Monsoon">Monsoon</option>
            <option value="All Season">All Season</option>
          </select>

          {!nearbyOrigin && (
            <select
              className="select"
              aria-label="Sort trails"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="">Sort: Default</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="elevation_desc">Highest Elevation</option>
              <option value="distance_asc">Shortest Hike</option>
            </select>
          )}

          <button
            type="button"
            className={`chip${openOnly ? ' active' : ''}`}
            aria-pressed={openOnly}
            onClick={() => setOpenOnly((current) => !current)}
          >
            Open Only
          </button>

          <button type="button" className="btn btn-accent" onClick={handleUseGps}>
            <Compass size={16} />
            Near Me (GPS)
          </button>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleReset}
            title="Reset filters"
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>

        {(nearbyOrigin || gpsStatus) && (
          <div className="nearby-banner">
            <div>
              <strong>Geospatial Discovery Active:</strong>{' '}
              {gpsStatus || `Sorted nearest to ${nearbyOrigin.label} using MongoDB 2dsphere query.`}
            </div>
            {nearbyOrigin && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setNearbyOrigin(null);
                  setGpsStatus('');
                }}
              >
                <X size={14} />
                Exit GPS Sort
              </button>
            )}
          </div>
        )}

        {error && <ErrorBanner message={error} onRetry={fetchTrails} />}

        {loading ? (
          <LoadingState message="Finding Sahyadri trails..." />
        ) : trails.length === 0 ? (
          <EmptyState
            title="No matching trails found"
            description="Try clearing your search term or switching difficulty/season filters."
            action={
              <button type="button" className="btn btn-primary" onClick={handleReset}>
                Show all trails
              </button>
            }
          />
        ) : (
          <div className="card-grid">
            {trails.map((trail, idx) => (
              <TrailCard key={trail.id} trail={trail} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
