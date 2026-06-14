import { MovementUtils } from '../pathfinding/manager.js';

export const Explorer = {
    exploreRandomly: async (bot) => {
        bot.chat('Exploring the area...');
        const x = bot.entity.position.x + (Math.random() * 100 - 50);
        const z = bot.entity.position.z + (Math.random() * 100 - 50);
        // Approximation for Y, pathfinder will try to adjust
        const y = bot.entity.position.y;
        
        const success = await MovementUtils.goToPosition(bot, x, y, z);
        if (success) {
            bot.chat('I found a new interesting spot!');
        } else {
            bot.chat('I got stuck while exploring.');
        }
    }
};
