const { EmbedBuilder } = require("discord.js");
const db = require("../../database/sqlite");
const { isOwner } = require("../../utils/isOwner");

module.exports = {
  name: "blacklist",
  aliases: ["bladd"],
  category: "owner",
  description: "<:Blacklist:1395303619443556373> Blacklist a user from using the bot globally.",
  usage: "blacklist <userID>",

  run: async (client, message, args) => {
    if (!isOwner(client, message.author.id)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Only the bot **Owner** can use this command.")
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
            .setDescription("Please provide a valid **User ID**.\n\n**Usage:** `blacklist <userID>`")
        ]
      });
    }

    try {
      const existing = db.prepare("SELECT * FROM blacklist WHERE userID = ?").get(userID);
      if (existing) {
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setTitle("<a:error:1393836926234132493> Already Blacklisted")
              .setDescription(`User \`${userID}\` is **already blacklisted**.`)
          ]
        });
      }

      db.prepare("INSERT INTO blacklist (userID) VALUES (?)").run(userID);

      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<:Blacklist:1395303619443556373> User Blacklisted")
            .setDescription(`Successfully blacklisted user: <@${userID}> \`(${userID})\`\nThey can no longer use the bot.`)
            .setFooter({ text: `Blacklisted by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
            .setTimestamp()
        ]
      });

    } catch (err) {
      console.error("SQLite Error (Blacklist Add):", err);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Database Error")
            .setDescription("Something went wrong while blacklisting the user.")
        ]
      });
    }
  }
};
