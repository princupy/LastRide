const { EmbedBuilder, ChannelType, GuildVerificationLevel } = require("discord.js");

module.exports = {
  name: "serverinfo",
  aliases: ["guildinfo", "server", "si"],
  description: "Shows advanced information about this server.",
  run: async (client, message) => {
    const { guild } = message;

    // Member breakdown
    const totalMembers = guild.memberCount;
    const humanCount = guild.members.cache.filter(m => !m.user.bot).size;
    const botCount = guild.members.cache.filter(m => m.user.bot).size;

    // Role breakdown
    const adminCount = guild.members.cache.filter(m => m.permissions.has("Administrator")).size;
    const modCount = guild.members.cache.filter(m => m.permissions.has("ManageMessages") && !m.permissions.has("Administrator")).size;

    // Top 5 roles (excluding @everyone)
    const topRoles = guild.roles.cache
      .filter(r => r.id !== guild.id)
      .sort((a, b) => b.position - a.position)
      .map(r => r.toString())
      .slice(0, 5)
      .join(", ") || "None";

    // Channels breakdown
    const textChannels = guild.channels.cache.filter(c => c.type === ChannelType.GuildText).size;
    const voiceChannels = guild.channels.cache.filter(c => c.type === ChannelType.GuildVoice).size;
    const categoryChannels = guild.channels.cache.filter(c => c.type === ChannelType.GuildCategory).size;
    const stageChannels = guild.channels.cache.filter(c => c.type === ChannelType.GuildStageVoice).size;
    const forumChannels = guild.channels.cache.filter(c => c.type === ChannelType.GuildForum).size;

    // Server settings
    const verificationLevels = {
      [GuildVerificationLevel.None]: "None",
      [GuildVerificationLevel.Low]: "Low",
      [GuildVerificationLevel.Medium]: "Medium",
      [GuildVerificationLevel.High]: "High",
      [GuildVerificationLevel.VeryHigh]: "Extreme"
    };

    const embed = new EmbedBuilder()
      .setColor("#080808")
      .setTitle(`<:info:1394416849323823216> ${guild.name} - Advanced Server Info`)
      .setThumbnail(guild.iconURL({ dynamic: true, size: 512 }))
      .setImage(guild.bannerURL({ size: 1024 }) || "https://t4.ftcdn.net/jpg/08/50/30/01/360_F_850300178_2R0d9z8EiG6hN8Yj5QaBEYJAEVFflJly.jpg")
      .addFields(
        { name: "<:sm_serverid:1394416849323823216> Server ID", value: `\`${guild.id}\``, inline: true },
        { name: "<:ownerinfo:1394417138726473961> Owner", value: `<@${guild.ownerId}>`, inline: true },
        { name: "<:regiontag:1394417275657912360> Locale", value: guild.preferredLocale || "Unknown", inline: true },

        { name: "<:dates:1394415438020218950> Created", value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`, inline: false },
        { name: "<a:user:1394415167831281755> Members", value: `Total: \`${totalMembers}\`\n👤 Humans: \`${humanCount}\`\n🤖 Bots: \`${botCount}\``, inline: true },
        { name: "<:staff:1398025735377129644> Staff", value: `Admins: \`${adminCount}\`\nMods: \`${modCount}\``, inline: true },

        { name: "<:channels:1394417594219499652> Channels", value: `💬 Text: \`${textChannels}\`\n🎙 Voice: \`${voiceChannels}\`\n📂 Categories: \`${categoryChannels}\`\n🎭 Stage: \`${stageChannels}\`\n📰 Forum: \`${forumChannels}\``, inline: false },
        { name: "<:rolestag:1394415714470985891> Roles", value: `${guild.roles.cache.size} (Top: ${topRoles})`, inline: false },
        { name: "<a:emojis:1394417835190648973> Emojis", value: `${guild.emojis.cache.size}`, inline: true },

        { name: "<a:Booster:1394417984696615034> Boosts", value: `Level: \`${guild.premiumTier}\`\nCount: \`${guild.premiumSubscriptionCount}\``, inline: true },
        { name: "<:verify:1398026036360380526> Verification", value: verificationLevels[guild.verificationLevel], inline: true },

        { name: "<:afk:1394590861408338005> AFK", value: guild.afkChannel ? `${guild.afkChannel} (${guild.afkTimeout / 60} min)` : "None", inline: false },
        { name: "<:link:1394590756228038708> Vanity URL", value: guild.vanityURLCode ? `discord.gg/${guild.vanityURLCode}` : "None", inline: true },
        { name: "<:system:1394590415973519424> System Channel", value: guild.systemChannel ? `${guild.systemChannel}` : "None", inline: true }
      )
      .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    message.channel.send({ embeds: [embed] });
  },
};
