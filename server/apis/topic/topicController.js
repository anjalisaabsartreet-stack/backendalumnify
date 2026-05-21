const topicModel = require("./topicModel")
const Joi = require("joi");

const add = async (req, res) => {
    try {
        const schema = Joi.object({
            name: Joi.string().required(),
        });
        const { error, value } = schema.validate(req.body);
        if (error) {
            return res.send({
                status: 400,
                success: false,
                message: error.details.map(i => i.message.replace(/"/g, "")).join(", "),
            });
        }
        else {
            let existingTopic = await topicModel.findOne({ name: value.name })
            if (existingTopic) {
                return res.send({
                    success: false,
                    status: 400,
                    message: "Topic Already Exist"
                })
            }
            else {
                let totalTopics = await topicModel.countDocuments()
                let newTopic = new topicModel()
                newTopic.autoId = totalTopics + 1
                newTopic.name = value.name
                if (req.decoded.addedById) {
                    newTopic.addedById = req.decoded.addedById
                }
                newTopic.save().then((savedTopic) => {
                    res.send({
                        status: 201,
                        success: true,
                        message: "Topic Added",
                        data: savedTopic
                    })
                }).catch((err) => {
                    console.log(err);
                    res.send({
                        status: 500,
                        success: false,
                        message: err,
                    })
                })
            }
        }
    } catch (error) {
        console.log(error);
        res.send({
            status: 500,
            success: false,
            message: error.message,
        })
    }
}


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
            formData.$or = [{ name: { $regex: search, $options: "i" } }];
            delete formData.search;
        }
        const filter = { ...formData };
        const totalTopics = await topicModel.countDocuments(filter);
        const data = await topicModel.find(filter)
            .skip(skip)
            .limit(limit);
        return res.send({
            success: true,
            status: 200,
            message: "Topics Loaded",
            total: totalTopics,
            data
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
        let topic = await topicModel.findOne({ _id: req.body._id })
        if (!topic) {
            res.send({
                success: false,
                status: 404,
                message: "Topic Not Found"
            })
        }
        else {
            res.send({
                success: true,
                status: 200,
                message: "Topic Loaded Successfully",
                data: topic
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
            })
        }
        else {
            let topic = await topicModel.findOne({ _id: req.body._id })
            if (!topic) {
                res.send({
                    success: false,
                    status: 404,
                    message: "Topic Not Found"
                })
            }
            else {
                if (req.body.name) {
                    topic.name = req.body.name
                }
                if (req.decoded.updatedById) {
                    topic.updatedById = req.decoded.updatedById
                }
                topic.updatedAt = Date.now()
                let updatedTopic = await topic.save()
                res.send({
                    success: true,
                    status: 200,
                    message: "Topic Updated",
                    data: updatedTopic
                })
            }
        }
    }
    catch (err) {
        console.log(err);
        res.send({
            success: false,
            status: 500,
            message: err.message
        })

    }
}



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
        let topic = await topicModel.findOne({ _id: value._id });
        if (!topic) {
            res.json({
                status: 404,
                success: false,
                message: "Topic Not found"
            })
        }
        else {
            topic.isBlocked = value.isBlocked;
            topic.updatedAt = Date.now();
            await topic.save();
            res.json({
                status: 200,
                success: true,
                message: "Topic " + (value.isBlocked ? "Blocked Successfully" : "Unblocked Successfully"),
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