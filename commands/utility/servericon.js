const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "servericon",
  aliases: ["guildicon", "icon"],
  description: "Shows the server's icon",

  run: async (client, message) => {
    const guild = message.guild;
    const iconURL = guild.iconURL({ dynamic: true, size: 4096 });

    if (!iconURL) {
      const noIcon = new EmbedBuilder()
        .setColor("#010101")
        .setDescription(`<a:error:1393836926234132493> This server does not have an icon set.`);
      return message.channel.send({ embeds: [noIcon] });
    }

    const embed = new EmbedBuilder()
      .setColor("#020202")
      .setTitle(`${guild.name}'s Server Icon`)
      .setImage(iconURL)
      .setFooter({
        text: `Requested by ${message.author.tag}`,
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      })
      .setTimestamp();

    return message.channel.send({ embeds: [embed] });
  },
};
