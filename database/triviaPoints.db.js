const Database = require("better-sqlite3");
const db = new Database("./data/trivia.sqlite");

db.prepare(`
  CREATE TABLE IF NOT EXISTS trivia_points (
    userID TEXT PRIMARY KEY,
    points INTEGER DEFAULT 0
  )
`).run();

module.exports = db;
