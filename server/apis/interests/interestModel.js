const mongoose = require('mongoose');

const interestSchema = new mongoose.Schema({

    autoId: { type: Number, default: 0 },

    //  store topic reference
    topicId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "topic",
        required: true
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },

    createdAt: { type: Date, default: Date.now },
    status: { type: Boolean, default: true },

});

module.exports = mongoose.model("interest", interestSchema);