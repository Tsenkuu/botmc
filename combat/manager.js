import { Logger } from '../utils/logger.js';

export const CombatManager = {
    fightMob: async (bot, mobName = null) => {
        // filter entities to find mobs
        const entity = bot.nearestEntity(e => {
            if (e.type !== 'mob') return false;
            if (mobName && e.name !== mobName) return false;
            // Ignore friendly mobs for basic fight unless explicitly told
            return e.kind === 'Hostile mobs' || e.name === mobName;
        });

        if (!entity) {
            Logger.warn('No enemies found nearby.');
            return false;
        }

        bot.chat(`Engaging combat with ${entity.name}!`);
        
        // Equip best weapon
        const swords = bot.inventory.items().filter(item => item.name.includes('sword'));
        if (swords.length > 0) {
            try {
                await bot.equip(swords[0], 'hand');
            } catch (err) {
                Logger.warn(`Could not equip sword: ${err.message}`);
            }
        }

        // Equip shield if available
        const shields = bot.inventory.items().filter(item => item.name === 'shield');
        if (shields.length > 0) {
            try {
                await bot.equip(shields[0], 'off-hand');
            } catch (err) {
                Logger.warn(`Could not equip shield: ${err.message}`);
            }
        }

        bot.pvp.attack(entity);
        return true;
    },

    stopFighting: (bot) => {
        bot.pvp.stop();
        bot.chat('Stopped fighting.');
    }
};
