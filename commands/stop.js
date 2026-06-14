import { MovementUtils } from '../pathfinding/manager.js';

export default {
    name: 'stop',
    description: 'Stops the bot from moving or performing its current action',
    execute: async (bot, username, args) => {
        MovementUtils.stopMoving(bot);
        bot.pvp.stop();
        // TODO: add stop for mining, building, etc.
        bot.chat('Stopped.');
    }
};
