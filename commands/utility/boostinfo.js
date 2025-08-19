const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "boostinfo",
  aliases: ["boosts", "nitroinfo"],
  description: "Shows Nitro boost info of the server",

  run: async (client, message) => {
    const { guild } = message;

    const embed = new EmbedBuilder()
      .setColor("#090909")
      .setTitle(`<:level:1394544523132014665> Server Boost Info`)
      .addFields(
        { name: "<a:Booster:1394417984696615034> Boost Count", value: `${guild.premiumSubscriptionCount}`, inline: true },
        { name: "<:level:1394544679181357097> Boost Level", value: `${guild.premiumTier ? `Level ${guild.premiumTier}` : "None"}`, inline: true },
        { name: "<:dates:1394415438020218950> Boosting Since", value: `${guild.premiumSince?.toLocaleDateString() || "N/A"}`, inline: true },
        { name: "<a:1KA_boostes:1394545021826498712> Boosters", value: `${guild.members.cache.filter(m => m.premiumSince).size}`, inline: true },
        { name: "<a:partnered:1394545258238574633> Partnered?", value: `${guild.partnered ? "Yes" : "No"}`, inline: true },
        { name: "<a:verifed:1394545391713652736> Verified?", value: `${guild.verified ? "Yes" : "No"}`, inline: true }
      )
      .setThumbnail(guild.iconURL({ dynamic: true }))
      .setFooter({
        text: `Requested by ${message.author.tag}`,
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      })
      .setTimestamp();

    return message.channel.send({ embeds: [embed] });
  },
};
