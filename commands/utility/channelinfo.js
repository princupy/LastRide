const { EmbedBuilder, ChannelType } = require("discord.js");

module.exports = {
  name: "channelinfo",
  aliases: ["cinfo"],
  description: "Displays info about a channel",

  run: async (client, message, args) => {
    const channel =
      message.mentions.channels.first() ||
      message.guild.channels.cache.get(args[0]) ||
      message.channel;

    if (!channel) {
      const errorEmbed = new EmbedBuilder()
        .setColor("#050404")
        .setDescription(`<a:error:1393836926234132493> Please mention a valid channel or provide a valid ID.`);
      return message.channel.send({ embeds: [errorEmbed] });
    }

    const typeMap = {
      [ChannelType.GuildText]: "Text Channel",
      [ChannelType.GuildVoice]: "Voice Channel",
      [ChannelType.GuildCategory]: "Category",
      [ChannelType.GuildAnnouncement]: "Announcement Channel",
      [ChannelType.GuildStageVoice]: "Stage Channel",
      [ChannelType.GuildForum]: "Forum",
      [ChannelType.PublicThread]: "Public Thread",
      [ChannelType.PrivateThread]: "Private Thread",
    };

    const embed = new EmbedBuilder()
      .setColor("#080808")
      .setTitle(`<:channel:1394546206105014414> Channel Info: #${channel.name}`)
      .addFields(
        { name: "<:sm_serverid:1394416849323823216> Channel ID", value: `\`${channel.id}\``, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Type", value: `${typeMap[channel.type] || "Unknown"}`, inline: true },
        { name: "<:dates:1394415438020218950> Created On", value: `<t:${Math.floor(channel.createdTimestamp / 1000)}:F>`, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Topic", value: channel.topic || "None", inline: false },
        { name: "<:channels:1394417594219499652> Category", value: channel.parent ? `${channel.parent.name}` : "None", inline: true },
        { name: "<:NSWF:1394547025013510255> NSFW", value: `${channel.nsfw ? "Yes" : "No"}`, inline: true },
        { name: "<a:user:1394415167831281755> Member Count", value: channel.members?.size?.toString() || "N/A", inline: true }
      )
      .setFooter({
        text: `Requested by ${message.author.tag}`,
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      })
      .setTimestamp();

    return message.channel.send({ embeds: [embed] });
  },
};
