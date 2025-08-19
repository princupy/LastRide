const Database = require("better-sqlite3");
const db = new Database("./database/blacklist.sqlite");

db.prepare(`
  CREATE TABLE IF NOT EXISTS blacklist (
    userID TEXT PRIMARY KEY
  )
`).run();

module.exports = db;
