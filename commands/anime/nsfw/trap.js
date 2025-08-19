const { EmbedBuilder } = require("discord.js");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "trap",
  description: "Sends an NSFW trap image (NSFW channel only)",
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
      const res = await fetch("https://api.waifu.pics/nsfw/trap");
      const data = await res.json();

      const embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<:NSFW_Relaxin_Profligate:1394965644998611016> NSFW Trap")
        .setImage(data.url)
        .setFooter({ text: "waifu.pics | Trap NSFW" })
        .setTimestamp();

      message.channel.send({ embeds: [embed] });
    } catch (err) {
      console.error("Trap NSFW Error:", err);
      message.reply("<a:warning2:1394334405174235258> Couldn't fetch trap image.");
    }
  },
};
