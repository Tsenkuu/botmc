import { Logger } from '../utils/logger.js';
import { MiningUtils } from '../utils/mining.js';
import { CombatManager } from '../combat/manager.js';
import { MovementUtils } from '../pathfinding/manager.js';

export class AIController {
    constructor(bot) {
        this.bot = bot;
        this.state = 'IDLE';
        this.stage = 0; // 0: Idle, 1: Wood, 2: Iron, 3: Diamond, 4: Nether, 5: Stronghold, 6: End
        this.isRunning = false;
    }

    startProgression() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.stage = 1;
        this.bot.chat('Starting automatic progression! Goal: Defeat the Ender Dragon.');
        this.loop();
    }

    stopProgression() {
        this.isRunning = false;
        this.state = 'IDLE';
        this.stage = 0;
        this.bot.chat('Stopping automatic progression.');
    }

    async loop() {
        while (this.isRunning) {
            try {
                await this.executeCurrentStage();
            } catch (err) {
                Logger.error(`Error in AI loop: ${err.message}`);
                await this.sleep(5000); // Wait before retrying
            }
            await this.sleep(1000);
        }
    }

    async executeCurrentStage() {
        switch (this.stage) {
            case 1:
                await this.stageOneWood();
                break;
            case 2:
                // Iron
                this.bot.chat('Stage 2: Iron gathering not fully implemented yet.');
                this.stage = 3;
                break;
            case 3:
                // Diamond
                this.bot.chat('Stage 3: Diamond gathering not fully implemented yet.');
                this.stage = 4;
                break;
            case 4:
            case 5:
            case 6:
                this.bot.chat('Endgame stages not fully implemented. Stopping.');
                this.stopProgression();
                break;
            default:
                this.stopProgression();
                break;
        }
    }

    async stageOneWood() {
        this.state = 'GATHERING_WOOD';
        this.bot.chat('Stage 1: Gathering Wood.');
        
        // Find oak_log
        const success = await MiningUtils.mineBlock(this.bot, 'oak_log', 5);
        if (success) {
            this.bot.chat('Got wood. Proceeding to next stage.');
            this.stage = 2;
        } else {
            this.bot.chat('Could not find wood, retrying in 5 seconds...');
            await this.sleep(5000);
        }
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
