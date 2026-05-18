const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  ticketId: { type: String, unique: true },
  title: { type: String, required: true },
  description: { type: String },
  type: { type: String, enum: ['Bug', 'Feature'], default: 'Bug' },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  status: { type: String, enum: ['Open', 'Moderation', 'Fixing', 'Testing', 'Resolved', 'On Hold'], default: 'Open' },
  module: { type: String },
  effort: { type: Number, default: 0 }, // hours
  testStatus: { type: String, enum: ['Pass', 'Fail', ''], default: '' },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  history: [{
    action: String,
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: { type: Date, default: Date.now },
    details: String
  }]
}, { timestamps: true });

ticketSchema.pre('save', async function (next) {
  if (this.isNew) {
    const project = await mongoose.model('Project').findById(this.project).select('name');
    const prefix = project
      ? project.name.replace(/[^A-Za-z0-9]/g, '').toUpperCase() || 'PRJ'
      : 'PRJ';

    const latestTicket = await mongoose.model('Ticket')
      .findOne({ project: this.project, ticketId: { $regex: `^${prefix}-\\d{4}$` } })
      .sort({ ticketId: -1 })
      .select('ticketId');

    let nextNumber = 1;
    if (latestTicket && latestTicket.ticketId) {
      const parts = latestTicket.ticketId.split('-');
      nextNumber = parseInt(parts[parts.length - 1], 10) + 1;
    }

    this.ticketId = `${prefix}-${String(nextNumber).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Ticket', ticketSchema);
