const { EmbedBuilder } = require("discord.js");

module.exports = {
  name: "softban",
  aliases: ["sban"],
  description: "Softban a member (ban and unban immediately to delete messages)",
  run: async (client, message, args) => {

    // 🔒 Check if user has Administrator permission
    if (!message.member.permissions.has("Administrator")) {
      const noPerm = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} You do not have **Administrator** permission to use this command.`);
      return message.channel.send({ embeds: [noPerm] });
    }

    // 🔒 Check if bot has BanMembers permission
    if (!message.guild.members.me.permissions.has("BanMembers")) {
      const botPerm = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} I don't have **Ban Members** permission.`);
      return message.channel.send({ embeds: [botPerm] });
    }

    const user = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
    const reason = args.slice(1).join(" ") || "No reason provided.";

    if (!user) {
      const noUser = new EmbedBuilder()
        .setColor(client.config.colors.warn || "#0e0e0e")
        .setDescription(`${client.emojis.warn || "<a:warning2:1394334405174235258>"} Please mention a valid user or provide a valid ID.`);
      return message.channel.send({ embeds: [noUser] });
    }

    if (user.id === message.author.id) {
      const selfBan = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} You cannot softban yourself.`);
      return message.channel.send({ embeds: [selfBan] });
    }

    // ✅ Check bot's ability to ban the user
    const botMember = message.guild.members.me;
    if (!user.bannable || botMember.roles.highest.position <= user.roles.highest.position) {
      const notBannable = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} I can't softban this user. Their role is above or equal to mine.`);
      return message.channel.send({ embeds: [notBannable] });
    }

    try {
      // ✅ Softban logic
      await user.ban({ days: 1, reason });
      await message.guild.members.unban(user.id, "Softban unban");

      const successEmbed = new EmbedBuilder()
        .setColor(client.config.colors.error || "#0b0b0b")
        .setTitle(`${client.emojis.ban || "<:softban:1394393591845093456>"} Member Softbanned`)
        .addFields(
          { name: "<a:FH_BlackDot:1394314616535781376> User", value: `<@${user.id}> (\`${user.id}\`)`, inline: true },
          { name: "<a:FH_BlackDot:1394314616535781376> Moderator", value: `<@${message.author.id}>`, inline: true },
          { name: "<a:FH_BlackDot:1394314616535781376> Reason", value: reason, inline: false }
        )
        .setFooter({
          text: "Softban executed",
          iconURL: message.author.displayAvatarURL({ dynamic: true }),
        })
        .setTimestamp();

      return message.channel.send({ embeds: [successEmbed] });

    } catch (err) {
      console.error(err);
      const failEmbed = new EmbedBuilder()
        .setColor(client.config.colors.error || "#1a1a1a")
        .setDescription(`${client.emojis.error || "<a:error:1393836926234132493>"} Failed to softban the user. Make sure I have the correct permissions.`);
      return message.channel.send({ embeds: [failEmbed] });
    }
  },
};
