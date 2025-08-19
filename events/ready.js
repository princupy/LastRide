const fs = require("fs");
const path = require("path");

module.exports = {
  name: "ready",
  once: true,
  async execute(client) {
    console.log(`[BOT ONLINE] Logged in as ${client.user.tag}`);

    // ✅ Check for restart flag
    const filePath = path.join(__dirname, "../../data/restart.json");
    if (fs.existsSync(filePath)) {
      try {
        const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
        const channel = await client.channels.fetch(data.channelID).catch(() => null);
        if (channel) {
          channel.send({
            content: `<a:success:1393836747653386362> Bot has successfully **restarted**! <@${data.userID}>`,
          });
        }
      } catch (e) {
        console.error("Failed to send restart confirmation:", e);
      }

      // Remove file after sending
      fs.unlinkSync(filePath);
    }
  },
};
