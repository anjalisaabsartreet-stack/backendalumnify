const mongoose = require("mongoose");

const discussionReplySchema = new mongoose.Schema({
    autoId: { type: Number, default: 0 },

    message: { type: String, default: "" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
    discussionId: { type: mongoose.Schema.Types.ObjectId, ref: "discussion", default: null },

    status: { type: Boolean, default: true },
    isBlocked: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },

    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: null },

    addedById: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },
    updatedById: { type: mongoose.Schema.Types.ObjectId, ref: "user", default: null },

});

module.exports = mongoose.model("discussionReply", discussionReplySchema);