const { EmbedBuilder } = require("discord.js");

// List of user IDs who will always be shown as straight
const straightList = [
  "1197535485216702595"  // Example ID 1
];

module.exports = {
  name: "howgay",
  category: "fun",
  aliases: ["gayrate", "gay"],
  description: "Check how gay someone is!",
  usage: "howgay [@user]",
  run: async (client, message, args) => {
    try {
      const target = message.mentions.users.first() || message.author;

      // Check if the user is in the straight list
      if (straightList.includes(target.id)) {
        const embed = new EmbedBuilder()
          .setTitle("💯 Straight Detector")
          .setDescription(`**${target.username}** is **0% gay!**\n\nThis one is built different 😎🔥`)
          .setColor("#00FF00")
          .setThumbnail(target.displayAvatarURL({ dynamic: true }))
          .setFooter({ 
            text: `Requested by ${message.author.username}`, 
            iconURL: message.author.displayAvatarURL({ dynamic: true }) 
          })
          .setTimestamp();
        
        return message.reply({ embeds: [embed] });
      }

      // If not in the straight list, do the normal random % gay
      const gayRate = Math.floor(Math.random() * 101);

      const embed = new EmbedBuilder()
        .setTitle("🏳️‍🌈 Gay Detector")
        .setDescription(`**${target.username}** is **${gayRate}% gay!** 🌈`)
        .setColor("#000000")
        .setThumbnail(target.displayAvatarURL({ dynamic: true }))
        .setFooter({ 
          text: `Requested by ${message.author.username}`, 
          iconURL: message.author.displayAvatarURL({ dynamic: true }) 
        })
        .setTimestamp();

      message.reply({ embeds: [embed] });

    } catch (err) {
      console.error(`[HowGay Error]`, err);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Unexpected Error")
            .setDescription("Something went wrong while running the command.")
            .setTimestamp()
        ]
      });
    }
  }
};
