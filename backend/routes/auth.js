const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

router.post('/login', async (req, res) => {
  const { employeeId, password } = req.body;
  try {
    const user = await User.findOne({ employeeId }).populate('projects');
    if (!user || !(await user.matchPassword(password)))
      return res.status(400).json({ message: 'Invalid Employee ID or Password' });

    const token = jwt.sign({ id: user._id, employeeId: user.employeeId }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, employeeId: user.employeeId } });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/register', async (req, res) => {
  const { employeeId, name, password } = req.body;
  try {
    if (await User.findOne({ employeeId }))
      return res.status(400).json({ message: 'Employee ID already registered' });

    const user = await User.create({ employeeId, name, password });
    const token = jwt.sign({ id: user._id, employeeId: user.employeeId }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: user._id, name: user.name, employeeId: user.employeeId } });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
