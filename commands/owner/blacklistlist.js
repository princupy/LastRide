const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const db = require("../../database/sqlite");

module.exports = {
  name: "blacklistlist",
  aliases: ["bl-list"],
  category: "owner",
  description: "View all globally blacklisted users",
  usage: "blacklistlist",

  run: async (client, message) => {
    if (message.author.id !== client.config.ownerID) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Only the **Bot Owner** can use this command.")
        ]
      });
    }

    const entries = db.prepare("SELECT * FROM blacklist").all();
    if (entries.length === 0) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:warning2:1394334405174235258> Blacklist is Empty")
            .setDescription("There are currently no blacklisted users.")
        ]
      });
    }

    const pageSize = 10;
    let page = 0;

    const generateEmbed = (pageNum) => {
      const start = pageNum * pageSize;
      const end = start + pageSize;
      const slice = entries.slice(start, end);

      return new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<:Blacklist:1395303619443556373> Global Blacklist")
        .setDescription(slice.map((entry, i) =>
          `**${start + i + 1})** <@${entry.userID}> \`(${entry.userID})\``
        ).join("\n"))
        .setFooter({ text: `Page ${pageNum + 1} of ${Math.ceil(entries.length / pageSize)}` })
        .setTimestamp();
    };

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("prev_bl")
        .setStyle(ButtonStyle.Secondary)
        .setEmoji("<:pr_previous:1394324805586784319>")
        .setDisabled(true),

      new ButtonBuilder()
        .setCustomId("next_bl")
        .setStyle(ButtonStyle.Secondary)
        .setEmoji("<:next:1394324824519868467>")
        .setDisabled(entries.length <= pageSize)
    );

    const msg = await message.channel.send({ embeds: [generateEmbed(page)], components: [row] });

    const collector = msg.createMessageComponentCollector({
      filter: (i) => i.user.id === message.author.id,
      time: 60_000
    });

    collector.on("collect", async (interaction) => {
      await interaction.deferUpdate();

      if (interaction.customId === "prev_bl") page--;
      if (interaction.customId === "next_bl") page++;

      row.components[0].setDisabled(page === 0);
      row.components[1].setDisabled((page + 1) * pageSize >= entries.length);

      await msg.edit({ embeds: [generateEmbed(page)], components: [row] });
    });

    collector.on("end", () => {
      msg.edit({ components: [] }).catch(() => {});
    });
  }
};
