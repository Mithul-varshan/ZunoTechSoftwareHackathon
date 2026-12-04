module.exports = {
  apps: [
    {
      name: 'zunotech-hackathon-api',
      cwd: '/var/www/zunotech-hackathon/backend',
      script: 'src/server.js',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
      max_memory_restart: '500M',
      error_file: '/var/log/zunotech-hackathon/api-error.log',
      out_file: '/var/log/zunotech-hackathon/api-out.log',
      time: true,
    },
  ],
};

