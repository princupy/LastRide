const { EmbedBuilder, PermissionFlagsBits, ChannelType } = require("discord.js");

module.exports = {
    name: "vchide",
    description: "Hide a voice channel from everyone",
    usage: "vchide [channelID]",
    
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

        // Hide VC
        await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
            ViewChannel: false
        });

        return message.reply({
            embeds: [new EmbedBuilder()
                .setColor("#000000")
                .setTitle("<:hide:1404764632156999774> VC Hidden")
                .setDescription(`The voice channel <#${channel.id}> is now **hidden** from everyone.`)
                .setFooter({ text: "VC Hide •", iconURL: client.user.displayAvatarURL() })]
        });
    },
};
