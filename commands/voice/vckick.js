const { EmbedBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
  name: "vckick",
  description: "<:kick:1394330889877721190> Kick a user from the voice channel",
  usage: "vckick @user / userID",

  run: async (client, message, args) => {
    if (
      !message.member.permissions.has(PermissionFlagsBits.MoveMembers) &&
      !message.member.permissions.has(PermissionFlagsBits.Administrator)
    ) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Permission Denied")
            .setDescription("You need `Move Members` or `Administrator` permission."),
        ],
      });
    }

    const target =
      message.mentions.members.first() ||
      message.guild.members.cache.get(args[0]);

    if (!target || !target.voice.channel) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Invalid User")
            .setDescription("User must be in a voice channel."),
        ],
      });
    }

    try {
      await target.voice.disconnect();
      message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<:kick:1394330889877721190> User Kicked")
            .setDescription(`${target} has been kicked from VC.`)
            .setFooter({ text: "VC Kick • InfinityX", iconURL: client.user.displayAvatarURL() }),
        ],
      });
    } catch (e) {
      message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Failed to Kick")
            .setDescription(`Error: \`${e.message}\``),
        ],
      });
    }
  },
};
