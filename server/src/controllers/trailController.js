import { Trail } from '../models/Trail.js';
import { SafetyAlert } from '../models/SafetyAlert.js';
import { FeedPost } from '../models/FeedPost.js';
import { ApiError, asyncHandler } from '../middleware/errorHandler.js';
import { PUNE_CENTER, haversineKm } from '../utils/geo.js';
import { getTrailWeather } from '../utils/weather.js';

export const listTrails = asyncHandler(async (req, res) => {
  const { search, difficulty, season, safetyStatus, sort } = req.query;
  const filter = {};

  if (difficulty && ['easy', 'moderate', 'hard'].includes(difficulty)) {
    filter.difficulty = difficulty;
  }
  if (season && ['Post-Monsoon', 'Winter', 'Monsoon', 'All Season'].includes(season)) {
    filter.bestSeason = season;
  }
  if (safetyStatus && ['open', 'caution', 'restricted'].includes(safetyStatus)) {
    filter.safetyStatus = safetyStatus;
  }
  if (search && String(search).trim()) {
    const q = String(search).trim();
    const safeRegex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: safeRegex }, { region: safeRegex }, { baseVillage: safeRegex }, { summary: safeRegex }];
  }

  let sortObj = { verified: -1, name: 1 };
  if (sort === 'price_asc') sortObj = { priceInr: 1 };
  if (sort === 'price_desc') sortObj = { priceInr: -1 };
  if (sort === 'elevation_desc') sortObj = { elevationM: -1 };
  if (sort === 'distance_asc') sortObj = { distanceKm: 1 };

  const trails = await Trail.find(filter).sort(sortObj);

  const enriched = trails.map((trail) => {
    const data = trail.toJSON();
    const [lng, lat] = trail.location.coordinates;
    data.distanceFromPuneKm = haversineKm(PUNE_CENTER.lat, PUNE_CENTER.lng, lat, lng);
    return data;
  });

  res.json({
    count: enriched.length,
    origin: PUNE_CENTER,
    trails: enriched,
  });
});

export const getNearbyTrails = asyncHandler(async (req, res) => {
  const { lat, lng, maxKm } = req.validatedQuery;

  const trails = await Trail.aggregate([
    {
      $geoNear: {
        near: { type: 'Point', coordinates: [lng, lat] },
        distanceField: 'distanceMeters',
        maxDistance: maxKm * 1000,
        spherical: true,
      },
    },
    { $limit: 20 },
  ]);

  const formatted = trails.map((t) => ({
    ...t,
    id: t._id,
    _id: undefined,
    __v: undefined,
    seatsAvailable: Math.max(0, t.maxSeats - t.seatsBooked),
    distanceFromUserKm: Math.round((t.distanceMeters / 1000) * 10) / 10,
    distanceMeters: undefined,
  }));

  res.json({
    count: formatted.length,
    origin: { lat, lng, maxKm },
    trails: formatted,
  });
});

export const getTrailBySlugOrId = asyncHandler(async (req, res) => {
  const { slugOrId } = req.params;
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(slugOrId);

  const trail = isObjectId
    ? await Trail.findById(slugOrId)
    : await Trail.findOne({ slug: slugOrId.toLowerCase() });

  if (!trail) {
    throw new ApiError(404, 'Trail not found.');
  }

  const [alerts, recentFeed, weather] = await Promise.all([
    SafetyAlert.find({
      active: true,
      $or: [{ trail: trail._id }, { trail: null }],
    })
      .sort({ severity: -1, createdAt: -1 })
      .limit(10),
    FeedPost.find({ trail: trail._id })
      .populate('author', 'name city experienceLevel')
      .populate('trail', 'name slug')
      .sort({ createdAt: -1 })
      .limit(8),
    getTrailWeather(trail),
  ]);

  const [lng, lat] = trail.location.coordinates;
  const trailData = trail.toJSON();
  trailData.distanceFromPuneKm = haversineKm(PUNE_CENTER.lat, PUNE_CENTER.lng, lat, lng);

  res.json({
    trail: trailData,
    weather,
    alerts: alerts.map((a) => a.toJSON()),
    recentFeed: recentFeed.map((p) => {
      const json = p.toJSON();
      json.likedByMe = req.user ? p.likes.some((id) => id.equals(req.user._id)) : false;
      delete json.likes;
      return json;
    }),
  });
});
