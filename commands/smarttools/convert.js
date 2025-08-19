// commands/smarttools/convert.js
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "convert",
  aliases: ["currency", "fx", "forex"],
  category: "smarttools",
  description: "Convert currencies using live rates from CurrencyAPI.",
  usage:
    "`convert <amount> <FROM> to <TO>`\n" +
    "`convert <FROM> <TO> <amount>`\n" +
    "`convert <FROM> to <TO> [amount]`\n\n" +
    "**Examples:**\n" +
    "`• convert 100 usd to inr`\n" +
    "`• convert eur usd 25`\n" +
    "`• convert jpy to aud`",

  run: async (client, message, args) => {
    try {
      // ---- API key check ----
      const API_KEY = process.env.CURRENCYAPI_KEY || client.config?.currencyApiKey;
      if (!API_KEY) {
        return message.reply({
          embeds: [new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> CurrencyAPI key missing")
            .setDescription("Add your key in `.env` as `CURRENCYAPI_KEY` or in `config/config.json` as `currencyApiKey` and restart the bot.")]
        });
      }

      // ---- Lazy caches on client ----
      if (!client.fx) client.fx = { symbols: null, lastSymbolsAt: 0 };

      // Load currency list (names) and cache for 24h
      const loadSymbols = async () => {
        const now = Date.now();
        if (client.fx.symbols && (now - client.fx.lastSymbolsAt) < 24 * 60 * 60 * 1000) {
          return client.fx.symbols;
        }
        const url = `https://api.currencyapi.com/v3/currencies?apikey=${API_KEY}`;
        const res = await fetch(url);
        const data = await res.json();
        if (!data || !data.data) throw new Error("Failed to load symbols");
        // data.data = { USD: {name: 'US Dollar', ...}, INR: {name: 'Indian Rupee', ...}, ... }
        client.fx.symbols = data.data;
        client.fx.lastSymbolsAt = now;
        return client.fx.symbols;
      };

      const symbols = await loadSymbols();
      const isCode = (s) => /^[a-z]{3}$/i.test(s) && symbols[s.toUpperCase()];

      // Help embed
      const sendUsage = () => message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setTitle("💱 Currency Converter")
          .setDescription(module.exports.usage)]
      });

      if (!args.length) return sendUsage();

      // ---- Parse input (flexible) ----
      const raw = args.join(" ").trim();
      const tokens = raw.split(/\s+/).map(t => t.toLowerCase());

      // amount: first numeric in string (optional)
      const numMatch = raw.match(/(\d+([.,]\d+)?)/);
      let amount = numMatch ? parseFloat(numMatch[0].replace(/,/g, "")) : 1;

      // Try to locate from/to codes
      let from = null, to = null;

      // pattern with "to"
      const toIdx = tokens.indexOf("to");
      if (toIdx !== -1) {
        for (let i = toIdx - 1; i >= 0; i--) {
          if (isCode(tokens[i])) { from = tokens[i].toUpperCase(); break; }
        }
        for (let i = toIdx + 1; i < tokens.length; i++) {
          if (isCode(tokens[i])) { to = tokens[i].toUpperCase(); break; }
        }
      }

      // fallback: first two codes in order
      if (!from || !to) {
        const found = [];
        for (const t of tokens) if (isCode(t)) found.push(t.toUpperCase());
        if (found.length >= 2) { from = from || found[0]; to = to || found[1]; }
      }

      if (!from || !to) {
        return message.reply({
          embeds: [new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:warning2:1394334405174235258> Invalid Input")
            .setDescription(
              "Could not detect currencies.\n" +
              "Use 3-letter codes like `USD`, `INR`, `EUR`, `JPY`, `GBP`, `AUD`, etc.\n\n" +
              "Examples:\n`convert 100 usd to inr`\n`convert eur usd 25`\n`convert jpy to aud`"
            )]
        });
      }

      if (!isFinite(amount) || amount <= 0) amount = 1;

      // ---- CurrencyAPI (live) request ----
      // We set base_currency = FROM and ask only for TO
      const makeQuote = async (base, quote, amt) => {
        const url = `https://api.currencyapi.com/v3/latest?` +
          `apikey=${API_KEY}&base_currency=${encodeURIComponent(base)}&currencies=${encodeURIComponent(quote)}`;
        const res = await fetch(url);
        const data = await res.json();

        if (!data || !data.data || !data.data[quote] || typeof data.data[quote].value !== "number") {
          throw new Error("Conversion failed");
        }

        const rate = data.data[quote].value;              // 1 base = rate quote
        const result = rate * Number(amt);
        const lastUpdated = data?.meta?.last_updated_at || null;  // ISO time (if provided)

        return { rate, result, lastUpdated };
      };

      const { rate, result, lastUpdated } = await makeQuote(from, to, amount);
      const inverse = rate ? (1 / rate) : null;

      const fmt = (n, max = 6) => Number(n).toLocaleString(undefined, { maximumFractionDigits: max });

      const fromLabel = `${from} • ${symbols[from]?.name || "Unknown"}`;
      const toLabel   = `${to} • ${symbols[to]?.name || "Unknown"}`;

      const buildEmbed = (titlePrefix = "💱 Currency Converter", base = from, quote = to, amt = amount, resVal = result, r = rate, updated = lastUpdated) => {
        const updatedLine = updated
          ? `• Updated: <t:${Math.floor(new Date(updated).getTime() / 1000)}:f>`
          : "• Updated: Just now";

        return new EmbedBuilder()
          .setColor("#000000")
          .setTitle(titlePrefix)
          .setDescription(`**${fmt(amt)} ${base} → ${quote}**`)
          .addFields(
            { name: "From", value: `${base} • ${symbols[base]?.name || "Unknown"}`, inline: true },
            { name: "To", value: `${quote} • ${symbols[quote]?.name || "Unknown"}`, inline: true },
            { name: "Converted", value: `**${fmt(resVal)} ${quote}**`, inline: false },
            { name: "Rate", value: `1 ${base} = **${fmt(r)} ${quote}**`, inline: true },
            { name: "Inverse", value: r ? `1 ${quote} = **${fmt(1 / r)} ${base}**` : "—", inline: true }
          )
          .setFooter({ text: "Source: CurrencyAPI • Live FX" })
          .setTimestamp()
          .setFields([
            { name: "From", value: `${base} • ${symbols[base]?.name || "Unknown"}`, inline: true },
            { name: "To", value: `${quote} • ${symbols[quote]?.name || "Unknown"}`, inline: true },
            { name: "Converted", value: `**${fmt(resVal)} ${quote}**`, inline: false },
            { name: "Rate", value: `1 ${base} = **${fmt(r)} ${quote}**`, inline: true },
            { name: "Inverse", value: r ? `1 ${quote} = **${fmt(1 / r)} ${base}**` : "—", inline: true },
            { name: "Info", value: updatedLine, inline: false }
          ]);
      };

      // Buttons: Swap & Refresh
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`fxswap:${from}:${to}:${amount}:${message.author.id}`)
          .setLabel("Swap")
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId(`fxrefresh:${from}:${to}:${amount}:${message.author.id}`)
          .setLabel("Refresh")
          .setStyle(ButtonStyle.Primary)
      );

      const sent = await message.reply({ embeds: [buildEmbed()], components: [row] });

      // ---- Collector for buttons ----
      const collector = sent.createMessageComponentCollector({ time: 90_000 });

      collector.on("collect", async (i) => {
        try {
          const [key, A, B, AMT, ownerId] = i.customId.split(":");
          if (i.user.id !== ownerId) {
            return i.reply({ content: "<a:warning2:1394334405174235258> Only the command requester can use these buttons.", flags: 64 });
          }

          if (key === "fxswap") {
            // Swap (B -> A)
            const q = await makeQuote(B, A, AMT);
            const embed = buildEmbed("💱 Currency Converter (Swapped)", B, A, Number(AMT), q.result, q.rate, q.lastUpdated);

            // Keep buttons but flip directions for next swap/refresh
            const newRow = new ActionRowBuilder().addComponents(
              new ButtonBuilder()
                .setCustomId(`fxswap:${B}:${A}:${AMT}:${ownerId}`)
                .setLabel("Swap")
                .setStyle(ButtonStyle.Secondary),
              new ButtonBuilder()
                .setCustomId(`fxrefresh:${B}:${A}:${AMT}:${ownerId}`)
                .setLabel("Refresh")
                .setStyle(ButtonStyle.Primary)
            );
            return i.update({ embeds: [embed], components: [newRow] });
          }

          if (key === "fxrefresh") {
            // Same direction, new live quote
            const q = await makeQuote(A, B, AMT);
            const embed = buildEmbed("💱 Currency Converter (Refreshed)", A, B, Number(AMT), q.result, q.rate, q.lastUpdated);

            const sameRow = new ActionRowBuilder().addComponents(
              new ButtonBuilder()
                .setCustomId(`fxswap:${A}:${B}:${AMT}:${ownerId}`)
                .setLabel("Swap")
                .setStyle(ButtonStyle.Secondary),
              new ButtonBuilder()
                .setCustomId(`fxrefresh:${A}:${B}:${AMT}:${ownerId}`)
                .setLabel("Refresh")
                .setStyle(ButtonStyle.Primary)
            );
            return i.update({ embeds: [embed], components: [sameRow] });
          }
        } catch (err) {
          console.error("[FX button error]", err);
          return i.reply({ content: "<a:error:1393836926234132493> Action failed. Try again.", flags: 64 });
        }
      });

      collector.on("end", async () => {
        try {
          const disabled = new ActionRowBuilder().addComponents(
            ButtonBuilder.from(row.components[0]).setDisabled(true),
            ButtonBuilder.from(row.components[1]).setDisabled(true)
          );
          await sent.edit({ components: [disabled] }).catch(() => {});
        } catch {}
      });

    } catch (err) {
      console.error("[FX Command Error]", err);
      return message.channel.send({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setTitle("<a:error:1393836926234132493> Error")
          .setDescription("Couldn’t complete the conversion right now. Try again later.")]
      });
    }
  }
};
