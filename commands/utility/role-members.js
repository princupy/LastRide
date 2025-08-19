const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "role-members",
  aliases: ["rolemembers"],
  description: "Shows members in a given role",

  run: async (client, message, args) => {
    const role = message.mentions.roles.first() || message.guild.roles.cache.get(args[0]);
    if (!role) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#070707")
            .setDescription("<a:error:1393836926234132493> Please mention a valid role or provide its ID."),
        ],
      });
    }

    const members = role.members.map((m) => `<@${m.user.id}>`).slice(0, 50).join(", ");

    const embed = new EmbedBuilder()
      .setColor("#010101")
      .setTitle(`<a:user:1394415167831281755> Members with role: ${role.name}`)
      .setDescription(members || "No members have this role.")
      .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    message.channel.send({ embeds: [embed] });
  },
};
