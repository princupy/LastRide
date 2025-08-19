const { EmbedBuilder, ChannelType } = require("discord.js");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const dataFile = path.join(__dirname, "../../data/guildLog.json");

function loadData() {
    if (!fs.existsSync(dataFile)) return {};
    return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

function saveData(data) {
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2), "utf8");
}

module.exports = {
    name: "guildlog",
    description: "Set or disable the guild join/leave log channel (Owner only)",
    category: "owner",

    run: async (client, message, args) => {
        if (message.author.id !== process.env.OWNER_ID) {
            return message.channel.send({
                embeds: [new EmbedBuilder()
                    .setColor("#000000")
                    .setTitle("<a:error:1393836926234132493> Permission Denied")
                    .setDescription("Only the bot owner can use this command.")]
            });
        }

        const sub = args[0]?.toLowerCase();
        if (!sub || (sub !== "set" && sub !== "disable")) {
            return message.channel.send({
                embeds: [new EmbedBuilder()
                    .setColor("#000000")
                    .setTitle("<:Setup:1405821713693937684> Guild Log Setup")
                    .setDescription("Usage:\n`guildlog set #channel` - Set log channel\n`guildlog disable` - Disable logs")]
            });
        }

        const data = loadData();

        if (sub === "set") {
            const ch = message.mentions.channels.first();
            if (!ch || ch.type !== ChannelType.GuildText) {
                return message.channel.send({ embeds: [new EmbedBuilder().setColor("#000000").setDescription("<a:error:1393836926234132493> Please mention a valid text channel.")] });
            }

            data.logChannelId = ch.id;
            saveData(data);

            return message.channel.send({
                embeds: [new EmbedBuilder()
                    .setColor("#000000")
                    .setDescription(`<:success:1393836747653386362> Guild logs will now be sent to ${ch}`)]
            });
        }

        if (sub === "disable") {
            delete data.logChannelId;
            saveData(data);

            return message.channel.send({
                embeds: [new EmbedBuilder()
                    .setColor("#000000")
                    .setDescription("<:success:1393836747653386362> Guild logs have been disabled.")]
            });
        }
    }
};
