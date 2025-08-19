const { EmbedBuilder } = require("discord.js");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "waifu",
  description: "Sends a random waifu image",
  run: async (client, message) => {
    try {
      const res = await fetch("https://api.waifu.pics/sfw/waifu");
      const data = await res.json();

      const embed = new EmbedBuilder()
        .setTitle("<a:waifu:1394952995766276168> Your Random Waifu")
        .setImage(data.url)
        .setColor("#000000")
        .setFooter({ text: "Powered by waifu.pics" })
        .setTimestamp();

      message.channel.send({ embeds: [embed] });
    } catch (err) {
      console.error("Waifu Error:", err);
      message.channel.send("<a:warning2:1394334405174235258> Couldn't fetch waifu right now.");
    }
  },
};
