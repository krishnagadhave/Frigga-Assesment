import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-for-sahyadri-x-api-suite';
process.env.ENABLE_LIVE_WEATHER = 'false';

import { createApp } from '../src/app.js';
import { Trail } from '../src/models/Trail.js';
import { User } from '../src/models/User.js';
import { Booking } from '../src/models/Booking.js';
import { FeedPost } from '../src/models/FeedPost.js';
import { SafetyAlert } from '../src/models/SafetyAlert.js';

const TEST_MONGO_URI = process.env.TEST_MONGO_URI;

let app;
let mongoServer;
let openTrail;
let restrictedTrail;
let raceTrail;
let userToken;
let otherToken;
let createdBookingId;
let createdPostId;

before(async () => {
  if (TEST_MONGO_URI) {
    await mongoose.connect(TEST_MONGO_URI);
  } else {
    mongoServer = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    await mongoose.connect(mongoServer.getUri());
  }

  await Promise.all([
    User.deleteMany({}),
    Trail.deleteMany({}),
    Booking.deleteMany({}),
    FeedPost.deleteMany({}),
    SafetyAlert.deleteMany({}),
  ]);
  await Trail.syncIndexes();

  openTrail = await Trail.create({
    slug: 'rajgad-test',
    name: 'Rajgad Fort',
    region: 'Velhe',
    baseVillage: 'Gunjavane',
    difficulty: 'moderate',
    elevationM: 1376,
    distanceKm: 11.2,
    durationHrs: 6.5,
    bestSeason: 'Post-Monsoon',
    summary: 'Historic Sahyadri fort used for automated API testing.',
    highlights: ['Padmavati Temple'],
    trekDates: ['2026-12-26', '2026-12-27'],
    priceInr: 899,
    maxSeats: 5,
    seatsBooked: 1,
    pickupPoints: [{ name: 'FC Road', time: '05:20 AM', landmark: 'Goodluck Chowk' }],
    safetyStatus: 'open',
    location: { type: 'Point', coordinates: [73.6822, 18.2462] },
  });

  restrictedTrail = await Trail.create({
    slug: 'andharban-test',
    name: 'Andharban Forest',
    region: 'Tamhini',
    baseVillage: 'Pimpri Dam',
    difficulty: 'moderate',
    elevationM: 659,
    distanceKm: 13.0,
    durationHrs: 5.5,
    bestSeason: 'Monsoon',
    summary: 'Restricted test trail to verify safety booking blocks.',
    trekDates: ['2026-12-26'],
    priceInr: 1099,
    maxSeats: 10,
    seatsBooked: 0,
    pickupPoints: [{ name: 'Wakad Bridge', time: '05:30 AM' }],
    safetyStatus: 'restricted',
    location: { type: 'Point', coordinates: [73.4011, 18.4526] },
  });

  raceTrail = await Trail.create({
    slug: 'booking-race-test',
    name: 'Booking Race Test Trail',
    region: 'Velhe',
    baseVillage: 'Gunjavane',
    difficulty: 'easy',
    elevationM: 800,
    distanceKm: 5,
    durationHrs: 3,
    bestSeason: 'Winter',
    summary: 'Trail with one remaining seat for concurrency testing.',
    trekDates: ['2026-12-26'],
    priceInr: 500,
    maxSeats: 2,
    seatsBooked: 1,
    verified: false,
    pickupPoints: [{ name: 'FC Road', time: '05:20 AM' }],
    safetyStatus: 'open',
    location: { type: 'Point', coordinates: [0, 0] },
  });

  await SafetyAlert.create({
    trail: restrictedTrail._id,
    title: 'Test Restriction Alert',
    message: 'Stream level too high for group trek.',
    severity: 'critical',
    category: 'forest',
    active: true,
  });

  app = createApp();
});

after(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('Health & Auth APIs', () => {
  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('POST /api/auth/register creates a user and rejects duplicates', async () => {
    const payload = {
      name: 'Krishna Test',
      email: 'krishna@test.in',
      password: 'Password123',
      city: 'Pune',
      experienceLevel: 'intermediate',
    };

    const res = await request(app).post('/api/auth/register').send(payload);
    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'krishna@test.in');
    assert.equal(res.body.user.passwordHash, undefined);
    userToken = res.body.token;

    const dup = await request(app).post('/api/auth/register').send(payload);
    assert.equal(dup.status, 409);

    const other = await request(app).post('/api/auth/register').send({
      name: 'Second Trekker',
      email: 'other@test.in',
      password: 'Password123',
    });
    assert.equal(other.status, 201);
    otherToken = other.body.token;
  });

  it('POST /api/auth/login validates password and returns JWT', async () => {
    const bad = await request(app)
      .post('/api/auth/login')
      .send({ email: 'krishna@test.in', password: 'wrong' });
    assert.equal(bad.status, 401);

    const good = await request(app)
      .post('/api/auth/login')
      .send({ email: 'krishna@test.in', password: 'Password123' });
    assert.equal(good.status, 200);
    assert.ok(good.body.token);
  });

  it('GET /api/auth/me rejects missing token and accepts valid token', async () => {
    const unauth = await request(app).get('/api/auth/me');
    assert.equal(unauth.status, 401);

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(me.status, 200);
    assert.equal(me.body.user.email, 'krishna@test.in');
  });
});

describe('Trails & Geospatial Discovery APIs', () => {
  it('GET /api/trails lists and filters trails', async () => {
    const res = await request(app).get('/api/trails?search=Rajgad');
    assert.equal(res.status, 200);
    assert.equal(res.body.count, 1);
    assert.equal(res.body.trails[0].slug, 'rajgad-test');
    assert.equal(res.body.trails[0].seatsAvailable, 4);
  });

  it('GET /api/trails/nearby sorts by MongoDB 2dsphere distance', async () => {
    const res = await request(app).get('/api/trails/nearby?lat=18.5204&lng=73.8567&maxKm=100');
    assert.equal(res.status, 200);
    assert.equal(res.body.count, 2);
    assert.ok(res.body.trails[0].distanceFromUserKm <= res.body.trails[1].distanceFromUserKm);
  });

  it('GET /api/trails/nearby rejects invalid coordinates', async () => {
    const res = await request(app).get('/api/trails/nearby?lat=999&lng=73.85');
    assert.equal(res.status, 400);
  });

  it('GET /api/trails/:slug returns weather, alerts, and trail details', async () => {
    const res = await request(app).get('/api/trails/rajgad-test');
    assert.equal(res.status, 200);
    assert.equal(res.body.trail.name, 'Rajgad Fort');
    assert.ok(res.body.weather.temperatureC !== undefined);
    assert.equal(res.body.weather.source, 'estimated');
  });
});

describe('Query Validation APIs', () => {
  it('accepts valid trail filters and rejects invalid values', async () => {
    const valid = await request(app).get('/api/trails').query({
      difficulty: 'moderate',
      season: 'Post-Monsoon',
      safetyStatus: 'open',
      sort: 'distance_asc',
    });
    assert.equal(valid.status, 200);
    assert.equal(valid.body.count, 1);
    assert.equal(valid.body.trails[0].slug, 'rajgad-test');

    const invalid = await request(app).get('/api/trails').query({ difficulty: 'expert' });
    assert.equal(invalid.status, 400);
    assert.ok(invalid.body.error);
    assert.equal(invalid.body.details[0].field, 'difficulty');
  });

  it('rejects invalid feed filters and out-of-range limits', async () => {
    const invalidCondition = await request(app).get('/api/feed?condition=sunny');
    assert.equal(invalidCondition.status, 400);
    assert.equal(invalidCondition.body.details[0].field, 'condition');

    const invalidTrail = await request(app).get('/api/feed?trailId=not-an-id');
    assert.equal(invalidTrail.status, 400);
    assert.equal(invalidTrail.body.details[0].field, 'trailId');

    const invalidLimit = await request(app).get('/api/feed?limit=61');
    assert.equal(invalidLimit.status, 400);
    assert.equal(invalidLimit.body.details[0].field, 'limit');

    const valid = await request(app).get('/api/feed?condition=foggy&limit=5');
    assert.equal(valid.status, 200);
  });

  it('rejects invalid alert filters and accepts valid ones', async () => {
    const invalidSeverity = await request(app).get('/api/alerts?severity=urgent');
    assert.equal(invalidSeverity.status, 400);
    assert.equal(invalidSeverity.body.details[0].field, 'severity');

    const invalidCategory = await request(app).get('/api/alerts?category=travel');
    assert.equal(invalidCategory.status, 400);
    assert.equal(invalidCategory.body.details[0].field, 'category');

    const invalidTrail = await request(app).get('/api/alerts?trailId=bad');
    assert.equal(invalidTrail.status, 400);
    assert.equal(invalidTrail.body.details[0].field, 'trailId');

    const valid = await request(app).get('/api/alerts?severity=critical&category=forest');
    assert.equal(valid.status, 200);
    assert.equal(valid.body.count, 1);
  });
});

describe('Atomic Booking Lifecycle APIs', () => {
  it('rejects restricted trail and overbooking', async () => {
    const restrictedRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        trailId: restrictedTrail._id.toString(),
        trekDate: '2026-12-26',
        seats: 1,
        pickupPoint: 'Wakad Bridge',
        emergencyContact: '9822011223',
      });
    assert.equal(restrictedRes.status, 400);

    const overbookRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        trailId: openTrail._id.toString(),
        trekDate: '2026-12-26',
        seats: 6,
        pickupPoint: 'FC Road',
        emergencyContact: '9822011223',
      });
    assert.equal(overbookRes.status, 409);
  });

  it('creates a booking, updates seats, cancels and releases seats', async () => {
    const createRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        trailId: openTrail._id.toString(),
        trekDate: '2026-12-26',
        seats: 2,
        pickupPoint: 'FC Road',
        emergencyContact: '+91 98220 11223',
      });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.booking.totalInr, 1798);
    assert.equal(createRes.body.seatsAvailable, 2);
    createdBookingId = createRes.body.booking.id;

    const myRes = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(myRes.status, 200);
    assert.equal(myRes.body.count, 1);

    const cancellationResults = await Promise.all([
      request(app)
        .patch(`/api/bookings/${createdBookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`),
      request(app)
        .patch(`/api/bookings/${createdBookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`),
    ]);
    assert.deepEqual(
      cancellationResults.map((res) => res.status).sort(),
      [200, 400]
    );

    const refreshed = await Trail.findById(openTrail._id);
    assert.equal(refreshed.seatsBooked, 1);
    const cancelledBooking = await Booking.findById(createdBookingId);
    assert.equal(cancelledBooking.status, 'cancelled');
  });

  it('allows only one concurrent booking for the final available seat', async () => {
    const requests = [1, 2].map(() =>
      request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          trailId: raceTrail._id.toString(),
          trekDate: '2026-12-26',
          seats: 1,
          pickupPoint: 'FC Road',
          emergencyContact: '9822011223',
        })
    );
    const results = await Promise.all(requests);

    assert.deepEqual(
      results.map((res) => res.status).sort(),
      [201, 409]
    );
    const refreshedTrail = await Trail.findById(raceTrail._id);
    assert.equal(refreshedTrail.seatsBooked, 2);
    assert.equal(await Booking.countDocuments({ trail: raceTrail._id }), 1);
  });

  it('rolls back the seat reservation when booking creation fails', async () => {
    const originalCreate = Booking.create;
    Booking.create = async () => {
      throw new Error('Simulated booking persistence failure.');
    };

    let response;
    try {
      response = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          trailId: openTrail._id.toString(),
          trekDate: '2026-12-26',
          seats: 1,
          pickupPoint: 'FC Road',
          emergencyContact: '9822011223',
        });
    } finally {
      Booking.create = originalCreate;
    }

    assert.equal(response.status, 500);
    const refreshedTrail = await Trail.findById(openTrail._id);
    assert.equal(refreshedTrail.seatsBooked, 1);
  });
});

describe('Live Feed & Safety Alerts APIs', () => {
  it('returns structured 400 validation errors for invalid feed-post inputs', async () => {
    const shortMessage = await request(app)
      .post('/api/feed')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        trailId: openTrail._id.toString(),
        condition: 'foggy',
        message: 'short',
      });
    assert.equal(shortMessage.status, 400);
    assert.ok(shortMessage.body.error);
    assert.ok(Array.isArray(shortMessage.body.details));

    const invalidTrail = await request(app)
      .post('/api/feed')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        trailId: 'not-an-object-id',
        condition: 'foggy',
        message: 'A valid length message.',
      });
    assert.equal(invalidTrail.status, 400);
    assert.ok(invalidTrail.body.error);
    assert.ok(Array.isArray(invalidTrail.body.details));
  });

  it('creates, likes, protects ownership, and deletes a feed post', async () => {
    const createRes = await request(app)
      .post('/api/feed')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        trailId: openTrail._id.toString(),
        condition: 'foggy',
        crowdLevel: 'low',
        message: 'Clear morning sunrise at Padmavati with light mist near Balekilla.',
      });
    assert.equal(createRes.status, 201);
    createdPostId = createRes.body.post.id;

    const likeRes = await request(app)
      .post(`/api/feed/${createdPostId}/like`)
      .set('Authorization', `Bearer ${otherToken}`);
    assert.equal(likeRes.status, 200);
    assert.equal(likeRes.body.likesCount, 1);
    assert.equal(likeRes.body.likedByMe, true);

    const forbidDelete = await request(app)
      .delete(`/api/feed/${createdPostId}`)
      .set('Authorization', `Bearer ${otherToken}`);
    assert.equal(forbidDelete.status, 403);

    const deleteRes = await request(app)
      .delete(`/api/feed/${createdPostId}`)
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(deleteRes.status, 200);
  });

  it('returns active safety alerts and platform stats', async () => {
    const alertsRes = await request(app).get('/api/alerts?severity=critical');
    assert.equal(alertsRes.status, 200);
    assert.equal(alertsRes.body.count, 1);

    const statsRes = await request(app).get('/api/alerts/stats');
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.trailsCount, 2);
    assert.equal(statsRes.body.activeAlertsCount, 1);
  });
});
