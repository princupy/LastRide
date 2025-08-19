const { EmbedBuilder, ChannelType, PermissionFlagsBits } = require("discord.js");

module.exports = {
  name: "vcinfo",
  description: "Get detailed information about a voice channel.",
  usage: "vcinfo [#channel | channel_id]",
  category: "vc",

  run: async (client, message, args) => {
    if (!message.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#090a0a")
            .setDescription("<a:error:1393836926234132493> You need `Manage Channels` permission to use this command.")
        ]
      });
    }

    let channel =
      message.mentions.channels.first() ||
      message.guild.channels.cache.get(args[0]) ||
      message.member.voice.channel;

    if (!channel || channel.type !== ChannelType.GuildVoice) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:warning2:1394334405174235258> Please mention a valid **voice channel** or join one.")
        ]
      });
    }

    const members = channel.members.map((m) => `> 👤 ${m.user.tag}`).join("\n") || "> 📭 No one is connected";
    const embed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle(`<:Discord_Voice_Channel:1394599657446969434> Voice Channel Info - ${channel.name}`)
      .setThumbnail(message.guild.iconURL({ dynamic: true }))
      .addFields(
        { name: "<:sm_serverid:1394416849323823216> Channel ID", value: channel.id, inline: true },
        { name: "<:bitrate_emoji:1394725075135107212> Bitrate", value: `${channel.bitrate / 1000} kbps`, inline: true },
        { name: "<a:user:1394415167831281755> User Limit", value: channel.userLimit ? `${channel.userLimit}` : "Unlimited", inline: true },
        { name: "<:Locked:1394397475724595342> Locked", value: channel.permissionOverwrites.cache.some(po => po.deny.has(PermissionFlagsBits.Connect)) ? "✅" : "❌", inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Is AFK", value: message.guild.afkChannelId === channel.id ? "✅" : "❌", inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Connected Users", value: members.length > 1024 ? "Too many users to display" : members, inline: false }
      )
      .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    message.channel.send({ embeds: [embed] });
  },
};
