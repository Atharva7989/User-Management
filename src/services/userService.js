const User = require('../models/user');
const bcrypt = require('bcrypt');

const createUser = async (data) => await User.create(data);
const getAllUsers = async () => await User.findAll();
const getUserById = async (id) => await User.findByPk(id);

const updateUser = async (id, newData) => {
  const user = await User.findByPk(id);
  if (!user) return null;

  const allowedFields = ['name', 'email', 'password', 'age', 'role'];
  const updateData = {};
  for (const key of allowedFields) {
    if (newData[key] !== undefined) updateData[key] = newData[key];
  }

  // If email is being updated, check uniqueness
  if (updateData.email && updateData.email !== user.email) {
    const existing = await User.findOne({ where: { email: updateData.email } });
    if (existing) {
      throw new Error('Email already exists');
    }
  }

  // Hash password if present
  if (updateData.password) {
    const bcrypt = require('bcrypt');
    updateData.password = await bcrypt.hash(updateData.password, 10);
  }

  try {
    return await user.update(updateData);
  } catch (err) {
    console.error('Sequelize update error:', err);
    throw err;
  }
};


const deleteUser = async (id) => await User.destroy({ where: { id } });

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
