import { Logger } from '../utils/logger.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class CommandHandler {
    constructor(bot) {
        this.bot = bot;
        this.commands = new Map();
        this.prefix = '!';
    }

    async loadCommands() {
        const commandFiles = fs.readdirSync(__dirname).filter(file => file.endsWith('.js') && file !== 'handler.js');
        
        for (const file of commandFiles) {
            try {
                const module = await import(`./${file}`);
                const command = module.default;
                if (command && command.name) {
                    this.commands.set(command.name, command);
                    Logger.debug(`Loaded command: ${command.name}`);
                }
            } catch (error) {
                Logger.error(`Failed to load command ${file}: ${error.message}`);
            }
        }
        Logger.info(`Loaded ${this.commands.size} commands.`);
    }

    async handleMessage(username, message) {
        if (username === this.bot.username) return;
        if (!message.startsWith(this.prefix)) return;

        const args = message.slice(this.prefix.length).trim().split(/ +/);
        const commandName = args.shift().toLowerCase();

        const command = this.commands.get(commandName);

        if (command) {
            try {
                Logger.chat(username, message);
                await command.execute(this.bot, username, args);
            } catch (error) {
                Logger.error(`Error executing command ${commandName}: ${error.message}`);
                this.bot.chat(`There was an error executing that command.`);
            }
        }
    }
}
