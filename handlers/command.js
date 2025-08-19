const fs = require("fs");
const path = require("path");

module.exports = (client) => {
  const commandsPath = path.join(__dirname, "..", "commands");

  const loadCommands = (dir) => {
    const files = fs.readdirSync(dir);

    for (const file of files) {
      const filePath = path.join(dir, file);

      if (fs.statSync(filePath).isDirectory()) {
        loadCommands(filePath); // Recursively load subfolders
      } else if (file.endsWith(".js")) {
        const command = require(filePath);
        if (!command.name || typeof command.run !== "function") continue;

        client.commands.set(command.name, command);
        console.log(`✅ Loaded command: ${command.name}`);

        if (command.aliases && Array.isArray(command.aliases)) {
          command.aliases.forEach((alias) => client.aliases.set(alias, command.name));
        }
      }
    }
  };

  loadCommands(commandsPath); // Start loading from root
};
