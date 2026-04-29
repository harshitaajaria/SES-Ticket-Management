const express = require('express');
const Ticket = require('../models/Ticket');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/my-pendency', auth, async (req, res) => {
  try {
    const tickets = await Ticket.find({ assignedTo: req.user.id })
      .populate('project', 'name')
      .populate('createdBy', 'name employeeId')
      .populate('assignedTo', 'name employeeId')
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/project/:projectId', auth, async (req, res) => {
  try {
    const tickets = await Ticket.find({ project: req.params.projectId })
      .populate('createdBy', 'name employeeId')
      .populate('assignedTo', 'name employeeId')
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('project', 'name')
      .populate('createdBy', 'name employeeId')
      .populate('assignedTo', 'name employeeId');
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    res.json(ticket);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { title, description, type, priority, assignedTo, project } = req.body;
    const ticket = await Ticket.create({
      title, description, type, priority, assignedTo, project,
      createdBy: req.user.id,
    });
    res.status(201).json(ticket);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.put('/:id/status', auth, async (req, res) => {
  try {
    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json(ticket);
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
