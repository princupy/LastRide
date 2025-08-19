const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const RoleKeyword = require("../../models/RoleKeyword");

module.exports = {
  name: "roleunset",
  category: "roles",
  description: "Unlink a keyword.",
  usage: "roleunset <keyword>",
  aliases: ["runset", "rdel"],

  run: async (client, message, args) => {
    if (
      !message.member.permissions.has(PermissionsBitField.Flags.Administrator) &&
      !message.member.permissions.has(PermissionsBitField.Flags.ManageRoles)
    ) {
      return message.reply({ embeds: [new EmbedBuilder().setColor("#000000")
        .setDescription("<a:error:1393836926234132493> You need **Administrator** or **Manage Roles**.")] });
    }

    const keyword = (args[0] || "").toLowerCase();
    if (!keyword) {
      return message.reply({ embeds: [new EmbedBuilder().setColor("#000000")
        .setDescription("Usage: `roleunset <keyword>`")] });
    }

    const res = await RoleKeyword.findOneAndDelete({ guildID: message.guild.id, keyword });
    if (!res) {
      return message.reply({ embeds: [new EmbedBuilder().setColor("#000000")
        .setDescription("<a:warning2:1394334405174235258> That keyword is not set.")] });
    }

    // update cache
    const map = client.roleKeywordCache.get(message.guild.id);
    if (map) map.delete(keyword);

    return message.reply({
      embeds: [new EmbedBuilder().setColor("#000000")
        .setTitle("<:success:1393836747653386362> Keyword Removed")
        .setDescription(`Deleted mapping for **${keyword}**`)
        .setTimestamp()]
    });
  }
};
