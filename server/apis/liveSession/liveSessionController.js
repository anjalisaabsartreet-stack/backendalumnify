const liveSessionModel = require("./liveSessionModel")
const Joi = require("joi");

const add = async (req, res) => {
    try {
        const schema = Joi.object({
            title: Joi.string().required(),
            alumniId: Joi.string().required(),
            meetingLink: Joi.string().required(),
            sessionDate: Joi.date().required(),
            sessionTime: Joi.string().required(),
            description: Joi.string().allow("").optional(),

        });
        const { error, value } = schema.validate(req.body);
        if (error) {
            return res.send({
                status: 400,
                success: false,
                message: error.details.map(i => i.message.replace(/"/g, "")).join(", "),
            });
        }
        let total = await liveSessionModel.countDocuments();
        let newLiveSession = new liveSessionModel();
        newLiveSession.autoId = total + 1;
        newLiveSession.title = value.title;
        newLiveSession.sessionDate = value.sessionDate;
        newLiveSession.sessionTime = value.sessionTime;

        newLiveSession.description = value.description || "";
        newLiveSession.alumniId = value.alumniId;
        newLiveSession.meetingLink = value.meetingLink;
        if (req.decoded?.addedById) {
            newLiveSession.addedById = req.decoded.addedById;
        }
        const savedLiveSession = await newLiveSession.save();
        return res.send({
            status: 201,
            success: true,
            message: "Live Session Added Successfully",
            data: savedLiveSession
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
        const totalSessions = await liveSessionModel.countDocuments(filter);
        const data = await liveSessionModel.find(filter).populate("alumniId")
            .skip(skip)
            .limit(limit);
        return res.send({
            success: true,
            status: 200,
            message: "Live Sessions Loaded",
            total: totalSessions,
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
        let session = await liveSessionModel.findOne({ _id: req.body._id })
        if (!session) {
            res.send({
                success: false,
                status: 404,
                message: "Live Session Not Found"
            })
        }
        else {
            res.send({
                success: true,
                status: 200,
                message: "Live Session Loaded Successfully",
                data: session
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
        let session = await liveSessionModel.findOne({ _id: req.body._id });
        if (!session) {
            return res.send({
                success: false,
                status: 404,
                message: "Live Session Not Found"
            });
        }
        if (req.body.title) {
            session.title = req.body.title;
        }
       
        if (req.body.meetingLink) {
            session.meetingLink = req.body.meetingLink;
        }
        if (req.body.sessionTime) {
            session.sessionTime = req.body.sessionTime;
        }
        if (req.body.sessionDate) {
            session.sessionDate = req.body.sessionDate;
        }
        if (req.body.description !== undefined) {
            session.description = req.body.description;
        }
        if (req.decoded?.updatedById) {
            session.updatedById = req.decoded.updatedById;
        }
        session.updatedAt = Date.now();
        const updatedSession = await session.save();
        return res.send({
            success: true,
            status: 200,
            message: "session Updated",
            data: updatedSession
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
        let session = await liveSessionModel.findOne({ _id: value._id });
        if (!session) {
            res.json({
                status: 404,
                success: false,
                message: "Live Session Not found"
            })
        }
        else {
            session.isBlocked = value.isBlocked;
            session.updatedAt = Date.now();
            await session.save();
            res.json({
                status: 200,
                success: true,
                message: "Live Session " + (value.isBlocked ? "Blocked Successfully" : "Unblocked Successfully"),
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