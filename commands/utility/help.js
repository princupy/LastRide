const {
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType
} = require("discord.js");

// Custom emoji fallback object
const fallbackEmojiObj = {
  name: "Catagory",
  id: "1401830105612812368"
};

// Fetch prefix (only if set in DB)
const getPrefix = async (client, guildId) => {
  if (!guildId) return null; // DM ya guild na ho to null

  try {
    const data = await client.db.get(`prefix_${guildId}`);
    return data || null; // Agar set nahi hai to null return kare 
  } catch (err) {
    console.error("Failed to fetch prefix:", err);
    return null;
  }
};

module.exports = {
  name: "help",
  category: "utility",
  aliases: ["commands", "h"],
  description: "Display all available command categories with descriptions.",
  run: async (client, message) => {
    const prefix = await getPrefix(client, message.guild?.id);

    // Define categories
    const categories = {
      moderation: {
        emoji: { name: "moderator1", id: "1393837365692207225" },
        label: "Moderation",
        commands: ["ban", "unban", "softban", "kick", "mute", "unmute", "warn", "warnings", "addrole","removerole", "embed", "banlist", "clearwarns", "hide", "hideall", "unhide", "unhideall", "lock", "lockall", "unlock", "unlockall", "nickname", "nuke", "purge", "steal", "setprefix"]
      },
      utility: {
        emoji: { name: "utility", id: "1401828122227249245" },
        label: "Utility",
        commands: ["afk", "avatar", "banner", "boostinfo", "botinfo", "channel-list", "channelinfo", "emoji-list", "emojiinfo", "invite", "membercount", "ping", "role-members", "roleinfo", "servericon", "serverinfo", "shayari", "uptime", "userinfo"]
      },
      fun: {
        emoji: { name: "fun", id: "1403383166214869133" },
        label: "Fun",
        commands: ["gay", "lesbo", "bodycount", "loyalty"]
      },
      smarttools: {
        emoji: { name: "Tools_2", id: "1401828748046897225" },
        label: "Smart Tools",
        commands: ["google", "remindme", "time", "weather", "translate"]
      },
      owner: {
        emoji: { name: "botOwner", id: "1401829046643331094" },
        label: "Owner",
        commands: ["blacklist", "blacklistlist", "dm", "eval", "guilds", "leaveguild", "reload", "setactivity", "restart", "setavatar", "setstatus", "unblacklist", "noprefix", "removeprefix", "noprefixlist"]
      },
      roles: {
        emoji: { name: "roles", id: "1405991358522462239" },
        label: "Roles",
        commands: ["rolesetup", "roleunset", "rolelist"]
      },
      voice: {
        emoji: { name: "voice", id: "1401860290936569888"},
        label: "Voice",
        commands: ["vcdef", "vcdefall", "vcinfo", "vckick", "vckickall", "vclock", "vchide", "vcunhide", "vcmove", "vcmoveall", "vcmute", "vcmuteall", "vcpull", "vcpullall", "vcundef", "vcundefall", "vcunlock", "vcunmute", "vcunmuteall", "vcwhois", "vcroleset"]
      },
      messages: {
        emoji: { name: "messages", id: "1401829251640070294" },
        label: "Messages",
        commands: ["addmessages", "blacklistchannel", "blacklistedchannels", "lbdailymsg", "lbmsg", "messages", "msggraph", "removemessages", "resetdailymessages", "resetmessages", "unblacklistchannel"]
      },
      leveling: {
        emoji: { name: "leveling", id: "1401829509598281835" },
        label: "Leveling",
        commands: ["addxp", "givelevel", "leaderboard", "rank", "ranklog", "rankup-channel", "rankup=toggle", "removexp", "resetrank", "resetrank-all", "setlbbg", "setrankbg", "xplockchannel", "xpunlockchannel", "xpsettings"]
      },
      logging: {
        emoji: { name: "logging", id: "1403825892207104101" },
        label: "Logging",
        commands: ["setmemberlog", "setmsgdeletelog", "setvoicelog"]
      },
      games: {
        emoji: { name: "Games", id: "1401829649478058054" },
        label: "Games",
        commands: ["tictactoe", "fasttype", "rps", "trivia", "td"]
      },
      anime: {
        emoji: { name: "Waifu_blush1", id: "1394956784912961576" },
        label: "Anime",
        commands: ["anime", "hug", "kiss", "blush", "cry", "bite", "poke", "slap", "waifu", "wink", "neko-nsfw", "trap", "waify-nsfw", "blowjob"]
      }
    };

    const categoryKeys = Object.keys(categories);
    const leftCol = categoryKeys.slice(0, 6);
    const rightCol = categoryKeys.slice(6);

    // Function to format emoji as rendered text
    const emojiText = (emojiObj) =>
      emojiObj ? `<:${emojiObj.name}:${emojiObj.id}>` : `<:${fallbackEmojiObj.name}:${fallbackEmojiObj.id}>`;

    const leftText = leftCol.map(k => `${emojiText(categories[k].emoji)} **${categories[k].label}**`).join("\n");
    const rightText = rightCol.map(k => `${emojiText(categories[k].emoji)} **${categories[k].label}**`).join("\n");

    // Prefix line conditionally add
    let descriptionText = `Welcome to **${client.user.username}'s Command Center**!\n\n`;
    descriptionText += `> *Only you can see and interact with this menu.*\n\n`;
    descriptionText += `Explore various command categories by selecting from the menu below.`;

    const homeEmbed = new EmbedBuilder()
      .setTitle("<:menu:1401846727526322249> Help Menu")
      .setColor("#000000")
      .setDescription(descriptionText)
      .addFields(
        { name: "<:Catagory:1401830105612812368> __Categories__", value: "\u200B", inline: false },
        { name: "\u200B", value: leftText, inline: true },
        { name: "\u200B", value: rightText, inline: true }
      )
      .setFooter({ text: `Requested by ${message.author.username}`, iconURL: message.author.displayAvatarURL() })
      .setTimestamp();

    const selectMenu = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId("help_menu")
        .setPlaceholder("📂 Choose a category")
        .addOptions(
          Object.entries(categories).map(([key, value]) => ({
            label: value.label,
            value: key,
            emoji: value.emoji || fallbackEmojiObj,
            description: `Click to view ${value.label} commands`
          }))
        )
    );

    const backButtonRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("back_to_home")
        .setLabel("🏠 Back to Categories")
        .setStyle(ButtonStyle.Secondary)
    );

    const msg = await message.reply({ embeds: [homeEmbed], components: [selectMenu] });

    const collector = msg.createMessageComponentCollector({
      componentType: ComponentType.StringSelect,
      time: 120000,
    });

    const buttonCollector = msg.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: 120000,
    });

    collector.on("collect", async (interaction) => {
      if (interaction.user.id !== message.author.id)
        return interaction.reply({ content: "<a:error:1393836926234132493> You can't use this menu.", ephemeral: true });

      const category = interaction.values[0];
      const selected = categories[category];

      const cmdList = selected.commands.filter(Boolean);
      const cmdDescription = cmdList.length > 0
        ? cmdList.map(cmd => prefix ? `\`${prefix}${cmd}\`` : `\`${cmd}\``).join(", ")
        : "_No commands found in this category._";

      const categoryEmbed = new EmbedBuilder()
        .setTitle(`${emojiText(selected.emoji)} ${selected.label} Commands`)
        .setColor("#000000")
        .setDescription(
          `Here are all the commands available in the **${selected.label}** category:\n\n${cmdDescription}`
        )
        .setFooter({ text: `Requested by ${interaction.user.username}`, iconURL: interaction.user.displayAvatarURL() })
        .setTimestamp();

      await interaction.update({ embeds: [categoryEmbed], components: [selectMenu, backButtonRow] });
    });

    buttonCollector.on("collect", async (interaction) => {
      if (interaction.customId === "back_to_home") {
        if (interaction.user.id !== message.author.id)
          return interaction.reply({ content: "<a:error:1393836926234132493> You can't use this button.", ephemeral: true });

        await interaction.update({ embeds: [homeEmbed], components: [selectMenu] });
      }
    });

    collector.on("end", () => {
      msg.edit({ components: [] }).catch(() => {});
    });
  }
};
