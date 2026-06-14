export default {
    name: 'finishminecraft',
    description: 'Starts the automated progression to beat the Ender Dragon',
    execute: async (bot, username, args) => {
        if (!bot.ai) {
            bot.chat('AI controller is not initialized.');
            return;
        }

        if (bot.ai.isRunning) {
            bot.chat('I am already working on finishing the game.');
        } else {
            bot.ai.startProgression();
        }
    }
};
