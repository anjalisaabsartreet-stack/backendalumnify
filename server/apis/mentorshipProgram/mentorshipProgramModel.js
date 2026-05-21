const mongoose = require('mongoose');

const mentorshipProgramSchema = new mongoose.Schema({

    autoId: { type: Number, default: 0 },
    alumniId: { type: mongoose.Schema.Types.ObjectId, ref: "alumni", default: null },
    title: { type: String, default: "" },
    description: { type: String, default: "" },

    sessionDate: { type: Date, default: null },
    sessionTime: { type: String, default: null },

    duration: { type: String, default: "" }, 
    meetingLink: { type: String, default: "" },

    maxParticipants: { type: Number, default: 0 },
    availableSlots: { type: Number, default: 0 },

    status: { type: Boolean, default: true },
    isBlocked: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },

    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: null },
    addedById: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
    updatedById: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },

});

module.exports = mongoose.model("mentorshipProgram", mentorshipProgramSchema);