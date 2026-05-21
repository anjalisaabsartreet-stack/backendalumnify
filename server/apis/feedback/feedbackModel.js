const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema({
  addedById: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "student",
    required: true,
  },
  mentorshipId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "mentorshipProgram",
  },

  message: {
    type: String,
    required: true,
  },
  rating: {
    type: Number,
    required: true,
  },
  createdAt: { type: Date, default: Date.now },
  status: { type: Boolean, default: true },
});

const Feedbacks = mongoose.model("feedback", feedbackSchema);

module.exports = Feedbacks;
