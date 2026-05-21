const studentModel = require("./studentModel")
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
            educationLevel: Joi.string().required(),
            address: Joi.string().required(),
            bio: Joi.string().optional().allow(""),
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
        if (!req.file) {
            res.send({
                success: false,
                status: 409,
                message: "Image is required"
            })
        }
        else {
            let existingEmail = await userModel.findOne({ email: value.email })
            if (existingEmail) {
                res.send({
                    success: false,
                    status: 409,
                    message: "Email Already Exist"
                })
            }
            else {
                let image = "no_image.jpg";
                try {
                    const imageUrl = await uploadImg(req.file.buffer, `pathfinder/${Date.now()}`);
                    image = imageUrl;
                } catch (err) {
                    console.error("Image upload failed:", err);
                    return res.json({ success: false, status: 500, message: "Profile upload failed" });
                }
                let totalUsers = await userModel.countDocuments()
                let newUser = new userModel()
                newUser.autoId = totalUsers + 1
                newUser.email = value.email
                newUser.name = value.name
                newUser.password = bcrypt.hashSync(value.password, saltRounds)
                newUser.phone = value.phone
                newUser.userType = 3
                let savedUser = await newUser.save()
                // Create Customer
                let totalCustomers = await studentModel.countDocuments()
                let newCustomer = new studentModel()
                newCustomer.autoId = totalCustomers + 1
                newCustomer.name = value.name
                newCustomer.email = value.email
                newCustomer.phone = value.phone
                newCustomer.gender = value.gender
                newCustomer.address = value.address
                newCustomer.bio = value.bio
                newCustomer.educationLevel = value.educationLevel
                newCustomer.profileImage = image
                newCustomer.userId = savedUser._id
                let savedCustomer = await newCustomer.save()
                newUser.studentId = savedCustomer._id
                await newUser.save()
                return res.send({
                    success: true,
                    status: 201,
                    message: "Account created successfully.",
                    data: savedCustomer
                })
            }
        }
    } catch (error) {
        console.log(error);
        res.json({
            success: false,
            status: 500,
            message: error.message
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
            formData.$or = [{ title: { $regex: search, $options: "i" } }];
            delete formData.search;
        }
        const filter = { ...formData };
        const total = await studentModel.countDocuments(filter);
        const data = await studentModel.find(filter)
            .skip(skip)
            .limit(limit);
        return res.send({
            success: true,
            status: 200,
            message: "Students Loaded",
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
        let student = await studentModel.findOne({ _id: value._id });
        if (!student) {
            res.json({
                status: 404,
                success: false,
                message: "Student Not found"
            })
        }
        else {
            student.isBlocked = value.isBlocked;
            student.updatedAt = Date.now();
            if (req.decoded?.updatedById) {
                student.updatedById = req.decoded.updatedById;
            }
            let user = await userModel.findOne({ _id: student.userId });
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
            await student.save();
            await user.save();
            res.json({
                status: 200,
                success: true,
                message: "Student " + (value.isBlocked ? "Blocked Successfully" : "Unblocked Successfully"),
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


const single = async (req, res) => {
    if (!req.body._id) {
        return res.send({
            success: false,
            status: 400,
            message: "_id is required"
        })
    }
    else {
        let student = await studentModel.findOne({ _id: req.body._id })
        if (!student) {
            res.send({
                success: false,
                status: 404,
                message: "Student Not Found"
            })
        }
        else {
            res.send({
                success: true,
                status: 200,
                message: "Student Loaded Successfully",
                data: student
            })
        }
    }
}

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

const updateStudentProfile = async (req, res) => {
    try {
        const schema = Joi.object({
            _id: Joi.string().required(), // studentId
            name: Joi.string().required(),
            phone: Joi.string().required(),
            gender: Joi.string().required(),
            educationLevel: Joi.string().required(),
            address: Joi.string().required(),
            bio: Joi.string().optional().allow("")
        });

        const { error, value } = schema.validate(req.body);

        if (error) {
            return res.send({
                success: false,
                status: 400,
                message: error.details.map(i => i.message.replace(/"/g, "")).join(", "),
            });
        }

        // ✅ find student
        let student = await studentModel.findById(value._id);

        if (!student) {
            return res.send({
                success: false,
                status: 404,
                message: "Student not found"
            });
        }

        // ✅ handle image upload (optional)
        let image = student.profileImage;

        if (req.file) {
            try {
                const imageUrl = await uploadImg(req.file.buffer, `pathfinder/${Date.now()}`);
                image = imageUrl;
            } catch (err) {
                console.error("Image upload failed:", err);
                return res.send({
                    success: false,
                    status: 500,
                    message: "Image upload failed"
                });
            }
        }

        // ✅ update student fields
        student.name = value.name;
        student.phone = value.phone;
        student.gender = value.gender;
        student.educationLevel = value.educationLevel;
        student.address = value.address;
        student.bio = value.bio;
        student.profileImage = image;

        await student.save();

        // ✅ also update user table (name + phone sync)
        await userModel.findByIdAndUpdate(student.userId, {
            name: value.name,
            phone: value.phone
        });

        return res.send({
            success: true,
            status: 200,
            message: "Profile updated successfully",
            data: student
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

module.exports = {
    register, all, blockUnblock, single, changePassword, updateStudentProfile
}