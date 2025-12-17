"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Ensure enum type exists (Postgres)
    await queryInterface.sequelize.query("DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_users_role') THEN CREATE TYPE \"enum_users_role\" AS ENUM('user','admin','superadmin'); END IF; END$$;");

    // Add password column if missing
    const [passwordCheck] = await queryInterface.sequelize.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name='users' AND column_name='password'"
    );
    if (passwordCheck.length === 0) {
      await queryInterface.addColumn('users', 'password', { type: Sequelize.STRING, allowNull: false });
    }

    // Add role column if missing
    const [roleCheck] = await queryInterface.sequelize.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name='users' AND column_name='role'"
    );
    if (roleCheck.length === 0) {
      await queryInterface.addColumn('users', 'role', { type: Sequelize.ENUM('user', 'admin', 'superadmin'), allowNull: false, defaultValue: 'user' });
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Remove columns if they exist
    const [passwordCheck] = await queryInterface.sequelize.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name='users' AND column_name='password'"
    );
    if (passwordCheck.length > 0) {
      await queryInterface.removeColumn('users', 'password');
    }

    const [roleCheck] = await queryInterface.sequelize.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name='users' AND column_name='role'"
    );
    if (roleCheck.length > 0) {
      await queryInterface.removeColumn('users', 'role');
    }

    // Drop enum type (Postgres)
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_users_role";');
  },
};
