import { Logger } from '../utils/logger.js';
import fs from 'fs';

export const Memory = {
    data: {},

    load: () => {
        try {
            if (fs.existsSync('./memory/data.json')) {
                const file = fs.readFileSync('./memory/data.json', 'utf8');
                Memory.data = JSON.parse(file);
            }
        } catch (err) {
            Logger.error('Failed to load memory: ' + err.message);
        }
    },

    save: () => {
        try {
            fs.writeFileSync('./memory/data.json', JSON.stringify(Memory.data, null, 2));
        } catch (err) {
            Logger.error('Failed to save memory: ' + err.message);
        }
    },

    rememberLocation: (name, position) => {
        if (!Memory.data.locations) Memory.data.locations = {};
        Memory.data.locations[name] = { x: position.x, y: position.y, z: position.z };
        Memory.save();
    },

    getLocation: (name) => {
        return Memory.data.locations ? Memory.data.locations[name] : null;
    }
};

Memory.load();
