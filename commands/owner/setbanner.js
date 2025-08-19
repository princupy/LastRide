const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "setbanner",
  aliases: ["setbotbanner"],
  category: "owner",
  description: "<a:FH_BlackDot:1394314616535781376> Change the bot's banner (owner only)",
  usage: "setbanner <imageURL>",

  run: async (client, message, args) => {
    if (message.author.id !== client.config.ownerID && message.author.id !== process.env.OWNER_ID) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Only the **Bot Owner** can use this command.")
        ]
      });
    }

    const imageURL = args[0];
    if (!imageURL) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:warning2:1394334405174235258> No Image Provided")
            .setDescription("Please provide a valid image URL.\n\n**Usage:** `setbanner <imageURL>`")
        ]
      });
    }

    const cleanURL = imageURL.split("?")[0];
    const validExtensions = [".png", ".jpg", ".jpeg"];
    if (!validExtensions.some(ext => cleanURL.toLowerCase().endsWith(ext))) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Invalid File Type")
            .setDescription("Only `.png`, `.jpg`, `.jpeg` images are supported for banners.")
        ]
      });
    }

    try {
      await client.user.setBanner(imageURL);

      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<:success:1393836747653386362> Banner Updated!")
            .setDescription("Successfully updated the bot's banner.")
            .setImage(imageURL)
            .setTimestamp()
        ]
      });

    } catch (error) {
      console.error("Banner Change Error:", error);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Failed to Update Banner")
            .setDescription("Error while updating banner. Maybe rate-limited, invalid image, or bot needs **Nitro boost level** to display banner.")
        ]
      });
    }
  }
};
