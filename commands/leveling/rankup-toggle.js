// commands/leveling/rankup-toggle.js
const { PermissionsBitField, EmbedBuilder } = require("discord.js");
const RankupNotifier = require("../../models/RankupNotifier");

module.exports = {
  name: "rankup-toggle",
  description: "Enable or disable rank-up notifier in a specific channel.",
  usage: "<on/off> [#channel]",
  run: async (client, message, args) => {
    // 🔒 Admin permission check
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> You need **Administrator** permission to use this command."),
        ],
      });
    }

    const option = args[0];
    const channel = message.mentions.channels.first() || message.channel;

    if (!["on", "off"].includes(option)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#020202")
            .setTitle("<a:setup:1395067984762114100> Rank-up Notifier Setup")
            .setDescription("Usage:\n`rankup-toggle on #channel`\n`rankup-toggle off`")
        ],
      });
    }

    const guildID = message.guild.id;
    let data = await RankupNotifier.findOne({ guildID });

    if (option === "on") {
      if (!data) {
        data = new RankupNotifier({
          guildID,
          enabled: true,
          channelID: channel.id,
        });
      } else {
        data.enabled = true;
        data.channelID = channel.id;
      }

      await data.save();

      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:enable:1395067841627033841> Rank-Up Notifications Enabled")
            .setDescription(`Level-up messages will now be sent in ${channel}.`)
        ],
      });
    }

    if (option === "off") {
      if (data) {
        data.enabled = false;
        await data.save();
      }

      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:disabled1:1395067674245070959> Rank-Up Notifications Disabled")
            .setDescription("No rank-up messages will be shown from now on.")
        ],
      });
    }
  }
};
