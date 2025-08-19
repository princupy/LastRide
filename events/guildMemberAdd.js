const { EmbedBuilder } = require("discord.js");
const GuildLogConfig = require("../models/GuildLogConfig");
const MemberLog = require("../models/MemberLog");

function formatDuration(ms) {
  const s = Math.floor(ms / 1000);
  const days = Math.floor(s / 86400); const hours = Math.floor((s%86400)/3600);
  const mins = Math.floor((s%3600)/60); const secs = s % 60;
  if (days) return `${days}d ${hours}h ${mins}m`;
  if (hours) return `${hours}h ${mins}m`;
  if (mins) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

module.exports = {
  name: "guildMemberAdd",
  async execute(client, member) {
    try {
      const cfg = await GuildLogConfig.findOne({ guildId: member.guild.id });
      if (!cfg || !cfg.enabled || !cfg.channelId) return;

      // detect invite used (if tracking enabled and cache exists)
      let usedInviteCode = null;
      let beforeUses = null;
      let afterUses = null;
      if (cfg.inviteTracking && client.invites?.has(member.guild.id)) {
        try {
          const newInvites = await member.guild.invites.fetch();
          const oldMap = client.invites.get(member.guild.id) || new Map();
          // find which code increased
          for (const inv of newInvites.values()) {
            const old = oldMap.get(inv.code) || 0;
            if (inv.uses > old) {
              usedInviteCode = inv.code;
              beforeUses = old;
              afterUses = inv.uses;
              break;
            }
          }
          // update cache
          const codeMap = new Map();
          newInvites.forEach(i => codeMap.set(i.code, i.uses));
          client.invites.set(member.guild.id, codeMap);
        } catch (e) {
          // ignore fetch error
        }
      }

      const createdAt = member.user.createdAt;
      const acctAge = formatDuration(Date.now() - createdAt.getTime());
      const joinAt = new Date();

      // build embed
      const embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<:joins:1404886047854432356> Member Joined")
        .setDescription(`**${member.user.tag}** (${member.id}) joined the server.`)
        .addFields(
          { name: "Account Created", value: `${createdAt.toUTCString()} (${acctAge})`, inline: true },
          { name: "Joined Server", value: `${joinAt.toUTCString()}`, inline: true }
        )
        .setFooter({ text: `User joined •`, iconURL: client.user.displayAvatarURL() })
        .setTimestamp();

      if (usedInviteCode) {
        embed.addFields({ name: "Invite", value: `${usedInviteCode} (uses: ${beforeUses} → ${afterUses})`, inline: false });
      }

      // send to log channel
      const logChannel = member.guild.channels.cache.get(cfg.channelId);
      if (logChannel) await logChannel.send({ embeds: [embed] });

      // save DB record
      await MemberLog.create({
        guildId: member.guild.id,
        userId: member.id,
        username: member.user.username,
        discriminator: member.user.discriminator,
        event: "join",
        accountCreatedAt: createdAt,
        joinedAt: joinAt,
        inviteCode: usedInviteCode,
        inviteUsesBefore: beforeUses,
        inviteUsesAfter: afterUses
      });
    } catch (err) {
      console.error("guildMemberAdd log error:", err);
    }
  }
};
