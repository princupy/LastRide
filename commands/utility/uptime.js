const { EmbedBuilder } = require("discord.js");
const moment = require("moment");
require("moment-duration-format");

module.exports = {
  name: "uptime",
  description: "Shows how long the bot has been running",

  run: async (client, message) => {
    const duration = moment.duration(client.uptime).format("D [days], H [hrs], m [mins], s [secs]");

    const embed = new EmbedBuilder()
      .setColor("#080808")
      .setTitle("<a:timeout:1394403031981756480> Bot Uptime")
      .setDescription(`> <a:Online:1394585752150478950> **Online for:** \`${duration}\``)
      .setThumbnail(client.user.displayAvatarURL({ dynamic: true }))
      .setFooter({
        text: `Requested by ${message.author.tag}`,
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      })
      .setTimestamp();

    return message.channel.send({ embeds: [embed] });
  },
};
