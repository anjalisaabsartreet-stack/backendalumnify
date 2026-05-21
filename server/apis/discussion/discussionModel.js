const mongoose = require("mongoose");

const discussionSchema = new mongoose.Schema({
    autoId: { type: Number, default: 0 },

    title: { type: String, default: "" },
    description: { type: String, default: "" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
    topicId: { type: mongoose.Schema.Types.ObjectId, ref: "topic", default: null },

    status: { type: Boolean, default: true },
    isBlocked: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },

    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: null },

    addedById: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
    updatedById: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },

});

module.exports = mongoose.model("discussion", discussionSchema);