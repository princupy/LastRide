const { Events, InteractionType, EmbedBuilder } = require("discord.js");

module.exports = {
  name: Events.InteractionCreate,

  async execute(interaction, client) {
    // Check if it's a StringSelectMenu
    if (interaction.type !== InteractionType.MessageComponent || interaction.componentType !== 3) return;
    if (interaction.customId !== "help_menu") return;

    const category = interaction.values[0];

    const commandList = {
      moderation: ["ban", "kick", "mute", "unban", "warn", "lock"],
      utility: ["ping", "userinfo", "serverinfo"],
      smarttools: ["google", "time", "remindme"],
      owner: ["eval", "reload", "restart"],
      messages: ["messages", "addmessages", "resetmessages"],
      leveling: ["rank", "leaderboard", "addxp"],
      games: ["trivia", "fasttype", "tictactoe"],
      anime: ["hug", "kiss", "waifu", "slap"]
    };

    const commands = commandList[category] || ["No commands found."];

    const embed = new EmbedBuilder()
      .setTitle(`📁 ${category.charAt(0).toUpperCase() + category.slice(1)} Commands`)
      .setColor("#000000")
      .setDescription(commands.map(cmd => `\`/${cmd}\``).join("\n"))
      .setFooter({ text: "Requested from help menu" })
      .setTimestamp();

    await interaction.reply({
      embeds: [embed],
      ephemeral: true,
    });
  },
};
