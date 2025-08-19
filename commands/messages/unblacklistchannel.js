// commands/messages/unblacklistchannel.js
const { PermissionsBitField, EmbedBuilder } = require("discord.js");
const MessageBlacklist = require("../../models/MessageBlacklist");

module.exports = {
  name: "unblacklistchannel",
  aliases: ["unblockmsgchannel", "msgunblock"],
  description: "Unblacklists a channel so messages are tracked again (Admin only)",
  usage: "unblacklistchannel [#channel]",
  category: "messages",

  run: async (client, message, args) => {
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setDescription("<a:error:1393836926234132493> You need **Administrator** permission to use this command.")]
      });
    }

    const targetChannel = message.mentions.channels.first() || message.channel;

    const found = await MessageBlacklist.findOne({
      guildID: message.guild.id,
      channelID: targetChannel.id
    });

    if (!found) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setDescription(`<a:warning2:1394334405174235258> Channel ${targetChannel} is not blacklisted.`)]
      });
    }

    await MessageBlacklist.deleteOne({ guildID: message.guild.id, channelID: targetChannel.id });

    return message.channel.send({
      embeds: [new EmbedBuilder()
        .setColor("#00ff22")
        .setTitle("<:success:1393836747653386362> Message Channel Unblacklisted")
        .setDescription(`Messages in ${targetChannel} will now be **counted** again.`)
        .setFooter({ text: `Action by: ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
        .setTimestamp()]
    });
  }
};
