import { SafetyAlert } from '../models/SafetyAlert.js';
import { Trail } from '../models/Trail.js';
import { FeedPost } from '../models/FeedPost.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const listAlerts = asyncHandler(async (req, res) => {
  const { severity, category, trailId } = req.query;
  const filter = { active: true };

  if (severity && ['info', 'advisory', 'warning', 'critical'].includes(String(severity))) {
    filter.severity = severity;
  }
  if (category && ['weather', 'forest', 'crowd', 'route'].includes(String(category))) {
    filter.category = category;
  }
  if (trailId && /^[0-9a-fA-F]{24}$/.test(String(trailId))) {
    filter.$or = [{ trail: trailId }, { trail: null }];
  }

  const alerts = await SafetyAlert.find(filter)
    .populate('trail', 'name slug region safetyStatus')
    .sort({ createdAt: -1 });

  const severityRank = { critical: 4, warning: 3, advisory: 2, info: 1 };
  alerts.sort((a, b) => (severityRank[b.severity] || 0) - (severityRank[a.severity] || 0));

  res.json({
    count: alerts.length,
    alerts: alerts.map((a) => a.toJSON()),
  });
});

export const getPlatformStats = asyncHandler(async (_req, res) => {
  const [trailsCount, openTrailsCount, activeAlertsCount, feedReportsCount] = await Promise.all([
    Trail.countDocuments({ verified: true }),
    Trail.countDocuments({ safetyStatus: 'open' }),
    SafetyAlert.countDocuments({ active: true }),
    FeedPost.countDocuments(),
  ]);

  res.json({
    trailsCount,
    openTrailsCount,
    activeAlertsCount,
    feedReportsCount,
  });
});
