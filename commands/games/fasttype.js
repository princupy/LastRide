const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require("discord.js");
const fs = require("fs");
const path = require("path");

module.exports = {
  name: "fasttype",
  aliases: ["ft", "type"],
  category: "games",
  description: "Type the given word as fast as possible with difficulty levels!",
  usage: "fasttype",
  cooldown: 5,

  run: async (client, message) => {
    // Load word data
    const filePath = path.join(__dirname, "../../data/fasttype_words.json");
    const wordData = JSON.parse(fs.readFileSync(filePath, "utf-8"));

    const difficultyEmbed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle("<a:FH_BlackDot:1394314616535781376> Select Difficulty")
      .setDescription("Choose your typing challenge:\n\n<:easy:1396044289628311623> **Easy** - Short, basic words\n<:MediumDemon:1396044433710907433> **Medium** - Moderate words\n<:Harder:1396044612392714352> **Hard** - Long, tricky words")
      .setFooter({ text: "You have 20 seconds to select." });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("easy").setLabel("Easy").setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId("medium").setLabel("Medium").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("hard").setLabel("Hard").setStyle(ButtonStyle.Danger)
    );

    const msg = await message.channel.send({
      embeds: [difficultyEmbed],
      components: [row]
    });

    const filter = (i) => i.user.id === message.author.id;
    const collector = msg.createMessageComponentCollector({ filter, time: 20000, max: 1 });

    collector.on("collect", async (interaction) => {
      await interaction.deferUpdate();

      const level = interaction.customId;
      const words = wordData[level];
      const randomWord = words[Math.floor(Math.random() * words.length)];
      const startTime = Date.now();

      const wordEmbed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<a:FH_BlackDot:1394314616535781376> Fast Type Challenge")
        .setDescription(`Difficulty: **${level.toUpperCase()}**\nType the following word:\n\n\`\`\`${randomWord}\`\`\``)
        .setFooter({ text: "You have 15 seconds!" });

      await msg.edit({ embeds: [wordEmbed], components: [] });

      const responseFilter = (m) =>
        m.author.id === message.author.id &&
        m.content.toLowerCase() === randomWord.toLowerCase();

      const responseCollector = message.channel.createMessageCollector({
        filter: responseFilter,
        time: 15000,
        max: 1
      });

      responseCollector.on("collect", async (m) => {
        const endTime = Date.now();
        const timeTaken = ((endTime - startTime) / 1000).toFixed(2);

        const successEmbed = new EmbedBuilder()
          .setColor("#000000")
          .setTitle("<:success:1393836747653386362> Correct!")
          .setDescription(`You typed it in **${timeTaken} seconds**!\n\nWord: \`${randomWord}\``);

        await message.channel.send({ embeds: [successEmbed] });
      });

      responseCollector.on("end", async (collected) => {
        if (collected.size === 0) {
          const failEmbed = new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:timeout:1394341891385856080> Time's Up!")
            .setDescription(`You didn’t type the word in time.\nWord was: \`${randomWord}\``);
          await message.channel.send({ embeds: [failEmbed] });
        }
      });
    });

    collector.on("end", async (collected) => {
      if (collected.size === 0) {
        const timeoutEmbed = new EmbedBuilder()
          .setColor("#000000")
          .setTitle("<a:timeout:1394341891385856080> Timeout")
          .setDescription("You didn’t select any difficulty in time.");

        await msg.edit({ embeds: [timeoutEmbed], components: [] });
      }
    });
  }
};
