const { EmbedBuilder } = require("discord.js");
const Guild = require("../models/Guild");
const NoPrefix = require("../models/NoPrefix");
const Level = require("../models/Level");
const RankupNotifier = require("../models/RankupNotifier");
const MessageCount = require("../models/MessageCount");
const MessageBlacklist = require("../models/MessageBlacklist");
const db = require("../database/sqlite");

// ✅ Owner check import
const { isOwner } = require("../utils/isOwner");

const cooldown = new Map();

module.exports = {
  name: "messageCreate",
  async execute(client, message) {
    if (message.author.bot || !message.guild) return;

    const botMention = `<@${client.user.id}>`;
    const botMentionNick = `<@!${client.user.id}>`;
    const contentLower = message.content.toLowerCase();

    // ✅ If message is "@Bot" or "@Bot help"
    if (message.content.trim() === botMention || message.content.trim() === botMentionNick) {
      const guildData = await Guild.findOne({ guildID: message.guild.id }) || { prefix: "!" };

      const embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle(`Hey there I'm ${client.user.username} <a:bots:1394416104318832641>`)
        .setThumbnail(client.user.displayAvatarURL({ dynamic: true }))
        .setDescription(`Thanks for pinging me!\n\n**My Prefix:** \`${guildData.prefix || "!"}\`\nUse \`${guildData.prefix || "!"}help\` to view all commands.`)
        .addFields(
          { name: "About Me", value: "I'm a multipurpose bot with moderation, leveling, Fun, Games, and more!" },
          { name: "Need Help?", value: "[Join Support Server](https://discord.gg/thelastride)" }
        )
        .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
        .setTimestamp();

      return message.reply({ embeds: [embed] });
    }

    // ✅ Mention + help command (e.g. "@Bot help")
    const mentionHelpRegex = new RegExp(`^<@!?${client.user.id}>\\s+help`, "i");
    if (mentionHelpRegex.test(message.content.trim())) {
      const helpCommand = client.commands.get("help");
      if (helpCommand) {
        try {
          return await helpCommand.run(client, message, []);
        } catch (err) {
          console.error("Error running help via mention:", err);
        }
      }
    }

    // ✅ Remove AFK
    if (client.afkMap?.has(message.author.id)) {
      client.afkMap.delete(message.author.id);
      message.reply({
        embeds: [{
          color: 0x000000,
          description: "<:success:1393836747653386362> Welcome back! Your AFK status has been removed.",
        }],
      });
    }

    // ✅ Show AFK if mentioned
    for (const user of message.mentions.users.values()) {
      const afk = client.afkMap?.get(user.id);
      if (afk) {
        let timeAgo = "Unknown";
        if (afk.since) {
          const diff = Date.now() - afk.since;

          const seconds = Math.floor(diff / 1000) % 60;
          const minutes = Math.floor(diff / (1000 * 60)) % 60;
          const hours = Math.floor(diff / (1000 * 60 * 60)) % 24;
          const days = Math.floor(diff / (1000 * 60 * 60 * 24));

          const parts = [];
          if (days) parts.push(`${days}d`);
          if (hours) parts.push(`${hours}h`);
          if (minutes) parts.push(`${minutes}m`);
          if (seconds) parts.push(`${seconds}s`);

          timeAgo = parts.length ? parts.join(" ") : "just now";
        }

        message.reply({
          embeds: [{
            color: 0x000000,
            description: `<a:warning2:1394334405174235258> **${user.tag}** is currently AFK\n> <:reason:1394613752279601296> **Reason:** ${afk.reason}\n> ⏱ **AFK Since:** ${timeAgo}`
          }],
        });
      }
    }

    // ✅ Guild Config
    let guildData = await Guild.findOne({ guildID: message.guild.id });
    if (!guildData) guildData = await Guild.create({ guildID: message.guild.id });

    // ✅ Channel Message Blacklist
    const isBlacklisted = await MessageBlacklist.findOne({
      guildID: message.guild.id,
      channelID: message.channel.id,
    });

    // ✅ XP System
    const xpKey = `${message.guild.id}-${message.author.id}`;
    if (!isBlacklisted && !cooldown.has(xpKey)) {
      cooldown.set(xpKey, Date.now());
      setTimeout(() => cooldown.delete(xpKey), 60 * 1000);

      if (!guildData?.xpLockedChannels?.includes(message.channel.id)) {
        const xpGain = Math.floor(Math.random() * 10) + 10;

        let levelData = await Level.findOne({ userID: message.author.id, guildID: message.guild.id });
        if (!levelData) {
          levelData = await Level.create({ userID: message.author.id, guildID: message.guild.id });
        }

        if (!levelData.optOut) {
          levelData.xp += xpGain;
          const requiredXP = levelData.level * 100;

          if (levelData.xp >= requiredXP) {
            levelData.level++;
            levelData.xp = 0;

            const notifier = await RankupNotifier.findOne({ guildID: message.guild.id });
            const notifyChannel = message.guild.channels.cache.get(notifier?.channelID);

            const levelEmbed = {
              color: 0x00ff80,
              description: `<a:levelup:1394972382678224908> ${message.author} leveled up to **Level ${levelData.level}**! <a:Giveway:1395068373666234614>`,
            };

            if (notifier?.enabled && notifyChannel) {
              notifyChannel.send({ embeds: [levelEmbed] }).catch(() => {});
            } else {
              message.channel.send({ embeds: [levelEmbed] }).catch(() => {});
            }
          }

          await levelData.save();
        }
      }
    }

    // ✅ Message Count + Graph History
    if (!isBlacklisted) {
      const today = new Date();
      const dateStr = today.toISOString().split("T")[0];

      let msgData = await MessageCount.findOne({ userID: message.author.id, guildID: message.guild.id });
      if (!msgData) {
        msgData = await MessageCount.create({
          userID: message.author.id,
          guildID: message.guild.id,
          count: 0,
          dailyCount: 0,
          dailyHistory: {}
        });
      }

      const last = msgData.lastUpdated ? new Date(msgData.lastUpdated) : null;
      const resetDaily = !last || (
        last.getUTCFullYear() !== today.getUTCFullYear() ||
        last.getUTCMonth() !== today.getUTCMonth() ||
        last.getUTCDate() !== today.getUTCDate()
      );

      if (resetDaily) {
        msgData.dailyCount = 0;
      }

      msgData.count = (isNaN(msgData.count) ? 0 : msgData.count) + 1;
      msgData.dailyCount = (isNaN(msgData.dailyCount) ? 0 : msgData.dailyCount) + 1;
      msgData.lastUpdated = today;

      if (!msgData.dailyHistory) msgData.dailyHistory = {};
      msgData.dailyHistory[dateStr] = (msgData.dailyHistory[dateStr] || 0) + 1;

      await msgData.save();
    }

    // ✅ NoPrefix Unauthorized Insult Check
    if (!message.content.startsWith(guildData.prefix)) {
      const isNoPrefix = await NoPrefix.findOne({ userID: message.author.id });
      if (!isNoPrefix && message.author.id !== client.config.ownerID) {
        const argsNP = message.content.trim().split(/ +/);
        const cmdNameNP = argsNP.shift()?.toLowerCase();
        const commandNP =
          client.commands.get(cmdNameNP) ||
          client.commands.get(client.aliases.get(cmdNameNP));

        if (commandNP) {
          const insults = [
            `😏 ${message.author}, Bhai Tere Pe No-prefix nahi hai, Prince se Le Le Access, Nahi toh Prefix use karle Bot ka`,
            `🤣 ${message.author}, Bina prefix ke command chala raha? Bokachoda Hai kiya`,
            `🤦‍♂️ ${message.author}, Prefix ka naam suna hai ya main samjhaun dictionary lekar?`,
            `😂 ${message.author}, Bhai Bot ka prefix use karle phir chalega`
          ];

          const randomIndex = Math.floor((Math.random() * insults.length) + (Date.now() % insults.length)) % insults.length;
          const randomInsult = insults[randomIndex];

          return message.reply({
            embeds: [{
              color: 0x000000,
              description: randomInsult
            }]
          });
        }
      }
    }

    // ✅ Prefix Handling
    let usedPrefix = null;
    if (message.content.startsWith(guildData.prefix)) {
      usedPrefix = guildData.prefix;
    } else {
      const isNoPrefix = await NoPrefix.findOne({ userID: message.author.id });
      if (isNoPrefix || message.author.id === client.config.ownerID) {
        usedPrefix = "";
      }
    }

    if (usedPrefix === null) return;

    const args = message.content.slice(usedPrefix.length).trim().split(/ +/);
    const cmdName = args.shift()?.toLowerCase();
    if (!cmdName) return;

    const command =
      client.commands.get(cmdName) ||
      client.commands.get(client.aliases.get(cmdName));

    if (!command) return;

    // ✅ SQLite Blacklist Check
    const checkBlacklist = db.prepare("SELECT * FROM blacklist WHERE userID = ?").get(message.author.id);
    if (checkBlacklist) {
      return message.reply({
        embeds: [{
          color: 0x000000,
          description: `<a:error:1393836926234132493> You are **globally blacklisted** and cannot use any commands.`
        }]
      });
    }

    // ✅ OWNER CATEGORY CHECK (added here)
    if (command.category && command.category.toLowerCase() === "owner") {
      if (!isOwner(client, message.author.id)) {
        return message.reply({
          embeds: [{
            color: 0x000000,
            description: "<a:error:1393836926234132493> Only the **Bot Owner(s)** can use this command."
          }]
        });
      }
    }

    try {
      await command.run(client, message, args);
    } catch (err) {
      console.error(`<a:error:1393836926234132493> Command Error:`, err);
      return message.channel.send({
        embeds: [{
          color: client.config.colors?.error || "#070707",
          title: `${client.emojis?.error || "<a:error:1393836926234132493>"} Command Error`,
          description: "An error occurred while executing the command.",
          footer: {
            text: `Command: ${cmdName} | User: ${message.author.tag}`,
            icon_url: message.author.displayAvatarURL({ dynamic: true }),
          },
          timestamp: new Date(),
        }],
      }).catch(() => {});
    }
  },
};
