const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "invite",
  description: "Get the bot's invite and support server link",

  run: async (client, message) => {
    const botInviteLink = `https://discord.com/oauth2/authorize?client_id=${client.user.id}&permissions=8&scope=bot%20applications.commands`;
    const supportServerLink = "https://discord.gg/thelastride"; // replace with your actual link

    const embed = new EmbedBuilder()
      .setColor("#060606")
      .setTitle("<a:bots:1394416104318832641> Invite & Support Links")
      .setDescription(`
<:invites:1394586094476984340> [**Invite Me**](${botInviteLink})
<a:users:1394414897399332997> [**Join Support Server**](${supportServerLink})
`)
      .setThumbnail(client.user.displayAvatarURL({ dynamic: true }))
      .setFooter({
        text: `Requested by ${message.author.tag}`,
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      })
      .setTimestamp();

    return message.channel.send({ embeds: [embed] });
  },
};
