const db = require('../db/database');
const bcrypt = require('bcryptjs');

// GET all users (admin only)
const getUsers = (req, res) => {
  const users = db.prepare(`
    SELECT id, name, email, role, status, created_at FROM users
  `).all();

  res.json({ count: users.length, users });
};

// GET single user (admin only)
const getUserById = (req, res) => {
  const { id } = req.params;

  const user = db.prepare(`
    SELECT id, name, email, role, status, created_at FROM users WHERE id = ?
  `).get(id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({ user });
};

// UPDATE user role or status (admin only)
const updateUser = (req, res) => {
  const { id } = req.params;
  const { role, status } = req.body;

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  if (role && !['admin', 'analyst', 'viewer'].includes(role)) {
    return res.status(400).json({ error: 'Role must be admin, analyst or viewer' });
  }

  if (status && !['active', 'inactive'].includes(status)) {
    return res.status(400).json({ error: 'Status must be active or inactive' });
  }

  db.prepare(`
    UPDATE users SET
      role = COALESCE(?, role),
      status = COALESCE(?, status)
    WHERE id = ?
  `).run(role || null, status || null, id);

  const updatedUser = db.prepare(`
    SELECT id, name, email, role, status FROM users WHERE id = ?
  `).get(id);

  res.json({
    message: 'User updated successfully',
    user: updatedUser
  });
};

// DELETE user (admin only)
const deleteUser = (req, res) => {
  const { id } = req.params;

  // Prevent admin from deleting themselves
  if (parseInt(id) === req.user.id) {
    return res.status(400).json({ error: 'You cannot delete your own account' });
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  db.prepare('DELETE FROM users WHERE id = ?').run(id);

  res.json({ message: 'User deleted successfully' });
};

module.exports = { getUsers, getUserById, updateUser, deleteUser };