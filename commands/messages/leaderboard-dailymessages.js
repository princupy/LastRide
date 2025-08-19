// commands/messages/leaderboard-dailymessages.js
const { EmbedBuilder } = require("discord.js");
const MessageCount = require("../../models/MessageCount");

module.exports = {
  name: "leaderboard-dailymessages",
  aliases: ["lbdailymsg", "msgdailylb"],
  description: "Displays the top 50 users by today's messages",
  usage: "leaderboard-dailymessages [@user]",
  category: "messages",

  run: async (client, message, args) => {
    const target = message.mentions.users.first();

    const all = await MessageCount.find({ guildID: message.guild.id })
      .sort({ dailyCount: -1 })
      .limit(50);

    if (!all.length) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> No daily message data found in this server.")
        ]
      });
    }

    const top10 = all.slice(0, 10).map((user, index) => {
      return `\`#${index + 1}\` <@${user.userID}> — \`${user.dailyCount.toLocaleString()} messages\``;
    }).join("\n");

    const embed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle("<a:FH_BlackDot:1394314616535781376> Top 10 Daily Messengers")
      .setDescription(top10)
      .setFooter({
        text: `Showing Top 10 of 50 • Requested by ${message.author.tag}`,
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      })
      .setTimestamp();

    // Highlight specific user if mentioned
    if (target) {
      const index = all.findIndex(u => u.userID === target.id);
      if (index === -1) {
        embed.addFields({
          name: "<a:warning2:1394334405174235258> User Not Ranked",
          value: `<@${target.id}> is not in the **Top 50 Today**.`,
        });
      } else {
        const userData = all[index];
        embed.addFields({
          name: `<a:user:1394415167831281755> Rank for ${target.username}`,
          value: `\`#${index + 1}\` • **${userData.dailyCount.toLocaleString()} messages**`,
        });
      }
    }

    return message.channel.send({ embeds: [embed] });
  }
};
