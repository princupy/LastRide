// commands/messages/blacklistedchannels.js
const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const MessageBlacklist = require("../../models/MessageBlacklist");

module.exports = {
  name: "blacklistedchannels",
  aliases: ["blockedmsgchannels", "blockedchannels", "blchannels"],
  description: "Displays the list of blacklisted channels (Admin only)",
  category: "messages",

  run: async (client, message) => {
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setDescription("<a:error:1393836926234132493> Only **Administrators** can use this command.")]
      });
    }

    const data = await MessageBlacklist.find({ guildID: message.guild.id });

    if (!data.length) {
      return message.channel.send({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setDescription("<a:warning2:1394334405174235258> No message channels are currently blacklisted in this server.")]
      });
    }

    const channelsList = data
      .map(entry => `<#${entry.channelID}>`)
      .join("\n");

    return message.channel.send({
      embeds: [new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<:Blacklist:1395303619443556373> Blacklisted Message Channels")
        .setDescription(`${channelsList}`)
        .setFooter({ text: `Total: ${data.length} | Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
        .setTimestamp()]
    });
  }
};
