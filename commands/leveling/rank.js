const { AttachmentBuilder } = require("discord.js");
const Canvas = require("canvas");
const Level = require("../../models/Level");

module.exports = {
  name: "rank",
  description: "Shows your XP rank card",

  run: async (client, message, args) => {
    const user = message.mentions.users.first() || message.author;
    const guildID = message.guild.id;

    // 1️⃣ First fetch background (globally)
    const bgData = await Level.findOne({ userID: user.id });

    // 2️⃣ Then fetch XP per-server
    const xpData = await Level.findOne({ userID: user.id, guildID });

    if (!xpData) {
      return message.reply({
        embeds: [{
          color: 0xff0000,
          description: "<a:warning2:1394334405174235258> No XP data found for this user in this server.",
        }],
      });
    }

    const requiredXP = xpData.level * 100;
    const progress = Math.floor((xpData.xp / requiredXP) * 600);

    const canvas = Canvas.createCanvas(900, 280);
    const ctx = canvas.getContext("2d");

    // 🌌 Background
    const bgURL = bgData?.background || "https://cdn.pfps.gg/banners/5862-dark-aesthetic-anime.png";
    const background = await Canvas.loadImage(bgURL).catch(() => null);
    if (background) ctx.drawImage(background, 0, 0, canvas.width, canvas.height);
    else {
      ctx.fillStyle = "#2c2f33";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Overlay
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(20, 20, 860, 240);

    // 👤 Avatar
    const avatar = await Canvas.loadImage(user.displayAvatarURL({ extension: "png", size: 256 }));
    ctx.save();
    ctx.beginPath();
    ctx.arc(150, 140, 80, 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(avatar, 70, 60, 160, 160);
    ctx.restore();

    // Name + Stats
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 30px Sans";
    ctx.fillText(user.username, 260, 80);

    ctx.font = "20px Sans";
    ctx.fillStyle = "#ccc";
    ctx.fillText(`Level: ${xpData.level}`, 260, 120);
    ctx.fillText(`XP: ${xpData.xp} / ${requiredXP}`, 260, 160);

    // Progress bar
    ctx.fillStyle = "#444";
    ctx.fillRect(260, 190, 600, 25);

    ctx.fillStyle = "#00ffcc";
    ctx.fillRect(260, 190, progress, 25);

    ctx.font = "16px Sans";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(`${Math.floor((xpData.xp / requiredXP) * 100)}%`, 780, 210);

    // Send
    const attachment = new AttachmentBuilder(canvas.toBuffer(), { name: "rank-card.png" });
    return message.channel.send({ files: [attachment] });
  },
};
