const { EmbedBuilder } = require("discord.js");
const { isOwner } = require("../../utils/isOwner"); // ✅ import helper

module.exports = {
  name: "dm",
  description: "Send a custom DM to any user (Owner only)",
  category: "owner",
  usage: "dm <userID> <message>",
  
  run: async (client, message, args) => {
    // ✅ Check multiple owners
    if (!isOwner(client, message.author.id)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Only the **Bot Owner(s)** can use this command.")
        ]
      });
    }

    const userID = args[0];
    const customMessage = args.slice(1).join(" ");

    if (!userID || !customMessage) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("**Usage:** `dm <userID> <message>`\nExample: `dm 1234567890 Join our server now! 🎉`")
        ]
      });
    }

    try {
      const user = await client.users.fetch(userID, { force: true });

      const embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<a:users:1394414897399332997> You’ve Got a New Message!")
        .setDescription(customMessage)
        .setFooter({ text: `Sent by ${client.user.username}`, iconURL: client.user.displayAvatarURL() })
        .setTimestamp();

      await user.send({ embeds: [embed] });

      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription(`<:success:1393836747653386362> Successfully sent a message to <@${userID}>.`)
        ]
      });

    } catch (err) {
      if (err.code === 50007) {
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setTitle("<a:error:1393836926234132493> DM Failed")
              .setDescription(`Unable to send DM to \`${userID}\`. The user might have DMs disabled or no mutual server.`)
          ]
        });
      }

      console.error(`<a:error:1393836926234132493> DM Error (userID: ${userID}):`, err);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> DM Error")
            .setDescription(`Something went wrong while sending the DM.`)
        ]
      });
    }
  }
};
