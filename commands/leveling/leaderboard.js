const { AttachmentBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const Canvas = require("canvas");
const Level = require("../../models/Level");
const Guild = require("../../models/Guild");

module.exports = {
    name: "leaderboard",
    aliases: ["lb"],
    description: "Shows top XP users (canvas based, optimized preload)",

    run: async (client, message) => {
        const guildID = message.guild.id;

        const guildData = await Guild.findOne({ guildID }) || { leaderboardBg: null };
        const bgURL = guildData.leaderboardBg || "https://4kwallpapers.com/images/wallpapers/satoru-gojo-7680x4320-15227.png";

        const allUsers = await Level.find({ guildID }).sort({ level: -1, xp: -1 }).limit(100);
        if (!allUsers.length) {
            return message.reply({
                embeds: [{
                    color: 0xff0000,
                    description: "<a:warning2:1394334405174235258> No leaderboard data available yet!",
                }],
            });
        }

        const perPage = 10;
        let page = 0;

        // Cache for preloaded images
        const pageCache = [];

        const generateImage = async (start, pageNum) => {
            const pageUsers = allUsers.slice(start, start + perPage);

            const canvas = Canvas.createCanvas(1000, 650);
            const ctx = canvas.getContext("2d");

            // Background
            const background = await Canvas.loadImage(bgURL);
            ctx.globalAlpha = 0.85; // Slight fade
            ctx.drawImage(background, 0, 0, canvas.width, canvas.height);
            ctx.globalAlpha = 1;

            ctx.font = "bold 36px Sans";
            ctx.fillStyle = "#ffffff";
            ctx.fillText(`🏆 XP Leaderboard - Page ${pageNum + 1}`, 320, 60);

            for (let i = 0; i < pageUsers.length; i++) {
                const user = await client.users.fetch(pageUsers[i].userID).catch(() => null);
                if (!user) continue;

                const level = pageUsers[i].level;
                const xp = pageUsers[i].xp;
                const y = 120 + (i % 5) * 100;
                const x = i < 5 ? 80 : 540;

                // Avatar
                const avatar = await Canvas.loadImage(user.displayAvatarURL({ extension: "png", size: 128 }));
                ctx.save();
                ctx.beginPath();
                ctx.arc(x + 35, y + 35, 35, 0, Math.PI * 2, true);
                ctx.closePath();
                ctx.clip();
                ctx.drawImage(avatar, x, y, 70, 70);
                ctx.restore();

                // Username + XP
                ctx.font = "bold 24px Sans";
                ctx.fillStyle = "#00ff99";
                ctx.fillText(`#${start + i + 1} ${user.username}`, x + 80, y + 30);
                ctx.font = "20px Sans";
                ctx.fillStyle = "#ffffff";
                ctx.fillText(`Level: ${level} | XP: ${xp}`, x + 80, y + 60);
            }

            return new AttachmentBuilder(canvas.toBuffer(), { name: `leaderboard_${pageNum + 1}.png` });
        };

        // First page instantly
        const firstPageAttachment = await generateImage(0, 0);
        pageCache[0] = firstPageAttachment;

        // Send first page
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId("prev").setLabel("⬅️ Prev").setStyle(ButtonStyle.Primary).setDisabled(true),
            new ButtonBuilder().setCustomId("next").setLabel("Next ➡️").setStyle(ButtonStyle.Primary).setDisabled(allUsers.length <= perPage)
        );

        const msg = await message.channel.send({ files: [firstPageAttachment], components: [row] });

        // Background preload for rest pages
        (async () => {
            for (let p = 1; p <= Math.floor(allUsers.length / perPage); p++) {
                if (!pageCache[p]) {
                    pageCache[p] = await generateImage(p * perPage, p);
                }
            }
        })();

        // Button collector
        const collector = msg.createMessageComponentCollector({ time: 60000 });

        collector.on("collect", async (i) => {
            if (i.user.id !== message.author.id) {
                return i.reply({ content: "<a:error:1393836926234132493> Only the command user can change pages.", ephemeral: true });
            }

            if (i.customId === "next" && page < Math.floor(allUsers.length / perPage)) page++;
            if (i.customId === "prev" && page > 0) page--;

            // If not preloaded yet, generate on demand
            if (!pageCache[page]) {
                pageCache[page] = await generateImage(page * perPage, page);
            }

            row.components[0].setDisabled(page === 0);
            row.components[1].setDisabled(page >= Math.floor(allUsers.length / perPage));

            await i.update({ files: [pageCache[page]], components: [row] });
        });
    },
};