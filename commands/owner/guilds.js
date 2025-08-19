const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

module.exports = {
  name: "guilds",
  aliases: ["serverlist"],
  category: "owner",
  description: "Shows the list of servers the bot is in (owner only)",

  run: async (client, message) => {
    if (message.author.id !== client.config.ownerID) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("Red")
            .setDescription("<a:error:1393836926234132493> Only the **Bot Owner** can use this command.")
        ]
      });
    }

    const guilds = [...client.guilds.cache.values()].sort((a, b) => b.memberCount - a.memberCount);
    const pageSize = 10;
    let page = 0;

    const generateEmbed = (page) => {
      const start = page * pageSize;
      const end = start + pageSize;
      const sliced = guilds.slice(start, end);

      const list = sliced.map((g, i) => {
        const cleanName = g.name.replace(/[*`_~]/g, ""); // Clean markdown
        return `**${start + i + 1}) ${cleanName}**\n> <:sm_serverid:1394416849323823216> \`${g.id}\` ・👥 \`${g.memberCount.toLocaleString()}\` members`;
      });

      return new EmbedBuilder()
        .setTitle("<:list:1395354247943553095> Bot Server List")
        .setColor("#000000")
        .setDescription(`<a:bots:1394416104318832641> Currently in **${client.guilds.cache.size}** servers\n\n${list.join("\n\n")}`)
        .setFooter({
          text: `Page ${page + 1} of ${Math.ceil(guilds.length / pageSize)} • Requested by ${message.author.tag}`,
          iconURL: message.author.displayAvatarURL({ dynamic: true })
        })
        .setTimestamp();
    };

    const row = (disabled = false) =>
      new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("prev_page")
          .setEmoji("<:pr_previous:1394324805586784319>")
          .setStyle(ButtonStyle.Secondary)
          .setDisabled(disabled || page === 0),
        new ButtonBuilder()
          .setCustomId("next_page")
          .setEmoji("<:next:1394324824519868467>")
          .setStyle(ButtonStyle.Secondary)
          .setDisabled(disabled || (page + 1) * pageSize >= guilds.length)
      );

    const msg = await message.channel.send({
      embeds: [generateEmbed(page)],
      components: [row()]
    });

    const collector = msg.createMessageComponentCollector({
      filter: (i) => i.user.id === message.author.id,
      time: 60_000
    });

    collector.on("collect", async (interaction) => {
      if (interaction.customId === "prev_page") page--;
      if (interaction.customId === "next_page") page++;

      await interaction.update({
        embeds: [generateEmbed(page)],
        components: [row()]
      });
    });

    collector.on("end", async () => {
      if (msg.editable) {
        await msg.edit({ components: [row(true)] }).catch(() => {});
      }
    });
  }
};
