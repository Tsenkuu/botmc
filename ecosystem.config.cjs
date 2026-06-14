module.exports = {
  apps: [{
    name: "minecraft-ai-bot",
    script: "./bot.js",
    watch: false,
    autorestart: true,
    max_restarts: 10,
    restart_delay: 5000,
    env: {
      NODE_ENV: "development",
    },
    env_production: {
      NODE_ENV: "production",
    }
  }]
};
