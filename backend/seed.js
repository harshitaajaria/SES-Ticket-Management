require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Project = require('./models/Project');
const Ticket = require('./models/Ticket');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await User.deleteMany({});
  await Project.deleteMany({});
  await Ticket.deleteMany({});

  const hashedPassword = await bcrypt.hash('123456', 10);

  const users = await User.insertMany([
    {
      employeeId: 'manager1',
      name: 'Manager One',
      password: hashedPassword,
      role: 'MANAGER',
      team: 'DevOps'
    },
    {
      employeeId: 'dev1',
      name: 'Developer One',
      password: hashedPassword,
      role: 'DEVELOPER',
      team: 'Frontend'
    },
    {
      employeeId: 'dev2',
      name: 'Developer Two',
      password: hashedPassword,
      role: 'DEVELOPER',
      team: 'Backend'
    },
    {
      employeeId: 'tester1',
      name: 'Tester One',
      password: hashedPassword,
      role: 'TESTER',
      team: 'QA'
    },
    ...Array.from({ length: 6 }, (_, i) => ({
      employeeId: `user${i + 5}`,
      name: `User ${i + 5}`,
      password: hashedPassword,
      role: 'DEVELOPER',
      team: 'General'
    }))
  ]);

  const projects = await Project.insertMany([
    {
      name: 'Project Alpha',
      description: 'Main product development project',
      modules: ['Auth', 'Dashboard', 'Tickets'],
      members: users.slice(0, 4).map((u) => u._id),
      deadline: new Date('2024-12-31'),
      status: 'Active'
    },
    {
      name: 'Project Beta',
      description: 'Internal tools and automation',
      modules: ['Tools', 'Automation'],
      members: users.slice(3, 7).map((u) => u._id),
      deadline: new Date('2024-10-15'),
      status: 'Active'
    },
    {
      name: 'Project Gamma',
      description: 'Client portal redesign',
      modules: ['Portal', 'UI/UX'],
      members: users.slice(6, 10).map((u) => u._id),
      deadline: new Date('2024-11-30'),
      status: 'On Hold'
    },
  ]);

  for (const project of projects) {
    for (const userId of project.members) {
      await User.findByIdAndUpdate(userId, { $addToSet: { projects: project._id } });
    }
  }

  const tickets = await Ticket.insertMany([
    {
      title: 'Fix login bug',
      description: 'Login page crashes on wrong password',
      type: 'Bug',
      priority: 'High',
      status: 'Open',
      module: 'Auth',
      project: projects[0]._id,
      createdBy: users[0]._id,
      assignedTo: users[1]._id,
      history: [{ action: 'Created', user: users[0]._id, details: 'Ticket created' }]
    },
    {
      title: 'Add dark mode',
      description: 'Implement dark mode toggle in settings',
      type: 'Feature',
      priority: 'Low',
      status: 'Moderation',
      module: 'Dashboard',
      project: projects[0]._id,
      createdBy: users[1]._id,
      assignedTo: users[2]._id,
      history: [{ action: 'Created', user: users[1]._id, details: 'Ticket created' }]
    },
    {
      title: 'Dashboard performance issue',
      description: 'Dashboard loads slowly for large datasets',
      type: 'Bug',
      priority: 'Medium',
      status: 'Fixing',
      module: 'Dashboard',
      project: projects[1]._id,
      createdBy: users[3]._id,
      assignedTo: users[4]._id,
      history: [{ action: 'Created', user: users[3]._id, details: 'Ticket created' }]
    },
    {
      title: 'Export to CSV',
      description: 'Allow users to export ticket list to CSV',
      type: 'Feature',
      priority: 'Medium',
      status: 'Testing',
      module: 'Tools',
      project: projects[1]._id,
      createdBy: users[4]._id,
      assignedTo: users[5]._id,
      history: [{ action: 'Created', user: users[4]._id, details: 'Ticket created' }]
    },
    {
      title: 'Mobile responsive layout',
      description: 'Portal should work on mobile devices',
      type: 'Feature',
      priority: 'High',
      status: 'Resolved',
      module: 'Portal',
      project: projects[2]._id,
      createdBy: users[6]._id,
      assignedTo: users[7]._id,
      history: [{ action: 'Created', user: users[6]._id, details: 'Ticket created' }]
    },
  ]);

  // Add some bookmarks
  await User.findByIdAndUpdate(users[1]._id, { bookmarks: [tickets[0]._id, tickets[1]._id] });

  console.log('Seed data inserted successfully!');
  console.log('Manager: manager1, Password: 123456');
  console.log('Developer: dev1, dev2, Password: 123456');
  console.log('Tester: tester1, Password: 123456');
  console.log('Projects: Project Alpha, Project Beta, Project Gamma');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
