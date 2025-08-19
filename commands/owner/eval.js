const { EmbedBuilder } = require("discord.js");
const util = require("util");

module.exports = {
  name: "eval",
  aliases: ["e"],
  description: "Evaluate JavaScript code (Owner only)",
  usage: "eval <code>",
  category: "owner",

  run: async (client, message, args) => {
    if (message.author.id !== client.config.ownerID) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Only the bot owner can use this command.")
        ]
      });
    }

    const code = args.join(" ");
    if (!code) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:warning2:1394334405174235258> Please provide some JavaScript code to evaluate.")
        ]
      });
    }

    try {
      // ✅ Define directly in scope
      const evalAsync = async () => {
        const client = message.client;
        const msg = message;
        const require = module.require;

        return await eval(code);
      };

      let evaled = await evalAsync();

      if (typeof evaled !== "string") {
        evaled = util.inspect(evaled, { depth: 1 });
      }

      if (evaled.length > 1024) evaled = evaled.slice(0, 1021) + "...";

      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:terminal:1395335642703069387> Eval Success")
            .addFields(
              { name: "📥 Input", value: `\`\`\`js\n${code}\n\`\`\`` },
              { name: "📤 Output", value: `\`\`\`js\n${evaled}\n\`\`\`` }
            )
            .setFooter({ text: `Executed by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
            .setTimestamp()
        ]
      });

    } catch (err) {
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Eval Error")
            .addFields(
              { name: "<a:FH_BlackDot:1394314616535781376> Input", value: `\`\`\`js\n${code}\n\`\`\`` },
              { name: "<a:warning2:1394334405174235258> Error", value: `\`\`\`js\n${err.message}\n\`\`\`` }
            )
            .setFooter({ text: `Executed by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
            .setTimestamp()
        ]
      });
    }
  }
};
