const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
} = require("discord.js");
const NoPrefix = require("../../models/NoPrefix");

module.exports = {
  name: "noprefixlist",
  aliases: ["nplist", "npusers"],
  description: "View all users with no-prefix access (globally)",

  run: async (client, message) => {
    // ✅ Check: Only bot owner allowed
    if (message.author.id !== client.config.ownerID) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor(client.config.colors.error || "#1a1a1a")
            .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Permission Denied`)
            .setDescription("Only the **Bot Owner** can use this command.")
            .setTimestamp()
        ]
      });
    }

    const data = await NoPrefix.find({});
    const uniqueUsers = [...new Set(data.map((entry) => entry.userID))];

    if (!uniqueUsers.length) {
      const noDataEmbed = new EmbedBuilder()
        .setColor(client.config.colors.success || "#0d0d0d")
        .setTitle(`${client.emojis.success || "<a:Success:1393838068079005827>"} No No-Prefix Users`)
        .setDescription(`There are no users with global no-prefix access.`)
        .setFooter({
          text: `Requested by ${message.author.tag}`,
          iconURL: message.author.displayAvatarURL({ dynamic: true }),
        })
        .setTimestamp();

      return message.channel.send({ embeds: [noDataEmbed] });
    }

    const chunkSize = 10;
    const pages = [];
    for (let i = 0; i < uniqueUsers.length; i += chunkSize) {
      const chunk = uniqueUsers.slice(i, i + chunkSize);
      const description = chunk
        .map(
          (id, idx) =>
            `\`${i + idx + 1}.\` ${client.emojis.dot || "<a:FH_BlackDot:1394314616535781376>"} <@${id}> (\`${id}\`)`
        )
        .join("\n");

      const embed = new EmbedBuilder()
        .setColor(client.config.colors.info || "#0d0d0d")
        .setTitle(`${client.emojis.list || "<:cleard:1394314816574849147>"} Global No-Prefix Access`)
        .setDescription(description)
        .setFooter({
          text: `Page ${Math.floor(i / chunkSize) + 1} of ${Math.ceil(uniqueUsers.length / chunkSize)} • Requested by ${message.author.tag}`,
          iconURL: message.author.displayAvatarURL({ dynamic: true }),
        })
        .setTimestamp();

      pages.push(embed);
    }

    let currentPage = 0;

    const prev = new ButtonBuilder()
      .setCustomId("prev_page")
      .setEmoji("<:pr_previous:1394324805586784319>")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(true);

    const next = new ButtonBuilder()
      .setCustomId("next_page")
      .setEmoji("<:next:1394324824519868467>")
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(pages.length <= 1);

    const row = new ActionRowBuilder().addComponents(prev, next);

    const msg = await message.channel.send({
      embeds: [pages[currentPage]],
      components: [row],
    });

    const collector = msg.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: 60_000,
    });

    collector.on("collect", async (interaction) => {
      if (interaction.user.id !== message.author.id) {
        const errorEmbed = new EmbedBuilder()
          .setColor(client.config.colors.error || "#0d0d0d")
          .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} Only the command author can interact with this!`);
        return interaction.reply({ embeds: [errorEmbed], ephemeral: true });
      }

      if (interaction.customId === "prev_page") currentPage--;
      else if (interaction.customId === "next_page") currentPage++;

      prev.setDisabled(currentPage === 0);
      next.setDisabled(currentPage === pages.length - 1);

      await interaction.update({
        embeds: [pages[currentPage]],
        components: [new ActionRowBuilder().addComponents(prev, next)],
      });
    });

    collector.on("end", async () => {
      try {
        await msg.edit({ components: [] });
      } catch (e) {}
    });
  },
};
