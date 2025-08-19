const { EmbedBuilder } = require("discord.js");
const moment = require("moment-timezone");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

module.exports = {
  name: "time",
  description: "Get current local time of any city or country",
  usage: "time <location>",
  category: "smarttools",

  run: async (client, message, args) => {
    const location = args.join(" ");
    if (!location) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#030202")
            .setDescription("<a:error:1393836926234132493> Please provide a location!\nExample: `time New York`, `time Mumbai`"),
        ],
      });
    }

    try {
      const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`;
      const geoRes = await fetch(geoURL);
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#020201")
              .setDescription(`<a:error:1393836926234132493> Sorry, couldn't find **${location}**. Try a more specific name.`),
          ],
        });
      }

      const place = geoData.results[0];
      const timezone = place.timezone;

      if (!timezone || !moment.tz.zone(timezone)) {
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor("#060606")
              .setDescription(`<a:warning2:1394334405174235258> Couldn't determine a valid timezone for **${place.name}**.`),
          ],
        });
      }

      const time = moment().tz(timezone).format("dddd, MMMM Do YYYY, h:mm A");

      const embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<:location1:1394693298555457609> Local Time Finder")
        .addFields(
          { name: "<:local:1394692245927628910> Location", value: `${place.name}, ${place.admin1 || ""}, ${place.country}`, inline: false },
          { name: "<a:timeout:1394341891385856080> Time", value: `\`${time}\``, inline: false },
          { name: "<:timezone:1394691764580782091> Timezone", value: `\`${timezone}\``, inline: false }
        )
        .setFooter({ text: "Powered by Open-Meteo" })
        .setTimestamp();

      return message.channel.send({ embeds: [embed] });
    } catch (error) {
      console.error("Time Command Error:", error);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor("#050505")
            .setDescription("<a:error:1393836926234132493> An unexpected error occurred while fetching the time."),
        ],
      });
    }
  },
};
