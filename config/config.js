const { mongo } = require("mongoose");

require("dotenv").config();

module.exports = {
    token: process.env.TOKEN,
    mongoURI: process.env.MONGO_URI,
    prefix: process.env.PREFIX || "!",
    ownerID: process.env.OWNER_ID,

    lavalink: {
        host: process.env.LAVALINK_HOST,
        port: Number(process.env.LAVALINK_PORT),
        password: process.env.LAVALINK_PASSWORD,
        secure: process.env.LAVALINK_SECURE === "true",
    },

    colors: {
        primary: "#0d0d0d",
        success: "#0d0d0d",
        error: "#0d0d0d",
        warning: "#0d0d0d",
    }
};
