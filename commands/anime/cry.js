const { EmbedBuilder } = require("discord.js");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "cry",
  description: "Express your sadness with a crying gif.",
  run: async (client, message, args) => {
    try {
      const res = await fetch("https://api.waifu.pics/sfw/cry");
      const data = await res.json();

      const embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle(`<:sad_waifu_2:1394959583138549862> ${message.author.username} is crying!`)
        .setImage(data.url)
        .setFooter({ text: "Cheer them up maybe? | waifu.pics" })
        .setTimestamp();

      message.channel.send({ embeds: [embed] });
    } catch (err) {
      console.error("Cry Error:", err);
      message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:warning2:1394334405174235258> Couldn't express tears right now.")
        ]
      });
    }
  }
};
