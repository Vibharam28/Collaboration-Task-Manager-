const mongoose = require('mongoose');

const ActivitySchema = new mongoose.Schema({
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
  action: { type: String, required: true },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  details: Object
}, { timestamps: true });

module.exports = mongoose.model('Activity', ActivitySchema);
