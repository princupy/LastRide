const { EmbedBuilder } = require("discord.js");

// Apne special user IDs yahan daal
const specialUsers = ["1197535485216702595", "987654321098765432"]; 

module.exports = {
  name: "loyalty",
  category: "fun",
  aliases: ["loyal", "trust"],
  description: "Check how loyal someone is!",
  usage: "loyalty [@user]",
  run: async (client, message, args) => {
    try {
      const target = message.mentions.users.first() || message.author;

      // Agar user ID special list me hai toh custom savage message
      if (specialUsers.includes(target.id)) {
        const embed = new EmbedBuilder()
          .setTitle("💍 Loyalty Test")
          .setDescription(`**${target.username}** is 100% loyal <:emoji_1739510076304:1339827112605122671>`)
          .setColor("#000000")
          .setThumbnail(target.displayAvatarURL({ dynamic: true }))
          .setFooter({ 
            text: `Requested by ${message.author.username}`, 
            iconURL: message.author.displayAvatarURL({ dynamic: true }) 
          })
          .setTimestamp();

        return message.reply({ embeds: [embed] });
      }

      // Normal random loyalty percentage
      const loyaltyRate = Math.floor(Math.random() * 101);

      const embed = new EmbedBuilder()
        .setTitle("💍 Loyalty Test")
        .setDescription(`**${target.username}** is **${loyaltyRate}% loyal** <:obito_kalija:1321456218740494388>`)
        .setColor("#000000")
        .setThumbnail(target.displayAvatarURL({ dynamic: true }))
        .setFooter({ 
          text: `Requested by ${message.author.username}`, 
          iconURL: message.author.displayAvatarURL({ dynamic: true }) 
        })
        .setTimestamp();

      message.reply({ embeds: [embed] });

    } catch (err) {
      console.error(`[Loyalty Command Error]`, err);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#FF0000")
            .setTitle("❌ Unexpected Error")
            .setDescription("Something went wrong while running the loyalty command.")
            .setTimestamp()
        ]
      });
    }
  }
};
