// commands/messages/removemessages.js
const { PermissionsBitField, EmbedBuilder } = require("discord.js");
const MessageCount = require("../../models/MessageCount");

module.exports = {
  name: "removemessages",
  aliases: ["removemsg", "delmsg"],
  description: "Remove messages from a user (Admin only)",
  usage: "@user <amount>",
  category: "messages",

  run: async (client, message, args) => {
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Only **Administrators** can use this command.")
        ]
      });
    }

    const target = message.mentions.users.first();
    const amount = parseInt(args[1]);

    if (!target || isNaN(amount) || amount <= 0) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:warning2:1394334405174235258> Correct Usage: `removemessages @user <amount>`")
        ]
      });
    }

    let data = await MessageCount.findOne({ userID: target.id, guildID: message.guild.id });
    if (!data) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription(`<a:warning2:1394334405174235258> No message data found for **${target.username}**.`)
        ]
      });
    }

    // Ensure fields are numbers
    data.count = isNaN(data.count) ? 0 : data.count;
    data.dailyCount = isNaN(data.dailyCount) ? 0 : data.dailyCount;

    // Remove messages but not below 0
    data.count = Math.max(0, data.count - amount);
    data.dailyCount = Math.max(0, data.dailyCount - amount);

    await data.save();

    return message.channel.send({
      embeds: [
        new EmbedBuilder()
          .setColor("#000000")
          .setTitle("<:black_limpeza:1394321227262464041> Messages Removed")
          .setDescription(`Removed **${amount} messages** from **${target.username}**.`)
          .addFields(
            { name: "<:channel:1394546206105014414> Total Messages", value: `\`${data.count}\``, inline: true },
            { name: "<:channel:1394546206105014414> Daily Messages", value: `\`${data.dailyCount}\``, inline: true }
          )
          .setThumbnail(target.displayAvatarURL({ dynamic: true }))
          .setFooter({ text: `Action by: ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
          .setTimestamp()
      ]
    });
  }
};
