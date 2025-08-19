const { EmbedBuilder } = require("discord.js");
const db = require("../../database/sqlite");
const { isOwner } = require("../../utils/isOwner");

module.exports = {
  name: "unblacklist",
  aliases: ["blremove"],
  category: "owner",
  description: "Unblacklist a user globally.",
  usage: "unblacklist <userID>",

  run: async (client, message, args) => {
    if (!isOwner(client, message.author.id)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Only the **Bot Owner** can use this command.")
        ]
      });
    }

    const userID = args[0];
    if (!userID || isNaN(userID) || userID.length < 16) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:warning2:1394334405174235258> Invalid User ID")
            .setDescription("Please provide a valid **User ID**.\n\n**Usage:** `unblacklist <userID>`")
        ]
      });
    }

    try {
      const found = db.prepare("SELECT * FROM blacklist WHERE userID = ?").get(userID);
      if (!found) {
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setTitle("<a:error:1393836926234132493> Not Blacklisted")
              .setDescription(`User \`${userID}\` is **not blacklisted**.`)
          ]
        });
      }

      db.prepare("DELETE FROM blacklist WHERE userID = ?").run(userID);

      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:success:1393836747653386362> User Unblacklisted")
            .setDescription(`User: <@${userID}> \`(${userID})\` has been removed from the blacklist.`)
            .setFooter({ text: `Unblacklisted by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
            .setTimestamp()
        ]
      });

    } catch (err) {
      console.error("SQLite Error (Unblacklist):", err);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("Database Error")
            .setDescription("Something went wrong while unblacklisting the user.")
        ]
      });
    }
  }
};
