const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const GuildLogConfig = require("../../models/GuildLogConfig");

module.exports = {
  name: "setmemberlog",
  description: "Set member log channel. Usage: setlog #channel OR setlog off OR setlog invite on/off",
  run: async (client, message, args) => {
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.channel.send({ embeds: [ new EmbedBuilder().setColor("#000000").setDescription("<a:error:1393836926234132493> Admin permission required") ] });
    }

    const sub = args[0];
    if (!sub) {
      return message.channel.send({ embeds: [ new EmbedBuilder().setColor("#000000").setDescription("Usage: `setlog on #channel`") ] });
    }

    if (sub.toLowerCase() === "off") {
      await GuildLogConfig.findOneAndUpdate({ guildId: message.guild.id }, { enabled: false }, { upsert: true });
      return message.channel.send({ embeds: [ new EmbedBuilder().setColor("#000000").setDescription("✅ Member logging disabled.") ] });
    }

    if (sub.toLowerCase() === "invite") {
      const val = args[1] === "on";
      await GuildLogConfig.findOneAndUpdate({ guildId: message.guild.id }, { inviteTracking: val }, { upsert: true });
      return message.channel.send({ embeds: [ new EmbedBuilder().setColor("#000000").setDescription(`✅ Invite tracking set to ${val}`) ] });
    }

    // else expect channel
    const channel = message.mentions.channels.first() || message.guild.channels.cache.get(sub);
    if (!channel) return message.channel.send({ embeds: [ new EmbedBuilder().setColor("#000000").setDescription("❌ Provide a channel mention or ID.") ] });

    await GuildLogConfig.findOneAndUpdate({ guildId: message.guild.id }, { channelId: channel.id, enabled: true }, { upsert: true });

    return message.channel.send({ embeds: [ new EmbedBuilder().setColor("#000000").setDescription(`✅ Log channel set to ${channel}`) ] });
  }
};
