const { EmbedBuilder } = require("discord.js");
const ms = require("ms");

module.exports = {
  name: "remindme",
  aliases: ["reminder", "remind"],
  description: "Set a personal reminder",

  run: async (client, message, args) => {
    const time = args[0];
    const reminder = args.slice(1).join(" ");

    if (!time || !ms(time)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#0a0909")
            .setTitle("<a:error:1393836926234132493> Invalid Time Format")
            .setDescription(
              "Please provide a valid time (e.g., `10m`, `1h`, `2d`)."
            )
            .setFooter({ text: `Usage: remindme <time> <message>` })
        ]
      });
    }

    if (!reminder) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#080808")
            .setTitle("<:channel:1394546206105014414> Reminder Message Missing")
            .setDescription("Please provide what you want to be reminded about.")
            .setFooter({ text: `Usage: remindme <time> <message>` })
        ]
      });
    }

    const remindEmbed = new EmbedBuilder()
      .setColor("#060606")
      .setTitle("<:success:1393836747653386362> Reminder Set!")
      .addFields(
        { name: "<a:timeout:1394341891385856080> Time", value: `\`${ms(ms(time), { long: true })}\``, inline: true },
        { name: "<:channel:1394546206105014414> Message", value: `> ${reminder}` }
      )
      .setFooter({ text: `I will remind you here`, iconURL: client.user.displayAvatarURL() })
      .setTimestamp();

    message.reply({ embeds: [remindEmbed] });

    setTimeout(() => {
      const notifyEmbed = new EmbedBuilder()
        .setColor("#050505")
        .setTitle(`<a:timeout:1394341891385856080> Reminder Time!`)
        .setDescription(`Hey ${message.author}, here's your reminder:
> **${reminder}**`)
        .setFooter({ text: `Reminder set ${ms(ms(time), { long: true })} ago` })
        .setTimestamp();

      message.channel.send({ content: `${message.author}`, embeds: [notifyEmbed] });
    }, ms(time));
  }
};
