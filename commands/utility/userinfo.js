const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "userinfo",
  aliases: ["whois", "user", "ui"],
  description: "Get detailed info about a user.",
  run: async (client, message, args) => {
    const member =
      message.mentions.members.first() ||
      message.guild.members.cache.get(args[0]) ||
      message.member;

    const user = member.user;

    const embed = new EmbedBuilder()
      .setColor("#030303")
      .setAuthor({ name: `${user.username}'s Info`, iconURL: user.displayAvatarURL({ dynamic: true }) })
      .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 512 }))
      .addFields(
        {
          name: "<a:users:1394414897399332997> User ID",
          value: `\`${user.id}\``,
          inline: true,
        },
        {
          name: "<a:user:1394415167831281755> Username",
          value: `${user.tag}`,
          inline: true,
        },
        {
          name: "<:dates:1394415438020218950> Account Created",
          value: `<t:${Math.floor(user.createdTimestamp / 1000)}:F>`,
          inline: false,
        },
        {
          name: "<:joins:1394415575848976546> Joined Server",
          value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:F>`,
          inline: false,
        },
        {
          name: "<:Roles:1394415928619438161> Roles",
          value: member.roles.cache
            .filter(role => role.id !== message.guild.id)
            .map(role => role.toString())
            .join(" ") || "None",
          inline: false,
        },
        {
          name: "<:rolestag:1394415714470985891> Highest Role",
          value: `${member.roles.highest}`,
          inline: true,
        },
        {
          name: "<a:bots:1394416104318832641> Bot?",
          value: user.bot ? "Yes <a:bots:1394416104318832641>" : "No <:human:1394416288109035742>",
          inline: true,
        }
      )
      .setFooter({
        text: `Requested by ${message.author.tag}`,
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      })
      .setTimestamp();

    message.channel.send({ embeds: [embed] });
  },
};
