// commands/messages/messages.js
const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const MessageCount = require("../../models/MessageCount");

module.exports = {
  name: "messages",
  aliases: ["msgcount", "msg"],
  description: "Displays the number of messages sent by you or a mentioned user.",
  usage: "messages [@user]",
  category: "messages",
  run: async (client, message, args) => {
    const target = message.mentions.users.first() || message.author;
    const data = await MessageCount.findOne({ userID: target.id, guildID: message.guild.id });

    const allTime = data?.count || 0;
    const daily = data?.dailyCount || 0;

    return message.channel.send({
      embeds: [
        new EmbedBuilder()
          .setColor("#000000")
          .setTitle(`<:channels:1394417594219499652> Message Stats for ${target.username}`)
          .setThumbnail(target.displayAvatarURL({ dynamic: true }))
          .addFields(
            {
              name: "<:channel:1394546206105014414> Total Messages",
              value: `​\`\`\`${allTime.toLocaleString()}\`\`\``,
              inline: true,
            },
            {
              name: "<:channel:1394546206105014414> Messages Today",
              value: `​\`\`\`${daily.toLocaleString()}\`\`\``,
              inline: true,
            }
          )
          .setFooter({
            text: `Requested by ${message.author.tag}`,
            iconURL: message.author.displayAvatarURL({ dynamic: true }),
          })
          .setTimestamp(),
      ],
    });
  },
};
