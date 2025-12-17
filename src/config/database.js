const { Sequelize } = require('sequelize');
require('dotenv').config();

// Support falling back to src/config/config.json when env vars are not provided
const fs = require('fs');
const path = require('path');
let cfg = {};
try {
  const configPath = path.join(__dirname, 'config.json');
  if (fs.existsSync(configPath)) {
    const all = require(configPath);
    const env = process.env.NODE_ENV || 'development';
    cfg = all[env] || {};
  }
} catch (e) {
  // ignore
}

const dbName = process.env.DB_NAME || cfg.database;
const dbUser = process.env.DB_USER || cfg.username;
// Ensure password is a string (pg expects string for SCRAM auth)
const dbPass = (process.env.DB_PASSWORD !== undefined) ? String(process.env.DB_PASSWORD) : (cfg.password !== undefined ? String(cfg.password) : '');
const dbHost = process.env.DB_HOST || cfg.host || '127.0.0.1';
const dbPort = process.env.DB_PORT || cfg.port || 5432;
const dbDialect = cfg.dialect || 'postgres';

const sequelize = new Sequelize(dbName, dbUser, dbPass, {
  host: dbHost,
  port: dbPort,
  dialect: dbDialect,
  logging: false,
});

module.exports = sequelize;
