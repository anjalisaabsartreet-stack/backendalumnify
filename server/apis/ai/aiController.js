// controllers/aiController.js

const Groq = require("groq-sdk")

const interestModel = require("../interests/interestModel")
const alumniModel = require("../alumni/alumniModel")
const mentorshipProgramModel = require("../mentorshipProgram/mentorshipProgramModel")

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
})

// ======================================================
// AI MENTORSHIP SUGGESTION
// ======================================================

const suggestMentorship = async (req, res) => {

    try {

        const userId = req.decoded._id

        // =========================================
        // GET USER INTERESTS
        // =========================================

        const interests = await interestModel.find({ userId })

        if (!interests.length) {
            return res.send({
                success: false,
                message: "Please add interests first"
            })
        }

        const interestList = interests.map(i => i.name).join(", ")

        // =========================================
        // FETCH PROGRAMS
        // =========================================

        const programs = await mentorshipProgramModel
            .find({ status: true })
            .select("title")
            .limit(20)

        // =========================================
        // FETCH ALUMNI
        // =========================================

        const alumni = await alumniModel
            .find({ status: true })
            .select("expertise")
            .limit(20)

        const programList = programs.map(p => p.title).join(", ")

        const alumniList = alumni
            .map(a => Array.isArray(a.expertise)
                ? a.expertise.join(", ")
                : a.expertise
            )
            .join(", ")

        // =========================================
        // AI PROMPT
        // =========================================

        const messages = [
            {
                role: "system",
                content: `
You are an AI mentorship recommendation assistant.

RULES:
1. ONLY use provided data.
2. NEVER create fake programs or alumni expertise.
3. Return ONLY valid JSON.
4. No explanation.
5. Output format:

{
  "program": "",
  "alumni": ""
}
`
            },
            {
                role: "user",
                content: `
Student Interests:
${interestList}

Available Programs:
${programList}

Available Alumni Expertise:
${alumniList}

Choose best matching mentorship program and alumni expertise.
`
            }
        ]

        // =========================================
        // GROQ API CALL
        // =========================================

        const response = await groq.chat.completions.create({
            model: "llama-3.1-8b-instant",
            temperature: 0.3,
            max_tokens: 100,
            messages
        })

        let aiText =
            response?.choices?.[0]?.message?.content || ""

        // =========================================
        // CLEAN RESPONSE
        // =========================================

        aiText = aiText
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim()

        let aiData

        try {

            aiData = JSON.parse(aiText)

        } catch {

            return res.send({
                success: false,
                message: "AI parsing failed",
                raw: aiText
            })
        }

        // =========================================
        // FIND MATCHED DATA
        // =========================================

        const matchedProgram = await mentorshipProgramModel.findOne({
            title: aiData.program
        })

        const matchedAlumni = await alumniModel.findOne({
            expertise: {
                $in: [aiData.alumni]
            }
        })

        // =========================================
        // RESPONSE
        // =========================================

        return res.send({
            success: true,
            message: "AI matched successfully",
            data: {
                aiSuggestion: aiData,
                matchedProgram,
                matchedAlumni
            }
        })

    } catch (error) {

        console.log(error)

        return res.status(500).send({
            success: false,
            message: "AI suggestion failed"
        })
    }
}

// ======================================================
// AI CHAT
// ======================================================

const aiChat = async (req, res) => {

    try {

        const { message, history = [] } = req.body

        if (!message) {
            return res.send({
                success: false,
                message: "Message is required"
            })
        }

        // =========================================
        // USER ID
        // =========================================

        const userId = req.decoded?._id

        // =========================================
        // USER INTERESTS
        // =========================================

        const interests = await interestModel
            .find({ userId })
            .select("name")
            .limit(10)

        const interestNames = interests
            .map(i => i.name)
            .join(", ")

        // =========================================
        // TRAINERS
        // =========================================

        const trainers = await alumniModel
            .find({ status: true })
            .select("name expertise currentJob")
            .limit(10)

        const trainerData = trainers.map(t => `
Name: ${t.name}
Job: ${t.currentJob}
Expertise: ${Array.isArray(t.expertise)
                ? t.expertise.join(", ")
                : t.expertise}
`).join("\n")

        // =========================================
        // PROGRAMS
        // =========================================

        const programs = await mentorshipProgramModel
            .find({ status: true })
            .select("name description technology")
            .limit(10)

        const programData = programs.map(p => `
Program: ${p.name}
Technology: ${p.technology}
Description: ${p.description}
`).join("\n")

        // =========================================
        // CHAT HISTORY
        // =========================================

        const messages = [
            {
                role: "system",
                content: `
You are an AI career assistant for Pathfinder.

RULES:
1. ONLY use provided data.
2. NEVER invent trainers or mentorship programs.
3. Suggest best trainers based on interests.
4. Keep response short and practical.
5. Maximum 5 lines.
`
            }
        ]

        // =========================================
        // HISTORY
        // =========================================

        history.slice(-5).forEach(msg => {

            messages.push({
                role: msg.type === "user"
                    ? "user"
                    : "assistant",

                content: msg.text
            })
        })

        // =========================================
        // USER MESSAGE
        // =========================================

        messages.push({
            role: "user",
            content: `
User Interests:
${interestNames || "No interests"}

Available Trainers:
${trainerData}

Available Mentorship Programs:
${programData}

User Message:
${message}
`
        })

        // =========================================
        // GROQ CALL
        // =========================================

        const response = await groq.chat.completions.create({
            model: "llama-3.1-8b-instant",
            temperature: 0.5,
            max_tokens: 200,
            messages
        })

        const reply =
            response?.choices?.[0]?.message?.content

        if (!reply) {

            return res.send({
                success: false,
                message: "Empty AI response"
            })
        }

        // =========================================
        // RESPONSE
        // =========================================

        return res.send({
            success: true,
            reply,
            meta: {
                interests,
                trainers,
                programs
            }
        })

    } catch (error) {

        console.log("AI CHAT ERROR:", error)

        return res.status(500).send({
            success: false,
            message: "AI chat failed"
        })
    }
}

module.exports = {
    suggestMentorship,
    aiChat
}