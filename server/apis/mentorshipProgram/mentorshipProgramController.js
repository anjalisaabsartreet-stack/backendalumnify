const mentorshipProgramModel = require("./mentorshipProgramModel")
const Joi = require("joi");

const add = async (req, res) => {
    try {
        const schema = Joi.object({
            alumniId: Joi.string().required(),
            title: Joi.string().required(),
            description: Joi.string().allow("").optional(),
            sessionDate: Joi.date().required(),
            sessionTime: Joi.string().required(),
            duration: Joi.string().required(),
            meetingLink: Joi.string().uri().required(),
            maxParticipants: Joi.number().required(),
        });
        const { error, value } = schema.validate(req.body);
        if (error) {
            return res.send({
                status: 400,
                success: false,
                message: error.details.map(i => i.message.replace(/"/g, "")).join(", "),
            });
        }
        let totalPrograms = await mentorshipProgramModel.countDocuments();
        let newProgram = new mentorshipProgramModel();
        newProgram.autoId = totalPrograms + 1;
        newProgram.alumniId = value.alumniId;
        newProgram.title = value.title;
        newProgram.description = value.description;
        newProgram.sessionDate = value.sessionDate;
        newProgram.sessionTime = value.sessionTime;
        newProgram.duration = value.duration;
        newProgram.meetingLink = value.meetingLink;
        newProgram.maxParticipants = value.maxParticipants;
        newProgram.availableSlots = value.maxParticipants;
        if (req.decoded?.addedById) {
            newProgram.addedById = req.decoded.addedById;
        }
        const savedProgram = await newProgram.save();
        return res.send({
            status: 201,
            success: true,
            message: "Mentorship Program Added",
            data: savedProgram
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
        const totalMentorships = await mentorshipProgramModel.countDocuments(filter);
        const data = await mentorshipProgramModel.find(filter).populate('alumniId')
            .skip(skip)
            .limit(limit);
        return res.send({
            success: true,
            status: 200,
            message: "Mentorship Programs Loaded",
            total: totalMentorships,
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
        let mentorshipProgram = await mentorshipProgramModel.findOne({ _id: req.body._id })
        if (!mentorshipProgram) {
            res.send({
                success: false,
                status: 404,
                message: "Mentorship Program Not Found"
            })
        }
        else {
            res.send({
                success: true,
                status: 200,
                message: "Mentorship Program Loaded Successfully",
                data: mentorshipProgram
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
        let program = await mentorshipProgramModel.findOne({ _id: req.body._id });
        if (!program) {
            return res.send({
                success: false,
                status: 404,
                message: "Mentorship Program Not Found"
            });
        }
        if (req.body.alumniId) {
            program.alumniId = req.body.alumniId;
        }
        if (req.body.title) {
            program.title = req.body.title;
        }
        if (req.body.description !== undefined) {
            program.description = req.body.description;
        }
        if (req.body.sessionDate) {
            program.sessionDate = req.body.sessionDate;
        }
        if (req.body.sessionTime) {
            program.sessionTime = req.body.sessionTime;
        }
        if (req.body.duration) {
            program.duration = req.body.duration;
        }
        if (req.body.meetingLink) {
            program.meetingLink = req.body.meetingLink;
        }
        if (req.body.maxParticipants !== undefined) {
            const diff = req.body.maxParticipants - program.maxParticipants;
            program.maxParticipants = req.body.maxParticipants;
            program.availableSlots = program.availableSlots + diff;
        }

        if (req.decoded?.updatedById) {
            program.updatedById = req.decoded.updatedById;
        }
        program.updatedAt = Date.now();
        const updatedProgram = await program.save();
        return res.send({
            success: true,
            status: 200,
            message: "Mentorship Program Updated",
            data: updatedProgram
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
        let program = await mentorshipProgramModel.findOne({ _id: value._id });
        if (!program) {
            res.json({
                status: 404,
                success: false,
                message: "Mentorship Program Not found"
            })
        }
        else {
            program.isBlocked = value.isBlocked;
            program.updatedAt = Date.now();
            await program.save();
            res.json({
                status: 200,
                success: true,
                message: "Mentorship Program " + (value.isBlocked ? "Blocked Successfully" : "Unblocked Successfully"),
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