const { EmbedBuilder, AttachmentBuilder } = require("discord.js");
const MessageCount = require("../../models/MessageCount");
const { ChartJSNodeCanvas } = require("chartjs-node-canvas");
const fs = require("fs");
const path = require("path");

module.exports = {
  name: "msggraph",
  description: "Shows a message activity graph for the user.",
  aliases: ["messagegraph"],
  category: "messages",

  run: async (client, message, args) => {
    const user = message.mentions.users.first() || message.author;

    // Step 1: Ensure temp directory exists
    const tempDir = path.join(__dirname, "../../temp");
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir);
    }

    // Step 2: Fetch message data
    const msgData = await MessageCount.findOne({
      userID: user.id,
      guildID: message.guild.id,
    });

    if (!msgData || !msgData.dailyHistory || Object.keys(msgData.dailyHistory).length === 0) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription(`<a:warning2:1394334405174235258> No message history found for ${user.username}.`)
        ]
      });
    }

    const history = msgData.dailyHistory;

    const sortedDates = Object.keys(history).sort(); // sort by date ascending
    const messageCounts = sortedDates.map(date => history[date]);

    // Step 3: Setup ChartJS
    const width = 800;
    const height = 400;
    const chartCanvas = new ChartJSNodeCanvas({ width, height });

    const chartConfig = {
      type: "line",
      data: {
        labels: sortedDates,
        datasets: [{
          label: "Daily Messages",
          data: messageCounts,
          borderColor: "#00FF88",
          backgroundColor: "rgba(0, 255, 136, 0.2)",
          borderWidth: 2,
          fill: true,
        }],
      },
      options: {
        responsive: false,
        plugins: {
          legend: { display: false },
          title: {
            display: true,
            text: `${user.username}'s Message Activity`,
            color: "#ffffff",
            font: {
              size: 20,
            },
          },
        },
        scales: {
          x: {
            ticks: {
              color: "#ffffff"
            },
            grid: {
              color: "#444"
            }
          },
          y: {
            ticks: {
              color: "#ffffff"
            },
            grid: {
              color: "#444"
            }
          }
        }
      },
    };

    const buffer = await chartCanvas.renderToBuffer(chartConfig);

    // Step 4: Save image temporarily
    const filePath = path.join(tempDir, `msggraph-${user.id}.png`);
    fs.writeFileSync(filePath, buffer);

    // Step 5: Send embed with graph
    const attachment = new AttachmentBuilder(filePath, {
      name: `msggraph-${user.id}.png`,
    });

    const embed = new EmbedBuilder()
      .setColor("#00ff80")
      .setTitle(`<:status:1394610834914938920> Message Graph for ${user.username}`)
      .setImage(`attachment://msggraph-${user.id}.png`)
      .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    await message.channel.send({ embeds: [embed], files: [attachment] });

    // Optional: Delete file after sending
    setTimeout(() => {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }, 10000); // delete after 10 seconds
  }
};
