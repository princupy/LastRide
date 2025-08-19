const { PermissionsBitField, EmbedBuilder } = require("discord.js");
const VCRole = require("../../models/vcRole");

module.exports = {
  name: "vcroleset",
  description: "Set a role to give when users join a voice channel",
  usage: "<@role or roleID>",

  run: async (client, message, args) => {
    // Permission Check
    if (
      !message.member.permissions.has(PermissionsBitField.Flags.ManageRoles) &&
      !message.member.permissions.has(PermissionsBitField.Flags.Administrator)
    ) {
      const noPermEmbed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<a:error:1393836926234132493> Permission Denied")
        .setDescription("You need **Manage Roles** or **Administrator** permission to use this command.")
        .setTimestamp();
      return message.reply({ embeds: [noPermEmbed] });
    }

    // Get role
    const role = message.mentions.roles.first() || message.guild.roles.cache.get(args[0]);
    if (!role) {
      const invalidRoleEmbed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<a:warning2:1394334405174235258> Invalid Role")
        .setDescription("Please mention a valid role or provide its ID.")
        .setTimestamp();
      return message.reply({ embeds: [invalidRoleEmbed] });
    }

    // Bot role hierarchy check
    if (role.position >= message.guild.members.me.roles.highest.position) {
      const hierarchyEmbed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<a:warning2:1394334405174235258> Role Too High")
        .setDescription("I cannot manage this role because it's higher or equal to my highest role.")
        .setTimestamp();
      return message.reply({ embeds: [hierarchyEmbed] });
    }

    try {
      // Save to DB (upsert)
      await VCRole.findOneAndUpdate(
        { guildId: message.guild.id },
        { roleId: role.id },
        { upsert: true, new: true }
      );

      const successEmbed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<:success:1393836747653386362> VC Role Set")
        .setDescription(`**${role.name}** will now be given to users when they join a voice channel.`)
        .setFooter({ text: `Set by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
        .setTimestamp();

      message.reply({ embeds: [successEmbed] });
    } catch (err) {
      console.error(err);
      const errorEmbed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<a:error:1393836926234132493> Database Error")
        .setDescription("An error occurred while saving the VC role. Please try again later.")
        .setTimestamp();
      message.reply({ embeds: [errorEmbed] });
    }
  },
};
