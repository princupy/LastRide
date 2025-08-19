const { EmbedBuilder } = require("discord.js");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "blush",
  description: "Send a cute blush reaction",
  run: async (client, message) => {
    try {
      const res = await fetch("https://api.waifu.pics/sfw/blush");
      const data = await res.json();

      const embed = new EmbedBuilder()
        .setColor("#030303")
        .setTitle(`<:Waifu_blush1:1394956784912961576> ${message.author.username} is blushing!`)
        .setImage(data.url)
        .setFooter({ text: "Too shy to speak... | waifu.pics" })
        .setTimestamp();

      message.channel.send({ embeds: [embed] });
    } catch (err) {
      console.error("Blush Error:", err);
      message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#060606")
            .setTitle("<a:warning2:1394334405174235258> Error!")
            .setDescription("Couldn't fetch blush reaction. Try again later.")
        ]
      });
    }
  },
};
