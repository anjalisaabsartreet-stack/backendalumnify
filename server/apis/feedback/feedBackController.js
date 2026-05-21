const feedbackModal = require("./feedbackModel");

const add = (req, res) => {
  let validationErrors = [];

  if (!req.body.mentorshipId) validationErrors.push("mentorshipId is required");
  if (!req.body.message) validationErrors.push("message is required");
  if (!req.body.rating) validationErrors.push("rating is required");

  if (validationErrors.length > 0) {
    return res.send({
      success: false,
      status: 400,
      message: validationErrors,
    });
  }

  new feedbackModal({
    mentorshipId: req.body?.mentorshipId,
    message: req.body?.message,
    rating: req.body?.rating,
    addedById: req?.body?.addedById
  })
    .save()
    .then((feedback) => {
      res.send({
        success: true,
        message: "Feedback added Successfully",
        status: 200,
        data: feedback,
      });
    })
    .catch((error) => {
      res.send({ success: false, message: error.message, status: 404 });
    });
};

const single = (req, res) => {
  if (!req.body?._id) {
    return res.send({ success: false, message: "_id is required" });
  }

  feedbackModal
    .findOne({ _id: req.body?._id })
    .populate("addedById")
    .populate("mentorshipId")
    .then((feedback) => {
      res.send({
        success: true,
        message: "feedback get successfully",
        data: feedback,
      });
    })
    .catch((error) => {
      res.send({ success: false, message: error.message });
    });
};

const all = (req, res) => {
  try {
    const { mentorshipId } = req.body; 

    if (!mentorshipId) {
      return res.send({
        success: false,
        message: "mentorshipId is required"
      });
    }

    feedbackModal
      .find({ mentorshipId: mentorshipId }) //  filter applied
      .populate("addedById", "name email")
      .sort({ createdAt: -1 })
      .then((feedbacks) => {
        res.send({
          success: true,
          message: "Feedbacks fetched successfully",
          data: feedbacks,
        });
      })
      .catch((error) => {
        res.send({
          success: false,
          message: error.message
        });
      });

  } catch (error) {
    res.send({
      success: false,
      message: error.message
    });
  }
};

module.exports = { add, single, all };
