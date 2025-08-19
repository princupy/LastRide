const VoiceLog = require("../../models/VoiceLog");
const { EmbedBuilder, ChannelType } = require("discord.js");

module.exports = {
  name: "voiceStateUpdate",

  async execute(client, oldState, newState) {
    const member = newState.member || oldState.member;
    if (!member || member.user?.bot) return;

    const config = await VoiceLog.findOne({ guildID: member.guild.id });
    if (!config) return;

    const logChannel = member.guild.channels.cache.get(config.channelID);
    if (!logChannel || logChannel.type !== ChannelType.GuildText) return;

    let embed;

    if (!oldState.channel && newState.channel) {
      embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<:voice_channel:1396756047561101394> Voice Channel Joined")
        .setDescription(`<@${member.id}> joined <#${newState.channel.id}>`)
        .setTimestamp();
    } else if (oldState.channel && !newState.channel) {
      embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<:voice_channel:1396756047561101394> Voice Channel Left")
        .setDescription(`<@${member.id}> left <#${oldState.channel.id}>`)
        .setTimestamp();
    } else if (oldState.channelId !== newState.channelId) {
      embed = new EmbedBuilder()
        .setColor("#000000")
        .setTitle("<:voice_channel:1396756047561101394> Voice Channel Moved")
        .setDescription(`<@${member.id}> moved from <#${oldState.channelId}> to <#${newState.channelId}>`)
        .setTimestamp();
    }

    if (embed) logChannel.send({ embeds: [embed] }).catch(() => {});
  },
};
