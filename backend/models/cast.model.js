const mongoose = require("mongoose");

const castSchema = new mongoose.Schema({
  movieId: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true, index: true },
  name: { type: String, required: true },
  role: { type: String, default: "actor" }, // actor hoặc director
}, { timestamps: true });

module.exports = mongoose.model("Cast", castSchema);