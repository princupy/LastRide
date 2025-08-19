const { EmbedBuilder } = require("discord.js");
const GuildLogConfig = require("../models/GuildLogConfig");
const MemberLog = require("../models/MemberLog");

module.exports = {
  name: "guildMemberRemove",
  async execute(client, member) {
    try {
      const cfg = await GuildLogConfig.findOne({ guildId: member.guild.id });
      if (!cfg || !cfg.enabled || !cfg.channelId) return;

      // gather roles (before leaving; member.roles.cache exists)
      const roles = member.roles?.cache?.filter(r => r.id !== member.guild.id).map(r => r.name).slice(0, 10) || [];

      const embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<:_leave:1404886100698202132> Member Left")
        .setDescription(`**${member.user.tag}** (${member.id}) left the server.`)
        .addFields(
          { name: "Roles", value: roles.length ? roles.join(", ") : "None", inline: false },
          { name: "Account Created", value: `${member.user.createdAt.toUTCString()}`, inline: true },
        )
        .setFooter({ text: "User left •", iconURL: client.user.displayAvatarURL() })
        .setTimestamp();

      const logChannel = member.guild.channels.cache.get(cfg.channelId);
      if (logChannel) await logChannel.send({ embeds: [embed] });

      // store in DB
      await MemberLog.create({
        guildId: member.guild.id,
        userId: member.id,
        username: member.user.username,
        discriminator: member.user.discriminator,
        event: "leave",
        timestamp: new Date(),
        accountCreatedAt: member.user.createdAt,
        roles
      });
    } catch (err) {
      console.error("guildMemberRemove log error:", err);
    }
  }
};
