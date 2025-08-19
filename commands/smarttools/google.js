const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "google",
    voteOnly: false,
    BotPerms: ["EmbedLinks"],
    run: async (client, message, args) => {
        try {
            // Join the arguments to form the search query
            const query = args.join(" ");
            if (!query) {
                return message.reply({
                    embeds: [
                        new EmbedBuilder()
                            .setColor("#070706") // A warning color
                            .setTitle("<a:Google:1394700721143676929> Google Search")
                            .setDescription("Please provide a search query to proceed.")
                            .setFooter({ text: "Try again with a valid query." }),
                    ],
                });
            }

            // Create the Google search URL
            const searchResultURL = `https://www.google.com/search?q=${encodeURIComponent(query)}`;

            // Construct the embed for the search result
            const searchEmbed = new EmbedBuilder()
                .setColor("#030303") // Google's primary brand color
                .setTitle("<a:Google:1394700721143676929> Google Search Result")
                .setDescription(
                    `**Your Search Query:**\n\`${query}\`\n\n` +
                    `Click the link below to see the results:\n` +
                    `[View Google Results](${searchResultURL})`
                )
                .setThumbnail("https://www.google.com/images/branding/googlelogo/2x/googlelogo_color_272x92dp.png") // Google logo
                .setFooter({ text: "Powered by Google", iconURL: "https://www.google.com/favicon.ico" })
                .setTimestamp(); // Adds the current time

            // Send the embed
            await message.channel.send({ embeds: [searchEmbed] });
        } catch (error) {
            console.error("Error executing Google search:", error);

            // Send an error embed in case of failure
            const errorEmbed = new EmbedBuilder()
                .setColor("#060606") // Red for errors
                .setTitle("<a:warning2:1394334405174235258> Error")
                .setDescription("An unexpected error occurred while performing the Google search. Please try again later.")
                .setFooter({ text: "If the issue persists, contact support." })
                .setTimestamp();

            message.reply({ embeds: [errorEmbed] });
        }
    },
};
