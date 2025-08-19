const { EmbedBuilder } = require("discord.js");
const Guild = require("../../models/Guild");

module.exports = {
  name: "setprefix",
  aliases: ["prefix"],
  description: "Change the server prefix",
  
  run: async (client, message, args) => {
    const embed = new EmbedBuilder()
      .setColor(client.config.colors.error || "#0d0d0d")
      .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL() })
      .setTimestamp();

    // Permission check
    if (!message.member.permissions.has("Administrator")) {
      embed
        .setTitle(`${client.emojis.error || "<a:error:1393836926234132493>"} Missing Permission`)
        .setDescription(`You need **Administrator** permission to use this command.`);
      return message.channel.send({ embeds: [embed] });
    }

    // No prefix provided
    const newPrefix = args[0];
    if (!newPrefix) {
      embed
        .setTitle(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} No Prefix Provided`)
        .setDescription(`Please provide a new prefix to set for this server.`);
      return message.channel.send({ embeds: [embed] });
    }

    // Save new prefix
    const data = await Guild.findOne({ guildID: message.guild.id });
    data.prefix = newPrefix;
    await data.save();

    embed
      .setColor(client.config.colors.success || "#0d0d0d")
      .setTitle(`${client.emojis.success || "<a:Success:1393838068079005827>"} Prefix Updated`)
      .setDescription(`The new prefix is now: \`${newPrefix}\``);

    return message.channel.send({ embeds: [embed] });
  },
};
