const alumniModel = require("./alumniModel")
const userModel = require("../user/userModel")
const bcrypt = require('bcrypt');
const saltRounds = 10;
const Joi = require("joi");
const { uploadImg } = require("../../utilities/helper");

const register = async (req, res) => {
    try {
        const schema = Joi.object({
            name: Joi.string().required(),
            email: Joi.string().required(),
            phone: Joi.string().required(),
            password: Joi.string().required(),
            gender: Joi.string().required(),
            graduationYear: Joi.number().required(),
            currentJob: Joi.string().required(),
            company: Joi.string().required(),
            experience: Joi.string().required(),
            bio: Joi.string().optional().allow(""),
            expertise: Joi.array().items(Joi.string()).optional(),
            public_id: Joi.string().optional().allow("")
        });

        const { error, value } = schema.validate(req.body);

        if (error) {
            return res.send({
                status: 400,
                success: false,
                message: error.details.map(i => i.message.replace(/"/g, "")).join(", "),
            });
        }

        //  Check image
        if (!req.file) {
            return res.send({
                success: false,
                status: 409,
                message: "Image is required"
            });
        }

        //  Check email exists
        let existingEmail = await userModel.findOne({ email: value.email });

        if (existingEmail) {
            return res.send({
                success: false,
                status: 409,
                message: "Email Already Exist"
            });
        }

        //  Upload image
        let image = "no_image.jpg";

        try {
            const imageUrl = await uploadImg(
                req.file.buffer,
                `alumni/${Date.now()}`
            );
            image = imageUrl; // same style as your student code
        } catch (err) {
            console.error("Image upload failed:", err);
            return res.json({
                success: false,
                status: 500,
                message: "Profile upload failed"
            });
        }

        //  Create user
        let totalUsers = await userModel.countDocuments();

        let newUser = new userModel();
        newUser.autoId = totalUsers + 1;
        newUser.email = value.email;
        newUser.name = value.name;
        newUser.password = bcrypt.hashSync(value.password, saltRounds);
        newUser.phone = value.phone;
        newUser.userType = 2;

        let savedUser = await newUser.save();

        //  Create Alumni
        let totalAlumni = await alumniModel.countDocuments();

        let newAlumni = new alumniModel();
        newAlumni.autoId = totalAlumni + 1;
        newAlumni.name = value.name;
        newAlumni.email = value.email;
        newAlumni.phone = value.phone;
        newAlumni.gender = value.gender;
        newAlumni.bio = value.bio;
        newAlumni.graduationYear = value.graduationYear;
        newAlumni.currentJob = value.currentJob;
        newAlumni.company = value.company;
        newAlumni.experience = value.experience;
        newAlumni.expertise = value.expertise || [];
        newAlumni.profileImage = image;
        newAlumni.userId = savedUser._id;

        let savedAlumni = await newAlumni.save();

        newUser.alumniId = savedAlumni._id;
        await newUser.save();

        return res.send({
            success: true,
            status: 201,
            message: "Account created successfully.",
            data: savedAlumni
        });

    } catch (error) {
        console.log(error);

        return res.json({
            success: false,
            status: 500,
            message: error.message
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
        let alumni = await alumniModel.findOne({ _id: req.body._id })
        if (!alumni) {
            res.send({
                success: false,
                status: 404,
                message: "Alumni Not Found"
            })
        }
        else {
            res.send({
                success: true,
                status: 200,
                message: "Alumni Loaded Successfully",
                data: alumni
            })
        }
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
            formData.$or = [{ title: { $regex: search, $options: "i" } }];
            delete formData.search;
        }
        const filter = { ...formData };
        const total = await alumniModel.countDocuments(filter);
        const data = await alumniModel.find(filter)
            .skip(skip)
            .limit(limit);
        return res.send({
            success: true,
            status: 200,
            message: "Alumnis Loaded",
            total: total,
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
        let alumni = await alumniModel.findOne({ _id: value._id });
        if (!alumni) {
            res.json({
                status: 404,
                success: false,
                message: "Alumni Not found"
            })
        }
        else {
            alumni.isBlocked = value.isBlocked;
            alumni.updatedAt = Date.now();
            if (req.decoded?.updatedById) {
                alumni.updatedById = req.decoded.updatedById;
            }
            let user = await userModel.findOne({ _id: alumni.userId });
            if (!user) {
                res.json({
                    status: 404,
                    success: false,
                    message: "User Not found"
                })
            }
            if (req.decoded?.updatedById) {
                user.updatedById = req.decoded.updatedById;
            }
            user.isBlocked = value.isBlocked;
            user.updatedAt = Date.now();
            await alumni.save();
            await user.save();
            res.json({
                status: 200,
                success: true,
                message: "Alumni " + (value.isBlocked ? "Blocked Successfully" : "Unblocked Successfully"),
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


const updateProfile = async (req, res) => {
    try {

        //  Convert expertise to array (IMPORTANT)
        if (req.body.expertise) {
            if (!Array.isArray(req.body.expertise)) {
                req.body.expertise = [req.body.expertise];
            }
            req.body.expertise = req.body.expertise.map(e => e.trim());
        }

        const schema = Joi.object({
            _id: Joi.string().required(),
            name: Joi.string().required(),
            email: Joi.string().email().required(),
            phone: Joi.string().required(),
            gender: Joi.string().required(),
            bio: Joi.string().optional().allow(""),
            graduationYear: Joi.number().required(),
            currentJob: Joi.string().required(),
            company: Joi.string().required(),
            experience: Joi.string().required(),
            expertise: Joi.array().items(Joi.string()).optional(),
            public_id: Joi.string().optional().allow("")
        });

        const { error, value } = schema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details.map(i => i.message.replace(/"/g, "")).join(", ")
            });
        }

        //  Find user
        const userData = await userModel.findById(value._id);
        if (!userData) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        //  Check email uniqueness
        if (value.email !== userData.email) {
            const existingEmail = await userModel.findOne({ email: value.email });
            if (existingEmail) {
                return res.status(409).json({
                    success: false,
                    message: "Email already exists"
                });
            }
        }

        //  Find alumni
        const alumniData = await alumniModel.findOne({ userId: value._id });
        if (!alumniData) {
            return res.status(404).json({
                success: false,
                message: "Alumni not found"
            });
        }

        //  Update user
        userData.name = value.name;
        userData.email = value.email;
        userData.phone = value.phone;
        await userData.save();

        //  Update alumni
        alumniData.name = value.name;
        alumniData.email = value.email;
        alumniData.phone = value.phone;
        alumniData.gender = value.gender;
        alumniData.bio = value.bio || "";
        alumniData.graduationYear = value.graduationYear;
        alumniData.currentJob = value.currentJob;
        alumniData.company = value.company;
        alumniData.experience = value.experience;
        alumniData.expertise = value.expertise || [];

        //  Image Update (IMPORTANT 🔥)
        if (req.file) {
            let newImage;

            try {
                newImage = await uploadImg(
                    req.file.buffer,
                    `alumni/${Date.now()}`
                );
            } catch (err) {
                return res.status(500).json({
                    success: false,
                    message: "Image upload failed"
                });
            }

            // ❗ Optional: delete old image if you store public_id
            if (alumniData.public_id) {
                await cloudinary.uploader.destroy(alumniData.public_id);
            }

            alumniData.profileImage = newImage;
        }

        const updatedAlumni = await alumniData.save();

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: updatedAlumni
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const changePassword = async (req, res) => {
    try {

        const schema = Joi.object({
            _id: Joi.string().required(),
            oldPassword: Joi.string().required(),
            newPassword: Joi.string().required()
        });

        const { error, value } = schema.validate(req.body);

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.details.map(i => i.message.replace(/"/g, "")).join(", ")
            });
        }

        const user = await userModel.findById(value._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        //  Check old password
        const isMatch = await bcrypt.compare(value.oldPassword, user.password);

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Old password is incorrect"
            });
        }

        //  Update password
        user.password = await bcrypt.hash(value.newPassword, 10);
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    register, single, all, blockUnblock, changePassword, updateProfile
}