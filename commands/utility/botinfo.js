const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const os = require("os");
const moment = require("moment");
const { default: prettyBytes } = require("pretty-bytes");

require("moment-duration-format");

module.exports = {
  name: "botinfo",
  aliases: ["bi", "status", "botstatus", "stats"],
  category: "Utility",
  description: "Show full bot status and developer info",
  usage: "botinfo",

  run: async (client, message) => {
    const uptime = moment.duration(client.uptime).format("D [days], H [hrs], m [mins], s [secs]");
    const botIcon = client.user.displayAvatarURL();

    const totalGuilds = client.guilds.cache.size;
    const totalUsers = client.guilds.cache.reduce((acc, g) => acc + g.memberCount, 0);
    const dbStatus = {
      0: "🔴 Disconnected",
      1: "🟢 Connected",
      2: "🟠 Connecting",
      3: "🟡 Disconnecting"
    };

    // 📊 Bot Stats Embed
    const statsEmbed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle("<a:bots:1394416104318832641> Bot Status")
      .setThumbnail(botIcon)
      .setImage("https://t4.ftcdn.net/jpg/08/50/30/01/360_F_850300178_2R0d9z8EiG6hN8Yj5QaBEYJAEVFflJly.jpg")
      .addFields(
        { name: "<a:Wifi:1394320638092513462> Ping", value: `${client.ws.ping}ms`, inline: true },
        { name: "<a:timeout:1394341891385856080> Uptime", value: uptime, inline: true },
        { name: "<:Memory:1394589118528229407> Memory", value: `${prettyBytes(process.memoryUsage().heapUsed)} / ${prettyBytes(process.memoryUsage().heapTotal)}`, inline: true },

        { name: "<:servers:1394542455340273674> Servers", value: totalGuilds.toLocaleString(), inline: true },
        { name: "<a:user:1394415167831281755> Users", value: totalUsers.toLocaleString(), inline: true },
        { name: "<:dates:1394415438020218950> Created", value: `<t:${Math.floor(client.user.createdTimestamp / 1000)}:F>`, inline: true },

        { name: "<:node:1394589686152040459> Node.js", value: process.version, inline: true },
        { name: "<:windows:1394589866024632442> Platform", value: os.platform(), inline: true },
        { name: "<:database:1398026036360380526> DB Status", value: dbStatus[client.db?.readyState] || "❓ Unknown", inline: true },

        { name: "<:CPU:1398025735377129644> CPU", value: `\`${os.cpus()[0].model}\``, inline: false },
        { name: "<:arch:1398025888964022532> Arch", value: os.arch(), inline: true }
      )
      .setFooter({ text: `Page 1 • Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    // 👨‍💻 Developer Info Embed
    const devEmbed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle("<:Devloper:1394590071298195477> Developer Information")
      .setThumbnail(botIcon)
      .setImage("https://t4.ftcdn.net/jpg/08/50/30/01/360_F_850300178_2R0d9z8EiG6hN8Yj5QaBEYJAEVFflJly.jpg")
      .addFields(
        { name: "<a:Devloper:1394590255222489149> Developer", value: "[Prince](https://www.instagram.com/prince_here8388/)", inline: true },
        { name: "<:bot_owner2:1394590415973519424> Owner(s)", value: "1352942952686682175", inline: true },
        { name: "<:project_topia:1394590630994251839> Project", value: "T H Ξ L Λ S T R I D Ξ", inline: false },
        { name: "<:Github:1394590756228038708> GitHub", value: "[View Source](https://github.com/princupy)", inline: false },
        { name: "<:support_server:1394590861408338005> Support", value: "[Join Server](https://discord.gg/thelastride)", inline: false }
      )
      .setFooter({ text: `Page 2 • Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    const pages = [statsEmbed, devEmbed];
    let page = 0;

    const backButton = new ButtonBuilder().setCustomId("back").setLabel("⬅ Back").setStyle(ButtonStyle.Secondary);
    const nextButton = new ButtonBuilder().setCustomId("next").setLabel("Next ➡").setStyle(ButtonStyle.Secondary);
    const row = new ActionRowBuilder().addComponents(backButton, nextButton);

    const msg = await message.channel.send({ embeds: [pages[page]], components: [row] });

    const collector = msg.createMessageComponentCollector({
      filter: (interaction) => interaction.user.id === message.author.id,
      time: 60000,
    });

    collector.on("collect", async (interaction) => {
      if (interaction.customId === "next") page = (page + 1) % pages.length;
      else if (interaction.customId === "back") page = (page - 1 + pages.length) % pages.length;

      await interaction.update({ embeds: [pages[page]], components: [row] });
    });

    collector.on("end", () => {
      msg.edit({ components: [] }).catch(() => {});
    });
  },
};
