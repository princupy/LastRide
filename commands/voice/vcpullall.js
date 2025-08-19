const { PermissionFlagsBits, EmbedBuilder } = require("discord.js");

module.exports = {
  name: "vcpullall",
  description: "Pull all VC members into your voice channel",
  run: async (client, message) => {
    if (
      !message.member.permissions.has(PermissionFlagsBits.Administrator) &&
      !message.member.permissions.has(PermissionFlagsBits.MoveMembers)
    ) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> You need **Administrator** or **Move Members** permission."),
        ],
      });
    }

    const userVC = message.member.voice.channel;
    if (!userVC) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#030303")
            .setDescription("<a:error:1393836926234132493> You must be in a voice channel."),
        ],
      });
    }

    const movedMembers = [];
    message.guild.members.cache.forEach((member) => {
      if (
        member.voice.channel &&
        member.voice.channel.id !== userVC.id &&
        !member.user.bot
      ) {
        member.voice.setChannel(userVC).catch(() => {});
        movedMembers.push(member.user.tag);
      }
    });

    if (movedMembers.length === 0) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#080808")
            .setDescription("<a:warning2:1394334405174235258> No users found in other VCs."),
        ],
      });
    }

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor("#010101")
          .setTitle("<:success:1393836747653386362>  Pulled Members")
          .setDescription(`Moved **${movedMembers.length}** members to your VC.`)
          .setFooter({ text: "VC Pull All •" }),
      ],
    });
  },
};
