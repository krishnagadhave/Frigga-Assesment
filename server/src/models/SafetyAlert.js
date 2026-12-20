import mongoose from 'mongoose';

const safetyAlertSchema = new mongoose.Schema(
  {
    trail: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trail',
      default: null, // null indicates a Sahyadri region-wide advisory
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    severity: {
      type: String,
      enum: ['info', 'advisory', 'warning', 'critical'],
      default: 'advisory',
      index: true,
    },
    category: {
      type: String,
      enum: ['weather', 'forest', 'crowd', 'route'],
      required: true,
    },
    source: {
      type: String,
      default: 'Forest Dept / SAHYADRI X Desk',
      trim: true,
    },
    active: {
      type: Boolean,
      default: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const SafetyAlert = mongoose.model('SafetyAlert', safetyAlertSchema);
