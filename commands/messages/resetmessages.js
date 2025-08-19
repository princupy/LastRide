// commands/messages/resetmessages.js
const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const MessageCount = require("../../models/MessageCount");

module.exports = {
  name: "resetmessages",
  aliases: ["resetmsg"],
  description: "Reset a user's messages or all server message stats (Admin only)",
  usage: "resetmessages usermsg @user | resetmessages servermsg",
  category: "messages",

  run: async (client, message, args) => {
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> You need **Administrator** permission to use this command.")
        ]
      });
    }

    const subCommand = args[0]?.toLowerCase();

    if (!subCommand || !["usermsg", "servermsg"].includes(subCommand)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:warning2:1394334405174235258> Usage:\n`resetmessages usermsg @user`\n`resetmessages servermsg`")
        ]
      });
    }

    if (subCommand === "usermsg") {
      const target = message.mentions.users.first();
      if (!target) {
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setDescription("<a:warning2:1394334405174235258> Please mention a user to reset their message count.")
          ]
        });
      }

      await MessageCount.deleteOne({ userID: target.id, guildID: message.guild.id });

      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:reset:1395306453216002088> Message Count Reset")
            .setDescription(`<:success:1393836747653386362> Successfully reset message count for **${target.username}**.`)
            .setThumbnail(target.displayAvatarURL({ dynamic: true }))
            .setFooter({ text: `Action by: ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
            .setTimestamp()
        ]
      });
    }

    if (subCommand === "servermsg") {
      const deleted = await MessageCount.deleteMany({ guildID: message.guild.id });

      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:reset:1395306453216002088> Server Messages Reset")
            .setDescription(`<:black_limpeza:1394321227262464041> Successfully reset **${deleted.deletedCount}** users' message stats in this server.`)
            .setFooter({ text: `Action by: ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
            .setTimestamp()
        ]
      });
    }
  }
};
