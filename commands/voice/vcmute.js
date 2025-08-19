const { EmbedBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
  name: "vcmute",
  description: "<:Muted_Voice:1394705492827176960> Mute a user in voice channel",

  run: async (client, message, args) => {
    // Check user permissions
    if (
      !message.member.permissions.has(PermissionFlagsBits.Administrator) &&
      !message.member.permissions.has(PermissionFlagsBits.MuteMembers)
    ) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#010101")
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
            .setColor("#0a0a0a")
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
            .setColor("#030303")
            .setTitle("<a:error:1393836926234132493> User Not Found")
            .setDescription("Please mention a valid user or provide their ID.")
        ]
      });
    }

    if (!member.voice.channel) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#080807")
            .setTitle("<a:warning2:1394334405174235258> Not in Voice Channel")
            .setDescription(`${member.user.tag} is not connected to any voice channel.`)
        ]
      });
    }

    try {
      await member.voice.setMute(true);

      message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#080808")
            .setTitle("<:Muted_Voice:1394705492827176960> Voice Muted")
            .setDescription(`**${member.user.tag}** has been muted in voice channel.`)
            .setFooter({ text: `Muted by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
        ]
      });
    } catch (err) {
      console.error("Voice Mute Error:", err);
      message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#090909")
            .setTitle("<a:error:1393836926234132493> Error")
            .setDescription("Something went wrong while muting the user.")
        ]
      });
    }
  }
};
