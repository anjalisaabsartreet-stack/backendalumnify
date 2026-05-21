const Alumni = require("../alumni/alumniModel")
const Student = require("../student/studentModel")
const Topics = require("../topic/topicModel")
const Mentorship = require("../mentorshipProgram/mentorshipProgramModel")
const Session = require("../liveSession/liveSessionModel")
const Feedbacks = require("../feedback/feedbackModel")
const Enrollment = require("../enrollMents/enrollMentModel")
const Discussion = require("../discussion/discussionModel")

const AdminDashboard = async (req, res) => {
    try {
        const totalAlumni = await Alumni.countDocuments({ status: true });

        const totalStudent = await Student.countDocuments({ status: true });

        const totalTopics = await Topics.countDocuments({ status: true });

        const totalProgramsAll = await Mentorship.countDocuments({
            isBlocked: false
        });

        const feedbackCount = await Feedbacks.countDocuments({
            status: true
        });

        const enrollments = await Enrollment.countDocuments({});
        const sessions = await Session.countDocuments({});
        const discussions = await Discussion.countDocuments({});

        return res.status(200).json({
            success: true,
            status: 200,
            totalAlumni,
            totalStudent,
            totalTopics,
            totalProgramsAll,
            feedbackCount,
            enrollments,
            sessions,
            discussions
        });

    } catch (error) {
        console.error("Admin Dashboard error:", error);

        return res.status(500).json({
            success: false,
            status: 500,
            message: "Server error"
        });
    }
};


const AlumniDashboard = async (req, res) => {
    try {
        const userId = req.body._id;   // 👈 from body

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "User ID is required"
            });
        }

        // const totalAlumni = await Alumni.countDocuments({
        //     status: true,
        //     userId
        // });

        // const totalStudent = await Student.countDocuments({
        //     status: true,
        //     userId
        // });

        const totalTopics = await Topics.countDocuments({ status: true });

        const totalProgramsAll = await Mentorship.countDocuments({
            isBlocked: false,
            addedById: userId
        });

        const totalSessionsAll = await Session.countDocuments({
            isBlocked: false,
            addedById: userId
        });

        const totalDiscussions = await Discussion.countDocuments({
            isBlocked: false,
            addedById: userId
        });

        // ✅ Optimized
        const mentorshipIds = await Mentorship.distinct("_id", {
            addedById: userId
        });

        const enrollments = await Enrollment.countDocuments({
            mentorshipId: { $in: mentorshipIds }
        });

        const feedbackCount = await Feedbacks.countDocuments({
            mentorshipId: { $in: mentorshipIds },
            status: true
        });

        return res.status(200).json({
            success: true,
            // totalAlumni,
            // totalStudent,
            totalTopics,
            totalProgramsAll,
            feedbackCount,
            enrollments,
            totalSessionsAll,
            totalDiscussions
        });

    } catch (error) {
        console.error("Alumni Dashboard error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


module.exports={ AdminDashboard, AlumniDashboard }