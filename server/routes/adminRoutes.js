const router = require("express").Router()
const multer = require("multer")
const topicController = require("../apis/topic/topicController")
const userController = require('../apis/user/userController')
const alumniController = require('../apis/alumni/alumniController')
const studentController = require('../apis/student/studentController')
const dashboardController = require('../apis/dashboard/dashboardController')
const feedbackController = require('../apis/feedback/feedBackController')
const enrollmentController = require('../apis/enrollMents/enrollMentController')

// User Routes
router.post("/login", userController.login)
router.post("/alumni/all", alumniController.all);
router.post("/topic/all", topicController.all)


router.use(require("../middleware/tokenChecker"))

// Dashboard
router.post("/dashboard", dashboardController.AdminDashboard)

// Topic Routes
router.post("/topic/add", topicController.add)
router.post("/topic/update", topicController.update)
router.post("/topic/single", topicController.single)
router.post("/topic/blockUnblock", topicController.blockUnblock)

// Alumni Routes
router.post("/alumni/blockUnblock", alumniController.blockUnblock);

// Student Routes
router.post("/student/all", studentController.all);
router.post("/student/blockUnblock", studentController.blockUnblock);

// Feedback Routes
router.post("/feedback/all", feedbackController.all)

// Enrollment Routes
router.post("/enrollment/all", enrollmentController.all)

// wildcard route
router.all(/(.*)/, (req, res) => {
    res.send({
        success: false,
        status: 404,
        message: "Invalid Address"
    })
})

module.exports = router