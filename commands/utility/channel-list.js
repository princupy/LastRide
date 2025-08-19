const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "channel-list",
  aliases: ["channels"],
  description: "List all channels in the server",

  run: async (client, message) => {
    const channels = message.guild.channels.cache
      .filter((ch) => ch.type === 0 || ch.type === 2 || ch.type === 4)
      .sort((a, b) => a.position - b.position);

    const text = channels.filter((c) => c.type === 0).map((c) => `#${c.name}`).join(", ") || "None";
    const voice = channels.filter((c) => c.type === 2).map((c) => `${c.name}`).join(", ") || "None";
    const categories = channels.filter((c) => c.type === 4).map((c) => `${c.name}`).join(", ") || "None";

    const embed = new EmbedBuilder()
      .setColor("#040404")
      .setTitle("<:Discord_Channel:1394599588169519226> Server Channels")
      .addFields(
        { name: "<:channels:1394417594219499652> Categories", value: categories },
        { name: "<:channel:1394546206105014414> Text Channels", value: text },
        { name: "<:Discord_Voice_Channel:1394599657446969434> Voice Channels", value: voice }
      )
      .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    message.channel.send({ embeds: [embed] });
  },
};