import crypto from 'crypto';
import { Booking } from '../models/Booking.js';
import { Trail } from '../models/Trail.js';
import { ApiError, asyncHandler } from '../middleware/errorHandler.js';

function generateBookingCode() {
  return `SX-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

export const createBooking = asyncHandler(async (req, res) => {
  const { trailId, trekDate, seats, pickupPoint, emergencyContact, notes } = req.validatedBody;

  const trail = await Trail.findById(trailId);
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

  // Atomically reserve seats so concurrent requests cannot overbook a trek.
  const updatedTrail = await Trail.findOneAndUpdate(
    {
      _id: trailId,
      safetyStatus: { $ne: 'restricted' },
      $expr: { $lte: [{ $add: ['$seatsBooked', seats] }, '$maxSeats'] },
    },
    { $inc: { seatsBooked: seats } },
    { new: true }
  );

  if (!updatedTrail) {
    throw new ApiError(409, 'Not enough seats left for this trek. Please reduce seat count or pick another trail.');
  }

  const booking = await Booking.create({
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
  });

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

  const booking = await Booking.findOne({ _id: id, user: req.user._id });
  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  if (booking.status === 'cancelled') {
    throw new ApiError(400, 'This booking has already been cancelled.');
  }

  booking.status = 'cancelled';
  await booking.save();

  await Trail.findByIdAndUpdate(booking.trail, [
    {
      $set: {
        seatsBooked: { $max: [0, { $subtract: ['$seatsBooked', booking.seats] }] },
      },
    },
  ]);

  res.json({
    message: 'Booking cancelled and seats released.',
    booking: booking.toJSON(),
  });
});
