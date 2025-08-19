const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "roleadd",
  aliases: ["addrole", "giverole"],
  description: "Add a role to a user",
  run: async (client, message, args) => {
    // 🔐 Check permissions
    if (
      !message.member.permissions.has(PermissionsBitField.Flags.ManageRoles) &&
      !message.member.permissions.has(PermissionsBitField.Flags.Administrator)
    ) {
      const noPerm = new EmbedBuilder()
        .setColor("#030303")
        .setDescription(`<a:error:1393836926234132493> You don't have **Manage Roles** or **Administrator** permission.`);
      return message.channel.send({ embeds: [noPerm] });
    }

    const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
    const role = message.mentions.roles.first() || message.guild.roles.cache.get(args[1]);

    if (!member || !role) {
      const usage = new EmbedBuilder()
        .setColor("#0c0c0b")
        .setDescription(`<a:warning2:1394334405174235258> Usage: \`!roleadd @user @role\``);
      return message.channel.send({ embeds: [usage] });
    }

    if (member.roles.cache.has(role.id)) {
      const alreadyHas = new EmbedBuilder()
        .setColor("#070707")
        .setDescription(`<a:warning2:1394334405174235258> <@${member.id}> already has the role \`${role.name}\`.`);
      return message.channel.send({ embeds: [alreadyHas] });
    }

    try {
      await member.roles.add(role);

      const success = new EmbedBuilder()
        .setColor("#070707")
        .setTitle(`<:success:1393836747653386362> Role Added`)
        .setDescription(`Successfully added the role \`${role.name}\` to <@${member.id}>.`)
        .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) });

      return message.channel.send({ embeds: [success] });
    } catch (err) {
      console.error(err);
      const fail = new EmbedBuilder()
        .setColor("#050505")
        .setDescription(`<a:error:1393836926234132493> Failed to add the role. Please check my role hierarchy.`);
      return message.channel.send({ embeds: [fail] });
    }
  },
};
