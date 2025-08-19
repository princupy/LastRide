const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const MessageCount = require("../../models/MessageCount");

module.exports = {
  name: "resetdailymessages",
  aliases: ["resetdailymsg", "cleardailymessages"],
  description: "Reset only the daily messages of all users in the server (Admin only)",
  usage: "resetdailymessages",
  category: "messages",

  run: async (client, message) => {
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> You must be an **Administrator** to use this command.")
        ]
      });
    }

    const allUsers = await MessageCount.find({ guildID: message.guild.id });

    if (!allUsers || allUsers.length === 0) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:warning2:1394334405174235258> No users found to reset daily messages.")
        ]
      });
    }

    for (const userData of allUsers) {
      userData.dailyCount = 0;
      await userData.save();
    }

    return message.channel.send({
      embeds: [
        new EmbedBuilder()
          .setColor("#000000")
          .setTitle("<:success:1393836747653386362> Daily Messages Reset")
          .setDescription(`Successfully reset **daily messages** for \`${allUsers.length}\` users in this server.`)
          .setFooter({ text: `Action by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
          .setTimestamp()
      ]
    });
  }
};
