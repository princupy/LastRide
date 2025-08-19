const { EmbedBuilder } = require("discord.js");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "neko-nsfw",
  description: "Sends an NSFW neko image (NSFW channel only)",
  run: async (client, message) => {
    if (!message.channel.nsfw) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#020202")
            .setTitle("<:nsfw:1394962507357098045> NSFW Only")
            .setDescription("This command can only be used in **NSFW** channels.")
            .setFooter({ text: "waifu.pics API" })
        ]
      });
    }

    try {
      const res = await fetch("https://api.waifu.pics/nsfw/neko");
      const data = await res.json();

      const embed = new EmbedBuilder()
        .setColor("#060606")
        .setTitle("<:nsfw_nekoparaKiss2:1394963560601489418> NSFW Neko")
        .setImage(data.url)
        .setFooter({ text: "waifu.pics | Neko NSFW" })
        .setTimestamp();

      message.channel.send({ embeds: [embed] });
    } catch (err) {
      console.error("Neko NSFW Error:", err);
      message.reply("<a:warning2:1394334405174235258> Couldn't fetch neko image.");
    }
  },
};
