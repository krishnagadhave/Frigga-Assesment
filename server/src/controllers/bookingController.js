import crypto from 'crypto';
import mongoose from 'mongoose';
import { Booking } from '../models/Booking.js';
import { Trail } from '../models/Trail.js';
import { ApiError, asyncHandler } from '../middleware/errorHandler.js';

function generateBookingCode() {
  return `SX-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

export const createBooking = asyncHandler(async (req, res) => {
  const { trailId, trekDate, seats, pickupPoint, emergencyContact, notes } = req.validatedBody;
  const session = await mongoose.startSession();
  let booking;
  let updatedTrail;

  try {
    await session.withTransaction(async () => {
      const trail = await Trail.findById(trailId).session(session);
      if (!trail) {
        throw new ApiError(404, 'Selected trail was not found.');
      }

      if (trail.safetyStatus === 'restricted') {
        throw new ApiError(400, 'Bookings are temporarily paused due to a forest/weather restriction on this trail.');
      }

      if (!trail.trekDates.includes(trekDate)) {
        throw new ApiError(400, 'Please select one of the verified upcoming weekend trek dates.');
      }

      const validPickup = trail.pickupPoints.some((p) => p.name === pickupPoint);
      if (!validPickup) {
        throw new ApiError(400, 'Please choose a valid Pune pickup point for this trek.');
      }

      updatedTrail = await Trail.findOneAndUpdate(
        {
          _id: trailId,
          safetyStatus: { $ne: 'restricted' },
          $expr: { $lte: [{ $add: ['$seatsBooked', seats] }, '$maxSeats'] },
        },
        { $inc: { seatsBooked: seats } },
        { new: true, session }
      );

      if (!updatedTrail) {
        throw new ApiError(409, 'Not enough seats left for this trek. Please reduce seat count or pick another trail.');
      }

      [booking] = await Booking.create(
        [
          {
            user: req.user._id,
            trail: trail._id,
            trekDate,
            seats,
            pickupPoint,
            emergencyContact,
            notes,
            pricePerSeatInr: trail.priceInr,
            totalInr: trail.priceInr * seats,
            bookingCode: generateBookingCode(),
          },
        ],
        { session }
      );
    });
  } finally {
    await session.endSession();
  }

  await booking.populate('trail', 'name slug region difficulty elevationM baseVillage pickupPoints themeColor');

  res.status(201).json({
    booking: booking.toJSON(),
    seatsAvailable: Math.max(0, updatedTrail.maxSeats - updatedTrail.seatsBooked),
  });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('trail', 'name slug region difficulty elevationM baseVillage safetyStatus themeColor')
    .sort({ createdAt: -1 });

  res.json({
    count: bookings.length,
    bookings: bookings.map((b) => b.toJSON()),
  });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const session = await mongoose.startSession();
  let booking;

  try {
    await session.withTransaction(async () => {
      const existing = await Booking.findOne({ _id: id, user: req.user._id }).session(session);
      if (!existing) {
        throw new ApiError(404, 'Booking not found.');
      }

      if (existing.status === 'cancelled') {
        throw new ApiError(400, 'This booking has already been cancelled.');
      }

      booking = await Booking.findOneAndUpdate(
        { _id: id, user: req.user._id, status: 'confirmed' },
        { $set: { status: 'cancelled' } },
        { new: true, session }
      );

      if (!booking) {
        throw new ApiError(400, 'This booking has already been cancelled.');
      }

      const updatedTrail = await Trail.findOneAndUpdate(
        { _id: booking.trail, seatsBooked: { $gte: booking.seats } },
        { $inc: { seatsBooked: -booking.seats } },
        { new: true, session }
      );

      if (!updatedTrail) {
        throw new ApiError(409, 'The trail seat count could not be reconciled with this booking.');
      }
    });
  } finally {
    await session.endSession();
  }

  res.json({
    message: 'Booking cancelled and seats released.',
    booking: booking.toJSON(),
  });
});
