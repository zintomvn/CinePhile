// backend/models/rating.model.js
const mongoose = require("mongoose");

const ratingSchema = new mongoose.Schema({
  movieId: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 10 }, // Điểm từ 1-10
}, { timestamps: true });

// Đảm bảo 1 user chỉ đánh giá 1 phim 1 lần (Index Unique Compound) [cite: 61]
ratingSchema.index({ movieId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model("Rating", ratingSchema);