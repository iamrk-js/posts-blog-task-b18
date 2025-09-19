const mongoose = require('mongoose');

function formatDate(date) {
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
}

const blogSchema = new mongoose.Schema({
  title: String,
  content: String,
  userId: String,
  category: String,

  // Likes system
  likes: [{ type: String }],          // array of userIds
  likesCount: { type: Number, default: 0 }, // quick access count
 
  // Time fields
  createdAtMs: { type: Number, default: () => Date.now() },
  updatedAtMs: { type: Number, default: () => Date.now() },
  createdAtFormatted: { type: String },
  updatedAtFormatted: { type: String }
}, { timestamps: true });

// Middleware: update timestamps + formatted date
blogSchema.pre('save', function (next) {
  const now = Date.now();
  this.updatedAtMs = now;
  this.updatedAtFormatted = formatDate(now);

  if (this.isNew) {
    this.createdAtMs = now;
    this.createdAtFormatted = formatDate(now);
  }

  // Ensure likesCount is always synced
  this.likesCount = this.likes.length;

  next();
});

module.exports = mongoose.model('Blog', blogSchema);
