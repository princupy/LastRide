const fs = require("fs");
const path = require("path");

module.exports = (client) => {
  const eventsPath = path.join(__dirname, "..", "events");

  const loadEvents = (dir) => {
    const files = fs.readdirSync(dir);

    for (const file of files) {
      const filePath = path.join(dir, file);

      if (fs.statSync(filePath).isDirectory()) {
        loadEvents(filePath); // Recursively go into subfolders
      } else if (file.endsWith(".js")) {
        const event = require(filePath);
        if (!event.name || typeof event.execute !== "function") continue;

        if (event.once) {
          client.once(event.name, (...args) => event.execute(client, ...args));
        } else {
          client.on(event.name, (...args) => event.execute(client, ...args));
        }

        console.log(`✅ Loaded event: ${event.name} (${file})`);
      }
    }
  };

  loadEvents(eventsPath);
};
