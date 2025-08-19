const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "roleinfo",
  aliases: ["role", "rolei", "ri"],
  description: "Get detailed information about a role.",
  usage: "roleinfo @role or roleID",
  cooldown: 3,

  run: async (client, message, args) => {
    const role =
      message.mentions.roles.first() ||
      message.guild.roles.cache.get(args[0]) ||
      message.guild.roles.cache.find(r => r.name.toLowerCase() === args.join(" ").toLowerCase());

    if (!role) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#0d0d0d")
            .setDescription(`<a:warning2:1394334405174235258> Please mention a valid role or provide a valid role ID/name.`)
        ]
      });
    }

    const createdTimestamp = `<t:${Math.floor(role.createdTimestamp / 1000)}:R>`;
    const permissions = role.permissions.toArray().join(", ") || "None";
    const color = role.hexColor.toUpperCase();

    const embed = new EmbedBuilder()
      .setColor(role.color || "#2f3136")
      .setTitle(`${role.name} (Role Info)`)
      .addFields(
        { name: "<a:FH_BlackDot:1394314616535781376> Role ID", value: `\`${role.id}\``, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Name", value: role.name, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Color", value: `\`${color}\``, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Position", value: `${role.position}`, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Mentionable", value: role.mentionable ? "Yes" : "No", inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Hoisted", value: role.hoist ? "Yes" : "No", inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Members with Role", value: `${role.members.size}`, inline: true },
        { name: "<a:FH_BlackDot:1394314616535781376> Created", value: `${createdTimestamp}`, inline: false },
        { name: "<a:FH_BlackDot:1394314616535781376> Permissions", value: `\`\`\`js\n${permissions}\`\`\`` }
      )
      .setFooter({
        text: `Requested by ${message.author.tag}`,
        iconURL: message.author.displayAvatarURL({ dynamic: true })
      })
      .setTimestamp();

    return message.channel.send({ embeds: [embed] });
  }
};
