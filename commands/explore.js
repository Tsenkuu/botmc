import { Explorer } from '../exploration/explorer.js';

export default {
    name: 'explore',
    description: 'Tells the bot to explore randomly',
    execute: async (bot, username, args) => {
        await Explorer.exploreRandomly(bot);
    }
};
