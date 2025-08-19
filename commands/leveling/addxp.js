// commands/leveling/addxp.js
const Level = require("../../models/Level");
const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const logXPAction = require("../../utils/logXPAction"); // 🧠 XP Logging

module.exports = {
  name: "addxp",
  description: "Add XP to a user (Admin only)",
  usage: "@user <amount>",
  run: async (client, message, args) => {
    // 🔒 Admin Only
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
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
            .setDescription("<a:warning2:1394334405174235258> Correct Usage: `addxp @user <amount>`\nPlease mention a valid user and XP amount.")
        ]
      });
    }

    // 📦 Fetch or Create Data
    let data = await Level.findOne({ userID: user.id, guildID: message.guild.id });
    if (!data) {
      data = await Level.create({
        userID: user.id,
        guildID: message.guild.id,
        xp: 0,
        level: 1
      });
    }

    // ➕ XP Add + Level Up Logic
    data.xp += amount;
    let levelUpCount = 0;
    while (data.xp >= data.level * 100) {
      data.xp -= data.level * 100;
      data.level++;
      levelUpCount++;
    }

    await data.save();

    // 📤 Success Embed
    const embed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle("<a:FH_BlackDot:1394314616535781376> XP Added")
      .setDescription(`<:success:1393836747653386362> **${amount} XP** has been added to **${user.username}**.`)
      .addFields(
        { name: "<a:FH_BlackDot:1394314616535781376> Total XP", value: `${data.xp}`, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> New Level", value: `${data.level}`, inline: true },
        ...(levelUpCount > 0
          ? [{ name: "<a:FH_BlackDot:1394314616535781376> Levels Gained", value: `+${levelUpCount}`, inline: false }]
          : [])
      )
      .setThumbnail(user.displayAvatarURL({ dynamic: true }))
      .setFooter({ text: `Action by: ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    // ✉️ Send to Channel
    await message.channel.send({ embeds: [embed] });

    // 🧠 Log to Rank Log Channel (if set)
    await logXPAction(client, message.guild.id, embed);
  }
};
