const interestModel = require("./interestModel");

const add = async (req, res) => {
    try {
        const { userId, topics } = req.body;

        if (!topics || topics.length === 0) {
            return res.send({
                success: false,
                message: "No topics selected"
            });
        }

        const data = topics.map((t) => ({
            userId,
            topicId: t
        }));

        await interestModel.insertMany(data);

        return res.send({
            success: true,
            message: "Interests added successfully"
        });

    } catch (error) {
        console.log(error);
        return res.send({
            success: false,
            message: error.message
        });
    }
};

module.exports = { add };