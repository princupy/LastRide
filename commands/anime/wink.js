const { EmbedBuilder } = require("discord.js");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "wink",
  description: "Send a playful wink gif to someone",

  run: async (client, message, args) => {
    const user = message.mentions.users.first();

    if (!user) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Mention Missing!")
            .setDescription("Please mention someone to wink at.\n\n**Usage:** `wink @user`")
            .setFooter({ text: "Wink Command | waifu.pics" })
        ]
      });
    }

    try {
      const res = await fetch("https://api.waifu.pics/sfw/wink");
      const data = await res.json();

      const embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle(`<a:WinkWink:1394955383080222821> ${message.author.username} winked at ${user.username}`)
        .setImage(data.url)
        .setDescription("That was kinda flirty <:flirty:1394955548541190244>")
        .setFooter({ text: "Powered by waifu.pics API" })
        .setTimestamp();

      return message.channel.send({ embeds: [embed] });

    } catch (err) {
      console.error("<a:error:1393836926234132493> Wink API Error:", err);

      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:warning2:1394334405174235258> Error!")
            .setDescription("Couldn't fetch a wink right now. Please try again later.")
        ]
      });
    }
  },
};
