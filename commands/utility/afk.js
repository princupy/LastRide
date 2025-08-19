const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "afk",
  description: "Set your AFK status",

  run: async (client, message, args) => {
    const reason = args.join(" ") || "AFK";

    client.afkMap.set(message.author.id, {
      reason,
      since: Date.now(), // ✅ timestamp -> since
    });

    const embed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle("<:AFK:1394613625213161472> AFK Activated")
      .setDescription(`**${message.author.username}** is now AFK\n> <:reason:1394613752279601296> **Reason:** ${reason}`)
      .setFooter({ text: `Type anything to remove AFK status.` })
      .setTimestamp();

    message.channel.send({ embeds: [embed] });
  },
};
