// commands/messages/blacklistchannel.js
const { PermissionsBitField, EmbedBuilder } = require("discord.js");
const MessageBlacklist = require("../../models/MessageBlacklist");

module.exports = {
  name: "blacklistchannel",
  aliases: ["blockmsgchannel", "msgblock", "msglimit"],
  description: "Blacklists a channel from message tracking (Admin only)",
  usage: "blacklistchannel [#channel]",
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

    const alreadyBlacklisted = await MessageBlacklist.findOne({
      guildID: message.guild.id,
      channelID: targetChannel.id
    });

    if (alreadyBlacklisted) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setDescription(`<a:warning2:1394334405174235258> Channel ${targetChannel} is already **blacklisted**.`)]
      });
    }

    await MessageBlacklist.create({
      guildID: message.guild.id,
      channelID: targetChannel.id
    });

    return message.channel.send({
      embeds: [new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<:Blacklist:1395303619443556373> Message Channel Blacklisted")
        .setDescription(`Messages in ${targetChannel} will no longer be **counted**.`)
        .setFooter({ text: `Action by: ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
        .setTimestamp()]
    });
  }
};
