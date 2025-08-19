// commands/leveling/givelevel.js
const Level = require("../../models/Level");
const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const logXPAction = require("../../utils/logXPAction"); // 🧠 Rank Log Handler

module.exports = {
  name: "givelevel",
  description: "Give levels to a user (Admin only)",
  usage: "@user <amount>",
  run: async (client, message, args) => {
    // 🔒 Admin Check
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
            .setDescription("<a:warning2:1394334405174235258> Correct Usage: `givelevel @user <amount>`\nPlease mention a valid user and level amount.")
        ]
      });
    }

    // 📊 Get or Create User XP Entry
    let data = await Level.findOne({ userID: user.id, guildID: message.guild.id });
    if (!data) {
      data = new Level({
        userID: user.id,
        guildID: message.guild.id,
        xp: 0,
        level: 1
      });
    }

    // ⬆️ Increase Level & Reset XP
    data.level += amount;
    data.xp = 0;

    await data.save();

    // ✅ Build Embed
    const embed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle("<a:FH_BlackDot:1394314616535781376> Level Granted")
      .setDescription(`<:success:1393836747653386362> **${user.username}** has been given **${amount} level(s)**.`)
      .addFields(
        { name: "<a:FH_BlackDot:1394314616535781376> New Level", value: `${data.level}`, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> XP Reset", value: `0 / ${data.level * 100}`, inline: true }
      )
      .setThumbnail(user.displayAvatarURL({ dynamic: true }))
      .setFooter({ text: `Action by: ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    // 🟢 Send to channel
    await message.channel.send({ embeds: [embed] });

    // 🧠 Also log to Rank Log channel (if set)
    await logXPAction(client, message.guild.id, embed);
  }
};
