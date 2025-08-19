// scripts/fixMemberLogsIndex.js
const mongoose = require("mongoose");
const config = require("../config/config"); // adjust path if needed

(async () => {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(config.mongoURI, { useNewUrlParser: true, useUnifiedTopology: true });
    const coll = mongoose.connection.collection('memberlogs');

    console.log("Current indexes:");
    const indexes = await coll.indexes();
    console.log(indexes);

    // Try drop both possible index names (safe - catches error if not exists)
    try { await coll.dropIndex('guildID_1'); console.log('Dropped index guildID_1'); } catch(e) { console.log('guildID_1 not found or drop error:', e.message); }
    try { await coll.dropIndex('guildId_1'); console.log('Dropped index guildId_1'); } catch(e) { console.log('guildId_1 not found or drop error:', e.message); }

    // Create non-unique index on guildId
    try {
      await coll.createIndex({ guildId: 1 });
      console.log('Created non-unique index on guildId');
    } catch(e) { console.log('createIndex error:', e.message); }

    // Count docs with null guildId
    const nullCount = await coll.countDocuments({ guildId: null });
    console.log('Documents with guildId null:', nullCount);

    // If you want to delete them automatically uncomment next two lines AFTER backup
    // const delRes = await coll.deleteMany({ guildId: null });
    // console.log('Deleted docs with null guildId:', delRes.deletedCount);

    console.log("Done. Please restart the bot and test join/leave.");
    process.exit(0);
  } catch (err) {
    console.error("Script error:", err);
    process.exit(1);
  }
})();
