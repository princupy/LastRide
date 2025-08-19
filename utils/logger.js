const chalk = require("chalk");
const moment = require("moment");

module.exports = {
  log: (msg) =>
    console.log(`${chalk.gray(`[${moment().format("HH:mm:ss")}]`)} ${chalk.blue("[INFO]")} ${msg}`),

  warn: (msg) =>
    console.warn(`${chalk.gray(`[${moment().format("HH:mm:ss")}]`)} ${chalk.yellow("[WARN]")} ${msg}`),

  error: (msg) =>
    console.error(`${chalk.gray(`[${moment().format("HH:mm:ss")}]`)} ${chalk.red("[ERROR]")} ${msg}`),

  success: (msg) =>
    console.log(`${chalk.gray(`[${moment().format("HH:mm:ss")}]`)} ${chalk.green("[SUCCESS]")} ${msg}`),
};
