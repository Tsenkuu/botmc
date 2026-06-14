import { CombatManager } from '../combat/manager.js';

export default {
    name: 'fight',
    description: 'Engage in combat with the nearest mob or a specific mob',
    execute: async (bot, username, args) => {
        const mobName = args[0] || null;
        
        bot.chat('Looking for enemies...');
        const success = await CombatManager.fightMob(bot, mobName);
        
        if (!success) {
            bot.chat('No enemies found nearby to fight.');
        }
    }
};
