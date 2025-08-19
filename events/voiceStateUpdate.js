const VCRole = require("../models/vcRole");

module.exports = {
  name: "voiceStateUpdate",
  async execute(client, oldState, newState) {
    try {
      const vcRoleData = await VCRole.findOne({ guildId: newState.guild.id });
      if (!vcRoleData) return;

      const roleId = vcRoleData.roleId;
      const member = newState.member;

      // Joined VC
      if (!oldState.channelId && newState.channelId) {
        if (!member.roles.cache.has(roleId)) {
          await member.roles.add(roleId).catch(console.error);
        }
      }

      // Left all VC
      if (oldState.channelId && !newState.channelId) {
        if (member.roles.cache.has(roleId)) {
          await member.roles.remove(roleId).catch(console.error);
        }
      }
    } catch (err) {
      console.error(`VC Role error: ${err}`);
    }
  },
};
