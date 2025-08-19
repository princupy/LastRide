const { EmbedBuilder, ActivityType } = require("discord.js");
const { isOwner } = require("../../utils/isOwner");

module.exports = {
  name: "setactivity",
  description: "Set the bot's activity status (playing, watching, listening, etc.)",
  usage: "setactivity <type> <activity text>",
  category: "owner",
  run: async (client, message, args) => {
    // Only allow the bot owner
    if (!isOwner(client, message.author.id)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Only the **Bot Owner** can use this command.")
        ]
      });
    }

    // Extract type and text
    const type = args[0]?.toLowerCase();
    const text = args.slice(1).join(" ");

    // Valid types mapped to Discord ActivityType
    const types = {
      playing: ActivityType.Playing,
      watching: ActivityType.Watching,
      listening: ActivityType.Listening,
      competing: ActivityType.Competing,
      streaming: ActivityType.Streaming
    };

    // Invalid usage
    if (!type || !text || !types[type]) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription(
              "<a:warning2:1394334405174235258> **Usage:** `setactivity <playing|watching|listening|competing|streaming> <text>`"
            )
        ]
      });
    }

    try {
      // Set presence activity
      await client.user.setActivity(text, { type: types[type] });

      // Feedback
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<:success:1393836747653386362> Activity Updated")
            .setDescription(`Bot activity set to **${type} ${text}**.`)
            .setTimestamp()
            .setFooter({
              text: `Action by: ${message.author.tag}`,
              iconURL: message.author.displayAvatarURL({ dynamic: true }),
            })
        ]
      });
    } catch (error) {
      console.error("Activity Error:", error);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#ff0000")
            .setTitle("<a:error:1393836926234132493> Failed to Set Activity")
            .setDescription(`An error occurred while setting activity.`)
        ]
      });
    }
  }
};
