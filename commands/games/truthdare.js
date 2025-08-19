const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "truthdare",
  aliases: ["td"],
  category: "games",
  description: "Truth/Dare with rating (pg13 or r). Usage: td <pg13|r> [@user]",
  usage: "td <pg13|r> [@user]",

  run: async (client, message, args) => {
    try {
      if (!message.guild) return;

      // ---- parse args ----
      const rating = (args[0] || "pg13").toLowerCase(); // pg13 | r
      const target = message.mentions.members.first();

      const validRatings = new Set(["pg13", "r"]);
      if (!validRatings.has(rating)) {
        return message.reply({
          embeds: [new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:warning2:1394334405174235258> Invalid Rating")
            .setDescription("Rating must be `pg13` or `r`.")]
        });
      }

      // ---- helper fetch ----
      const getQuestion = async (type) => {
        const url = `https://api.truthordarebot.xyz/v1/${type}?rating=${rating}`;
        const res = await fetch(url, { headers: { "accept": "application/json" } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        return data?.question || data?.text || data?.[type] || null;
      };

      const fallback = {
        truth: {
          pg13: [
            "Have you ever had a crush on someone in this server?",
            "What’s the most embarrassing message you’ve sent?",
            "What’s your most used emoji?"
          ],
          r: [
            "What’s your wildest fantasy?",
            "What’s something spicy you’ve never told anyone?",
            "What’s your biggest 18+ guilty pleasure?"
          ]
        },
        dare: {
          pg13: [
            "Type only emojis for the next 2 messages.",
            "Change your nickname to something funny for 10 minutes.",
            "Send a random meme in the next 1 minute."
          ],
          r: [
            "DM someone a flirty pickup line.",
            "Reveal your last 3 emojis used.",
            "Tell your crush (or a friend) an 18+ compliment."
          ]
        }
      };

      const safePick = (arr) => arr[Math.floor(Math.random() * arr.length)];

      // ---- embed with choice ----
      const embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle(`<:truth_dare:1405148348385726505> Truth or Dare • ${rating.toUpperCase()}`)
        .setDescription(
          target
            ? `**${target}**, choose **Truth** or **Dare** 👇`
            : `**${message.author}**, choose **Truth** or **Dare** 👇`
        )
        .setFooter({ text: "Powered by truthordarebot.xyz" })
        .setTimestamp();

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`td_choice:truth:${rating}:${message.author.id}:${target?.id || message.author.id}`)
          .setLabel("🧠 Truth")
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId(`td_choice:dare:${rating}:${message.author.id}:${target?.id || message.author.id}`)
          .setLabel("🔥 Dare")
          .setStyle(ButtonStyle.Danger)
      );

      const sent = await message.channel.send({ embeds: [embed], components: [row] });

      // ---- collector ----
      const collector = sent.createMessageComponentCollector({ time: 60_000 });

      collector.on("collect", async (i) => {
        try {
          const [btn, type, btnRating, ownerID, targetID] = i.customId.split(":");

          if (btn !== "td_choice") return;

          // ✅ sirf target user ya command author hi choose kar sake
          if (![ownerID, targetID].includes(i.user.id)) {
            return i.reply({ content: "<a:error:1393836926234132493> Only the selected user can choose.", ephemeral: true });
          }

          let q;
          try {
            q = await getQuestion(type);
          } catch {
            q = safePick(fallback[type][btnRating]);
          }

          const finalEmbed = new EmbedBuilder()
            .setColor("#000000")
            .setTitle(`${type === "truth" ? "🧠 Truth" : "🔥 Dare"} • ${btnRating.toUpperCase()}`)
            .setDescription(`**${i.user}**, your ${type}:\n> ${q}`)
            .setTimestamp();

          await i.update({ embeds: [finalEmbed], components: [] });
          collector.stop();
        } catch (err) {
          console.error("[TD choice error]", err);
        }
      });

      collector.on("end", async () => {
        if (!sent.editable) return;
        try {
          const disabled = new ActionRowBuilder().addComponents(
            row.components.map((b) => ButtonBuilder.from(b).setDisabled(true))
          );
          await sent.edit({ components: [disabled] }).catch(() => {});
        } catch {}
      });

    } catch (err) {
      console.error("[TD Command Error]", err);
      return message.channel.send({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setTitle("<a:warning2:1394334405174235258> Error")
          .setDescription("Couldn’t fetch Truth/Dare right now. Try again later.")]
      });
    }
  }
};
