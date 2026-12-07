/**
 * PM2 config for bundlepeak.com on 13.140.168.178 (next to sellpify.com, flipbaz.com and the rankkw sites).
 *
 * Its own app name and port (127.0.0.1, PORT in server/.env, picked by scripts/server/setup.sh), so it never touches
 * the other sites on the server. The public reaches it through nginx (scripts/server/setup.sh).
 *
 *   pm2 logs bundlepeak            # live logs
 *
 * Deploys: bash scripts/deploy.sh
 */
const path = require("path");

module.exports = {
  apps: [
    {
      name: "bundlepeak",
      // Express API + the built React app on one port. Settings come from server/.env (dotenv, read from this folder).
      cwd: path.join(__dirname, "server"),
      script: "dist/index.js",
      node_args: `--max-old-space-size=${Number(process.env.NODE_HEAP_MB) || 512}`,
      exec_mode: "fork",
      instances: 1,
      autorestart: true,
      max_memory_restart: process.env.PM2_MAX_MEMORY || "768M",
      exp_backoff_restart_delay: 200,
      kill_timeout: 8000,
      merge_logs: true,
      time: true,
      env: {
        NODE_ENV: "production",
        HOST: "127.0.0.1",
      },
    },
  ],
};
