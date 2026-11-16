/**
 * @description pm2 configuration file (pm2 must be installed on the host: npm install --global pm2).
 * The TypeScript entry point (server.ts) is run by Node with the tsx loader, without any build step; this works in
 * cluster mode too (pm2 passes node_args to every worker). The port is read from config/env/.env (APP_PORT).
 * @example
 *  production mode :: npm run deploy:prod   (pm2 start ecosystem.config.js --only prod)
 *  development mode :: npm run deploy:dev   (pm2 start ecosystem.config.js --only dev)
 */
const app = {
    script: 'server.ts', // entry point
    interpreter: 'node', // run by node...
    node_args: '--import tsx', // ...with the tsx loader (TypeScript, decorators)
    exec_mode: 'cluster', // 'cluster' or 'fork'
    instance_var: 'INSTANCE_ID', // instance variable
    autorestart: true, // auto restart if process crash
    watch: false, // files change automatic restart
    ignore_watch: ['node_modules', 'logs', 'src/core/cache'], // ignore files change
    max_memory_restart: '1G', // restart if process use more than 1G memory
    merge_logs: true, // if true, stdout and stderr will be merged and sent to pm2 log
    output: './logs/access.log', // pm2 log file
    error: './logs/error.log', // pm2 error log file
};

/**
 * pm2 is the process supervisor here: OPTICORE_HMR_CHILD tells opticore-webapp not to start its hot reload
 * supervisor (on whenever the WebServer gets hotReload options or HMR_ENABLED=true), which would watch the files and
 * respawn process.argv[1] (pm2's own container script) outside pm2, where it crashes.
 */
const env = { OPTICORE_HMR_CHILD: '1' };

module.exports = {
    apps: [
        {
            ...app,
            name: 'prod', // pm2 start App name
            instances: 2, // pm2 instance count
            env: { ...env, NODE_ENV: 'production' }, // environment variables
        },
        {
            ...app,
            name: 'dev', // pm2 start App name
            instances: 1, // pm2 instance count
            env: { ...env, NODE_ENV: 'development' }, // environment variables
        },
    ],
    deploy: {
        production: {
            user: 'user',
            host: '0.0.0.0',
            ref: 'origin/master',
            repo: 'https://github.com/guyzoum77/opticore-api-restfull-template-postgresdb.git',
            path: '/var/www/opticore-api-restfull-template-postgresdb', // deployment directory on the host
            'post-deploy': 'npm ci && pm2 reload ecosystem.config.js --only prod',
        },
    },
};
