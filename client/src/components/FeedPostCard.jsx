import { Heart, MapPin, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const CONDITION_STYLES = {
  clear: { label: 'Clear Sky', cls: 'badge-open' },
  foggy: { label: 'Fog / Mist', cls: 'badge-info' },
  crowded: { label: 'Crowded', cls: 'badge-moderate' },
  slippery: { label: 'Slippery', cls: 'badge-moderate' },
  rain: { label: 'Rain', cls: 'badge-info' },
  parking: { label: 'Parking Info', cls: 'badge-neutral' },
  closed: { label: 'Route Closed', cls: 'badge-restricted' },
};

function timeAgo(iso) {
  const diffSec = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

export function FeedPostCard({ post, currentUserId, onLike, onDelete }) {
  const cond = CONDITION_STYLES[post.condition] || { label: post.condition, cls: 'badge-neutral' };
  const authorName = post.author?.name || 'Sahyadri Trekker';
  const initials = authorName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const isOwner = currentUserId && post.author?.id === currentUserId;

  return (
    <article className="feed-card">
      <div className="feed-header">
        <div className="feed-author">
          <div className="avatar">{initials}</div>
          <div>
            <div className="author-name">{authorName}</div>
            <div className="author-sub">
              {post.author?.city || 'Pune'} · {timeAgo(post.createdAt)}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          <span className={`badge ${cond.cls}`}>{cond.label}</span>
          {post.crowdLevel && <span className="badge badge-neutral">Crowd: {post.crowdLevel}</span>}
        </div>
      </div>

      <p className="feed-message">{post.message}</p>

      <div className="feed-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          {post.trail?.slug && (
            <Link to={`/trails/${post.trail.slug}`} className="trail-meta-item" style={{ fontWeight: 600, color: 'var(--forest)', fontSize: '0.84rem' }}>
              <MapPin size={14} />
              {post.trail.name}
            </Link>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          {onLike && (
            <button
              type="button"
              className={`like-btn${post.likedByMe ? ' liked' : ''}`}
              onClick={() => onLike(post.id)}
              aria-label="Mark report as helpful"
            >
              <Heart size={13} fill={post.likedByMe ? 'currentColor' : 'none'} />
              Helpful ({post.likesCount ?? 0})
            </button>
          )}
          {isOwner && onDelete && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--danger)' }}
              onClick={() => onDelete(post.id)}
              aria-label="Delete your trail report"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
