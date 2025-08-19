const { Client, GatewayIntentBits, Collection, Partials, EmbedBuilder, PermissionsBitField } = require("discord.js");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const config = require("./config/config");
const logger = require("./utils/logger");

dotenv.config();

const { token, mongoURI } = config;

// 🧪 Debug Mongo URI
console.log("🧪 Mongo URI:", mongoURI);

// ✅ Bot client setup
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildPresences,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction],
});

// ✅ Collections
client.commands = new Collection();
client.aliases = new Collection();
client.cooldowns = new Collection();
client.emojis = require("./emojis/emojis.json");
client.config = config;
client.afkMap = new Map();
client.roleKeywordCache = new Map(); // Map<guildID, Map<keyword, roleID>>

// 🆕 Owner Cache import
const { loadCache: loadOwnerCache } = require("./utils/isOwner");

// ✅ MongoDB Connection
mongoose.connect(mongoURI);

mongoose.connection.on("connected", async () => {
  console.log("✅ MongoDB Connected Successfully");
  client.db = mongoose.connection; // ✅ for status command use

  // 🔁 Load extra owners into memory
  try {
    await loadOwnerCache(client);
    console.log(`👑 Owners loaded: ${[...client.ownerCache].join(", ")}`);
  } catch (e) {
    console.error("Owner cache load failed:", e);
  }
});

mongoose.connection.on("error", (err) => {
  console.error("❌ MongoDB Connection Error:", err);
  process.exit(1);
});

// ✅ Load command & event handlers
["command", "event"].forEach(handler => {
  require(`./handlers/${handler}`)(client);
});

// 🆕 Load Role Shortcut Event (For keyword role system)
require("./events/roleShortcuts")(client);

// 📂 Guild log file
const dataFile = path.join(__dirname, "data/guildLog.json");

function loadData() {
  if (!fs.existsSync(dataFile)) return {};
  return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

// 🟢 Bot join event
client.on("guildCreate", async guild => {
  const data = loadData();
  if (!data.logChannelId) return;

  const logChannel = await client.channels.fetch(data.logChannelId).catch(() => null);
  if (!logChannel) return;

  let invite;
  try {
    const textCh = guild.channels.cache.find(
      ch => ch.type === 0 &&
      ch.permissionsFor(guild.members.me).has(PermissionsBitField.Flags.CreateInstantInvite)
    );
    invite = textCh ? await textCh.createInvite({ maxAge: 0, maxUses: 0 }) : null;
  } catch {
    invite = null;
  }

  const owner = await guild.fetchOwner().catch(() => null);

  const embed = new EmbedBuilder()
    .setColor("#000000")
    .setTitle("<:add:1405822357280391198> Bot Added to a Server")
    .addFields(
      { name: "Server Name", value: guild.name, inline: true },
      { name: "Server ID", value: guild.id, inline: true },
      { name: "Members", value: `${guild.memberCount}`, inline: true },
      { name: "Owner", value: owner ? `${owner.user.tag} (${owner.id})` : "Unknown", inline: false },
      { name: "Invite Link", value: invite?.url || "❌ Could not create invite", inline: false },
      { name: "Total Servers", value: `${client.guilds.cache.size}`, inline: true }
    )
    .setThumbnail(guild.iconURL({ dynamic: true }))
    .setTimestamp();

  await logChannel.send({ embeds: [embed] });
});

// 🔴 Bot leave event
client.on("guildDelete", async guild => {
  const data = loadData();
  if (!data.logChannelId) return;

  const logChannel = await client.channels.fetch(data.logChannelId).catch(() => null);
  if (!logChannel) return;

  const embed = new EmbedBuilder()
    .setColor("#000000")
    .setTitle("<:removered:1405822603074994257> Bot Removed from a Server")
    .addFields(
      { name: "Server Name", value: guild.name || "Unknown", inline: true },
      { name: "Server ID", value: guild.id, inline: true },
      { name: "Members", value: `${guild.memberCount || "Unknown"}`, inline: true },
      { name: "Total Servers", value: `${client.guilds.cache.size}`, inline: true }
    )
    .setThumbnail(guild.iconURL({ dynamic: true }))
    .setTimestamp();

  await logChannel.send({ embeds: [embed] });
});

// ✅ Global error handlers
process.on("unhandledRejection", (err) => {
  console.error("🧨 Unhandled Rejection:", err);
});

process.on("uncaughtException", (err) => {
  console.error("🧨 Uncaught Exception:", err);
});

// ✅ Bot Login
client.login(token).catch(console.error);