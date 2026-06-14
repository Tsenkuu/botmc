import { Crafter } from '../crafting/crafter.js';

export default {
    name: 'craft',
    description: 'Crafts a specific item',
    execute: async (bot, username, args) => {
        if (args.length === 0) {
            bot.chat('Usage: !craft <item_name> [count]');
            return;
        }

        const itemName = args[0];
        const count = args[1] ? parseInt(args[1]) : 1;

        await Crafter.craftItem(bot, itemName, count);
    }
};
