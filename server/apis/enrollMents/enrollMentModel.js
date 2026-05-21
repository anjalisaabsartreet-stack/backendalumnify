const mongoose = require("mongoose");

const enrollMentSchema = new mongoose.Schema({
    autoId: { type: Number, default: 0 },

    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "student", default: null },
    mentorshipId: { type: mongoose.Schema.Types.ObjectId, ref: "mentorshipProgram", default: null },
    enrollmentStatus: { type: String, default: "" },


    status: { type: Boolean, default: true },
    isBlocked: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },

    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: null },

    addedById: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
    updatedById: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },

});

module.exports = mongoose.model("enrollment", enrollMentSchema);