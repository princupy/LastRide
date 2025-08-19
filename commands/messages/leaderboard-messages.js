// commands/messages/leaderboard-messages.js
const { EmbedBuilder } = require("discord.js");
const MessageCount = require("../../models/MessageCount");

module.exports = {
  name: "leaderboard-messages",
  aliases: ["lbmsg", "topmessages", "msgleaderboard"],
  description: "Displays the top 50 users by total messages",
  usage: "leaderboard-messages [@user]",
  category: "messages",

  run: async (client, message, args) => {
    const target = message.mentions.users.first();

    const all = await MessageCount.find({ guildID: message.guild.id })
      .sort({ count: -1 })
      .limit(50);

    if (!all.length) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> No message data found in this server.")
        ]
      });
    }

    // Format leaderboard
    const top10 = all.slice(0, 10).map((user, index) => {
      const member = message.guild.members.cache.get(user.userID);
      const tag = member ? member.user.tag : `Unknown (${user.userID})`;
      return `\`#${index + 1}\` **${tag}** — \`${user.count.toLocaleString()} messages\``;
    }).join("\n");

    const embed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle("<a:FH_BlackDot:1394314616535781376> Top 10 Message Leaders")
      .setDescription(top10)
      .setFooter({
        text: `Showing Top 10 of 50 • Requested by ${message.author.tag}`,
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      })
      .setTimestamp();

    // If a user is mentioned
    if (target) {
      const index = all.findIndex(u => u.userID === target.id);
      if (index === -1) {
        embed.addFields({
          name: "<a:warning2:1394334405174235258> User Not Ranked",
          value: `**${target.tag}** is not in the **Top 50**.`,
        });
      } else {
        const userData = all[index];
        embed.addFields({
          name: `<a:user:1394415167831281755> Rank for ${target.tag}`,
          value: `\`#${index + 1}\` • **${userData.count.toLocaleString()} messages**`,
        });
      }
    }

    return message.channel.send({ embeds: [embed] });
  }
};
