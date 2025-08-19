const { EmbedBuilder } = require("discord.js");
const fs = require("fs");
const path = require("path");
const { isOwner } = require("../../utils/isOwner");

module.exports = {
  name: "restart",
  description: "Restarts the bot process",
  category: "owner",

  run: async (client, message) => {
    if (!isOwner(client, message.author.id)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Only the **Bot Owner** can use this command.")
        ]
      });
    }

    await message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor("#000000")
          .setDescription("<a:BlackAndWhiteLoading:1393837550724190268> Restarting the bot...")
      ]
    });

    // Save restart flag with channel ID
    const restartData = {
      channelID: message.channel.id,
      userID: message.author.id,
      timestamp: Date.now()
    };

    const filePath = path.join(__dirname, "../../data/restart.json");
    fs.writeFileSync(filePath, JSON.stringify(restartData, null, 2));

    // Restart
    setTimeout(() => {
      process.exit(0);
    }, 2000);
  },
};
