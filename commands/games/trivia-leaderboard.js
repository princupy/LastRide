const { EmbedBuilder } = require("discord.js");
const db = require("../../database/triviaPoints.db.js");

module.exports = {
  name: "trivialeaderboard",
  aliases: ["triviatop"],
  category: "games",
  description: "View top trivia players!",
  usage: "trivialeaderboard",

  run: async (client, message) => {
    const top = db.prepare("SELECT * FROM trivia_points ORDER BY points DESC LIMIT 10").all();

    const embed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle("🏆 Trivia Leaderboard")
      .setDescription(
        top.length
          ? top.map((u, i) => `**${i + 1}.** <@${u.userID}> — **${u.points} pts**`).join("\n")
          : "No trivia scores yet!"
      );

    message.channel.send({ embeds: [embed] });
  }
};
