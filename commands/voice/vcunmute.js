const { EmbedBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
  name: "vcunmute",
  description: "<:unmuted:1394705514964717664> Unmute a user in voice channel",

  run: async (client, message, args) => {
    // Check user permissions
    if (
      !message.member.permissions.has(PermissionFlagsBits.Administrator) &&
      !message.member.permissions.has(PermissionFlagsBits.MuteMembers)
    ) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Insufficient Permissions")
            .setDescription("You need `Administrator` or `Mute Members` permission to use this command.")
        ]
      });
    }

    // Check bot permissions
    if (!message.guild.members.me.permissions.has(PermissionFlagsBits.MuteMembers)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#060606")
            .setTitle("<a:error:1393836926234132493> Missing Permissions")
            .setDescription("I need `Mute Members` permission to perform this action.")
        ]
      });
    }

    const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]);

    if (!member) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#080807")
            .setTitle("<a:error:1393836926234132493> User Not Found")
            .setDescription("Please mention a valid user or provide their ID.")
        ]
      });
    }

    if (!member.voice.channel) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#050505")
            .setTitle("<a:warning2:1394334405174235258> Not in Voice Channel")
            .setDescription(`${member.user.tag} is not connected to any voice channel.`)
        ]
      });
    }

    try {
      await member.voice.setMute(false);

      message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#050505")
            .setTitle("<:unmuted:1394705514964717664> Voice Unmuted")
            .setDescription(`**${member.user.tag}** has been unmuted in voice channel.`)
            .setFooter({ text: `Unmuted by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
        ]
      });
    } catch (err) {
      console.error("Voice Unmute Error:", err);
      message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#040404")
            .setTitle("<a:error:1393836926234132493> Error")
            .setDescription("Something went wrong while unmuting the user.")
        ]
      });
    }
  }
};
