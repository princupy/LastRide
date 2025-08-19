const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "purge",
  aliases: ["clear", "prune"],
  description: "Bulk delete messages: bots, humans, or all (up to 200).",

  run: async (client, message, args) => {
    // ✅ Permission Check (User)
    if (
      !message.member.permissions.has(PermissionsBitField.Flags.ManageMessages) &&
      !message.member.permissions.has(PermissionsBitField.Flags.Administrator)
    ) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription(`<a:error:1393836926234132493> You need **Manage Messages** or **Admin** permission to use this command.`)
        ]
      });
    }

    // ✅ Permission Check (Bot)
    if (!message.guild.members.me.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription(`<a:error:1393836926234132493> I need **Manage Messages** permission to purge messages.`)
        ]
      });
    }

    const filterType = args[0]?.toLowerCase();
    let amount;

    if (["bots", "humans", "all"].includes(filterType)) {
      amount = parseInt(args[1]);
    } else {
      amount = parseInt(args[0]);
    }

    if (!amount || isNaN(amount) || amount < 1 || amount > 200) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription(`<a:warning2:1394334405174235258> Please provide a number between **1–200**.\n\nExample:\n\`!purge bots 50\`\n\`!purge humans 100\`\n\`!purge 150\``)
        ]
      });
    }

    try {
      let totalDeleted = 0;
      let botsDeleted = 0;
      let humansDeleted = 0;
      let remaining = amount;

      while (remaining > 0) {
        const fetchLimit = remaining > 100 ? 100 : remaining;
        const messages = await message.channel.messages.fetch({ limit: fetchLimit });

        let filtered;
        if (filterType === "bots") {
          filtered = messages.filter(m => m.author.bot);
        } else if (filterType === "humans") {
          filtered = messages.filter(m => !m.author.bot);
        } else {
          filtered = messages;
        }

        if (filtered.size === 0) break;

        filtered.forEach(m => {
          if (m.author.bot) botsDeleted++;
          else humansDeleted++;
        });

        const deleted = await message.channel.bulkDelete(filtered, true);
        totalDeleted += deleted.size;
        remaining -= deleted.size;

        if (deleted.size < fetchLimit) break; // No more messages to delete
      }

      // Percentage Calculation
      const botPercent = totalDeleted ? ((botsDeleted / totalDeleted) * 100).toFixed(1) : 0;
      const humanPercent = totalDeleted ? ((humansDeleted / totalDeleted) * 100).toFixed(1) : 0;

      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<:delete:1405452799591845960> Purge Completed")
            .setDescription(`Deleted **${totalDeleted}** messages ${filterType && filterType !== "all" ? `(${filterType})` : ""}`)
            .addFields(
              { name: "<:cb_bot:1405452987748450375> Bot Messages", value: `**${botsDeleted}** (${botPercent}%)`, inline: true },
              { name: "<:humans:1405453123635511357> Human Messages", value: `**${humansDeleted}** (${humanPercent}%)`, inline: true }
            )
            .setFooter({ text: `Purged by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
            .setTimestamp()
        ]
      }).then(msg => {
        setTimeout(() => msg.delete().catch(() => {}), 9000);
      });

    } catch (err) {
      console.error(err);
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription(`<a:error:1393836926234132493> Couldn't delete some messages. Make sure they are not older than **14 days**.`)
        ]
      });
    }
  }
};
