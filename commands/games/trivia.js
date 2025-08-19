const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const db = require("../../database/triviaPoints.db.js");

module.exports = {
  name: "trivia",
  aliases: ["quiz"],
  category: "games",
  description: "Play a trivia quiz question!",
  usage: "trivia",
  cooldown: 10,

  run: async (client, message) => {
    const res = await fetch("https://opentdb.com/api.php?amount=1&type=multiple");
    const data = await res.json();
    const question = data.results[0];

    const decode = (str) => str.replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, '&');

    const answers = [...question.incorrect_answers.map(decode), decode(question.correct_answer)];
    const shuffled = answers.sort(() => Math.random() - 0.5);

    const correctIndex = shuffled.indexOf(decode(question.correct_answer));

    const options = ["A", "B", "C", "D"];
    const buttons = shuffled.map((choice, i) =>
      new ButtonBuilder()
        .setCustomId(`${i}`)
        .setLabel(`${options[i]}. ${choice}`)
        .setStyle(ButtonStyle.Secondary)
    );

    const row = new ActionRowBuilder().addComponents(buttons);

    const embed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle("<a:FH_BlackDot:1394314616535781376> Trivia Time!")
      .setDescription(`**Category:** ${question.category}\n**Difficulty:** ${question.difficulty.toUpperCase()}\n\n**${decode(question.question)}**`)
      .setFooter({ text: "You have 20 seconds to answer!" });

    const quizMsg = await message.channel.send({ embeds: [embed], components: [row] });

    const collector = quizMsg.createMessageComponentCollector({
      filter: (i) => i.user.id === message.author.id,
      time: 20000,
      max: 1
    });

    collector.on("collect", async (i) => {
      const selected = parseInt(i.customId);
      const isCorrect = selected === correctIndex;

      let resultMsg = "";
      if (isCorrect) {
        resultMsg = `<:success:1393836747653386362> Correct! +1 point awarded.`;

        // Add point
        const user = db.prepare("SELECT * FROM trivia_points WHERE userID = ?").get(message.author.id);
        if (user) {
          db.prepare("UPDATE trivia_points SET points = points + 1 WHERE userID = ?").run(message.author.id);
        } else {
          db.prepare("INSERT INTO trivia_points (userID, points) VALUES (?, 1)").run(message.author.id);
        }

      } else {
        resultMsg = `<a:cancel:1394402227833143407> Wrong! Correct answer was **${options[correctIndex]}. ${shuffled[correctIndex]}**`;
      }

      const resultEmbed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<a:FH_BlackDot:1394314616535781376> Trivia Result")
        .setDescription(resultMsg);

      await i.update({ embeds: [resultEmbed], components: [] });
    });

    collector.on("end", async (collected) => {
      if (!collected.size) {
        const timeoutEmbed = new EmbedBuilder()
          .setColor("#000000")
          .setTitle("<a:timeout:1394341891385856080> Trivia Timeout")
          .setDescription(`You didn’t answer in time! Correct answer was **${options[correctIndex]}. ${shuffled[correctIndex]}**`);

        await quizMsg.edit({ embeds: [timeoutEmbed], components: [] });
      }
    });
  }
};
