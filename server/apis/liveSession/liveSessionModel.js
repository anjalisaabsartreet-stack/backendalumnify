const mongoose = require("mongoose");

const liveSessionSchema = new mongoose.Schema({
    autoId: { type: Number, default: 0 },

    title: { type: String, default: "" },
    description: { type: String, default: "" },
    sessionDate: { type: Date, default: null },
    sessionTime: { type: String, default: null },
    meetingLink: { type: String, default: "" },
    alumniId: { type: mongoose.Schema.Types.ObjectId, ref: "alumni", default: null },
 
    status: { type: Boolean, default: true },
    isBlocked: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },

    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: null },

    addedById: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
    updatedById: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },

});

module.exports = mongoose.model("liveSession", liveSessionSchema);