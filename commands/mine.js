import { MiningUtils } from '../utils/mining.js';

export default {
    name: 'mine',
    description: 'Mines a specific block',
    execute: async (bot, username, args) => {
        if (args.length === 0) {
            bot.chat('Please specify a block to mine. Example: !mine oak_log 5');
            return;
        }

        const blockName = args[0];
        const count = args[1] ? parseInt(args[1]) : 1;

        bot.chat(`I will try to mine ${count} ${blockName}.`);
        const success = await MiningUtils.mineBlock(bot, blockName, count);
        
        if (!success) {
            bot.chat(`I failed to mine ${blockName}.`);
        } else {
            bot.chat(`Finished mining ${blockName}.`);
        }
    }
};
