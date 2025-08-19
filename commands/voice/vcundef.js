const { EmbedBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
  name: "vcundef",
  description: "<:undeafen:1394709463671509174> Un-deafen a user in voice channel by mention or ID",

  run: async (client, message, args) => {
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

    const target =
      message.mentions.members.first() ||
      message.guild.members.cache.get(args[0]);

    if (!target) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#020202")
            .setTitle("<a:warning2:1394334405174235258> Missing User")
            .setDescription("Please mention a user or provide a valid user ID."),
        ],
      });
    }

    if (!target.voice.channel) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#040404ff")
            .setTitle("<a:warning2:1394334405174235258> User Not in VC")
            .setDescription(`**${target.user.tag}** is not in a voice channel.`),
        ],
      });
    }

    await target.voice.setDeaf(false).catch(() => null);

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor("#000000")
          .setTitle("<:undeafen:1394709463671509174> User Undeafened")
          .setDescription(`Successfully undeafened **${target.user.tag}** in <#${target.voice.channel.id}>.`),
      ],
    });
  },
};
