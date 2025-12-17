const express = require('express');
const router = express.Router();
const userController = require('../controller/userController');
const { authenticateJWT, authorizeRoles, authorizeSelfOrRoles } = require('../middleware/auth');

// Public routes
router.post('/register', userController.register);
router.post('/login', userController.login);

// Protected routes
router.post('/', authenticateJWT, authorizeRoles(['admin', 'superadmin']), userController.createUser);
router.get('/', authenticateJWT, authorizeRoles(['admin', 'superadmin']), userController.getAllUsers);
router.get('/:id', authenticateJWT, authorizeSelfOrRoles(['admin', 'superadmin']), userController.getUserById);
router.put('/:id', authenticateJWT, authorizeRoles(['superadmin']), userController.updateUser);
router.delete('/:id', authenticateJWT, authorizeRoles(['superadmin']), userController.deleteUser);

module.exports = router;
