const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "setav",
  aliases: ["setavatar"],
  category: "owner",
  description: "<a:FH_BlackDot:1394314616535781376> Change the bot's avatar (owner only)",
  usage: "setav <imageURL>",

  run: async (client, message, args) => {
    if (message.author.id !== client.config.ownerID) {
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
            .setDescription("Please provide a valid image URL.\n\n**Usage:** `setav <imageURL>`")
        ]
      });
    }

    // Remove query string (Discord CDN stuff)
    const cleanURL = imageURL.split("?")[0];

    // Check allowed formats
    const validExtensions = [".png", ".jpg", ".jpeg", ".gif"];
    if (!validExtensions.some(ext => cleanURL.toLowerCase().endsWith(ext))) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Invalid File Type")
            .setDescription("Only `.png`, `.jpg`, `.jpeg`, or `.gif` images are supported.")
        ]
      });
    }

    try {
      // ✅ Just set the avatar directly — no axios
      await client.user.setAvatar(imageURL);

      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<:success:1393836747653386362> Avatar Updated!")
            .setDescription("Successfully updated the bot's avatar.")
            .setThumbnail(imageURL)
            .setTimestamp()
        ]
      });

    } catch (error) {
      console.error("Avatar Change Error:", error);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Failed to Update Avatar")
            .setDescription("Error while updating avatar. Maybe rate-limited or invalid image.")
        ]
      });
    }
  }
};
