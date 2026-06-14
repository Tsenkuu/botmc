import { InventoryManager } from '../inventory/manager.js';

export default {
    name: 'withdraw',
    description: 'Withdraws items from a nearby chest',
    execute: async (bot, username, args) => {
        if (args.length === 0) {
            bot.chat('Usage: !withdraw <item_name> [count]');
            return;
        }

        const itemName = args[0];
        const count = args[1] || 1;

        bot.chat(`Attempting to withdraw ${count} ${itemName}...`);
        const withdrawn = await InventoryManager.withdrawItem(bot, itemName, count);
        
        if (withdrawn === false) {
            bot.chat(`Failed to withdraw ${itemName}.`);
        } else {
            bot.chat(`Successfully withdrew ${withdrawn} ${itemName}.`);
        }
    }
};
