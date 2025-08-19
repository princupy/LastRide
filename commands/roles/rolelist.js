const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const RoleKeyword = require("../../models/RoleKeyword");

module.exports = {
  name: "rolelist",
  category: "roles",
  description: "List all role keywords mapped in this server.",
  usage: "rolelist",
  aliases: ["rlist"],

  run: async (client, message) => {
    if (
      !message.member.permissions.has(PermissionsBitField.Flags.Administrator) &&
      !message.member.permissions.has(PermissionsBitField.Flags.ManageRoles)
    ) {
      return message.reply({ embeds: [new EmbedBuilder().setColor("#000000")
        .setDescription("<a:error:1393836926234132493> You need **Administrator** or **Manage Roles**.")] });
    }

    const data = await RoleKeyword.find({ guildID: message.guild.id }).sort({ keyword: 1 });
    if (!data.length) {
      return message.reply({ embeds: [new EmbedBuilder().setColor("#000000")
        .setDescription("<a:warning2:1394334405174235258> No keywords set yet.\nUse: `rolesetup girl @Girls`")] });
    }

    
    const lines = data.map(d => `\`${d.keyword}\` → <@&${d.roleID}> · use: \`${d.keyword} @user\``);

    return message.reply({
      embeds: [new EmbedBuilder()
        .setColor("#000000")
        .setTitle("🔑 Role Keywords")
        .setDescription(lines.join("\n"))
        .setFooter({ text: `Total: ${data.length}` })
        .setTimestamp()]
    });
  }
};
