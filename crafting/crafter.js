import { Logger } from '../utils/logger.js';

export const Crafter = {
    craftItem: async (bot, itemName, count = 1) => {
        const itemType = bot.registry.itemsByName[itemName];
        if (!itemType) {
            Logger.warn(`Item ${itemName} not found in registry.`);
            return false;
        }

        const recipe = bot.recipesFor(itemType.id, null, 1, null)[0];
        if (!recipe) {
            Logger.warn(`No recipe found to craft ${itemName}. Or missing ingredients.`);
            return false;
        }

        bot.chat(`Attempting to craft ${count} ${itemName}...`);
        
        try {
            // Check if crafting table is needed
            let craftingTable = null;
            if (recipe.requiresTable) {
                craftingTable = bot.findBlock({
                    matching: bot.registry.blocksByName.crafting_table.id,
                    maxDistance: 6
                });

                if (!craftingTable) {
                    bot.chat(`I need a crafting table to make ${itemName}.`);
                    return false;
                }
            }

            await bot.craft(recipe, count, craftingTable);
            Logger.success(`Successfully crafted ${itemName}.`);
            bot.chat(`Crafted ${itemName}!`);
            return true;
        } catch (err) {
            Logger.error(`Failed to craft ${itemName}: ${err.message}`);
            bot.chat(`I failed to craft ${itemName}.`);
            return false;
        }
    }
};
