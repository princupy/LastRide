const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder
} = require("discord.js");

module.exports = {
  name: "tictactoe",
  aliases: ["ttt"],
  category: "games",
  description: "Play Tic Tac Toe with another user!",
  usage: "tictactoe @opponent",
  cooldown: 5,

  run: async (client, message, args) => {
    const opponent = message.mentions.users.first();
    if (!opponent || opponent.bot || opponent.id === message.author.id) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setDescription("<a:error:1393836926234132493> Please mention a valid user to challenge in **Tic Tac Toe**.")
        ]
      });
    }

    // ✅ Send challenge request
    const challengeEmbed = new EmbedBuilder()
      .setColor("#000000")
      .setTitle("🎮 Tic Tac Toe Challenge")
      .setDescription(`<@${opponent.id}>, you have been challenged by <@${message.author.id}>!\nDo you accept?`);

    const challengeButtons = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("ttt_accept")
        .setLabel("✅ Accept")
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId("ttt_decline")
        .setLabel("❌ Decline")
        .setStyle(ButtonStyle.Danger)
    );

    const challengeMsg = await message.channel.send({
      content: `<@${opponent.id}>`,
      embeds: [challengeEmbed],
      components: [challengeButtons]
    });

    const confirmCollector = challengeMsg.createMessageComponentCollector({
      time: 15000, // 15 seconds to respond
      filter: (btn) => [opponent.id, message.author.id].includes(btn.user.id)
    });

    confirmCollector.on("collect", async (btn) => {
      if (btn.user.id !== opponent.id) {
        return btn.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setDescription("🚫 You are not the challenged user.")
          ],
          flags: 64
        });
      }

      if (btn.customId === "ttt_decline") {
        await btn.update({
          embeds: [new EmbedBuilder()
            .setColor("#000000")
            .setDescription("❌ Challenge declined.")],
          components: []
        });
        return confirmCollector.stop();
      }

      if (btn.customId === "ttt_accept") {
        await btn.update({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setDescription(`✅ Challenge accepted! Game is starting...`)
          ],
          components: []
        });
        confirmCollector.stop();
        startGame(); // ✅ start the game logic
      }
    });

    confirmCollector.on("end", (collected, reason) => {
      if (!collected.size) {
        challengeMsg.edit({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setDescription("⌛ Challenge timed out.")
          ],
          components: []
        });
      }
    });

    // ✅ Start game after confirmation
    async function startGame() {
      let board = Array(9).fill("");
      let gameOver = false;
      let currentPlayer = message.author;

      const getBoardButtons = () => {
        return board.map((cell, i) =>
          new ButtonBuilder()
            .setCustomId(`${i}`)
            .setLabel(cell || "‎ ")
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(cell !== "" || gameOver)
        );
      };

      const createBoardRows = () => {
        const rows = [];
        for (let i = 0; i < 3; i++) {
          rows.push(
            new ActionRowBuilder().addComponents(
              getBoardButtons().slice(i * 3, i * 3 + 3)
            )
          );
        }
        return rows;
      };

      const embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("🎮 Tic Tac Toe")
        .setDescription(
          `Tic Tac Toe match between:\n\n❌ <@${message.author.id}> vs ⭕ <@${opponent.id}>\n\n🎯 It's <@${currentPlayer.id}>'s turn`
        );

      const gameMessage = await message.channel.send({
        embeds: [embed],
        components: createBoardRows()
      });

      const collector = gameMessage.createMessageComponentCollector({
        time: 5 * 60 * 1000
      });

      collector.on("collect", async (interaction) => {
        if (interaction.user.id !== currentPlayer.id) {
          return interaction.reply({
            embeds: [
              new EmbedBuilder()
                .setColor("#000000")
                .setDescription(`❗ It's not your turn, <@${interaction.user.id}>!`)
            ],
            flags: 64
          });
        }

        const index = parseInt(interaction.customId);
        if (board[index] !== "") {
          return interaction.reply({
            embeds: [
              new EmbedBuilder()
                .setColor("#000000")
                .setDescription(`🚫 That cell is already occupied.`)
            ],
            flags: 64
          });
        }

        board[index] = currentPlayer.id === message.author.id ? "❌" : "⭕";

        const winCombos = [
          [0, 1, 2],
          [3, 4, 5],
          [6, 7, 8],
          [0, 3, 6],
          [1, 4, 7],
          [2, 5, 8],
          [0, 4, 8],
          [2, 4, 6],
        ];

        for (const [a, b, c] of winCombos) {
          if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            gameOver = true;
            embed.setDescription(`🎉 <@${currentPlayer.id}> wins the game!\n\nFinal board:`);
            return interaction.update({
              embeds: [embed],
              components: createBoardRows().map(row => {
                row.components.forEach(btn => btn.setDisabled(true));
                return row;
              })
            }) && collector.stop();
          }
        }

        if (!board.includes("")) {
          gameOver = true;
          embed.setDescription("🤝 It's a **draw!**\n\nFinal board:");
          return interaction.update({
            embeds: [embed],
            components: createBoardRows().map(row => {
              row.components.forEach(btn => btn.setDisabled(true));
              return row;
            })
          }) && collector.stop();
        }

        currentPlayer = currentPlayer.id === message.author.id ? opponent : message.author;
        embed.setDescription(
          `Tic Tac Toe match between:\n\n❌ <@${message.author.id}> vs ⭕ <@${opponent.id}>\n\n🎯 It's <@${currentPlayer.id}>'s turn`
        );

        await interaction.update({
          embeds: [embed],
          components: createBoardRows()
        });
      });

      collector.on("end", async () => {
        if (!gameOver) {
          gameOver = true;
          embed.setDescription("⌛ The game expired due to inactivity.");
          await gameMessage.edit({
            embeds: [embed],
            components: createBoardRows().map(row => {
              row.components.forEach(btn => btn.setDisabled(true));
              return row;
            })
          });
        }
      });
    }
  },
};
