const { EmbedBuilder } = require("discord.js");
const Guild = require("../../models/Guild"); // prefix dikhane ke liye
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "weather",
  aliases: ["w"],
  category: "smart-tools",
  description: "Current weather ya 3-day forecast (WeatherAPI.com).",
  usage: "weather <location> [forecast|-f|--forecast|3|3d]",

  run: async (client, message, args) => {
    try {
      if (!args.length) {
        const g = await Guild.findOne({ guildID: message.guild.id }).lean().catch(() => null);
        const px = g?.prefix || client.config.prefix || "!";
        return message.reply({
          embeds: [new EmbedBuilder()
            .setColor("#000000")
            .setTitle("🌤️ Weather — Usage")
            .setDescription(
              [
                `**Current:** \`${px}weather <location>\``,
                `**3-Day Forecast:** \`${px}weather <location> forecast\``,
                "",
                "**Examples:**",
                `• \`${px}weather mumbai\``,
                `• \`${px}weather delhi -f\``,
              ].join("\n")
            )]
        });
      }

      const API_KEY = process.env.WEATHERAPI_KEY || client.config.weatherApiKey;
      if (!API_KEY) {
        return message.reply({
          embeds: [new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Missing API Key")
            .setDescription("Set `WEATHERAPI_KEY` in your `.env` and restart the bot.")]
        });
      }

      // Flags for forecast
      const isFlag = (t) => /^(-f|--forecast|forecast|3|3d)$/i.test(t);
      const isForecast = args.some(isFlag);
      const query = args.filter(a => !isFlag(a)).join(" ");

      if (!query) {
        return message.reply({
          embeds: [new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:warning2:1394334405174235258> Location Required")
            .setDescription("Please provide a city or place name. Example: `weather mumbai`")]
        });
      }

      const url = isForecast
        ? `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${encodeURIComponent(query)}&days=3&aqi=no&alerts=no`
        : `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${encodeURIComponent(query)}&aqi=no`;

      const res = await fetch(url);
      if (!res.ok) {
        return message.reply({
          embeds: [new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> API Error")
            .setDescription(`WeatherAPI responded with HTTP ${res.status}. Try again.`)]
        });
      }
      const data = await res.json();
      if (data?.error) {
        return message.reply({
          embeds: [new EmbedBuilder()
            .setColor("#000000")
            .setTitle("<a:error:1393836926234132493> Not Found")
            .setDescription(data.error.message || "Couldn’t find that location.")]
        });
      }

      // --- Current weather ---
      if (!isForecast) {
        const c = data.current;
        const loc = data.location;
        let icon = c?.condition?.icon || "";
        if (icon && icon.startsWith("//")) icon = "https:" + icon;

        const embed = new EmbedBuilder()
          .setColor("#000000")
          .setTitle(`🌤️ ${loc.name}, ${loc.region || loc.country}`)
          .setDescription(`${c?.condition?.text || "—"}`)
          .setThumbnail(icon || null)
          .addFields(
            { name: "🌡️ Temperature", value: `**${c.temp_c}°C** | ${c.temp_f}°F (feels like ${c.feelslike_c}°C)`, inline: false },
            { name: "💧 Humidity", value: `${c.humidity}%`, inline: true },
            { name: "🌬️ Wind", value: `${c.wind_kph} kph ${c.wind_dir}`, inline: true },
            { name: "👁️ Visibility", value: `${c.vis_km} km`, inline: true },
            { name: "🔆 UV", value: `${c.uv}`, inline: true },
            { name: "📍 Local Time", value: loc.localtime || "—", inline: true },
          )
          .setFooter({ text: "WeatherAPI.com" })
          .setTimestamp();

        return message.channel.send({ embeds: [embed] });
      }

      // --- 3-Day Forecast ---
      const loc = data.location;
      const days = data.forecast?.forecastday || [];
      const title = `📅 3-Day Forecast — ${loc.name}, ${loc.region || loc.country}`;

      const lines = days.map(d => {
        const day = d.date; // YYYY-MM-DD
        const cond = d.day?.condition?.text || "—";
        const icon = d.day?.condition?.icon ? (d.day.condition.icon.startsWith("//") ? "https:" + d.day.condition.icon : d.day.condition.icon) : null;
        const max = d.day?.maxtemp_c;
        const min = d.day?.mintemp_c;
        const rain = d.day?.daily_chance_of_rain ?? d.day?.daily_chance_of_precip ?? 0;

        return [
          `**${day}**`,
          `${cond}`,
          `Max: **${max}°C**, Min: **${min}°C**`,
          `💧 Chance of rain: ${rain}%`
        ].join("\n");
      });

      const embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle(title)
        .setDescription(lines.join("\n\n"))
        .setFooter({ text: "WeatherAPI.com" })
        .setTimestamp();

      // Optional: Use first day's icon as thumbnail (looks neat)
      const firstIcon = days[0]?.day?.condition?.icon;
      if (firstIcon) embed.setThumbnail(firstIcon.startsWith("//") ? "https:" + firstIcon : firstIcon);

      return message.channel.send({ embeds: [embed] });

    } catch (err) {
      console.error("[weather] error:", err);
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor("#000000")
          .setTitle("<a:error:1393836926234132493> Something went wrong")
          .setDescription("Weather data fetch failed. Try again in a bit.")]
      });
    }
  }
};
