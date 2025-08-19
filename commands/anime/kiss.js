const { EmbedBuilder } = require("discord.js");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "kiss",
  description: "Send a kiss gif to someone",
  run: async (client, message) => {
    const user = message.mentions.users.first();
    if (!user) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Mention Missing!")
            .setDescription("Please mention someone to kiss!\n\n**Usage:** `kiss @user`")
        ]
      });
    }

    try {
      const res = await fetch("https://api.waifu.pics/sfw/kiss");
      const data = await res.json();

      const embed = new EmbedBuilder()
        .setColor("#080808")
        .setTitle(`<:BunnyWaifu:1394957594115702854> ${message.author.username} kissed ${user.username}!`)
        .setImage(data.url)
        .setFooter({ text: "A sweet moment | waifu.pics" })
        .setTimestamp();

      message.channel.send({ embeds: [embed] });
    } catch (err) {
      console.error("Kiss Error:", err);
      message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#010101")
            .setTitle("<a:warning2:1394334405174235258> Error!")
            .setDescription("Couldn't fetch kiss reaction. Try again later.")
        ]
      });
    }
  },
};