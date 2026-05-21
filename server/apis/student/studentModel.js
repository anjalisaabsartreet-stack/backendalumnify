const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({

    autoId: { type: Number, default: 0 },
    name: { type: String, default: "" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    profileImage: { type: String, default: "" },
    bio: { type: String, default: "" },
    educationLevel: { type: String, default: "" },
    gender: { type: String, default: "" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
    address: { type: String, default: "" },
    status: { type: Boolean, default: true },
    isBlocked: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
    addedById: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
    updatedById: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: null }

});

module.exports = mongoose.model("student", studentSchema);