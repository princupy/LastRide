const { EmbedBuilder } = require("discord.js");
const fs = require("fs");
const path = require("path");
const { isOwner } = require("../../utils/isOwner");

module.exports = {
  name: "reload",
  category: "owner",
  description: "Reload any file in the bot without restarting (supports .js & .json).",
  usage: "reload <file_path_or_name>",
  aliases: ["rl"],

  run: async (client, message, args) => {
    if (!isOwner(client, message.author.id)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Only the **Bot Owner** can use this command.")
        ]
      });
    }

    const fileInput = args[0];
    if (!fileInput) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:warning2:1394334405174235258> File Missing")
            .setDescription("Please provide a file name or path.\n\n**Example:**\n`reload index.js`\n`reload utils/logger.js`\n`reload config/config.json`")
        ]
      });
    }

    // Allow reloading with or without extension
    let filePath = fileInput;
    if (!filePath.endsWith(".js") && !filePath.endsWith(".json")) {
      filePath += ".js";
    }

    // Try absolute & relative paths
    let resolvedPath = path.resolve(filePath);
    if (!fs.existsSync(resolvedPath)) {
      resolvedPath = path.join(process.cwd(), filePath);
    }

    if (!fs.existsSync(resolvedPath)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> File Not Found")
            .setDescription(`Could not find file: \`${filePath}\``)
        ]
      });
    }

    try {
      // Clear require cache
      delete require.cache[require.resolve(resolvedPath)];

      // If it's a JSON file, re-require and update if known
      if (resolvedPath.endsWith(".json")) {
        const jsonData = require(resolvedPath);

        // Auto-update known JSONs
        if (resolvedPath.includes("emojis")) {
          client.emojis = jsonData;
        }
        if (resolvedPath.includes("config")) {
          client.config = jsonData;
        }

        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setTitle("<:JSON:1405824803822370868> JSON Reloaded")
              .setDescription(`The JSON file \`${filePath}\` was successfully reloaded.`)
              .setFooter({ text: `Reloaded by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
              .setTimestamp()
          ]
        });
      }

      // If it's a command file
      const loadedFile = require(resolvedPath);
      if (loadedFile?.name) {
        // Remove old command
        client.commands.forEach((cmd, name) => {
          if (cmd.name === loadedFile.name) client.commands.delete(name);
        });
        // Set new command
        client.commands.set(loadedFile.name, loadedFile);

        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setTitle("<:reload:1405824632413618297> Command Reloaded")
              .setDescription(`The command file \`${filePath}\` was successfully reloaded.`)
              .setFooter({ text: `Reloaded by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
              .setTimestamp()
          ]
        });
      }

      // If it's a non-command JS file
      require(resolvedPath);

      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<:reload:1405824632413618297> File Reloaded")
            .setDescription(`The file \`${filePath}\` was successfully reloaded.`)
            .setFooter({ text: `Reloaded by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
            .setTimestamp()
        ]
      });

    } catch (err) {
      console.error(`[RELOAD ERROR]:`, err);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Reload Failed")
            .setDescription(`An error occurred while reloading \`${filePath}\`:\n\`\`\`js\n${err.message}\n\`\`\``)
        ]
      });
    }
  }
};
