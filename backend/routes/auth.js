const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { auth, requireRole } = require('../middleware/auth');
const router = express.Router();

router.post('/login', async (req, res) => {
  const { employeeId: rawEmployeeId, password } = req.body;
  const employeeId = rawEmployeeId?.trim().toLowerCase();
  try {
    const user = await User.findOne({ employeeId }).populate('projects');
    if (!user || !(await user.matchPassword(password)))
      return res.status(400).json({ message: 'Invalid Employee ID or Password' });

    const token = jwt.sign({ id: user._id, employeeId: user.employeeId, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, employeeId: user.employeeId, role: user.role, team: user.team } });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/register', auth, requireRole(['MANAGER']), async (req, res) => {
  const { employeeId: rawEmployeeId, name, password, role, team } = req.body;
  const employeeId = rawEmployeeId?.trim().toLowerCase();
  try {
    if (await User.findOne({ employeeId }))
      return res.status(400).json({ message: 'Employee ID already registered' });

    const user = await User.create({ employeeId, name, password, role, team });
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/users', auth, requireRole(['MANAGER']), async (req, res) => {
  try {
    const users = await User.find().select('employeeId name role team');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
