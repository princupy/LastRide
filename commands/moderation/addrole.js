const { EmbedBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = {
  name: "addrole",
  description: "Add a role to a member",
  category: "moderation",
  usage: "addrole <@user|userID> <roleID>",

  run: async (client, message, args) => {
    if (
      !message.member.permissions.has(PermissionFlagsBits.Administrator) ||
      !message.member.permissions.has(PermissionFlagsBits.ManageRoles)
    ) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> You need **Administrator** and **Manage Roles** permissions to use this command."),
        ],
      });
    }

    const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
    const role = message.guild.roles.cache.get(args[1]);

    if (!member || !role) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Please mention a valid user and role ID.\n\n**Usage:** `addrole <@user|userID> <roleID>`"),
        ],
      });
    }

    if (member.roles.cache.has(role.id)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:warning2:1394334405174235258> The user already has this role."),
        ],
      });
    }

    try {
      await member.roles.add(role);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription(`<:success:1393836747653386362> Successfully added <@&${role.id}> to ${member}.`),
        ],
      });
    } catch (err) {
      console.error("AddRole Error:", err);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> I was unable to add the role. Make sure my role is higher."),
          ],
      });
    }
  },
};
