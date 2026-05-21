const router = require("express").Router()
const multer = require("multer");
const storage = multer.memoryStorage();
const fileUpload = multer({ storage });
const studentController = require("../apis/student/studentController")
const userController = require('../apis/user/userController')
const enrollMentController = require('../apis/enrollMents/enrollMentController')
const discussionReplyController = require('../apis/discussionReply/discussionReplyController')
const feedbackController = require('../apis/feedback/feedBackController')
const interestController = require('../apis/interests/interestController')
const aiController = require('../apis/ai/aiController')

// User Routes
router.post("/login", userController.login)

router.post("/register", fileUpload.single("profileImage"), studentController.register);


router.use(require("../middleware/tokenChecker"))

// Student Routes
router.post("/profile", studentController.single);
router.post("/changepassword", studentController.changePassword);
router.post("/profile/update", fileUpload.single("profileImage"), studentController.updateStudentProfile);

// Enrollment Routes
router.post("/enrollment", enrollMentController.add);
router.post("/enrollment/all", enrollMentController.all);

// Discussion Reply Routes
router.post("/discussionReply/add", discussionReplyController.add);
router.post("/discussionReply/all", discussionReplyController.all);
router.post("/discussionReply/single", discussionReplyController.single);
router.post("/discussionReply/update", discussionReplyController.update);
router.post("/discussionReply/blockUnblock", discussionReplyController.blockUnblock);
router.post("/discussionReply/blockUnblock", discussionReplyController.blockUnblock);
router.post("/discussionReply/getbytopic", discussionReplyController.getByTopic);

// Feedback Routes
router.post("/feedback/add", feedbackController.add)

// Interest Routes
router.post("/interest/add", interestController.add)

// Ai Routes
router.post("/aiSuggest", aiController.suggestMentorship)
router.post("/aiChat", aiController.aiChat)

// wildcard route
router.all(/(.*)/, (req, res) => {
    res.send({
        success: false,
        status: 404,
        message: "Invalid Address"
    })
})

module.exports = router