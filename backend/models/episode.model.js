const mongoose = require("mongoose");

const episodeSchema = new mongoose.Schema({
  movieId: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true, index: true },
  server_name: String, // API có nhiều server (Vietsub #1, Thuyết minh...)
  episode: String,     // Tên tập (e.g., "1", "Full")
  title: String,       // Tiêu đề tập
  videoUrl: String,    // Link m3u8 [cite: 36]
  duration: String,
}, { timestamps: true });

module.exports = mongoose.model("Episode", episodeSchema);