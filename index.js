require('dotenv').config()
const express = require("express")
var cors = require('cors')
var app = express()
app.use(cors())
const db = require("./server/config/db")
const seed = require("./server/config/seed")
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("server/public"))
const PORT = process.env.PORT

app.get("/", (req, res) => {
    res.send("welcome to my server")
})

const adminRoutes = require("./server/routes/adminRoutes")
const studentRoutes = require("./server/routes/studentRoutes")
const alumniRoutes = require("./server/routes/alumniRoutes")

app.use("/admin", adminRoutes)
app.use("/student", studentRoutes)
app.use("/alumni", alumniRoutes)

app.listen(PORT, (err) => {
    if (err) {
        console.log("Error in Server", err);
    }
    else {
        console.log(`Server is running on http://localhost:${PORT}`)
    }
})