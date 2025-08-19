const { EmbedBuilder } = require("discord.js");
const BotOwner = require("../../models/BotOwner");

module.exports = {
  name: "owners",
  aliases: ["listowners", "ownerlist"],
  category: "owner",
  description: "Show main + extra owners (main owner only).",
  usage: "owners",

  run: async (client, message) => {
    if (message.author.id !== String(client.config.ownerID)) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setDescription("<a:error:1393836926234132493> Only the **Main Bot Owner** can view this.")]
      });
    }

    const rows = await BotOwner.find().lean();
    const main = String(client.config.ownerID);

    const extras = rows.map(r => `<@${r.userID}> \`${r.userID}\``);
    const mainLine = `<@${main}> \`${main}\` (Main)`;

    return message.reply({
      embeds: [new EmbedBuilder()
        .setColor("#000000")
        .setTitle("👑 Bot Owners")
        .setDescription([mainLine, "", "**Extra Owners:**", extras.length ? extras.join("\n") : "_None_"].join("\n"))
        .setTimestamp()]
    });
  }
};
