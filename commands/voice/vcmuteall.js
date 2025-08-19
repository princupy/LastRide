const { EmbedBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
  name: "vcmuteall",
  description: "<:Muted_Voice:1394705492827176960> Mute all members in your voice channel",

  run: async (client, message) => {
    const member = message.member;

    if (
      !member.permissions.has(PermissionFlagsBits.Administrator) &&
      !member.permissions.has(PermissionFlagsBits.MuteMembers)
    ) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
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
            .setColor("#040404")
            .setTitle("<a:error:1393836926234132493> Not in Voice Channel")
            .setDescription("You must be in a voice channel to mute all members.")
        ]
      });
    }

    for (const [id, member] of vc.members) {
      if (!member.voice.serverMute) {
        await member.voice.setMute(true).catch(() => {});
      }
    }

    return message.channel.send({
      embeds: [
        new EmbedBuilder()
          .setColor("#010202")
          .setTitle("<:Muted_Voice:1394705492827176960> All Members Muted")
          .setDescription(`Everyone in **${vc.name}** has been muted.`)
          .setFooter({ text: `Muted by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      ]
    });
  },
};
