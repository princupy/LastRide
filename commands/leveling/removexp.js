// commands/leveling/removexp.js
const Level = require("../../models/Level");
const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const logXPAction = require("../../utils/logXPAction"); // ⬅️ Logging function

module.exports = {
  name: "removexp",
  description: "Remove XP from a user (Admin only)",
  usage: "@user <amount>",
  run: async (client, message, args) => {
    // 🔒 Check admin permission
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#020202")
            .setDescription("<a:error:1393836926234132493> Only **Administrators** can use this command.")
        ]
      });
    }

    const user = message.mentions.users.first();
    const amount = parseInt(args[1]);

    if (!user || isNaN(amount) || amount <= 0) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:warning2:1394334405174235258> Correct Usage: `removexp @user <amount>`\nPlease mention a valid user and XP amount.")
        ]
      });
    }

    // 🎯 Get or create user data
    let data = await Level.findOne({ userID: user.id, guildID: message.guild.id });
    if (!data) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:FH_BlackDot:1394314616535781376> This user has no XP data.")
        ]
      });
    }

    // 📉 Remove XP
    data.xp -= amount;
    let levelDownCount = 0;

    // 🔁 Level down logic
    while (data.xp < 0 && data.level > 1) {
      data.level--;
      data.xp += data.level * 100;
      levelDownCount++;
    }

    // 🧹 Prevent negative XP and level 0
    if (data.level <= 0) data.level = 1;
    if (data.xp < 0) data.xp = 0;

    await data.save();

    // ✅ Embed to send
    const embed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle("<a:warning2:1394334405174235258> XP Removed")
      .setDescription(`<:success:1393836747653386362> **${amount} XP** has been removed from **${user.username}**.`)
      .addFields(
        { name: "<a:FH_BlackDot:1394314616535781376> New XP", value: `${data.xp}`, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> New Level", value: `${data.level}`, inline: true },
        ...(levelDownCount > 0
          ? [{ name: "<a:FH_BlackDot:1394314616535781376> Levels Lost", value: `-${levelDownCount}`, inline: false }]
          : [])
      )
      .setThumbnail(user.displayAvatarURL({ dynamic: true }))
      .setFooter({ text: `Action by: ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    // 🟢 Send to current channel
    await message.channel.send({ embeds: [embed] });

    // 📤 Also log to XP log channel
    await logXPAction(client, message.guild.id, embed);
  }
};
