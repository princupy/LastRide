// commands/leveling/rankup-channel.js
const { PermissionsBitField, EmbedBuilder } = require("discord.js");
const RankupNotifier = require("../../models/RankupNotifier");

module.exports = {
  name: "rankup-channel",
  description: "Set the channel where rank-up messages will be sent.",
  usage: "<#channel>",
  run: async (client, message, args) => {
    // 🔐 Admin check
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> You need **Administrator** permission to use this command.")
        ]
      });
    }

    const channel = message.mentions.channels.first();

    if (!channel) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#020202")
            .setTitle("<a:setup:1395067984762114100> Missing Channel")
            .setDescription("Please mention a valid channel. Example:\n`rankup-channel #levelups`")
        ]
      });
    }

    const guildID = message.guild.id;
    let data = await RankupNotifier.findOne({ guildID });

    if (!data) {
      data = new RankupNotifier({
        guildID,
        enabled: true,
        channelID: channel.id,
      });
    } else {
      data.channelID = channel.id;
      data.enabled = true;
    }

    await data.save();

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor("#000000")
          .setTitle("<:success:1393836747653386362> Rank-Up Channel Set")
          .setDescription(`Level-up messages will now be sent in ${channel}.`)
          .setFooter({ text: "Use `rankup-toggle off` to disable it anytime." })
      ]
    });
  }
};
