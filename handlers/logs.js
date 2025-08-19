const fs = require("fs");
const path = require("path");

module.exports = (client) => {
  const eventFiles = fs.readdirSync(path.join(__dirname, "../events/logging"));

  for (const file of eventFiles) {
    const event = require(`../events/logging/${file}`);
    if (!event.name || typeof event.execute !== "function") {
      console.warn(`❌ Invalid event in ${file}`);
      continue;
    }
    client.on(event.name, (...args) => event.execute(client, ...args));
  }
};
