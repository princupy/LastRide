const { EmbedBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
  name: "vcdefall",
  description: "<:deafened:1394709438958403748> Deafen everyone in your voice channel",

  run: async (client, message) => {
    const member = message.member;

    if (
      !member.permissions.has(PermissionFlagsBits.Administrator) &&
      !member.permissions.has(PermissionFlagsBits.DeafenMembers)
    ) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#040404")
            .setTitle("<a:error:1393836926234132493> Permission Denied")
            .setDescription("You need `Administrator` or `Deafen Members` permission to use this command."),
        ],
      });
    }

    if (!member.voice.channel) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:warning2:1394334405174235258> Not in VC")
            .setDescription("You need to be in a voice channel to use this."),
        ],
      });
    }

    const members = member.voice.channel.members;

    members.forEach(async (m) => {
      if (!m.user.bot) await m.voice.setDeaf(true).catch(() => {});
    });

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor("#030303")
          .setTitle("<:deafened:1394709438958403748> Voice Channel Deafened")
          .setDescription(`Deafened **${members.size}** members in <#${member.voice.channel.id}>.`),
      ],
    });
  },
};
