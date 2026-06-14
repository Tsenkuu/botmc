import { Builder } from '../building/builder.js';

export default {
    name: 'buildhouse',
    description: 'Commands the bot to build a simple house',
    execute: async (bot, username, args) => {
        await Builder.buildSimpleHouse(bot);
    }
};
