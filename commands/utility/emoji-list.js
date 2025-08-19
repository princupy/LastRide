const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");

module.exports = {
  name: "emoji-list",
  aliases: ["emojilist", "elist"],
  description: "Shows all custom emojis in the server with pagination",

  run: async (client, message) => {
    const emojis = message.guild.emojis.cache;

    if (!emojis.size) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#030303")
            .setDescription("<a:warning2:1394334405174235258> No emojis found in this server."),
        ],
      });
    }

    const emojiArray = emojis.map((e) => `${e} \`:${e.name}:\``);
    const pageSize = 30;
    let page = 0;

    const generateEmbed = (pageIndex) => {
      const start = pageIndex * pageSize;
      const end = start + pageSize;
      const currentEmojis = emojiArray.slice(start, end).join("\n");

      return new EmbedBuilder()
        .setColor("#040404")
        .setTitle(`<a:FH_BlackDot:1394314616535781376> Emojis in ${message.guild.name}`)
        .setDescription(currentEmojis)
        .setFooter({
          text: `Page ${pageIndex + 1} of ${Math.ceil(emojiArray.length / pageSize)} • Total: ${emojiArray.length} Emojis`,
          iconURL: message.guild.iconURL({ dynamic: true }),
        });
    };

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("prev")
        .setEmoji("<:pr_previous:1394324805586784319>")
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId("next")
        .setEmoji("<:next:1394324824519868467>")
        .setStyle(ButtonStyle.Secondary)
    );

    const embedMessage = await message.channel.send({
      embeds: [generateEmbed(page)],
      components: emojiArray.length > pageSize ? [row] : [],
    });

    if (emojiArray.length <= pageSize) return;

    const collector = embedMessage.createMessageComponentCollector({
      filter: (i) => i.user.id === message.author.id,
      time: 60_000,
    });

    collector.on("collect", async (interaction) => {
      if (interaction.customId === "prev") {
        page = page > 0 ? page - 1 : Math.ceil(emojiArray.length / pageSize) - 1;
      } else if (interaction.customId === "next") {
        page = page + 1 < Math.ceil(emojiArray.length / pageSize) ? page + 1 : 0;
      }

      await interaction.update({
        embeds: [generateEmbed(page)],
        components: [row],
      });
    });

    collector.on("end", () => {
      embedMessage.edit({ components: [] }).catch(() => {});
    });
  },
};
