const { PermissionFlagsBits, EmbedBuilder } = require("discord.js");

module.exports = {
  name: "vcpull",
  description: "Pull a member into your voice channel",
  run: async (client, message, args) => {
    // ✅ Permissions Check
    if (
      !message.member.permissions.has(PermissionFlagsBits.Administrator) &&
      !message.member.permissions.has(PermissionFlagsBits.MoveMembers)
    ) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#070707")
            .setDescription("<a:error:1393836926234132493> You need **Administrator** or **Move Members** permission."),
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
            .setColor("#000000")
            .setDescription("<a:warning2:1394334405174235258> Please mention a member or provide a valid user ID."),
        ],
      });
    }

    if (!message.member.voice.channel) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#060606")
            .setDescription("<a:error:1393836926234132493> You must be in a voice channel to use this command."),
        ],
      });
    }

    if (!target.voice.channel) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#020202")
            .setDescription("<a:error:1393836926234132493> That member is not in a voice channel."),
        ],
      });
    }

    // ✅ Move user
    try {
      await target.voice.setChannel(message.member.voice.channel);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#090909")
            .setDescription(`<:success:1393836747653386362> Pulled **${target.user.tag}** into your VC.`),
        ],
      });
    } catch (err) {
      console.error("VC Pull Error:", err);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#040404")
            .setDescription("<a:error:1393836926234132493> Failed to pull the user. Do I have permission?"),
        ],
      });
    }
  },
};
