import { InventoryManager } from '../inventory/manager.js';

export default {
    name: 'deposit',
    description: 'Deposits items into a nearby chest',
    execute: async (bot, username, args) => {
        if (args.length === 0) {
            bot.chat('Usage: !deposit <item_name> [count]');
            return;
        }

        const itemName = args[0];
        const count = args[1] || null;

        bot.chat(`Attempting to deposit ${count || 'all'} ${itemName}...`);
        const deposited = await InventoryManager.depositItem(bot, itemName, count);
        
        if (deposited === false) {
            bot.chat(`Failed to deposit ${itemName}.`);
        } else {
            bot.chat(`Successfully deposited ${deposited} ${itemName}.`);
        }
    }
};
