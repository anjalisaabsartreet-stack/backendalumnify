const discussionReplyModel = require("./discussionReplyModel")
const discussionModel = require("../discussion/discussionModel")
const Joi = require("joi");

const add = async (req, res) => {
    try {
        const schema = Joi.object({
            discussionId: Joi.string().required(),
            message: Joi.string().required(),
            userId: Joi.string().required()
        });
        const { error, value } = schema.validate(req.body);
        if (error) {
            return res.send({
                status: 400,
                success: false,
                message: error.details.map(i => i.message.replace(/"/g, "")).join(", "),
            });
        }
        let total = await discussionReplyModel.countDocuments();
        let newReply = new discussionReplyModel();
        newReply.autoId = total + 1;
        newReply.message = value.message;
        newReply.userId = value.userId;
        newReply.discussionId = value.discussionId;
        if (req.decoded?.addedById) {
            newReply.addedById = req.decoded.addedById;
        }
        const savedReply = await newReply.save();
        return res.send({
            status: 201,
            success: true,
            message: "Reply Added Successfully",
            data: savedReply
        });
    } catch (error) {
        console.log(error);
        return res.send({
            status: 500,
            success: false,
            message: error.message,
        });
    }
};


let all = async (req, res) => {
    try {
        let formData = req.body || {};
        let limit = 100000;
        let skip = 0;
        formData.isDeleted = false;
        if (formData.startPoint !== undefined) {
            skip = parseInt(formData.startPoint) || 0;
            delete formData.startPoint;
        }
        if (formData.limit !== undefined) {
            limit = formData.limit ? parseInt(formData.limit) : 100000;
            delete formData.limit;
        }
        if (formData.search) {
            const search = formData.search;
            formData.$or = [{ message: { $regex: search, $options: "i" } }];
            delete formData.search;
        }
        const filter = { ...formData };
        const totalReplies = await discussionReplyModel.countDocuments(filter);
        const data = await discussionReplyModel.find(filter).populate("discussionId").populate("userId")
            .skip(skip)
            .limit(limit);
        return res.send({
            success: true,
            status: 200,
            message: "Replies Loaded",
            total: totalReplies,
            data: data
        });
    } catch (err) {
        return res.send({
            success: false,
            status: 400,
            message: err.message
        });
    }
};


const single = async (req, res) => {
    if (!req.body._id) {
        return res.send({
            success: false,
            status: 400,
            message: "_id is required"
        })
    }
    else {
        let reply = await discussionReplyModel.findOne({ _id: req.body._id }).populate("discussionId").populate("userId")
        if (!reply) {
            res.send({
                success: false,
                status: 404,
                message: "Reply Not Found"
            })
        }
        else {
            res.send({
                success: true,
                status: 200,
                message: "Reply Loaded Successfully",
                data: reply
            })
        }
    }
}



const getByTopic = async (req, res) => {
    try {
        const { topicId } = req.body;

        if (!topicId) {
            return res.send({
                success: false,
                status: 400,
                message: "topicId is required"
            });
        }

        //  1. Get discussions of topic
        const discussions = await discussionModel
            .find({ topicId })
            .populate("userId", "name email")
            .sort({ createdAt: -1 });

        // ❗ If no discussions
        if (!discussions.length) {
            return res.send({
                success: true,
                status: 200,
                message: "No discussions found",
                data: []
            });
        }

        //  2. Get all discussion IDs
        const discussionIds = discussions.map(d => d._id);

        //  3. Get replies of those discussions
        const replies = await discussionReplyModel
            .find({ discussionId: { $in: discussionIds } })
            .populate("userId", "name email")
            .populate("discussionId", "title")
            .sort({ createdAt: -1 });

        //  4. Attach replies to each discussion
        const finalData = discussions.map(d => ({
            ...d._doc,
            replies: replies.filter(r => r.discussionId?._id.toString() === d._id.toString())
        }));

        return res.send({
            success: true,
            status: 200,
            message: "Discussions with replies loaded",
            data: finalData
        });

    } catch (error) {
        console.log(error);
        return res.send({
            success: false,
            status: 500,
            message: error.message
        });
    }
};


const update = async (req, res) => {
    try {
        if (!req.body._id) {
            return res.send({
                success: false,
                status: 400,
                message: "_id is required"
            });
        }
        let reply = await discussionReplyModel.findOne({ _id: req.body._id });
        if (!reply) {
            return res.send({
                success: false,
                status: 404,
                message: "Reply Not Found"
            });
        }
        if (req.body.message) {
            reply.message = req.body.message;
        }
        if (req.decoded?.updatedById) {
            reply.updatedById = req.decoded.updatedById;
        }
        reply.updatedAt = Date.now();
        const updatedReply = await reply.save();
        return res.send({
            success: true,
            status: 200,
            message: "Reply Updated",
            data: updatedReply
        });

    } catch (err) {
        console.log(err);
        return res.send({
            success: false,
            status: 500,
            message: err.message
        });
    }
};


const blockUnblock = async (req, res) => {
    try {
        const schema = Joi.object({
            _id: Joi.string().required(),
            isBlocked: Joi.boolean().required(),
        });
        const { error, value } = schema.validate(req.body);
        if (error) {
            return res.send({
                status: 400,
                success: false,
                message: error.details.map(i => i.message.replace(/"/g, "")).join(", "),
            });
        }
        let reply = await discussionReplyModel.findOne({ _id: value._id });
        if (!reply) {
            res.json({
                status: 404,
                success: false,
                message: "Reply Not found"
            })
        }
        else {
            reply.isBlocked = value.isBlocked;
            reply.updatedAt = Date.now();
            await reply.save();
            res.json({
                status: 200,
                success: true,
                message: "Reply " + (value.isBlocked ? "Blocked Successfully" : "Unblocked Successfully"),
            })
        }
    } catch (err) {
        res.json({
            status: 500,
            success: false,
            message: "Internal ERRROR" + err
        })
    }
}


module.exports = {
    add, all, single, update, blockUnblock, getByTopic
}