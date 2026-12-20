import { FeedPost } from '../models/FeedPost.js';
import { Trail } from '../models/Trail.js';
import { ApiError, asyncHandler } from '../middleware/errorHandler.js';

function serializePost(postDoc, userId) {
  const json = postDoc.toJSON();
  json.likedByMe = userId ? postDoc.likes.some((id) => id.equals(userId)) : false;
  delete json.likes;
  return json;
}

export const listFeedPosts = asyncHandler(async (req, res) => {
  const { trailId, condition, limit } = req.query;
  const filter = {};

  if (trailId && /^[0-9a-fA-F]{24}$/.test(String(trailId))) {
    filter.trail = trailId;
  }
  if (
    condition &&
    ['clear', 'foggy', 'crowded', 'slippery', 'rain', 'parking', 'closed'].includes(String(condition))
  ) {
    filter.condition = condition;
  }

  const maxLimit = Math.min(Math.max(Number(limit) || 30, 1), 60);

  const posts = await FeedPost.find(filter)
    .populate('author', 'name city experienceLevel')
    .populate('trail', 'name slug region difficulty')
    .sort({ createdAt: -1 })
    .limit(maxLimit);

  res.json({
    count: posts.length,
    posts: posts.map((post) => serializePost(post, req.user?._id)),
  });
});

export const createFeedPost = asyncHandler(async (req, res) => {
  const { trailId, condition, crowdLevel, message } = req.validatedBody;

  const trailExists = await Trail.exists({ _id: trailId });
  if (!trailExists) {
    throw new ApiError(404, 'Trail not found for this live report.');
  }

  const created = await FeedPost.create({
    author: req.user._id,
    trail: trailId,
    condition,
    crowdLevel,
    message,
  });

  await created.populate([
    { path: 'author', select: 'name city experienceLevel' },
    { path: 'trail', select: 'name slug region difficulty' },
  ]);

  res.status(201).json({
    post: serializePost(created, req.user._id),
  });
});

export const toggleLikePost = asyncHandler(async (req, res) => {
  const post = await FeedPost.findById(req.params.id);
  if (!post) {
    throw new ApiError(404, 'Feed update not found.');
  }

  const userIdStr = req.user._id.toString();
  const alreadyLiked = post.likes.some((id) => id.toString() === userIdStr);

  if (alreadyLiked) {
    post.likes = post.likes.filter((id) => id.toString() !== userIdStr);
  } else {
    post.likes.push(req.user._id);
  }

  await post.save();
  res.json({
    id: post._id,
    likesCount: post.likes.length,
    likedByMe: !alreadyLiked,
  });
});

export const deleteFeedPost = asyncHandler(async (req, res) => {
  const post = await FeedPost.findById(req.params.id);
  if (!post) {
    throw new ApiError(404, 'Feed update not found.');
  }

  if (!post.author.equals(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'You can only delete your own trail updates.');
  }

  await post.deleteOne();
  res.json({ message: 'Trail update deleted.' });
});
