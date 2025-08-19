const { EmbedBuilder } = require("discord.js");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "kill",
  description: "Send a savage kill gif to someone",

  run: async (client, message, args) => {
    const user = message.mentions.users.first();

    if (!user) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#060606")
            .setTitle("<a:error:1393836926234132493> Missing Mention!")
            .setDescription("Please mention a user to kill.\n\n**Usage:** `kill @user`")
            .setFooter({ text: "Kill Command | waifu.pics" })
        ]
      });
    }

    try {
      const res = await fetch("https://api.waifu.pics/sfw/kill");
      const data = await res.json();

      const embed = new EmbedBuilder()
        .setTitle(`☠️ ${message.author.username} tried to kill ${user.username}!`)
        .setImage(data.url)
        .setColor("#000000")
        .setDescription("That's intense! ⚔️")
        .setFooter({ text: "Powered by waifu.pics API" })
        .setTimestamp();

      message.channel.send({ embeds: [embed] });
    } catch (err) {
      console.error("Kill API Error:", err);
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:warning2:1394334405174235258> Error!")
            .setDescription("Couldn't fetch a kill gif right now. Try again later.")
        ]
      });
    }
  },
};
