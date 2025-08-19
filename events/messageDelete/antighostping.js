const { EmbedBuilder, AuditLogEvent } = require("discord.js");

module.exports = {
  name: "messageDelete",

  async execute(message, client) {
    if (!message.guild || message.author?.bot) return;

    // Check if message had mention
    if (message.mentions.users.size === 0 && message.mentions.roles.size === 0) return;

    // Find the logging channel (change name if needed)
    const logChannel = message.guild.channels.cache.find(
      ch => ch.name === "mod-logs" || ch.name === "logs"
    );

    if (!logChannel || !logChannel.permissionsFor(client.user).has("SendMessages")) return;

    // Try to get deleter (from audit logs)
    let deleterTag = "Unknown";
    try {
      const fetchedLogs = await message.guild.fetchAuditLogs({
        limit: 1,
        type: AuditLogEvent.MessageDelete,
      });

      const deletionLog = fetchedLogs.entries.first();
      if (
        deletionLog &&
        deletionLog.target?.id === message.author.id &&
        Date.now() - deletionLog.createdTimestamp < 5000
      ) {
        deleterTag = deletionLog.executor.tag;
      }
    } catch (e) {
      deleterTag = "Unknown";
    }

    // Send Ghost Ping Alert
    const embed = new EmbedBuilder()
      .setColor("#e74c3c")
      .setTitle("🚨 Ghost Ping Detected")
      .setDescription(`A message containing a mention was deleted!`)
      .addFields(
        { name: "👤 Author", value: `${message.author.tag} (\`${message.author.id}\`)`, inline: true },
        { name: "👁️ Mentions", value: `${[...message.mentions.users.values()].map(u => `<@${u.id}>`).join(", ")}`, inline: true },
        { name: "🧾 Message", value: message.content || "*[No text]*" },
        { name: "🕵️ Possibly Deleted By", value: deleterTag }
      )
      .setTimestamp();

    logChannel.send({ embeds: [embed] });
  },
};
