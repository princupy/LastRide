const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const RoleKeyword = require("../../models/RoleKeyword");

module.exports = {
  name: "rolesetup",
  category: "roles",
  description: "Link a keyword to a role (e.g. girl → @Girls).",
  usage: "rolesetup <keyword> <@role|roleID>",
  aliases: ["rsetup"],

  run: async (client, message, args) => {
    if (
      !message.member.permissions.has(PermissionsBitField.Flags.Administrator) &&
      !message.member.permissions.has(PermissionsBitField.Flags.ManageRoles)
    ) {
      return message.reply({
        embeds: [new EmbedBuilder().setColor("#000000")
          .setDescription("<a:error:1393836926234132493> You need **Administrator** or **Manage Roles**.")]
      });
    }

    if (!message.guild.members.me.permissions.has(PermissionsBitField.Flags.ManageRoles)) {
      return message.reply({
        embeds: [new EmbedBuilder().setColor("#000000")
          .setDescription("<a:error:1393836926234132493> I need **Manage Roles** permission.")]
      });
    }

    const keyword = (args[0] || "").toLowerCase();
    if (!/^[a-z0-9_-]{2,32}$/.test(keyword)) {
      return message.reply({
        embeds: [new EmbedBuilder().setColor("#000000")
          .setDescription("<a:warning2:1394334405174235258> Provide a valid keyword (a-z, 0-9, '-' or '_', 2–32 chars).")]
      });
    }

    const roleArg = args[1];
    const role = message.mentions.roles.first()
      || message.guild.roles.cache.get(roleArg);

    if (!role) {
      return message.reply({
        embeds: [new EmbedBuilder().setColor("#000000")
          .setDescription("<a:error:1393836926234132493> Please mention a **role** or give a **role ID**.")]
      });
    }

    // bot role position check
    const me = message.guild.members.me;
    if (role.position >= me.roles.highest.position) {
      return message.reply({
        embeds: [new EmbedBuilder().setColor("#000000")
          .setDescription(`<a:error:1393836926234132493> Move my highest role **above** **@${role.name}**.`)]
      });
    }

    // save (upsert)
    await RoleKeyword.updateOne(
      { guildID: message.guild.id, keyword },
      { $set: { roleID: role.id, createdBy: message.author.id, createdAt: new Date() } },
      { upsert: true }
    );

    // update cache
    let map = client.roleKeywordCache.get(message.guild.id);
    if (!map) { map = new Map(); client.roleKeywordCache.set(message.guild.id, map); }
    map.set(keyword, role.id);

    return message.reply({
      embeds: [new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<:success:1393836747653386362> Role Keyword Linked")
        .setDescription(`Keyword **${keyword}** → Role <@&${role.id}>\nUse: \`${client.config.prefix || "!"}${keyword} @user\``)
        .setTimestamp()]
    });
  }
};
