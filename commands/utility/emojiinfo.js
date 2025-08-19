const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "emojiinfo",
  description: "Shows information about a custom emoji",

  run: async (client, message, args) => {
    const emoji = args[0];

    if (!emoji || !emoji.startsWith("<:") && !emoji.startsWith("<a:")) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#0a0a0a")
            .setDescription("<a:error:1393836926234132493> Please provide a valid custom emoji."),
        ],
      });
    }

    const id = emoji.split(":")[2].replace(">", "");
    const name = emoji.split(":")[1];
    const animated = emoji.startsWith("<a:");

    const link = `https://cdn.discordapp.com/emojis/${id}.${animated ? "gif" : "png"}`;

    const embed = new EmbedBuilder()
      .setColor("#050505")
      .setTitle("<:emoji:1394591234538082386> Emoji Info")
      .setThumbnail(link)
      .addFields(
        { name: "<a:FH_BlackDot:1394314616535781376> Name", value: `\`${name}\``, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> ID", value: `\`${id}\``, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Animated", value: `\`${animated ? "Yes" : "No"}\``, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> URL", value: `[Click here](${link})`, inline: false }
      )
      .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    message.channel.send({ embeds: [embed] });
  },
};
