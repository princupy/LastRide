const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const Guild = require("../../models/Guild");

module.exports = {
  name: "xplockchannel",
  description: "Enable or disable XP gain in specific channels (Admin only)",
  usage: "<add|remove|list> <#channel>",

  run: async (client, message, args) => {
    // 🔒 Check admin
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setDescription("<a:error:1393836926234132493> You need `Administrator` permission to use this command.")
        ]
      });
    }

    const subCommand = args[0];
    const channel = message.mentions.channels.first();

    let guildData = await Guild.findOne({ guildID: message.guild.id });
    if (!guildData) guildData = await Guild.create({ guildID: message.guild.id });

    // Initialize locked XP channels array if not exist
    if (!guildData.xpLockedChannels) guildData.xpLockedChannels = [];

    if (subCommand === "add") {
      if (!channel) return message.reply({ embeds: [new EmbedBuilder().setColor("Orange").setDescription("Please mention a valid channel.")] });

      if (!guildData.xpLockedChannels.includes(channel.id)) {
        guildData.xpLockedChannels.push(channel.id);
        await guildData.save();

        message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setTitle("<a:disabled1:1395067674245070959> XP Disabled")
              .setDescription(`XP has been **disabled** in ${channel}.`)
              .setFooter({ text: `Action by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
          ]
        });

        // Log (if set)
        if (guildData.ranklogChannel) {
          const logChannel = message.guild.channels.cache.get(guildData.ranklogChannel);
          if (logChannel) {
            logChannel.send({
              embeds: [
                new EmbedBuilder()
                  .setColor("#000000")
                  .setTitle("<:Locked:1394397475724595342> XP Channel Blocked")
                  .setDescription(`XP has been disabled in ${channel}.\nBy: ${message.author}`)
                  .setTimestamp()
              ]
            });
          }
        }
      } else {
        message.reply({
          embeds: [new EmbedBuilder().setColor("Yellow").setDescription(`XP is already disabled in ${channel}.`)]
        });
      }

    } else if (subCommand === "remove") {
      if (!channel) return message.reply({ embeds: [new EmbedBuilder().setColor("Orange").setDescription("Please mention a valid channel.")] });

      if (guildData.xpLockedChannels.includes(channel.id)) {
        guildData.xpLockedChannels = guildData.xpLockedChannels.filter(c => c !== channel.id);
        await guildData.save();

        message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setTitle("<a:enable:1395067841627033841> XP Enabled")
              .setDescription(`XP has been **enabled** in ${channel}.`)
              .setFooter({ text: `Action by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
          ]
        });

        // Log (if set)
        if (guildData.ranklogChannel) {
          const logChannel = message.guild.channels.cache.get(guildData.ranklogChannel);
          if (logChannel) {
            logChannel.send({
              embeds: [
                new EmbedBuilder()
                  .setColor("#000000")
                  .setTitle("<:success:1393836747653386362> XP Channel Unblocked")
                  .setDescription(`XP is now allowed in ${channel}.\nBy: ${message.author}`)
                  .setTimestamp()
              ]
            });
          }
        }
      } else {
        message.reply({
          embeds: [new EmbedBuilder().setColor("Yellow").setDescription(`XP is already enabled in ${channel}.`)]
        });
      }

    } else if (subCommand === "list") {
      const locked = guildData.xpLockedChannels || [];
      const channels = locked.length > 0
        ? locked.map(id => `<#${id}>`).join("\n")
        : "*No XP-blocked channels.*";

      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:FH_BlackDot:1394314616535781376> XP-Blocked Channels")
            .setDescription(channels)
        ]
      });
    } else {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("Incorrect Usage")
            .setDescription("Correct Usage:\n`xplockchannel add #channel`\n`xplockchannel remove #channel`\n`xplockchannel list`")
        ]
      });
    }
  }
};
