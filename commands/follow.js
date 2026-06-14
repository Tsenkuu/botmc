import { MovementUtils } from '../pathfinding/manager.js';

export default {
    name: 'follow',
    description: 'Tells the bot to follow a player',
    execute: async (bot, username, args) => {
        const targetPlayer = args[0] || username;
        bot.chat(`Following ${targetPlayer}...`);
        
        const success = MovementUtils.followPlayer(bot, targetPlayer);
        if (!success) {
            bot.chat(`I can't see ${targetPlayer}.`);
        }
    }
};
