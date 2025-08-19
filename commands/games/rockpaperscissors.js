const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder
} = require("discord.js");

module.exports = {
  name: "rps",
  aliases: ["rockpaperscissors", "rps"],
  category: "games",
  description: "Play Rock Paper Scissors with another user!",
  usage: "rps @opponent",
  cooldown: 5,

  run: async (client, message) => {
    const opponent = message.mentions.users.first();
    const challenger = message.author;

    if (!opponent || opponent.bot || opponent.id === challenger.id) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Please mention a valid user to challenge in **Rock Paper Scissors**.")
        ]
      });
    }

    // Step 1: Challenge confirmation
    const confirmEmbed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle("<a:FH_BlackDot:1394314616535781376> Rock Paper Scissors Challenge")
      .setDescription(`<@${opponent.id}>, you've been challenged by <@${challenger.id}>!\nDo you accept?`);

    const confirmRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("rps_accept").setLabel("✅ Accept").setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId("rps_decline").setLabel("❌ Decline").setStyle(ButtonStyle.Danger)
    );

    const confirmMsg = await message.channel.send({
      content: `<@${opponent.id}>`,
      embeds: [confirmEmbed],
      components: [confirmRow]
    });

    const confirmCollector = confirmMsg.createMessageComponentCollector({
      time: 15000,
      filter: (btn) => btn.user.id === opponent.id
    });

    confirmCollector.on("collect", async (i) => {
      if (i.customId === "rps_decline") {
        await i.update({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setDescription("❌ Challenge declined.")
          ],
          components: []
        });
        return confirmCollector.stop();
      }

      if (i.customId === "rps_accept") {
        await i.update({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setDescription("✅ Challenge accepted! Starting the game...")
          ],
          components: []
        });
        confirmCollector.stop();
        startRPSGame();
      }
    });

    confirmCollector.on("end", (_, reason) => {
      if (reason === "time") {
        confirmMsg.edit({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setDescription("⌛ Challenge timed out.")
          ],
          components: []
        });
      }
    });

    // Step 2: Start game
    async function startRPSGame() {
      const rpsChoices = {
        rock: "🪨",
        paper: "📄",
        scissors: "✂️"
      };

      const rpsRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("rock").setLabel("🪨 Rock").setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId("paper").setLabel("📄 Paper").setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId("scissors").setLabel("✂️ Scissors").setStyle(ButtonStyle.Primary)
      );

      const gameEmbed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("🆚 Rock Paper Scissors")
        .setDescription(`Both <@${challenger.id}> and <@${opponent.id}> choose your move below:`);

      const gameMsg = await message.channel.send({
        embeds: [gameEmbed],
        components: [rpsRow]
      });

      const playerChoices = new Map();

      const gameCollector = gameMsg.createMessageComponentCollector({
        time: 30000,
        filter: (btn) => [challenger.id, opponent.id].includes(btn.user.id)
      });

      gameCollector.on("collect", async (i) => {
        if (playerChoices.has(i.user.id)) {
          return i.reply({
            embeds: [
              new EmbedBuilder()
                .setColor("#000000")
                .setDescription("❗ You've already made your choice.")
            ],
            flags: 64
          });
        }

        playerChoices.set(i.user.id, i.customId);
        await i.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setDescription(`✅ You chose **${i.customId.toUpperCase()}** ${rpsChoices[i.customId]}`)
          ],
          flags: 64
        });

        if (playerChoices.size === 2) {
          gameCollector.stop();
        }
      });

      gameCollector.on("end", async () => {
        if (playerChoices.size < 2) {
          return gameMsg.edit({
            embeds: [
              new EmbedBuilder()
                .setColor("#000000")
                .setDescription("⌛ Game ended due to inactivity.")
            ],
            components: []
          });
        }

        const p1Choice = playerChoices.get(challenger.id);
        const p2Choice = playerChoices.get(opponent.id);

        const result = determineWinner(p1Choice, p2Choice);

        const resultEmbed = new EmbedBuilder()
          .setColor("#000000")
          .setTitle("🏁 Rock Paper Scissors Result")
          .setDescription(
            `**<@${challenger.id}>** chose: ${rpsChoices[p1Choice]}\n**<@${opponent.id}>** chose: ${rpsChoices[p2Choice]}\n\n${result}`
          );

        await gameMsg.edit({
          embeds: [resultEmbed],
          components: []
        });
      });
    }

    function determineWinner(p1, p2) {
      if (p1 === p2) return "🤝 It's a **draw**!";

      const winMap = {
        rock: "scissors",
        paper: "rock",
        scissors: "paper"
      };

      return winMap[p1] === p2
        ? `🎉 <@${message.author.id}> **wins**!`
        : `🎉 <@${opponent.id}> **wins**!`;
    }
  }
};
