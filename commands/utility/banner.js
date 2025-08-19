const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, ComponentType } = require("discord.js");

module.exports = {
  name: "banner",
  description: "View profile banner or server banner",

  run: async (client, message, args) => {
    const user = message.mentions.users.first() || client.users.cache.get(args[0]) || message.author;

    const menu = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId("banner_menu")
        .setPlaceholder("Choose an option")
        .addOptions([
          {
            label: "User Profile Banner",
            value: "user_banner",
            emoji: "<a:user:1394415167831281755>",
          },
          {
            label: "Server Banner",
            value: "server_banner",
            emoji: "<:servers:1394542455340273674>",
          }
        ])
    );

    const promptEmbed = new EmbedBuilder()
      .setColor("#0d0d0e")
      .setDescription("Please select which banner you'd like to view:")
      .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) });

    const msg = await message.channel.send({ embeds: [promptEmbed], components: [menu] });

    const collector = msg.createMessageComponentCollector({
      componentType: ComponentType.StringSelect,
      time: 15000,
      filter: (i) => i.user.id === message.author.id,
    });

    collector.on("collect", async (interaction) => {
      await interaction.deferUpdate();

      if (interaction.values[0] === "user_banner") {
        const fetchedUser = await client.users.fetch(user.id, { force: true });
        const bannerURL = fetchedUser.bannerURL({ size: 4096, dynamic: true });

        if (!bannerURL) {
          const noBanner = new EmbedBuilder()
            .setColor("#0b0b0b")
            .setDescription(`<a:error:1393836926234132493>**${user.username}** does not have a profile banner set.`);
          return msg.edit({ embeds: [noBanner], components: [] });
        }

        const bannerEmbed = new EmbedBuilder()
          .setColor("#000000")
          .setTitle(`${user.username}'s Profile Banner`)
          .setImage(bannerURL)
          .setFooter({ text: `Requested by ${message.author.username}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
          .setTimestamp();

        msg.edit({ embeds: [bannerEmbed], components: [] });
      }

      if (interaction.values[0] === "server_banner") {
        const guild = message.guild;
        const bannerURL = guild.bannerURL({ size: 4096, dynamic: true });

        if (!bannerURL) {
          const noServerBanner = new EmbedBuilder()
            .setColor("#070708")
            .setDescription(`<a:error:1393836926234132493> This server does not have a banner set.`);
          return msg.edit({ embeds: [noServerBanner], components: [] });
        }

        const serverBannerEmbed = new EmbedBuilder()
          .setColor("#0c0c0c")
          .setTitle(`${guild.name}'s Server Banner`)
          .setImage(bannerURL)
          .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
          .setTimestamp();

        msg.edit({ embeds: [serverBannerEmbed], components: [] });
      }
    });

    collector.on("end", () => {
      if (msg.editable) {
        msg.edit({ components: [] }).catch(() => null);
      }
    });
  },
};
