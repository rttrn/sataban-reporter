const fs = require('fs');
const path = require('path');

function loadPosConfig(name = '24-pos') {
  const configPath = path.resolve(__dirname, '../config', `${name}.json`);
  if (!fs.existsSync(configPath)) {
    throw new Error(`Configuration file not found: ${configPath}`);
  }
  const raw = fs.readFileSync(configPath, 'utf8');
  const config = JSON.parse(raw);
  const username = config?.Login?.Username;
  const password = config?.Login?.Password;
  if (typeof username !== 'string' || !username.trim() || typeof password !== 'string' || !password.trim()) {
    throw new Error(`Invalid Login configuration in ${name}.json`);
  }
  return {
    Login: {
      Username: username,
      Password: password
    }
  };
}

module.exports = {
  loadPosConfig
};
