const {
  EmbedBuilder,
  PermissionFlagsBits
} = require("discord.js");

module.exports = {
  name: "steal",
  description: "Steal a custom emoji by replying or passing it directly",
  usage: "steal 😈 or reply and type steal",
  run: async (client, message, args) => {

    // ✅ Check admin permission
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#090a0a")
            .setDescription("<a:error:1393836926234132493> You need **Administrator** permission to use this command.")
        ]
      });
    }

    let emojiInput;

    // ✅ Case 1: Reply and type steal
    if (message.reference) {
      const repliedMsg = await message.channel.messages.fetch(message.reference.messageId).catch(() => null);
      if (repliedMsg) {
        const match = repliedMsg.content.match(/<a?:\w+:\d+>/g);
        if (match) {
          emojiInput = match[0];
        }
      }
    }

    // ✅ Case 2: steal <emoji>
    if (!emojiInput && args[0]) {
      emojiInput = args[0].match(/<a?:\w+:\d+>/g)?.[0];
    }

    if (!emojiInput) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#090909")
            .setDescription("<a:warning2:1394334405174235258> No custom emoji found.\nReply to a message containing an emoji or pass one directly.")
        ]
      });
    }

    const parsed = emojiInput.match(/<?(a)?:(\w+):(\d+)>?/);
    const [, animated, name, id] = parsed;
    const url = `https://cdn.discordapp.com/emojis/${id}.${animated ? "gif" : "png"}`;

    message.guild.emojis
      .create({ attachment: url, name })
      .then((em) => {
        message.channel.send({
          embeds: [
            new EmbedBuilder()
              .setColor("#020302")
              .setTitle("<:success:1393836747653386362> Emoji Stolen")
              .setDescription(`> Successfully added \`${em.name}\` to this server.`)
              .setThumbnail(url)
          ]
        });
      })
      .catch((err) => {
        console.error(err);
        message.channel.send({
          embeds: [
            new EmbedBuilder()
              .setColor("#030303")
              .setDescription("<a:error:1393836926234132493> Failed to steal emoji. Ensure I have **Manage Emojis** permission.")
          ]
        });
      });
  }
};
