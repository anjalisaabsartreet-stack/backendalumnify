const enrollMentModel = require("./enrollMentModel")
const mentorshipProgramModel = require("../mentorshipProgram/mentorshipProgramModel")
const Joi = require("joi");

const add = async (req, res) => {
    try {
        const schema = Joi.object({
            studentId: Joi.string().required(),
            mentorshipId: Joi.string().required(),
            enrollmentStatus: Joi.string().allow("").optional(),
        });
        const { error, value } = schema.validate(req.body);
        if (error) {
            return res.send({
                status: 400,
                success: false,
                message: error.details.map(i => i.message.replace(/"/g, "")).join(", "),
            });
        }
        
        let existingEnrollment = await enrollMentModel.findOne(
            { studentId: value.studentId, mentorshipId: value.mentorshipId, isDeleted: false });
       
            if (existingEnrollment) {
            let message = "You are already enrolled in this mentorship";
            if (existingEnrollment.enrollmentStatus === "Pending") {
                message = "Wait for alumni approval";
            }
            return res.send({
                status: 400,
                success: false,
                message: message,
            });
        }

        let total = await enrollMentModel.countDocuments();
        let newEnrollment = new enrollMentModel();
        newEnrollment.autoId = total + 1;
        newEnrollment.studentId = value.studentId;
        newEnrollment.mentorshipId = value.mentorshipId;
        newEnrollment.enrollmentStatus = value.enrollmentStatus || "Pending";
        if (req.decoded?.addedById) {
            newEnrollment.addedById = req.decoded.addedById;
        }
        const savedEnrollment = await newEnrollment.save();
        return res.send({
            status: 201,
            success: true,
            message: "Enrollment Added Successfully",
            data: savedEnrollment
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
        const filter = { ...formData };
        const totalEnrollments = await enrollMentModel.countDocuments(filter);
        const data = await enrollMentModel.find(filter)
            .populate("studentId")
            .populate({
                path: "mentorshipId",
                populate: { path: "alumniId" }
            })
            .skip(skip)
            .limit(limit);
        return res.send({
            success: true,
            status: 200,
            message: "Enrollments Loaded",
            total: totalEnrollments,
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

const allByAlumni = async (req, res) => {
    try {
        let formData = req.body || {};
        let limit = 100000;
        let skip = 0;

        if (!formData.alumniId) {
            return res.send({
                success: false,
                status: 400,
                message: "alumniId is required"
            });
        }

        // pagination
        if (formData.startPoint !== undefined) {
            skip = parseInt(formData.startPoint) || 0;
            delete formData.startPoint;
        }

        if (formData.limit !== undefined) {
            limit = formData.limit ? parseInt(formData.limit) : 100000;
            delete formData.limit;
        }

        // Step 1: get all mentorships of this alumni
        const mentorships = await mentorshipProgramModel.find({
            alumniId: formData.alumniId,
            isDeleted: false
        }).select("_id");

        const mentorshipIds = mentorships.map(m => m._id);

        // Step 2: filter enrollments
        let filter = {
            mentorshipId: { $in: mentorshipIds },
            isDeleted: false
        };

        // optional filters (status etc.)
        if (formData.status !== undefined) {
            filter.status = formData.status;
        }

        if (formData.isBlocked !== undefined) {
            filter.isBlocked = formData.isBlocked;
        }

        if (formData.enrollmentStatus) {
            filter.enrollmentStatus = formData.enrollmentStatus;
        }

        // Step 3: fetch enrollments
        const totalEnrollments = await enrollMentModel.countDocuments(filter);

        const data = await enrollMentModel.find(filter)
            .populate("studentId")
            .populate({
                path: "mentorshipId",
                populate: { path: "alumniId" }
            })
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        return res.send({
            success: true,
            status: 200,
            message: "Alumni Enrollments Loaded",
            total: totalEnrollments,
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
        let enrollment = await enrollMentModel.findOne({ _id: req.body._id })
            .populate("studentId")
            .populate({
                path: "mentorshipId",
                populate: { path: "alumniId" }
            });
        if (!enrollment) {
            res.send({
                success: false,
                status: 404,
                message: "Enrollment Not Found"
            })
        }
        else {
            res.send({
                success: true,
                status: 200,
                message: "Enrollment Loaded Successfully",
                data: enrollment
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
        let enrollment = await enrollMentModel.findOne({ _id: req.body._id });
        if (!enrollment) {
            return res.send({
                success: false,
                status: 404,
                message: "Enrollment Not Found"
            });
        }
        
        if (req.body.enrollmentStatus) {
            enrollment.enrollmentStatus = req.body.enrollmentStatus;
        }
        if (req.body.status !== undefined) {
            enrollment.status = req.body.status;
        }
        if (req.decoded?.updatedById) {
            enrollment.updatedById = req.decoded.updatedById;
        }
        enrollment.updatedAt = Date.now();
        const updatedEnrollment = await enrollment.save();
        return res.send({
            success: true,
            status: 200,
            message: "Enrollment Updated",
            data: updatedEnrollment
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
        let enrollment = await enrollMentModel.findOne({ _id: value._id });
        if (!enrollment) {
            res.json({
                status: 404,
                success: false,
                message: "Enrollment Not found"
            })
        }
        else {
            enrollment.isBlocked = value.isBlocked;
            enrollment.updatedAt = Date.now();
            await enrollment.save();
            res.json({
                status: 200,
                success: true,
                message: "Enrollment " + (value.isBlocked ? "Blocked Successfully" : "Unblocked Successfully"),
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

const changeEnrollmentStatus = async (req, res) => {
    try {
        const schema = Joi.object({
            _id: Joi.string().required(),
            enrollmentStatus: Joi.string()
                .valid("Pending", "Approved", "Rejected")
                .required(),
        });

        const { error, value } = schema.validate(req.body);

        if (error) {
            return res.send({
                status: 400,
                success: false,
                message: error.details.map(i => i.message.replace(/"/g, "")).join(", "),
            });
        }

        let enrollment = await enrollMentModel.findOne({ _id: value._id });

        if (!enrollment) {
            return res.json({
                status: 404,
                success: false,
                message: "Enrollment not found"
            });
        }

        //  Update status
        enrollment.enrollmentStatus = value.enrollmentStatus;
        enrollment.updatedAt = Date.now();

        await enrollment.save();

        return res.json({
            status: 200,
            success: true,
            message: `Enrollment ${value.enrollmentStatus} Successfully`,
        });

    } catch (err) {
        return res.json({
            status: 500,
            success: false,
            message: "Internal ERROR: " + err.message
        });
    }
};


module.exports = {
    add, all, single, update, blockUnblock, allByAlumni, changeEnrollmentStatus
}