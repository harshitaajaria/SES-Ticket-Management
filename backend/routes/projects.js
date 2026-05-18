const express = require('express');
const Project = require('../models/Project');
const User = require('../models/User');
const Ticket = require('../models/Ticket');
const { auth, requireRole } = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    let projects;
    if (req.user.role === 'MANAGER') {
      projects = await Project.find().populate('members', 'name employeeId');
    } else {
      projects = await Project.find({ members: req.user.id }).populate('members', 'name employeeId');
    }
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('members', 'name employeeId');
    if (!project) return res.status(404).json({ message: 'Project not found' });
    // Check access
    if (req.user.role !== 'MANAGER' && !project.members.some(m => m._id.toString() === req.user.id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id/stats', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (req.user.role !== 'MANAGER' && !project.members.includes(req.user.id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const tickets = await Ticket.find({ project: req.params.id });
    const stats = {
      total: tickets.length,
      open: tickets.filter(t => t.status === 'Open').length,
      resolved: tickets.filter(t => t.status === 'Resolved').length,
      inProgress: tickets.filter(t => ['Moderation', 'Fixing', 'Testing'].includes(t.status)).length,
    };
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', auth, requireRole(['MANAGER']), async (req, res) => {
  try {
    const { name, description, modules, members, deadline, status } = req.body;
    const project = await Project.create({ name, description, modules, members, deadline, status });
    // Add project to members
    await User.updateMany({ _id: { $in: members } }, { $push: { projects: project._id } });
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.put('/:id', auth, requireRole(['MANAGER']), async (req, res) => {
  try {
    const { name, description, modules, members, deadline, status } = req.body;
    const project = await Project.findByIdAndUpdate(req.params.id, { name, description, modules, members, deadline, status }, { new: true });
    if (!project) return res.status(404).json({ message: 'Project not found' });
    // Update members' projects
    await User.updateMany({}, { $pull: { projects: req.params.id } });
    await User.updateMany({ _id: { $in: members } }, { $push: { projects: req.params.id } });
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', auth, requireRole(['MANAGER']), async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    // Remove from users
    await User.updateMany({ projects: req.params.id }, { $pull: { projects: req.params.id } });
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id/add-member', auth, requireRole(['MANAGER']), async (req, res) => {
  try {
    const { memberId } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    
    if (!project.members.includes(memberId)) {
      project.members.push(memberId);
      await project.save();
      await User.findByIdAndUpdate(memberId, { $push: { projects: req.params.id } });
    }
    
    await project.populate('members', 'name employeeId');
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id/remove-member', auth, requireRole(['MANAGER']), async (req, res) => {
  try {
    const { memberId } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    
    project.members = project.members.filter(m => m.toString() !== memberId);
    await project.save();
    await User.findByIdAndUpdate(memberId, { $pull: { projects: req.params.id } });
    
    await project.populate('members', 'name employeeId');
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
