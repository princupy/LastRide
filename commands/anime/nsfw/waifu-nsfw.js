const { EmbedBuilder } = require("discord.js");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "waifu-nsfw",
  description: "Get a random NSFW waifu (NSFW channels only)",
  category: "NSFW",

  run: async (client, message) => {
    // ✅ NSFW Channel Check
    if (!message.channel.nsfw) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<:nsfw:1394962507357098045> NSFW Command Blocked")
            .setDescription("<a:error:1393836926234132493> This command can only be used in **NSFW channels**.")
            .setFooter({ text: "Waifu NSFW | Blocked" })
            .setTimestamp()
        ]
      });
    }

    try {
      const res = await fetch("https://api.waifu.pics/nsfw/waifu");
      const data = await res.json();

      const embed = new EmbedBuilder()
        .setTitle("💗 NSFW Waifu")
        .setImage(data.url)
        .setColor("#000000")
        .setFooter({ text: "waifu.pics | NSFW endpoint" })
        .setTimestamp();

      return message.channel.send({ embeds: [embed] });

    } catch (err) {
      console.error("NSFW Waifu Error:", err);
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Couldn't fetch waifu. Please try again later.")
        ]
      });
    }
  },
};
