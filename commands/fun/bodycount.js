// commands/fun/bodycount.js
const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "bodycount",
    description: "Check someone's bodycount (1-20 random, roast, or special for owner)",
    usage: "bodycount [@user]",
    category: "fun",

    run: async (client, message, args) => {
        let target = message.mentions.users.first() || message.author;

        // Apna owner ID yaha daalo
        const OWNER_ID = "1197535485216702595"; // <- apna Discord ID yaha dalna

        // Agar target owner hai
        if (target.id === OWNER_ID) {
            const embed = new EmbedBuilder()
                .setTitle("Bodycount Checker")
                .setDescription(`**${target.username}**Inka Nahi Bata Sakta Sorry.`)
                .setColor("Gold")
                .setFooter({ text: `Bot ka Respect Mode`, iconURL: target.displayAvatarURL({ dynamic: true }) })
                .setTimestamp();

            return message.channel.send({ embeds: [embed] });
        }

        // Roast lines
        const roastLines = [
            "Are yeh toh bahut bada mutthi baj hai iska kiya he body count hoga 🤣",
            "Bhai iska bodycount toh sirf sapno me hi hai 😏",
            "Yeh banda sirf anime waifus dekh ke muth marta hai 😹",
            "Yeh toh Mia Khalifa ka sabse bada fan hai usko dekh ke hilata rehta hai 💀",
            "Bhai iska experience sirf incognito mode tak simit hai 🔞"
        ];

        // 30% chance roast, 70% chance number
        if (Math.random() < 0.3) {
            const randomRoast = roastLines[Math.floor(Math.random() * roastLines.length)];
            const embed = new EmbedBuilder()
                .setTitle("💋 Bodycount Checker")
                .setDescription(`**${target.username}** - ${randomRoast}`)
                .setColor("Random")
                .setFooter({ text: `Requested by ${message.author.username}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
                .setTimestamp();

            return message.channel.send({ embeds: [embed] });
        }

        // Random number between 1 and 20
        let count = Math.floor(Math.random() * 20) + 1;

        const embed = new EmbedBuilder()
            .setTitle("💋 Bodycount Checker")
            .setDescription(`**${target.username}** ka bodycount hai **${count}** 😏`)
            .setColor("Random")
            .setFooter({ text: `Requested by ${message.author.username}`, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
            .setTimestamp();

        message.channel.send({ embeds: [embed] });
    }
};
