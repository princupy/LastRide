const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require("discord.js");
const translate = require("@iamtraction/google-translate");

module.exports = {
  name: "translate",
  aliases: ["tr"],
  category: "smarttools",
  description: "Translate a replied message or text into different languages.",
  usage: "tr (reply to message) | tr <langCode> <text>",

  run: async (client, message, args) => {
    try {
      // ✅ Supported Languages
      const languages = {
        hi: "Hindi 🇮🇳",
        bn: "Bengali 🇧🇩",
        ur: "Urdu 🇵🇰",
        mr: "Marathi 🇮🇳",
        fr: "French 🇫🇷",
        es: "Spanish 🇪🇸",
        de: "German 🇩🇪",
        ja: "Japanese 🇯🇵",
        ru: "Russian 🇷🇺",
        ar: "Arabic 🇸🇦",
        en: "English 🇬🇧"
      };

      // ✅ CASE 1: Direct usage with lang code and text
      if (args.length > 1) {
        const langCode = args.shift().toLowerCase();
        const inputText = args.join(" ");

        if (!languages[langCode]) {
          return message.reply({
            embeds: [
              new EmbedBuilder()
                .setColor("#000000")
                .setTitle("<a:warning2:1394334405174235258> Invalid Language Code")
                .setDescription(
                  `Available: ${Object.keys(languages).map((l) => `\`${l}\``).join(", ")}`
                )
            ]
          });
        }

        try {
          const result = await translate(inputText, { to: langCode });

          const embed = new EmbedBuilder()
            .setColor("#000000")
            .setTitle(`🌍 Translated to ${languages[langCode]}`)
            .addFields(
              { name: "Original", value: `\`\`\`\n${inputText}\n\`\`\`` },
              { name: "Translated", value: `\`\`\`\n${result.text}\n\`\`\`` }
            )
            .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL() })
            .setTimestamp();

          return message.reply({ embeds: [embed] });
        } catch (err) {
          console.error("[Translate Error]:", err);
          return message.reply({
            embeds: [
              new EmbedBuilder()
                .setColor("#000000")
                .setTitle("<a:error:1393836926234132493> Translate Error")
                .setDescription("Could not translate the text. Try again later.")
            ]
          });
        }
      }

      // ✅ CASE 2: Reply usage → Show dropdown menu
      if (!message.reference) {
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setTitle("<a:warning2:1394334405174235258> Reply Needed")
              .setDescription("Reply to a message and use `tr` to translate it.\nOr use `tr <lang> <text>`.")
          ]
        });
      }

      // ✅ Fetch replied message
      const repliedMsg = await message.channel.messages.fetch(message.reference.messageId);
      const text = repliedMsg.content;
      if (!text) {
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#000000")
              .setTitle("<a:error:1393836926234132493> No Text Found")
              .setDescription("The replied message has no text.")
          ]
        });
      }

      // ✅ Create dropdown select menu
      const selectMenu = new StringSelectMenuBuilder()
        .setCustomId(`tr_select_${message.author.id}`)
        .setPlaceholder("🌍 Choose a language to translate")
        .addOptions(
          Object.entries(languages).map(([code, name]) => ({
            label: name,
            value: code
          }))
        );

      const row = new ActionRowBuilder().addComponents(selectMenu);

      const embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("🌍 Translate Message")
        .setDescription(`**Text:**\n\`\`\`\n${text}\n\`\`\`\nSelect a language below:`)
        .setFooter({ text: `Requested by ${message.author.tag}`, iconURL: message.author.displayAvatarURL() })
        .setTimestamp();

      const sent = await message.reply({ embeds: [embed], components: [row] });

      // ✅ Collector
      const collector = sent.createMessageComponentCollector({ time: 60_000 });

      collector.on("collect", async (i) => {
        if (i.user.id !== message.author.id)
          return i.reply({ content: "<a:warning2:1394334405174235258> Only the command user can use this.", ephemeral: true });

        if (i.customId === `tr_select_${message.author.id}`) {
          const langCode = i.values[0];
          try {
            const result = await translate(text, { to: langCode });

            const translatedEmbed = new EmbedBuilder()
              .setColor("#000000")
              .setTitle(`✅ Translated to ${languages[langCode]}`)
              .addFields(
                { name: "Original", value: `\`\`\`\n${text}\n\`\`\`` },
                { name: "Translated", value: `\`\`\`\n${result.text}\n\`\`\`` }
              )
              .setFooter({ text: `Requested by ${i.user.tag}`, iconURL: i.user.displayAvatarURL() })
              .setTimestamp();

            await i.reply({ embeds: [translatedEmbed], ephemeral: false });
          } catch (err) {
            console.error("[Translate Error]:", err);
            await i.reply({ content: "<a:error:1393836926234132493> Could not translate text.", ephemeral: true });
          }
        }
      });

      collector.on("end", async () => {
        try {
          await sent.edit({ components: [] }).catch(() => {});
        } catch {}
      });
    } catch (err) {
      console.error("[Translate Command Error]:", err);
      return message.channel.send({
        embeds: [
          new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Error")
            .setDescription("Something went wrong while executing the translate command.")
        ]
      });
    }
  }
};
