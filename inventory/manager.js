import { Logger } from '../utils/logger.js';

export const InventoryManager = {
    findChest: (bot) => {
        const chest = bot.findBlock({
            matching: bot.registry.blocksByName.chest.id,
            maxDistance: 6
        });
        return chest;
    },

    depositItem: async (bot, itemName, count = null) => {
        const chestBlock = InventoryManager.findChest(bot);
        if (!chestBlock) {
            Logger.warn('No chest found nearby to deposit.');
            return false;
        }

        const itemType = bot.registry.itemsByName[itemName];
        if (!itemType) {
            Logger.warn(`Item ${itemName} not found in registry.`);
            return false;
        }

        const itemsToDeposit = bot.inventory.items().filter(item => item.name === itemName);
        if (itemsToDeposit.length === 0) {
            Logger.warn(`I don't have any ${itemName} to deposit.`);
            return false;
        }

        try {
            const chest = await bot.openContainer(chestBlock);
            let deposited = 0;
            const targetCount = count ? parseInt(count) : itemsToDeposit.reduce((acc, item) => acc + item.count, 0);

            for (const item of itemsToDeposit) {
                if (deposited >= targetCount) break;
                const amount = Math.min(item.count, targetCount - deposited);
                await chest.deposit(item.type, null, amount);
                deposited += amount;
            }

            await chest.close();
            Logger.success(`Deposited ${deposited} ${itemName}.`);
            return deposited;
        } catch (err) {
            Logger.error(`Error depositing: ${err.message}`);
            return false;
        }
    },

    withdrawItem: async (bot, itemName, count = 1) => {
        const chestBlock = InventoryManager.findChest(bot);
        if (!chestBlock) {
            Logger.warn('No chest found nearby to withdraw from.');
            return false;
        }

        const itemType = bot.registry.itemsByName[itemName];
        if (!itemType) {
            Logger.warn(`Item ${itemName} not found in registry.`);
            return false;
        }

        try {
            const chest = await bot.openContainer(chestBlock);
            const itemsInChest = chest.containerItems().filter(item => item.name === itemName);
            
            if (itemsInChest.length === 0) {
                Logger.warn(`Chest does not have any ${itemName}.`);
                await chest.close();
                return false;
            }

            let withdrawn = 0;
            const targetCount = parseInt(count);

            for (const item of itemsInChest) {
                if (withdrawn >= targetCount) break;
                const amount = Math.min(item.count, targetCount - withdrawn);
                await chest.withdraw(item.type, null, amount);
                withdrawn += amount;
            }

            await chest.close();
            Logger.success(`Withdrew ${withdrawn} ${itemName}.`);
            return withdrawn;
        } catch (err) {
            Logger.error(`Error withdrawing: ${err.message}`);
            return false;
        }
    }
};
