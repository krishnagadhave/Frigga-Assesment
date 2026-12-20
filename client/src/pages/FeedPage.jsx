import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Send } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { FeedPostCard } from '../components/FeedPostCard.jsx';
import { EmptyState, ErrorBanner, LoadingState } from '../components/StatusStates.jsx';

const CONDITIONS = [
  { value: '', label: 'All conditions' },
  { value: 'clear', label: 'Clear Sky' },
  { value: 'foggy', label: 'Fog / Mist' },
  { value: 'crowded', label: 'Crowded' },
  { value: 'slippery', label: 'Slippery' },
  { value: 'rain', label: 'Rain' },
  { value: 'parking', label: 'Parking' },
  { value: 'closed', label: 'Closed' },
];

export function FeedPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [trails, setTrails] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filterTrailId, setFilterTrailId] = useState(searchParams.get('trailId') || '');
  const [filterCondition, setFilterCondition] = useState('');

  const [postTrailId, setPostTrailId] = useState(searchParams.get('trailId') || '');
  const [condition, setCondition] = useState('clear');
  const [crowdLevel, setCrowdLevel] = useState('moderate');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formMsg, setFormMsg] = useState('');

  useEffect(() => {
    api
      .getTrails()
      .then((res) => {
        setTrails(res.trails);
        if (!postTrailId && res.trails.length > 0) {
          setPostTrailId(res.trails[0].id);
        }
      })
      .catch(() => {});
  }, [postTrailId]);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getFeed({
        trailId: filterTrailId,
        condition: filterCondition,
      });
      setPosts(res.posts);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filterTrailId, filterCondition]);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!user) {
      navigate('/auth');
      return;
    }
    setSubmitting(true);
    setError('');
    setFormMsg('');
    try {
      const res = await api.createFeedPost({
        trailId: postTrailId,
        condition,
        crowdLevel,
        message,
      });
      setPosts((prev) => [res.post, ...prev]);
      setMessage('');
      setFormMsg('Live trail condition posted!');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLike(postId) {
    if (!user) {
      navigate('/auth');
      return;
    }
    try {
      const res = await api.toggleLike(postId);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, likesCount: res.likesCount, likedByMe: res.likedByMe } : p
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(postId) {
    try {
      await api.deleteFeedPost(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Live Trail Condition Feed</h1>
          <p className="section-subtitle">
            Real-time, Twitter-style updates from trekkers on the trail — weather, crowd rush, slippery patches &amp; parking.
          </p>
        </div>
      </div>

      <div className="container">
        <div className="detail-layout" style={{ gridTemplateColumns: '0.95fr 1.55fr' }}>
          <div className="feed-composer sticky-panel">
            <h2 style={{ fontSize: '1.2rem', marginBottom: '0.35rem' }}>Post a Trail Update</h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', marginBottom: '1rem' }}>
              Help fellow Pune trekkers skip bad weather and crowded bottlenecks.
            </p>

            {formMsg && <div className="success-banner">{formMsg}</div>}
            {!user ? (
              <div style={{ background: 'var(--bg)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                <p style={{ fontSize: '0.9rem', marginBottom: '0.75rem', color: 'var(--ink-muted)' }}>
                  Sign in to share live trail updates or mark helpful reports.
                </p>
                <Link to="/auth" className="btn btn-primary btn-sm">
                  Log in / Sign up
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="feed-trail">Trail / Fort</label>
                  <select
                    id="feed-trail"
                    className="select"
                    value={postTrailId}
                    onChange={(e) => setPostTrailId(e.target.value)}
                    required
                  >
                    {trails.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.region})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="feed-condition">Condition</label>
                    <select
                      id="feed-condition"
                      className="select"
                      value={condition}
                      onChange={(e) => setCondition(e.target.value)}
                    >
                      {CONDITIONS.filter((c) => c.value).map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="feed-crowd">Crowd Level</label>
                    <select
                      id="feed-crowd"
                      className="select"
                      value={crowdLevel}
                      onChange={(e) => setCrowdLevel(e.target.value)}
                    >
                      <option value="low">Low</option>
                      <option value="moderate">Moderate</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="feed-message">
                    Live Update ({message.length}/280)
                  </label>
                  <textarea
                    id="feed-message"
                    className="textarea"
                    rows={4}
                    maxLength={280}
                    placeholder="e.g. Heavy fog near Suvela Machi at 7 AM, steps damp near Padmavati. Start early for parking!"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-accent" style={{ width: '100%' }} disabled={submitting}>
                  <Send size={15} />
                  {submitting ? 'Posting...' : 'Publish Live Report'}
                </button>
              </form>
            )}
          </div>

          <div className="stack">
            <div className="toolbar" style={{ marginBottom: '0.25rem' }}>
              <select
                className="select"
                aria-label="Filter feed by trail"
                value={filterTrailId}
                onChange={(e) => setFilterTrailId(e.target.value)}
              >
                <option value="">All trails</option>
                {trails.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>

              <div className="chip-row">
                {CONDITIONS.map((c) => (
                  <button
                    key={c.value || 'all'}
                    type="button"
                    className={`chip${filterCondition === c.value ? ' active' : ''}`}
                    onClick={() => setFilterCondition(c.value)}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {error && <ErrorBanner message={error} onRetry={loadFeed} />}

            {loading ? (
              <LoadingState message="Loading live trail updates..." />
            ) : posts.length === 0 ? (
              <EmptyState
                title="No reports for this filter"
                description="Try another condition tag or publish the first live update for this trail."
              />
            ) : (
              posts.map((post) => (
                <FeedPostCard
                  key={post.id}
                  post={post}
                  currentUserId={user?.id}
                  onLike={handleLike}
                  onDelete={handleDelete}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
