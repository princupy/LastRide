const { EmbedBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
  name: "vcunmuteall",
  description: "<:unmuted:1394705514964717664> Unmute all members in your voice channel",

  run: async (client, message) => {
    const member = message.member;

    if (
      !member.permissions.has(PermissionFlagsBits.Administrator) &&
      !member.permissions.has(PermissionFlagsBits.MuteMembers)
    ) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#040404")
            .setTitle("<a:error:1393836926234132493> No Permission")
            .setDescription("You need `Administrator` or `Mute Members` permission to use this command.")
        ]
      });
    }

    const vc = member.voice.channel;
    if (!vc) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#070707")
            .setTitle("<a:error:1393836926234132493> Not in Voice Channel")
            .setDescription("You must be in a voice channel to unmute all members.")
        ]
      });
    }

    for (const [id, member] of vc.members) {
      if (member.voice.serverMute) {
        await member.voice.setMute(false).catch(() => {});
      }
    }

    return message.channel.send({
      embeds: [
        new EmbedBuilder()
          .setColor("#070707")
          .setTitle("<:unmuted:1394705514964717664> All Members Unmuted")
          .setDescription(`Everyone in **${vc.name}** has been unmuted.`)
          .setFooter({ text: `Unmuted by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      ]
    });
  },
};
