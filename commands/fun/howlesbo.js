const { EmbedBuilder } = require("discord.js");

// User IDs jo bypass/savage reply trigger karenge
const straightList = [
  "123456789012345678"  // Example User ID 
];

module.exports = {
  name: "howlesbo",
  category: "fun",
  aliases: ["lesborate", "lesbo"],
  description: "Check how lesbian someone is!",
  usage: "howlesbo [@user]",
  run: async (client, message, args) => {
    try {
      const target = message.mentions.users.first() || message.author;

      // Agar user straightList me hai toh special savage reply de
      if (straightList.includes(target.id)) {
        const embed = new EmbedBuilder()
          .setTitle("🚫 Lesbo Detector")
          .setDescription(`**${target.username}** is **NOT lesbian**, she's **straight af** 😎🔥`)
          .setColor("#FF69B4")
          .setThumbnail(target.displayAvatarURL({ dynamic: true }))
          .setFooter({ 
            text: `Requested by ${message.author.username}`, 
            iconURL: message.author.displayAvatarURL({ dynamic: true }) 
          })
          .setTimestamp();

        return message.reply({ embeds: [embed] });
      }

      // Random percentage generator
      const lesboRate = Math.floor(Math.random() * 101);

      const embed = new EmbedBuilder()
        .setTitle("🏳️‍🌈 Lesbo Detector")
        .setDescription(`**${target.username}** is **${lesboRate}% lesbian!** <:Ls_Lesbo:1403817637674225736>`)
        .setColor("#FF69B4")
        .setThumbnail(target.displayAvatarURL({ dynamic: true }))
        .setFooter({ 
          text: `Requested by ${message.author.username}`, 
          iconURL: message.author.displayAvatarURL({ dynamic: true }) 
        })
        .setTimestamp();

      message.reply({ embeds: [embed] });
    } catch (err) {
      console.error(`[HowLesbo Error]`, err);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#FF69B4")
            .setTitle("<a:error:1393836926234132493> Unexpected Error")
            .setDescription("Something went wrong while running the command.")
            .setTimestamp()
        ]
      });
    }
  }
};
