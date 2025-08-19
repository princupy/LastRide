const { EmbedBuilder } = require("discord.js");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "bite",
  description: "Send a cute bite gif to someone",

  run: async (client, message, args) => {
    const user = message.mentions.users.first();

    if (!user) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#060606")
            .setTitle("<a:error:1393836926234132493> Missing Mention!")
            .setDescription("Please mention a user to bite.\n\n**Usage:** `bite @user`")
            .setFooter({ text: "Bite Command | waifu.pics" })
        ]
      });
    }

    try {
      const res = await fetch("https://api.waifu.pics/sfw/bite");
      const data = await res.json();

      const embed = new EmbedBuilder()
        .setTitle(`${message.author.username} playfully bit ${user.username}!`)
        .setImage(data.url)
        .setColor("#000000")
        .setDescription("<a:Bite:1405928337297244271> That was a playful bite 😜")
        .setFooter({ text: "Powered by waifu.pics API" })
        .setTimestamp();

      message.channel.send({ embeds: [embed] });
    } catch (err) {
      console.error("Bite API Error:", err);
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:warning2:1394334405174235258> Error!")
            .setDescription("Couldn't fetch a bite right now. Try again later.")
        ]
      });
    }
  },
};
