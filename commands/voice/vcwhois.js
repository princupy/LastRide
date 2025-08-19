const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "vcwhois",
  description: "Check which voice channel a member is in.",
  run: async (client, message, args) => {
    const target =
      message.mentions.members.first() ||
      message.guild.members.cache.get(args[0]) ||
      message.member;

    if (!target.voice.channel) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#010101")
            .setDescription(`<a:error:1393836926234132493> **${target.user.tag}** is not in any voice channel.`),
        ],
      });
    }

    const vc = target.voice.channel;

    const embed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle(`<:emoji:1394591234538082386> Voice Channel Info`)
      .setThumbnail(target.user.displayAvatarURL({ dynamic: true }))
      .addFields(
        { name: "<:human:1394416288109035742> User", value: `<@${target.id}>`, inline: true },
        { name: "<:channel:1394546206105014414> Channel", value: `**${vc.name}**`, inline: true },
        { name: "<:sm_serverid:1394416849323823216> Channel ID", value: `\`${vc.id}\``, inline: false },
        { name: "<a:user:1394415167831281755> Members", value: `${vc.members.size} member(s)` }
      )
      .setFooter({ text: "VC Whois •", iconURL: client.user.displayAvatarURL() })
      .setTimestamp();

    message.reply({ embeds: [embed] });
  },
};
