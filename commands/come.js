import { MovementUtils } from '../pathfinding/manager.js';

export default {
    name: 'come',
    description: 'Tells the bot to come to your location',
    execute: async (bot, username, args) => {
        bot.chat(`Coming to you, ${username}!`);
        const success = await MovementUtils.goToPlayer(bot, username);
        if (!success) {
            bot.chat(`I can't find you or can't reach you, ${username}.`);
        } else {
            bot.chat(`I have arrived.`);
        }
    }
};
