const { EmbedBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
  name: "vcmove",
  description: " Move a user to a specific voice channel using user and channel ID",
  usage: "vcmove <@user | userID> <channelID>",

  run: async (client, message, args) => {
    // 🔐 Check Permissions
    if (
      !message.member.permissions.has(PermissionFlagsBits.MoveMembers) &&
      !message.member.permissions.has(PermissionFlagsBits.Administrator)
    ) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#010101")
            .setTitle("<a:error:1393836926234132493> Permission Denied")
            .setDescription("You need `Move Members` or `Administrator` permission to use this.")
        ],
      });
    }

    const user = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
    const channelID = args[1];
    const targetChannel = message.guild.channels.cache.get(channelID);

    if (!user) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Invalid User")
            .setDescription("Please mention a valid user or provide their user ID."),
        ],
      });
    }

    if (!user.voice.channel) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#020202")
            .setTitle("<a:warning2:1394334405174235258> User Not in VC")
            .setDescription(`${user.user.tag} is not in any voice channel.`),
        ],
      });
    }

    if (!targetChannel || targetChannel.type !== 2) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Invalid Channel")
            .setDescription("Please provide a valid **voice channel ID**."),
        ],
      });
    }

    // ✅ Move user
    await user.voice.setChannel(targetChannel).catch((err) => {
      console.error("VC Move Error:", err);
    });

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor("#020202")
          .setTitle("<:success:1393836747653386362> User Moved")
          .setDescription(`Successfully moved **${user.user.tag}** to <#${targetChannel.id}>.`)
          .setFooter({ text: "VC Move •", iconURL: client.user.displayAvatarURL() }),
      ],
    });
  },
};
