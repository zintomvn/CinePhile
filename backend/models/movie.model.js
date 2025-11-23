// backend/models/movie.model.js
const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema({
  // --- CÁC TRƯỜNG CƠ BẢN ---
  title: { type: String, required: true, index: true },
  englishTitle: { type: String, index: true },
  description: String,
  poster: String,
  backgroundImage: String,
  type: { type: String, enum: ["movie", "series"], default: "movie" },
  year: { type: Number, index: true },
  duration: String,
  quality: String,
  country: { type: String, index: true },
  genres: [{ type: String, index: true }],
  
  slug: { type: String, unique: true, index: true },
  
  // --- THỐNG KÊ & TRẠNG THÁI ---
  viewCount: { type: Number, default: 0 },
  status: { type: String, enum: ["upcoming", "ongoing", "completed"], default: "ongoing" },
  
  // Series info
  currentEpisode: String,
  
  isNewRelease: { type: Boolean, default: false, index: true },

  // --- RATING SYSTEM (Computed Pattern) ---
  rating: { type: Number, default: 0, index: true },
  totalRatings: { type: Number, default: 0 },

}, { timestamps: true });

// Index text search
movieSchema.index({ title: 'text', englishTitle: 'text' });

module.exports = mongoose.model("Movie", movieSchema);