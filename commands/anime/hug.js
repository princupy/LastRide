const { EmbedBuilder } = require("discord.js");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "hug",
  description: "Send a cute hug gif to someone",

  run: async (client, message, args) => {
    const user = message.mentions.users.first();

    if (!user) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#060606")
            .setTitle("<a:error:1393836926234132493> Missing Mention!")
            .setDescription("Please mention a user to hug.\n\n**Usage:** `hug @user`")
            .setFooter({ text: "Hug Command | waifu.pics" })
        ]
      });
    }

    try {
      const res = await fetch("https://api.waifu.pics/sfw/hug");
      const data = await res.json();

      const embed = new EmbedBuilder()
        .setTitle(`<a:HUGGIES:1394953585376100492> ${message.author.username} gave a warm hug to ${user.username}!`)
        .setImage(data.url)
        .setColor("#030303")
        .setDescription("That's so wholesome <:heart:1394954446139555841>")
        .setFooter({ text: "Powered by waifu.pics API" })
        .setTimestamp();

      message.channel.send({ embeds: [embed] });
    } catch (err) {
      console.error("<a:error:1393836926234132493> Hug API Error:", err);
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:warning2:1394334405174235258> Error!")
            .setDescription("Couldn't fetch a hug right now. Try again later.")
        ]
      });
    }
  },
};
