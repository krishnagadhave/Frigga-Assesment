import mongoose from 'mongoose';

const feedPostSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    trail: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trail',
      required: true,
      index: true,
    },
    condition: {
      type: String,
      enum: ['clear', 'foggy', 'crowded', 'slippery', 'rain', 'parking', 'closed'],
      required: true,
      index: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 6,
      maxlength: 280,
    },
    crowdLevel: {
      type: String,
      enum: ['low', 'moderate', 'high'],
      default: 'moderate',
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id;
        ret.likesCount = Array.isArray(ret.likes) ? ret.likes.length : 0;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

feedPostSchema.index({ createdAt: -1 });

export const FeedPost = mongoose.model('FeedPost', feedPostSchema);
