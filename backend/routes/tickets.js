const express = require('express');
const Ticket = require('../models/Ticket');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { auth, requireRole } = require('../middleware/auth');
const router = express.Router();

// Get tickets for user based on role
router.get('/my-tickets', auth, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'MANAGER') {
      // Managers see all tickets
      query = {};
    } else {
      // Developers and Testers see tickets assigned to them or created by them
      query = { $or: [{ assignedTo: req.user.id }, { createdBy: req.user.id }] };
    }
    const tickets = await Ticket.find(query)
      .populate({
        path: 'project',
        select: 'name members',
        populate: { path: 'members', select: 'name employeeId' }
      })
      .populate('createdBy', 'name employeeId')
      .populate('assignedTo', 'name employeeId')
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get assigned tickets
router.get('/assigned', auth, async (req, res) => {
  try {
    const tickets = await Ticket.find({ assignedTo: req.user.id })
      .populate({
        path: 'project',
        select: 'name members',
        populate: { path: 'members', select: 'name employeeId' }
      })
      .populate('createdBy', 'name employeeId')
      .populate('assignedTo', 'name employeeId')
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get reported tickets
router.get('/reported', auth, async (req, res) => {
  try {
    const tickets = await Ticket.find({ createdBy: req.user.id })
      .populate({
        path: 'project',
        select: 'name members',
        populate: { path: 'members', select: 'name employeeId' }
      })
      .populate('createdBy', 'name employeeId')
      .populate('assignedTo', 'name employeeId')
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get on hold tickets
router.get('/on-hold', auth, async (req, res) => {
  try {
    const tickets = await Ticket.find({ status: 'On Hold', assignedTo: req.user.id })
      .populate({
        path: 'project',
        select: 'name members',
        populate: { path: 'members', select: 'name employeeId' }
      })
      .populate('createdBy', 'name employeeId')
      .populate('assignedTo', 'name employeeId')
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/project/:projectId', auth, async (req, res) => {
  try {
    // Check if user is member of project
    const project = await require('../models/Project').findById(req.params.projectId);
    if (!project.members.includes(req.user.id) && req.user.role !== 'MANAGER') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const tickets = await Ticket.find({ project: req.params.projectId })
      .populate({
        path: 'project',
        select: 'name members',
        populate: { path: 'members', select: 'name employeeId' }
      })
      .populate('createdBy', 'name employeeId')
      .populate('assignedTo', 'name employeeId')
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate({
        path: 'project',
        select: 'name members',
        populate: { path: 'members', select: 'name employeeId' }
      })
      .populate('createdBy', 'name employeeId')
      .populate('assignedTo', 'name employeeId')
      .populate('history.user', 'name');
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    // Check access
    if (req.user.role !== 'MANAGER' && ticket.assignedTo?.toString() !== req.user.id && ticket.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', auth, requireRole(['MANAGER', 'TESTER']), async (req, res) => {
  try {
    const { title, description, type, priority, assignedTo, project, module } = req.body;
    const ticket = await Ticket.create({
      title, description, type, priority, assignedTo, project, module,
      createdBy: req.user.id,
      history: [{ action: 'Created', user: req.user.id, details: 'Ticket created' }]
    });
    // Notify assigned user
    if (assignedTo) {
      await Notification.create({
        user: assignedTo,
        message: `You have been assigned to ticket ${ticket.ticketId}: ${title}`
      });
    }
    res.status(201).json(ticket);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

router.put('/:id/status', auth, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    // Check permissions
    if (req.user.role === 'DEVELOPER' && ticket.assignedTo?.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    if (req.user.role === 'TESTER' && ticket.assignedTo?.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const oldStatus = ticket.status;
    ticket.status = req.body.status;
    ticket.history.push({
      action: 'Status Updated',
      user: req.user.id,
      details: `Status changed from ${oldStatus} to ${req.body.status}`
    });
    await ticket.save();
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id/assign', auth, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    const isManager = req.user.role === 'MANAGER';
    const isCurrentAssignee = ticket.assignedTo?.toString() === req.user.id;
    if (!isManager && !(isCurrentAssignee && ticket.status === 'Resolved')) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await ticket.populate({ path: 'project', select: 'members' });
    const memberIds = ticket.project?.members?.map((m) => m.toString()) || [];
    if (req.body.assignedTo && !memberIds.includes(req.body.assignedTo)) {
      return res.status(400).json({ message: 'Forwarding is allowed only to users in the same project' });
    }

    const assignee = req.body.assignedTo
      ? await User.findById(req.body.assignedTo).select('name')
      : null;
    const forwarder = await User.findById(req.user.id).select('name');

    const oldAssigned = ticket.assignedTo?.toString();
    ticket.assignedTo = req.body.assignedTo || null;

    if (req.body.assignedTo && oldAssigned && req.body.assignedTo !== oldAssigned) {
      ticket.history.push({
        action: 'Forwarded',
        user: req.user.id,
        details: `Forwarded by ${forwarder?.name || 'Unknown'} to ${assignee?.name || req.body.assignedTo}`
      });
    } else if (req.body.assignedTo && !oldAssigned) {
      ticket.history.push({
        action: 'Assigned',
        user: req.user.id,
        details: `Assigned to ${assignee?.name || req.body.assignedTo}`
      });
    } else {
      ticket.history.push({
        action: 'Assigned',
        user: req.user.id,
        details: req.body.assignedTo ? `Assigned to ${assignee?.name || req.body.assignedTo}` : 'Unassigned'
      });
    }
    await ticket.save();
    if (req.body.assignedTo && req.body.assignedTo !== oldAssigned?.toString()) {
      await Notification.create({
        user: req.body.assignedTo,
        message: `You have been assigned to ticket ${ticket.ticketId}: ${ticket.title}`
      });
    }
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id/effort', auth, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    if (req.user.role === 'DEVELOPER' && ticket.assignedTo?.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    ticket.effort = req.body.effort;
    ticket.history.push({
      action: 'Effort Updated',
      user: req.user.id,
      details: `Effort set to ${req.body.effort} hours`
    });
    await ticket.save();
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id/test-status', auth, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    if (req.user.role === 'TESTER' && ticket.assignedTo?.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    ticket.testStatus = req.body.testStatus;
    ticket.history.push({
      action: 'Test Status Updated',
      user: req.user.id,
      details: `Test status set to ${req.body.testStatus}`
    });
    await ticket.save();
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Bookmarks
router.post('/:id/bookmark', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (user.bookmarks.includes(req.params.id)) {
      user.bookmarks.pull(req.params.id);
    } else {
      user.bookmarks.push(req.params.id);
    }
    await user.save();
    res.json({ bookmarked: user.bookmarks.includes(req.params.id) });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/bookmarks/list', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('bookmarks');
    const tickets = await Ticket.find({ _id: { $in: user.bookmarks } })
      .populate({
        path: 'project',
        select: 'name members',
        populate: { path: 'members', select: 'name employeeId' }
      })
      .populate('createdBy', 'name employeeId')
      .populate('assignedTo', 'name employeeId')
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
