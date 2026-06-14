import { MovementUtils } from '../pathfinding/manager.js';

export default {
    name: 'goto',
    description: 'Moves the bot to specific coordinates',
    execute: async (bot, username, args) => {
        if (args.length < 3) {
            bot.chat('Usage: !goto <x> <y> <z>');
            return;
        }

        const x = parseFloat(args[0]);
        const y = parseFloat(args[1]);
        const z = parseFloat(args[2]);

        if (isNaN(x) || isNaN(y) || isNaN(z)) {
            bot.chat('Coordinates must be numbers.');
            return;
        }

        bot.chat(`Moving to ${x}, ${y}, ${z}...`);
        const success = await MovementUtils.goToPosition(bot, x, y, z);
        
        if (success) {
            bot.chat('Reached the destination.');
        } else {
            bot.chat('Failed to reach the destination.');
        }
    }
};
