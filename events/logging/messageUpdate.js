const Logging = require("../../models/Logging");
const { EmbedBuilder, ChannelType } = require("discord.js");

module.exports = {
  name: "messageUpdate",

  async execute(client, oldMessage, newMessage) {
    // 🧱 Fetch partials if needed
    if (oldMessage.partial) {
      try {
        oldMessage = await oldMessage.fetch();
      } catch (e) {
        return;
      }
    }

    if (newMessage.partial) {
      try {
        newMessage = await newMessage.fetch();
      } catch (e) {
        return;
      }
    }

    if (
      !oldMessage.guild ||
      oldMessage.author?.bot ||
      oldMessage.content === newMessage.content
    ) return;

    // 🛠️ Find logging config
    const config = await Logging.findOne({
      guildID: oldMessage.guild.id,
      logType: "messageUpdate",
    });

    if (!config) return;

    const logChannel = oldMessage.guild.channels.cache.get(config.channelID);
    if (!logChannel || logChannel.type !== ChannelType.GuildText) return;

    // 📝 Log embed
    const embed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle("✏️ Message Edited")
      .addFields(
        { name: "👤 Author", value: `${oldMessage.author.tag} (\`${oldMessage.author.id}\`)`, inline: false },
        { name: "📍 Channel", value: `<#${oldMessage.channel.id}>`, inline: false },
        { name: "🕐 Before", value: oldMessage.content || "*No content*", inline: false },
        { name: "🆕 After", value: newMessage.content || "*No content*", inline: false }
      )
      .setFooter({ text: `Message ID: ${oldMessage.id}` })
      .setTimestamp();

    logChannel.send({ embeds: [embed] }).catch(() => {});
  },
};
