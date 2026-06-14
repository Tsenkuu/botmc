export default {
    name: 'status',
    description: 'Replies with the bot status',
    execute: async (bot, username, args) => {
        const health = bot.health;
        const food = bot.food;
        const pos = bot.entity.position;
        bot.chat(`Status: HP ${health}/20, Food ${food}/20. Location: X: ${Math.floor(pos.x)}, Y: ${Math.floor(pos.y)}, Z: ${Math.floor(pos.z)}`);
    }
};
