const { EmbedBuilder } = require("discord.js");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "blowjob",
  description: "Sends an NSFW blowjob image (NSFW channel only)",
  run: async (client, message) => {
    if (!message.channel.nsfw) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<:nsfw:1394962507357098045> NSFW Only")
            .setDescription("This command can only be used in **NSFW** channels.")
            .setFooter({ text: "waifu.pics API" })
        ]
      });
    }

    try {
      const res = await fetch("https://api.waifu.pics/nsfw/blowjob");
      const data = await res.json();

      const embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<a:blowjob:1394967478924345486> NSFW Blowjob")
        .setImage(data.url)
        .setFooter({ text: "waifu.pics | Blowjob NSFW" })
        .setTimestamp();

      message.channel.send({ embeds: [embed] });
    } catch (err) {
      console.error("Blowjob NSFW Error:", err);
      message.reply("<a:warning2:1394334405174235258> Couldn't fetch blowjob image.");
    }
  },
};
