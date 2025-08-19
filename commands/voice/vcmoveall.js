const { EmbedBuilder, PermissionFlagsBits, ChannelType } = require("discord.js");

module.exports = {
  name: "vcmoveall",
  description: " Move all members from your current voice channel to another voice channel",
  usage: "vcmoveall <channelID>",

  run: async (client, message, args) => {
    // 🔐 Permission Check
    if (
      !message.member.permissions.has(PermissionFlagsBits.MoveMembers) &&
      !message.member.permissions.has(PermissionFlagsBits.Administrator)
    ) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Permission Denied")
            .setDescription("You need `Move Members` or `Administrator` permission to use this.")
        ],
      });
    }

    const userVC = message.member.voice.channel;
    const channelID = args[0];
    const targetVC = message.guild.channels.cache.get(channelID);

    // 🧱 Validations
    if (!userVC) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#080808")
            .setTitle("<a:warning2:1394334405174235258> You're not in a VC")
            .setDescription("You must be connected to a voice channel to use this command."),
        ],
      });
    }

    if (!targetVC || targetVC.type !== ChannelType.GuildVoice) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Invalid Target Channel")
            .setDescription("Please provide a valid **voice channel ID**."),
        ],
      });
    }

    // 🚚 Move each member
    const members = userVC.members;

    if (!members.size) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:warning2:1394334405174235258> No Members in VC")
            .setDescription("There are no members in your VC to move."),
        ],
      });
    }

    let moved = 0;
    members.forEach((member) => {
      member.voice.setChannel(targetVC).catch(() => null);
      moved++;
    });

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor("#020202")
          .setTitle("<:success:1393836747653386362>  Moved VC Members")
          .setDescription(`Moved **${moved} members** to <#${targetVC.id}>`)
          .setFooter({ text: "VC MoveAll •", iconURL: client.user.displayAvatarURL() }),
      ],
    });
  },
};
