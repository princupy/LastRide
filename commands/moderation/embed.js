const { EmbedBuilder, ChannelType, PermissionsBitField } = require("discord.js");

module.exports = {
    name: "embed",
    description: "Create a custom embed step-by-step (Admin only, advanced version without ping)",
    run: async (client, message, args) => {
        if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return message.channel.send({
                embeds: [new EmbedBuilder()
                    .setColor("#000000")
                    .setTitle("<a:error:1393836926234132493> Permission Denied")
                    .setDescription("You must be an **Administrator** to use this command.")]
            });
        }

        const filter = (m) => m.author.id === message.author.id;

        const ask = async (question, attachmentAllowed = false) => {
            await message.channel.send({
                embeds: [new EmbedBuilder()
                    .setColor("#000000")
                    .setDescription(question)
                    .setFooter({ text: "You have 60 seconds to reply." })]
            });

            const collected = await message.channel.awaitMessages({ filter, max: 1, time: 60000 });
            if (!collected.size) return null;

            const msg = collected.first();
            if (attachmentAllowed && msg.attachments.size > 0) {
                return msg.attachments.first().url; // take uploaded image
            }
            return msg.content;
        };

        // Step 1: Title
        const title = await ask("📌 Please enter the **title** for the embed:");
        if (!title) return message.channel.send("❌ Time out! Cancelled.");

        // Step 2: Description
        const description = await ask("📝 Please enter the **description** for the embed:");
        if (!description) return message.channel.send("❌ Time out! Cancelled.");

        // Step 3: Image
        const imageURL = await ask("🖼 Please send the **image URL** or upload an image (or type `skip`):", true);

        // Step 4: Color
        const color = await ask("🎨 Please enter the HEX color (e.g. `#ff0000`) or `skip` for default black:");

        // Step 5: Target channel
        const channelMention = await ask("📢 Please mention the **channel** where you want to send the embed:");
        const targetChannel = message.mentions.channels.first() ||
            message.guild.channels.cache.get(channelMention?.replace(/[^0-9]/g, ""));
        if (!targetChannel || targetChannel.type !== ChannelType.GuildText) {
            return message.channel.send("❌ Invalid channel! Cancelled.");
        }

        // Build embed
        const embed = new EmbedBuilder()
            .setTitle(title)
            .setDescription(description)
            .setColor(color?.toLowerCase() !== "skip" ? color : "#000000")
            .setTimestamp();

        if (imageURL && imageURL.toLowerCase() !== "skip") embed.setImage(imageURL);

        // Send embed without ping system
        await targetChannel.send({
            embeds: [embed]
        });

        message.channel.send({
            embeds: [new EmbedBuilder()
                .setColor("#000000")
                .setDescription(`✅ Embed sent to ${targetChannel}`)
                .setTimestamp()]
        });
    }
};
