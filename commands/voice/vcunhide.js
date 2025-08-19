const { EmbedBuilder, PermissionFlagsBits, ChannelType } = require("discord.js");

module.exports = {
    name: "vcunhide",
    description: "Unhide a voice channel for everyone",
    usage: "vcunhide [channelID]",
    
    run: async (client, message, args) => {
        // Permission check
        if (
            !message.member.permissions.has(PermissionFlagsBits.ManageChannels) &&
            !message.member.permissions.has(PermissionFlagsBits.Administrator)
        ) {
            return message.reply({
                embeds: [new EmbedBuilder()
                    .setColor("#000000")
                    .setTitle("<a:error:1393836926234132493> Permission Denied")
                    .setDescription("You need `Manage Channels` or `Administrator` permission.")]
            });
        }

        // Target channel (argument or user's current VC)
        const channel = args[0]
            ? message.guild.channels.cache.get(args[0])
            : message.member.voice?.channel;

        if (!channel || channel.type !== ChannelType.GuildVoice) {
            return message.reply({
                embeds: [new EmbedBuilder()
                    .setColor("#000000")
                    .setTitle("<a:error:1393836926234132493> Invalid Voice Channel")
                    .setDescription("Either provide a valid VC ID or be in a VC.")]
            });
        }

        // Unhide VC
        await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
            ViewChannel: true
        });

        return message.reply({
            embeds: [new EmbedBuilder()
                .setColor("#000000")
                .setTitle("<:unhide:1404764672149815340> VC Unhidden")
                .setDescription(`The voice channel <#${channel.id}> is now **visible** to everyone.`)
                .setFooter({ text: "VC Unhide •", iconURL: client.user.displayAvatarURL() })]
        });
    },
};
