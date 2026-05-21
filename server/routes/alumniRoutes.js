const router = require("express").Router()

const multer = require("multer");
const storage = multer.memoryStorage();
const uploadImage = require("../utilities/helper")
const fileUpload = multer({ storage, limits: { fileSize: 2 * 1024 * 1024 } });
const alumniController = require("../apis/alumni/alumniController")
const mentorshipProgramController = require("../apis/mentorshipProgram/mentorshipProgramController")
const discussionController = require('../apis/discussion/discussionController')
const liveSessionController = require('../apis/liveSession/liveSessionController')
const dashboardController = require('../apis/dashboard/dashboardController')
const enrollmentController = require('../apis/enrollMents/enrollMentController')
const feedbackController = require('../apis/feedback/feedBackController')

router.post("/register", fileUpload.single("image"), alumniController.register);
router.post("/mentorship/all", mentorshipProgramController.all);
router.post("/discussion/all", discussionController.all);
router.post("/liveSession/all", liveSessionController.all);


router.use(require("../middleware/tokenChecker"))

// Alumni Routes
router.post("/profile", alumniController.single);
router.post("/update/profile",fileUpload.single("image"), alumniController.updateProfile);
router.post("/changepassword", alumniController.changePassword);

// Dashboard
router.post("/dashboard", dashboardController.AlumniDashboard)

// Mentorship Routes
router.post("/mentorship/add", mentorshipProgramController.add);
router.post("/mentorship/single", mentorshipProgramController.single);
router.post("/mentorship/update", mentorshipProgramController.update);
router.post("/mentorship/blockUnblock", mentorshipProgramController.blockUnblock);

// Enrollment Routes
router.post("/enrollment/all", enrollmentController.allByAlumni);
router.post("/enrollment/blockunblock", enrollmentController.changeEnrollmentStatus);

// Discussion Routes
router.post("/discussion/add", discussionController.add);
router.post("/discussion/update", discussionController.update);
router.post("/discussion/single", discussionController.single);
router.post("/discussion/blockUnblock", discussionController.blockUnblock);

// Live Session Routes
router.post("/liveSession/add", liveSessionController.add);
router.post("/liveSession/update", liveSessionController.update);
router.post("/liveSession/single", liveSessionController.single);
router.post("/liveSession/blockUnblock", liveSessionController.blockUnblock);

// Feedback Routes
router.post("/feedback/all", feedbackController.all)

// wildcard route
router.all(/(.*)/, (req, res) => {
    res.send({
        success: false,
        status: 404,
        message: "Invalid Address"
    })
})

module.exports = router