const { EmbedBuilder } = require("discord.js");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "poke",
  description: "Poke someone playfully.",
  run: async (client, message, args) => {
    const user = message.mentions.users.first();
    if (!user) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Please mention someone to poke!")
        ]
      });
    }

    try {
      const res = await fetch("https://api.waifu.pics/sfw/poke");
      const data = await res.json();

      const embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle(`<a:WaifuCheekPoke:1394959240904314990> ${message.author.username} poked ${user.username}`)
        .setImage(data.url)
        .setFooter({ text: "Feeling playful | waifu.pics" })
        .setTimestamp();

      message.channel.send({ embeds: [embed] });
    } catch (err) {
      console.error("Poke Error:", err);
      message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#020202")
            .setDescription("<a:warning2:1394334405174235258> Couldn't poke right now.")
        ]
      });
    }
  }
};
