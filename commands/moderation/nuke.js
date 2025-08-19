const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionsBitField,
  ComponentType,
} = require("discord.js");

module.exports = {
  name: "nuke",
  aliases: ["channelwipe", "purgeall"],
  description: "Nuke the current channel (clone and delete with confirmation)",

  run: async (client, message) => {
    // 🔒 Check Admin perms
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      const noPerm = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} You need **Administrator** permission to use this command.`);
      return message.channel.send({ embeds: [noPerm] });
    }

    // 🔒 Bot Manage Channels check
    if (!message.guild.members.me.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
      const botPerm = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} I need **Manage Channels** permission to nuke.`);
      return message.channel.send({ embeds: [botPerm] });
    }

    const confirmEmbed = new EmbedBuilder()
      .setColor(client.config.colors.warn || "#202020")
      .setTitle(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} Confirm Nuke`)
      .setDescription("Are you sure you want to **nuke** this channel?\nThis will delete all messages permanently.")
      .setFooter({
        text: "Click a button below to confirm or cancel",
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setEmoji("<a:Confirmed:1394402194823844082>")
        .setCustomId("confirm_nuke")
        .setLabel("Confirm")
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setEmoji("<a:cancel:1394402227833143407>")
        .setCustomId("cancel_nuke")
        .setLabel("Cancel")
        .setStyle(ButtonStyle.Secondary)
    );

    const confirmMsg = await message.channel.send({
      embeds: [confirmEmbed],
      components: [row],
    });

    const collector = confirmMsg.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: 15000, // 15 seconds
    });

    collector.on("collect", async (interaction) => {
      if (interaction.user.id !== message.author.id) {
        return interaction.reply({
          content: "<a:error:1393836926234132493> Only the command executor can confirm/cancel this action.",
          ephemeral: true,
        });
      }

      if (interaction.customId === "confirm_nuke") {
        const position = message.channel.position;

        const clone = await message.channel.clone({
          reason: `Nuked by ${message.author.tag}`,
        });

        await message.channel.delete();
        await clone.setPosition(position);

        const nuked = new EmbedBuilder()
          .setColor(client.config.colors.success || "#0d0d0d")
          .setTitle(`${client.emojis.boom || "<a:nuke:1394401585441931395>"} Channel Nuked`)
          .setDescription(`This channel was nuked by <@${message.author.id}>`)
          .setFooter({
            text: "Nuke executed",
            iconURL: message.author.displayAvatarURL({ dynamic: true }),
          })
          .setTimestamp();

        return clone.send({ embeds: [nuked] });
      }

      if (interaction.customId === "cancel_nuke") {
        const cancelEmbed = new EmbedBuilder()
          .setColor(client.config.colors.success || "#0a0a0a")
          .setDescription("<:success:1393836747653386362> Nuke command **cancelled**.");
        await interaction.update({ embeds: [cancelEmbed], components: [] });
        collector.stop();
      }
    });

    collector.on("end", async (_, reason) => {
      if (reason === "time") {
        const timeoutEmbed = new EmbedBuilder()
          .setColor(client.config.colors.warn || "#2c2c2c")
          .setDescription("<a:timeout:1394403031981756480> Nuke confirmation timed out.");
        await confirmMsg.edit({ embeds: [timeoutEmbed], components: [] });
      }
    });
  },
};
