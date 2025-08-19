const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");

module.exports = {
  name: "banlist",
  aliases: ["bans", "banlist"],
  description: "Shows a paginated list of all banned users in the server",
  userPerms: ["BanMembers"],
  botPerms: ["BanMembers"],

  run: async (client, message) => {
    // 🔐 Admin Permission Check
    if (!message.member.permissions.has("Administrator")) {
      const embed = new EmbedBuilder()
        .setColor(client.config.colors.error || "#0b0b0b")
        .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Permission Denied`)
        .setDescription("You need the `Administrator` permission to use this command.")
        .setFooter({
          text: `Requested by ${message.author.tag}`,
          iconURL: message.author.displayAvatarURL({ dynamic: true }),
        })
        .setTimestamp();
      return message.channel.send({ embeds: [embed] });
    }

    const bans = await message.guild.bans.fetch().catch(() => null);

    if (!bans || bans.size === 0) {
      const embed = new EmbedBuilder()
        .setColor(client.config.colors.success || "#0b0b0b")
        .setTitle(`${client.emojis.success || "<:success:1393836747653386362>"} No Banned Users`)
        .setDescription(`There are no banned users in this server.`)
        .setFooter({
          text: `Requested by ${message.author.tag}`,
          iconURL: message.author.displayAvatarURL({ dynamic: true }),
        })
        .setTimestamp();
      return message.channel.send({ embeds: [embed] });
    }

    const bannedArray = Array.from(bans.values());
    const itemsPerPage = 10;
    let page = 0;

    const generateEmbed = (page) => {
      const start = page * itemsPerPage;
      const end = start + itemsPerPage;
      const currentBans = bannedArray.slice(start, end);

      const embed = new EmbedBuilder()
        .setTitle(`${client.emojis.ban || "<a:banham:1394332615003213927>"} Banned Users`)
        .setColor(client.config.colors.error || "#0b0b0b")
        .setFooter({
          text: `Page ${page + 1} of ${Math.ceil(bannedArray.length / itemsPerPage)} • Requested by ${message.author.tag}`,
          iconURL: message.author.displayAvatarURL({ dynamic: true }),
        })
        .setTimestamp();

      currentBans.forEach((ban, index) => {
        embed.addFields({
          name: `${client.emojis.dot || "<a:FH_BlackDot:1394314616535781376>"} ${start + index + 1}. ${ban.user.tag}`,
          value: `ID: \`${ban.user.id}\`\nReason: ${ban.reason || "No reason provided"}`,
        });
      });

      return embed;
    };

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("prev")
        .setEmoji("<:pr_previous:1394324805586784319>")
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(true),
      new ButtonBuilder()
        .setCustomId("next")
        .setEmoji("<:next:1394324824519868467>")
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(bannedArray.length <= itemsPerPage)
    );

    const msg = await message.channel.send({
      embeds: [generateEmbed(page)],
      components: [row],
    });

    const collector = msg.createMessageComponentCollector({
      time: 60000,
      filter: (i) => i.user.id === message.author.id,
    });

    collector.on("collect", async (interaction) => {
      await interaction.deferUpdate();

      if (interaction.customId === "prev") page--;
      else if (interaction.customId === "next") page++;

      row.components[0].setDisabled(page === 0);
      row.components[1].setDisabled((page + 1) * itemsPerPage >= bannedArray.length);

      await msg.edit({
        embeds: [generateEmbed(page)],
        components: [row],
      });
    });

    collector.on("end", () => {
      msg.edit({
        components: [],
      });
    });
  },
};
