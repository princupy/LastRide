const { EmbedBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
  name: "vcdef",
  description: "<:deafened:1394709438958403748> Deafen a user in voice channel by mention or ID",

  run: async (client, message, args) => {
    const member = message.member;

    // Permission check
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

    const target =
      message.mentions.members.first() ||
      message.guild.members.cache.get(args[0]);

    if (!target) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#060606")
            .setTitle("<a:warning2:1394334405174235258> Missing User")
            .setDescription("Please mention a user or provide a valid user ID."),
        ],
      });
    }

    if (!target.voice.channel) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#050505")
            .setTitle("<a:warning2:1394334405174235258> User Not in VC")
            .setDescription(`**${target.user.tag}** is not in a voice channel.`),
        ],
      });
    }

    await target.voice.setDeaf(true).catch(() => null);

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor("#000000")
          .setTitle("<:deafened:1394709438958403748> User Deafened")
          .setDescription(`Successfully deafened **${target.user.tag}** in <#${target.voice.channel.id}>.`),
      ],
    });
  },
};
