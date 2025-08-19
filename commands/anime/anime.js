const { EmbedBuilder } = require("discord.js");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "anime",
  description: "Get information about an anime.",
  category: "anime",
  usage: "anime <anime name>",

  run: async (client, message, args) => {
    const query = args.join(" ");
    if (!query) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Please provide an anime name to search.")
        ]
      });
    }

    try {
      const res = await fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=1`);
      const data = await res.json();

      if (!data.data || data.data.length === 0) {
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setDescription(`<a:error:1393836926234132493> No results found for **${query}**.`)
          ]
        });
      }

      const anime = data.data[0];

      const embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle(anime.title)
        .setURL(anime.url)
        .setThumbnail(anime.images?.jpg?.image_url)
        .setDescription(anime.synopsis ? anime.synopsis.slice(0, 500) + "..." : "No description available.")
        .addFields(
          { name: "<a:FH_BlackDot:1394314616535781376> Type", value: anime.type || "N/A", inline: true },
          { name: "<a:FH_BlackDot:1394314616535781376> Status", value: anime.status || "N/A", inline: true },
          { name: "⭐ Score", value: anime.score?.toString() || "N/A", inline: true },
          { name: "<a:FH_BlackDot:1394314616535781376> Aired", value: anime.aired.string || "N/A", inline: true },
          { name: "<a:FH_BlackDot:1394314616535781376> Episodes", value: anime.episodes?.toString() || "N/A", inline: true },
          { name: "<a:FH_BlackDot:1394314616535781376> Trailer", value: anime.trailer?.url ? `[Watch Here](${anime.trailer.url})` : "Not available", inline: false }
        )
        .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
        .setTimestamp();

      message.channel.send({ embeds: [embed] });

    } catch (error) {
      console.error("Anime Command Error:", error);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> An error occurred while fetching the anime.")
        ]
      });
    }
  }
};
