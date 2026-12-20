import mongoose from 'mongoose';

const pickupPointSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    landmark: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const trailSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    fortType: {
      type: String,
      enum: ['Hill Fort', 'Peak', 'Canyon / Valley', 'Cave Fort'],
      default: 'Hill Fort',
    },
    region: {
      type: String,
      required: true,
      trim: true,
    },
    baseVillage: {
      type: String,
      required: true,
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'moderate', 'hard'],
      required: true,
    },
    elevationM: {
      type: Number,
      required: true,
      min: 100,
    },
    distanceKm: {
      type: Number,
      required: true,
      min: 0.5,
    },
    durationHrs: {
      type: Number,
      required: true,
      min: 1,
    },
    bestSeason: {
      type: String,
      enum: ['Post-Monsoon', 'Winter', 'Monsoon', 'All Season'],
      default: 'Winter',
    },
    summary: {
      type: String,
      required: true,
      maxlength: 600,
    },
    highlights: {
      type: [String],
      default: [],
    },
    trekDates: {
      type: [String],
      default: [],
    },
    priceInr: {
      type: Number,
      required: true,
      min: 0,
    },
    maxSeats: {
      type: Number,
      required: true,
      min: 1,
      default: 25,
    },
    seatsBooked: {
      type: Number,
      default: 0,
      min: 0,
    },
    pickupPoints: {
      type: [pickupPointSchema],
      default: [],
    },
    verified: {
      type: Boolean,
      default: true,
    },
    safetyStatus: {
      type: String,
      enum: ['open', 'caution', 'restricted'],
      default: 'open',
    },
    themeColor: {
      type: String,
      default: '#1f5e4b',
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
        default: 'Point',
      },
      coordinates: {
        // [longitude, latitude]
        type: [Number],
        required: true,
        validate: {
          validator(arr) {
            return (
              Array.isArray(arr) &&
              arr.length === 2 &&
              arr[0] >= -180 &&
              arr[0] <= 180 &&
              arr[1] >= -90 &&
              arr[1] <= 90
            );
          },
          message: 'Coordinates must be [longitude, latitude] within valid bounds.',
        },
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.id = ret._id;
        ret.seatsAvailable = Math.max(0, ret.maxSeats - ret.seatsBooked);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

trailSchema.index({ location: '2dsphere' });
trailSchema.index({ difficulty: 1, bestSeason: 1, safetyStatus: 1 });
trailSchema.index({ name: 'text', region: 'text', baseVillage: 'text', summary: 'text' });

export const Trail = mongoose.model('Trail', trailSchema);
