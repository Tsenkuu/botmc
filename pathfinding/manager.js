import { goals } from 'mineflayer-pathfinder';
const { GoalNear, GoalBlock, GoalFollow } = goals;

export const MovementUtils = {
    goToPosition: async (bot, x, y, z) => {
        bot.pathfinder.setMovements(bot.pathfinder.movements);
        const goal = new GoalBlock(x, y, z);
        try {
            await bot.pathfinder.goto(goal);
            return true;
        } catch (error) {
            console.error(`Failed to navigate to ${x}, ${y}, ${z}:`, error);
            return false;
        }
    },
    
    goToPlayer: async (bot, playerName, distance = 2) => {
        const target = bot.players[playerName]?.entity;
        if (!target) return false;
        
        bot.pathfinder.setMovements(bot.pathfinder.movements);
        const goal = new GoalNear(target.position.x, target.position.y, target.position.z, distance);
        try {
            await bot.pathfinder.goto(goal);
            return true;
        } catch (error) {
            console.error(`Failed to navigate to player ${playerName}:`, error);
            return false;
        }
    },

    followPlayer: (bot, playerName, distance = 2) => {
        const target = bot.players[playerName]?.entity;
        if (!target) return false;

        bot.pathfinder.setMovements(bot.pathfinder.movements);
        const goal = new GoalFollow(target, distance);
        bot.pathfinder.setGoal(goal, true); // true for dynamic goal
        return true;
    },

    stopMoving: (bot) => {
        bot.pathfinder.setGoal(null);
    }
};
