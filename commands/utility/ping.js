const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "ping",
  aliases: ["ping"],
  description: "Check bot latency",

  run: async (client, message) => {
    const loadingEmbed = new EmbedBuilder()
      .setColor(client.config.colors.info || "#0d0d0d")
      .setDescription(`${client.emojis.loading || "<a:Wifi:1394320638092513462>"} Pinging...`)
      .setFooter({
        text: `Requested by ${message.author.tag}`,
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      });

    const msg = await message.channel.send({ embeds: [loadingEmbed] });

    const latency = msg.createdTimestamp - message.createdTimestamp;
    const apiLatency = Math.round(client.ws.ping);

    const embed = new EmbedBuilder()
      .setColor(client.config.colors.primary || "#0d0d0d")
      .setTitle(`${client.emojis.success || "<a:Success:1393838068079005827>"} Pong!`)
      .addFields(
        {
          name: "<:Latency:1394319741178613782> Message Latency",
          value: `\`${latency}ms\``,
          inline: true,
        },
        {
          name: "<a:BlackWorld:1394320119290925229> API Latency",
          value: `\`${apiLatency}ms\``,
          inline: true,
        }
      )
      .setFooter({
        text: `Requested by ${message.author.tag}`,
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      })
      .setTimestamp();

    return msg.edit({ embeds: [embed] });
  },
};
