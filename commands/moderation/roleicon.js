// commands/moderation/roleicon.js
const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "roleicon",
  description: "Set an emoji or image as a role icon",
  usage: "roleicon <@role/roleID> <emoji/image_url>",
  category: "moderation",

  run: async (client, message, args) => {
    // Permission check
    if (!message.member.permissions.has(PermissionsBitField.Flags.ManageRoles)) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#030303")
            .setDescription(`<a:error:1393836926234132493> You need **Manage Roles** permission to use this.`)
        ]
      });
    }

    const role = message.mentions.roles.first() || message.guild.roles.cache.get(args[0]);
    if (!role) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#0c0c0b")
            .setDescription(`<a:warning2:1394334405174235258> Usage: \`roleicon <@role/roleID> <emoji/image_url>\``)
        ]
      });
    }

    const iconInput = args[1];
    if (!iconInput) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#0c0c0b")
            .setDescription(`<a:warning2:1394334405174235258> Please provide an emoji or image URL for the role icon.`)
        ]
      });
    }

    try {
      // Check if it's emoji
      if (/^<a?:\w+:\d+>$/.test(iconInput)) {
        // Extract emoji ID
        const emojiID = iconInput.match(/\d+/)[0];
        const emojiURL = `https://cdn.discordapp.com/emojis/${emojiID}.png`;
        await role.setIcon(emojiURL);
      } else if (iconInput.startsWith("http")) {
        // Image URL
        await role.setIcon(iconInput);
      } else {
        // Unicode emoji
        await role.setIcon(iconInput);
      }

      message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#070707")
            .setTitle(`<:success:1393836747653386362> Role Icon Updated`)
            .setDescription(`Successfully updated the icon for role \`${role.name}\``)
            .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
        ]
      });

    } catch (err) {
      console.error(err);
      message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#050505")
            .setDescription(`<a:error:1393836926234132493> Failed to update role icon. Make sure:\n- Server has **ROLE_ICONS** feature\n- My role is above the target role`)
        ]
      });
    }
  }
};
