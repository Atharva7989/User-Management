require('dotenv').config();
const { Sequelize } = require('sequelize');

// Prefer explicit env vars, otherwise fall back to src/config/config.json
const projectConfig = require('../src/config/config.json');
const env = process.env.NODE_ENV || 'development';
const cfg = projectConfig[env] || {};

const dbName = process.env.DB_NAME || cfg.database;
const dbUser = process.env.DB_USER || cfg.username;
const dbPass = process.env.DB_PASSWORD || cfg.password;
const dbHost = process.env.DB_HOST || cfg.host || '127.0.0.1';
const dbPort = process.env.DB_PORT || cfg.port || 5432;
const dbDialect = cfg.dialect || 'postgres';

if (!dbName || !dbUser) {
  console.error('Database name or user not provided. Set DB_NAME and DB_USER env vars or update src/config/config.json');
  process.exit(1);
}

const sequelize = new Sequelize(dbName, dbUser, dbPass, {
  host: dbHost,
  port: dbPort,
  dialect: dbDialect,
  logging: false,
});

(async () => {
  try {
    await sequelize.authenticate();
    console.log('DB connected');
    const qi = sequelize.getQueryInterface();

    // Check if password column exists
    const [passwordCheck] = await sequelize.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name='users' AND column_name='password'"
    );

    if (passwordCheck.length === 0) {
      console.log('Adding password column...');
      await qi.addColumn('users', 'password', { type: Sequelize.STRING, allowNull: false });
      console.log('password column added');
    } else {
      console.log('password column already exists');
    }

    // Check if role column exists
    const [roleCheck] = await sequelize.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name='users' AND column_name='role'"
    );

    if (roleCheck.length === 0) {
      console.log('Creating enum type and adding role column...');
      // create enum type safely if not exists
      await sequelize.query("DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_users_role') THEN CREATE TYPE \"enum_users_role\" AS ENUM('user','admin','superadmin'); END IF; END$$;");
      await qi.addColumn('users', 'role', { type: Sequelize.ENUM('user', 'admin', 'superadmin'), allowNull: false, defaultValue: 'user' });
      console.log('role column added');
    } else {
      console.log('role column already exists');
    }

    console.log('Done.');
    await sequelize.close();
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
})();
