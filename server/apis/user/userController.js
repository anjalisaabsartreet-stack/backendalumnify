const userModel = require("./userModel")
const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken")
const secretKey = process.env.secretKey
const Joi = require("joi");

const login = async (req, res) => {
    try {
        const schema = Joi.object({
            email: Joi.string().email().required(),
            password: Joi.string().required(),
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
            let user = await userModel.findOne({ email: value.email })
            if (!user) {
                return res.send({
                    success: false,
                    status: 404,
                    message: "User not found"
                })
            }
            else {
                let isMatch = bcrypt.compareSync(value.password, user.password)
                if (isMatch) {
                    if (user.isBlocked) {
                        return res.send({
                            success: false,
                            status: 400,
                            message: "Your Account is Blocked"
                        })
                    }
                    else if (user.isDeleted) {
                        return res.send({
                            success: false,
                            status: 400,
                            message: "User not found or deleted"
                        })
                    }
                    else if (user.status == false) {
                        return res.send({
                            success: false,
                            status: 400,
                            message: "Your Account is inactive , Please Contact Admin"
                        })
                    }
                    else {
                        let payload = {
                            _id: user._id,
                            name: user.name,
                            email: user.email,
                            userType: user.userType,
                            phone: user.phone
                        }
                        let token = jwt.sign(payload, secretKey)
                        return res.send({
                            success: true,
                            status: 200,
                            message: "Login Successfull",
                            token: token,
                            data: user
                        })
                    }
                }
                else {
                    return res.send({
                        success: false,
                        status: 400,
                        message: "Invalid Password"
                    })

                }
            }
        }
    } catch (error) {
        console.log(error);
        res.send({
            status: 500,
            success: false,
            message: error,
        })
    }



}


module.exports = {
    login
}