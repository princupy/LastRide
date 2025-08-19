const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "leaveguild",
  aliases: ["leave"],
  category: "owner",
  description: "Force the bot to leave a specific server by ID (Owner only)",
  usage: "leaveguild <serverID>",

  run: async (client, message, args) => {
    if (message.author.id !== client.config.ownerID) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Only the **Bot Owner** can use this command.")
        ]
      });
    }

    const guildID = args[0];
    if (!guildID) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Missing Argument")
            .setDescription("Please provide a valid server ID.\n\n**Usage:** `leaveguild <serverID>`")
        ]
      });
    }

    const guild = client.guilds.cache.get(guildID);
    if (!guild) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Guild Not Found")
            .setDescription(`No guild found with ID \`${guildID}\` or I'm not in that server.`)
        ]
      });
    }

    try {
      await guild.leave();

      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<:success:1393836747653386362> Left Guild Successfully")
            .setDescription(`The bot has left the server **${guild.name}** (\`${guild.id}\`) with **${guild.memberCount.toLocaleString()}** members.`)
            .setThumbnail(guild.iconURL({ dynamic: true }) || client.user.displayAvatarURL())
            .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
            .setTimestamp()
        ]
      });

    } catch (err) {
      console.log(`<a:error:1393836926234132493> Error leaving guild (${guildID}):`, err);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("Failed to Leave Guild")
            .setDescription(`Something went wrong while trying to leave the server.`)
        ]
      });
    }
  }
};
