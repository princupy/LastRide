const Logging = require("../../models/Logging");
const { EmbedBuilder, ChannelType } = require("discord.js");

module.exports = {
  name: "messageDelete",

  async execute(client, message) {
    if (!message.guild || message.author?.bot) return;

    const config = await Logging.findOne({
      guildID: message.guild.id,
      logType: "messageDelete",
    });

    if (!config) return;

    const logChannel = message.guild.channels.cache.get(config.channelID);
    if (!logChannel || logChannel.type !== ChannelType.GuildText) return;

    const embed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle("<:black_limpeza:1394321227262464041> Message Deleted")
      .addFields(
        { name: "<:human:1394416288109035742> Author", value: `${message.author.tag} (\`${message.author.id}\`)`, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Channel", value: `<#${message.channel.id}>`, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Content", value: message.content?.slice(0, 1000) || "*No content*", inline: false }
      )
      .setTimestamp();

    // ✅ If any image attachment exists, add it to embed
    const imageAttachment = message.attachments.find(att =>
      att.contentType?.startsWith("image/") || att.url.match(/\.(png|jpg|jpeg|gif|webp)$/i)
    );

    if (imageAttachment) {
      embed.setImage(imageAttachment.url);
    }

    logChannel.send({ embeds: [embed] }).catch(() => {});
  },
};
