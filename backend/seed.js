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

  const users = await User.insertMany(
    Array.from({ length: 10 }, (_, i) => ({
      employeeId: `user${i + 1}`,
      name: `User ${i + 1}`,
      password: hashedPassword,
    }))
  );

  const projects = await Project.insertMany([
    {
      name: 'Project Alpha',
      description: 'Main product development project',
      members: users.slice(0, 4).map((u) => u._id),
    },
    {
      name: 'Project Beta',
      description: 'Internal tools and automation',
      members: users.slice(3, 7).map((u) => u._id),
    },
    {
      name: 'Project Gamma',
      description: 'Client portal redesign',
      members: users.slice(6, 10).map((u) => u._id),
    },
  ]);

  for (const project of projects) {
    for (const userId of project.members) {
      await User.findByIdAndUpdate(userId, { $addToSet: { projects: project._id } });
    }
  }

  await Ticket.create([
    {
      title: 'Fix login bug',
      description: 'Login page crashes on wrong password',
      type: 'Bug',
      priority: 'High',
      status: 'Open',
      project: projects[0]._id,
      createdBy: users[0]._id,
      assignedTo: users[1]._id,
    },
    {
      title: 'Add dark mode',
      description: 'Implement dark mode toggle in settings',
      type: 'Feature',
      priority: 'Low',
      status: 'In Progress',
      project: projects[0]._id,
      createdBy: users[1]._id,
      assignedTo: users[2]._id,
    },
    {
      title: 'Dashboard performance issue',
      description: 'Dashboard loads slowly for large datasets',
      type: 'Bug',
      priority: 'Medium',
      status: 'Testing',
      project: projects[1]._id,
      createdBy: users[3]._id,
      assignedTo: users[4]._id,
    },
    {
      title: 'Export to CSV',
      description: 'Allow users to export ticket list to CSV',
      type: 'Feature',
      priority: 'Medium',
      status: 'Open',
      project: projects[1]._id,
      createdBy: users[4]._id,
      assignedTo: users[5]._id,
    },
    {
      title: 'Mobile responsive layout',
      description: 'Portal should work on mobile devices',
      type: 'Feature',
      priority: 'High',
      status: 'Open',
      project: projects[2]._id,
      createdBy: users[6]._id,
      assignedTo: users[7]._id,
    },
  ]);

  console.log('Seed data inserted successfully!');
  console.log('Users: user1 to user10, Password: 123456');
  console.log('Projects: Project Alpha, Project Beta, Project Gamma');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
