const mongoose = require('mongoose');

// mongodb://localhost:27017/projectName

mongoose.connect("mongodb://localhost:27017/pathfinder").then(() => {
    console.log("Db Connected");
}).catch((err) => {
    console.log("Erro in Db", err);
})