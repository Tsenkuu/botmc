import { Logger } from './logger.js';

export const MiningUtils = {
    mineBlock: async (bot, blockName, count = 1) => {
        try {
            const blockType = bot.registry.blocksByName[blockName];
            if (!blockType) {
                Logger.warn(`Block ${blockName} not found in registry.`);
                return false;
            }

            const blocks = bot.findBlocks({
                matching: blockType.id,
                maxDistance: 64,
                count: count
            });

            if (blocks.length === 0) {
                Logger.warn(`No ${blockName} found nearby.`);
                return false;
            }

            bot.chat(`Found ${blocks.length} ${blockName}. Starting to mine...`);

            const targets = [];
            for (const pos of blocks) {
                const block = bot.blockAt(pos);
                if (block) targets.push(block);
            }

            bot.on('goal_reached', () => Logger.debug('Reached block...'));
            
            await bot.collectBlock.collect(targets);
            Logger.success(`Successfully mined ${blockName}.`);
            return true;

        } catch (err) {
            Logger.error(`Error while mining ${blockName}: ${err.message}`);
            return false;
        }
    }
};
