// commands/leveling/setrankbg.js
const Level = require("../../models/Level");
const logXPAction = require("../../utils/logXPAction"); // ⬅️ XP logging utility
const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "setrankbg",
  description: "Set your custom global rank card background image.",

  run: async (client, message, args) => {
    const bgURL = args[0];

    if (!bgURL || !bgURL.startsWith("http")) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0xff0000)
            .setTitle("<a:error:1393836926234132493> Invalid URL")
            .setDescription("Please provide a valid image URL that starts with `http` or `https`."),
        ],
      });
    }

    // 📦 Fetch or create XP data
    let data = await Level.findOne({ userID: message.author.id });
    if (!data) {
      data = await Level.create({
        userID: message.author.id,
        guildID: message.guild.id,
      });
    }

    // 💾 Update Background
    data.background = bgURL;
    await data.save();

    const embed = new EmbedBuilder()
      .setColor(0x00ff99)
      .setTitle("Global Rank Background Set")
      .setDescription(`<:success:1393836747653386362> Your global rank card background has been updated successfully!`)
      .addFields(
        { name: "<a:FH_BlackDot:1394314616535781376> User", value: `${message.author.tag} (${message.author.id})` },
        { name: "<a:FH_BlackDot:1394314616535781376> URL", value: bgURL }
      )
      .setImage(bgURL)
      .setFooter({ text: "Use !rank to preview your global background." })
      .setTimestamp();

    await message.reply({ embeds: [embed] });

    // 📩 Send log to rank log channel if set
    await logXPAction(client, message.guild.id, embed);
  },
};



