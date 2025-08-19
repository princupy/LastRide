const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "roleremove",
  aliases: ["removerole", "takerole"],
  description: "Remove a role from a user",
  run: async (client, message, args) => {
    // 🔐 Check permissions
    if (
      !message.member.permissions.has(PermissionsBitField.Flags.ManageRoles) &&
      !message.member.permissions.has(PermissionsBitField.Flags.Administrator)
    ) {
      const noPerm = new EmbedBuilder()
        .setColor("#070707")
        .setDescription(`<a:error:1393836926234132493> You don't have **Manage Roles** or **Administrator** permission.`);
      return message.channel.send({ embeds: [noPerm] });
    }

    const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
    const role = message.mentions.roles.first() || message.guild.roles.cache.get(args[1]);

    if (!member || !role) {
      const usage = new EmbedBuilder()
        .setColor("#080808")
        .setDescription(`<a:warning2:1394334405174235258> Usage: \`!roleremove @user @role\``);
      return message.channel.send({ embeds: [usage] });
    }

    if (!member.roles.cache.has(role.id)) {
      const doesntHave = new EmbedBuilder()
        .setColor("#060606")
        .setDescription(`<a:warning2:1394334405174235258> <@${member.id}> does not have the role \`${role.name}\`.`);
      return message.channel.send({ embeds: [doesntHave] });
    }

    try {
      await member.roles.remove(role);

      const success = new EmbedBuilder()
        .setColor("#050505")
        .setTitle(`<:success:1393836747653386362> Role Removed`)
        .setDescription(`Successfully removed the role \`${role.name}\` from <@${member.id}>.`)
        .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) });

      return message.channel.send({ embeds: [success] });
    } catch (err) {
      console.error(err);
      const fail = new EmbedBuilder()
        .setColor("#0a0a0a")
        .setDescription(`<a:error:1393836926234132493> Failed to remove the role. Please check my role hierarchy.`);
      return message.channel.send({ embeds: [fail] });
    }
  },
};
