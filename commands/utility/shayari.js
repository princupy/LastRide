const { EmbedBuilder } = require("discord.js");
const fs = require("fs");
const path = require("path");

module.exports = {
  name: "shayari",
  category: "utility",
  description: "Get a random shayari.",
  aliases: ["shayar", "poetry"],
  usage: "shayari",
  run: async (client, message) => { 
    try {
      const dataPath = path.join(__dirname, "../../data/shayaris.json");
      const raw = fs.readFileSync(dataPath, "utf-8");
      const shayaris = JSON.parse(raw);

      if (!shayaris.length) {
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("Red")
              .setDescription("❌ No shayaris found in the database.")
          ]
        });
      }

      const random = shayaris[Math.floor(Math.random() * shayaris.length)];

      const embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("📜 Shayari for You")
        .setDescription(random.join("\n"))
        .setFooter({ text: `Requested by ${message.author.username}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
        .setTimestamp();

      return message.channel.send({ embeds: [embed] });

    } catch (err) {
      console.error("Shayari Command Error:", err);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("Red")
            .setDescription("❌ Failed to fetch shayari. Please try again later.")
        ]
      });
    }
  },
};
