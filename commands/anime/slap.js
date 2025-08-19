const { EmbedBuilder } = require("discord.js");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "slap",
  description: "Slap someone playfully",
  run: async (client, message) => {
    const user = message.mentions.users.first();
    if (!user) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Mention Missing!")
            .setDescription("Please mention someone to slap!\n\n**Usage:** `slap @user`")
        ]
      });
    }

    try {
      const res = await fetch("https://api.waifu.pics/sfw/slap");
      const data = await res.json();

      const embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle(`<a:slap:1394957191903051797> ${message.author.username} slapped ${user.username}!`)
        .setImage(data.url)
        .setFooter({ text: "Ouch! That hurt. | waifu.pics" })
        .setTimestamp();

      message.channel.send({ embeds: [embed] });
    } catch (err) {
      console.error("Slap Error:", err);
      message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#040404")
            .setTitle("<a:warning2:1394334405174235258> Error!")
            .setDescription("Couldn't fetch slap reaction. Try again later.")
        ]
      });
    }
  },
};