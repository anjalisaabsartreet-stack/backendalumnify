const discussionModel = require("./discussionModel")
const Joi = require("joi");

const add = async (req, res) => {
    try {
        const schema = Joi.object({
            title: Joi.string().required(),
            userId: Joi.string().required(),
            description: Joi.string().allow("").optional(),
            topicId: Joi.string().allow("").optional(),
        });
        const { error, value } = schema.validate(req.body);
        if (error) {
            return res.send({
                status: 400,
                success: false,
                message: error.details.map(i => i.message.replace(/"/g, "")).join(", "),
            });
        }
        let total = await discussionModel.countDocuments();
        let newDiscussion = new discussionModel();
        newDiscussion.autoId = total + 1;
        newDiscussion.title = value.title;
        newDiscussion.description = value.description || "";
        newDiscussion.userId = value.userId;
        newDiscussion.topicId = value.topicId;
        if (req.decoded?.addedById) {
            newDiscussion.addedById = req.decoded.addedById;
        }
        const savedDiscussion = await newDiscussion.save();
        return res.send({
            status: 201,
            success: true,
            message: "Discussion Added Successfully",
            data: savedDiscussion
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
            formData.$or = [{ title: { $regex: search, $options: "i" } }];
            delete formData.search;
        }
        const filter = { ...formData };
        const totalDiscussions = await discussionModel.countDocuments(filter);
        const data = await discussionModel.find(filter).populate("topicId").populate("userId")
            .skip(skip)
            .limit(limit);
        return res.send({
            success: true,
            status: 200,
            message: "Discussions Loaded",
            total: totalDiscussions,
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
        let discussion = await discussionModel.findOne({ _id: req.body._id })
        if (!discussion) {
            res.send({
                success: false,
                status: 404,
                message: "Discussion Not Found"
            })
        }
        else {
            res.send({
                success: true,
                status: 200,
                message: "Discussion Loaded Successfully",
                data: discussion
            })
        }
    }
}

const update = async (req, res) => {
    try {
        if (!req.body._id) {
            return res.send({
                success: false,
                status: 400,
                message: "_id is required"
            });
        }
        let discussion = await discussionModel.findOne({ _id: req.body._id });
        if (!discussion) {
            return res.send({
                success: false,
                status: 404,
                message: "Discussion Not Found"
            });
        }
        if (req.body.title) {
            discussion.title = req.body.title;
        }
        if (req.body.topicId) {
            discussion.topicId = req.body.topicId;
        }
        if (req.body.description !== undefined) {
            discussion.description = req.body.description;
        }
        if (req.decoded?.updatedById) {
            discussion.updatedById = req.decoded.updatedById;
        }
        discussion.updatedAt = Date.now();
        const updatedDiscussion = await discussion.save();
        return res.send({
            success: true,
            status: 200,
            message: "Discussion Updated",
            data: updatedDiscussion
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
        let discussion = await discussionModel.findOne({ _id: value._id });
        if (!discussion) {
            res.json({
                status: 404,
                success: false,
                message: "Discussion Not found"
            })
        }
        else {
            discussion.isBlocked = value.isBlocked;
            discussion.updatedAt = Date.now();
            await discussion.save();
            res.json({
                status: 200,
                success: true,
                message: "Discussion " + (value.isBlocked ? "Blocked Successfully" : "Unblocked Successfully"),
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
    add, all, single, update, blockUnblock
}