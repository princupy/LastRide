const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "avatar",
  aliases: ["av"],
  description: "View someone's avatar (profile picture)",

  run: async (client, message, args) => {
    const user = message.mentions.users.first() || client.users.cache.get(args[0]) || message.author;

    const embed = new EmbedBuilder()
      .setColor("#2f3136")
      .setTitle(`${user.username}'s Avatar`)
      .setImage(user.displayAvatarURL({ size: 4096, dynamic: true }))
      .setFooter({ text: `Requested by ${message.author.username}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    message.channel.send({ embeds: [embed] });
  },
};