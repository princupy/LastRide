const { EmbedBuilder, AttachmentBuilder } = require("discord.js");
const { ChartJSNodeCanvas } = require("chartjs-node-canvas");

module.exports = {
  name: "membercount",
  aliases: ["members", "mc"],
  description: "Shows detailed member statistics of the server with a compact pie chart",

  run: async (client, message) => {
    try {
      const { guild } = message;

      // Refresh member data
      await guild.members.fetch();

      const totalMembers = guild.memberCount;
      const humans = guild.members.cache.filter(m => !m.user.bot).size;
      const bots = guild.members.cache.filter(m => m.user.bot).size;

      const online = guild.members.cache.filter(m => m.presence?.status === "online").size;
      const idle = guild.members.cache.filter(m => m.presence?.status === "idle").size;
      const dnd = guild.members.cache.filter(m => m.presence?.status === "dnd").size;
      const offline = totalMembers - (online + idle + dnd);

      // 📊 Smaller Chart.js setup for mobile view
      const chartCanvas = new ChartJSNodeCanvas({ width: 200, height: 200 });
      const configuration = {
        type: 'pie',
        data: {
          labels: ['Online', 'Idle', 'DND', 'Offline'],
          datasets: [{
            data: [online, idle, dnd, offline],
            backgroundColor: [
              '#43b581', // Online
              '#faa61a', // Idle
              '#f04747', // DND
              '#747f8d'  // Offline
            ]
          }]
        },
        options: {
          plugins: {
            legend: {
              labels: { color: 'white' }
            },
            title: {
              display: false
            }
          }
        }
      };

      const imageBuffer = await chartCanvas.renderToBuffer(configuration);
      const attachment = new AttachmentBuilder(imageBuffer, { name: 'member_chart.png' });

      const embed = new EmbedBuilder()
        .setColor("#050506")
        .setTitle("<:status:1394610834914938920> Server Member Stats")
        .setThumbnail(guild.iconURL({ dynamic: true }))
        .addFields(
          { name: "<a:user:1394415167831281755> Total", value: `\`${totalMembers}\``, inline: true },
          { name: "<:human:1394416288109035742> Humans", value: `\`${humans}\``, inline: true },
          { name: "<a:bots:1394416104318832641> Bots", value: `\`${bots}\``, inline: true },
          { name: "<a:Online:1394585752150478950> Online", value: `\`${online}\``, inline: true },
          { name: "<:idle:1394611190478409868> Idle", value: `\`${idle}\``, inline: true },
          { name: "<:dnd:1394611306132144188> DND", value: `\`${dnd}\``, inline: true },
          { name: "<:offline:1394611411539460128> Offline", value: `\`${offline}\``, inline: true }
        )
        .setImage("attachment://member_chart.png")
        .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
        .setTimestamp();

      await message.channel.send({ embeds: [embed], files: [attachment] });

    } catch (error) {
      console.error("Error fetching member stats:", error);
      message.channel.send("⚠️ Could not fetch member statistics. Please try again later.");
    }
  }
};
