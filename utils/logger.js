import chalk from 'chalk';

export const Logger = {
  info: (msg) => console.log(chalk.blue('[INFO]'), msg),
  success: (msg) => console.log(chalk.green('[SUCCESS]'), msg),
  warn: (msg) => console.log(chalk.yellow('[WARN]'), msg),
  error: (msg) => console.error(chalk.red('[ERROR]'), msg),
  chat: (user, msg) => console.log(chalk.magenta(`[CHAT] <${user}>`), msg),
  debug: (msg) => console.log(chalk.gray('[DEBUG]'), msg),
};
