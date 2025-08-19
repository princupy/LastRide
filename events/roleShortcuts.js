const RoleKeyword = require("../models/RoleKeyword");
const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = (client) => {
  client.roleKeywordCache = new Map();

  // Function to refresh guild cache
  async function refreshCache(guildId) {
    const all = await RoleKeyword.find({ guildID: guildId });
    client.roleKeywordCache.set(
      guildId,
      new Map(all.map(d => [d.keyword.toLowerCase(), d.roleID]))
    );
  }

  client.on("messageCreate", async (message) => {
    try {
      if (!message.guild || message.author.bot) return;

      const args = message.content.trim().split(/\s+/);
      const keyword = (args[0] || "").toLowerCase();
      if (!keyword) return;

      // Load/refresh cache if not exists
      if (!client.roleKeywordCache.has(message.guild.id)) {
        await refreshCache(message.guild.id);
      }

      const guildMap = client.roleKeywordCache.get(message.guild.id);
      if (!guildMap || !guildMap.has(keyword)) return; // keyword not found

      // Permission check (giver)
      if (
        !message.member.permissions.has(PermissionsBitField.Flags.Administrator) &&
        !message.member.permissions.has(PermissionsBitField.Flags.ManageRoles)
      ) {
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setDescription("<a:error:1393836926234132493> You need **Administrator** or **Manage Roles** to use role shortcuts.")
          ]
        });
      }

      // Bot perms
      if (!message.guild.members.me.permissions.has(PermissionsBitField.Flags.ManageRoles)) {
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setDescription("<a:error:1393836926234132493> I need **Manage Roles** permission.")
          ]
        });
      }

      // Resolve role
      const roleID = guildMap.get(keyword);
      const role = message.guild.roles.cache.get(roleID);
      if (!role) {
        await RoleKeyword.deleteOne({ guildID: message.guild.id, keyword });
        await refreshCache(message.guild.id);
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setDescription(`<a:warning2:1394334405174235258> The saved role for **${keyword}** no longer exists. Please set it again.`)
          ]
        });
      }

      // Role hierarchy check
      if (role.position >= message.guild.members.me.roles.highest.position) {
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setDescription(`<a:error:1393836926234132493> I can't manage **@${role.name}**. Move my role **above** it.`)
          ]
        });
      }

      // Mentioned members
      const targets = message.mentions.members;
      if (!targets.size) {
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setDescription(`<a:warning2:1394334405174235258> Usage: \`${keyword} @user\` (mention at least one user)`)
          ]
        });
      }

      // Assign roles
      let success = 0, failed = 0;
      for (const [, member] of targets) {
        try {
          if (!member.roles.cache.has(role.id)) {
            await member.roles.add(role, `Shortcut: ${keyword} by ${message.author.tag}`);
          }
          success++;
        } catch {
          failed++;
        }
      }

      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<:success:1393836747653386362> Role Assigned")
            .setDescription(`Keyword: **${keyword}** → Role: <@&${role.id}>\nAssigned: **${success}** | Failed: **${failed}**`)
            .setTimestamp()
        ]
      });

    } catch (err) {
      console.error("[roleShortcuts] Error:", err);
    }
  });

  // Event: refresh cache when a keyword is added/removed
  client.on("roleKeywordUpdate", async (guildId) => {
    await refreshCache(guildId);
  });
};
