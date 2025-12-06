const Task = require('../models/Task');
const Activity = require('../models/Activity');

exports.createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, dueDate, priority } = req.body;
    const task = await Task.create({
      title, description, assignedTo, dueDate, priority,
      createdBy: req.user._id
    });

    await Activity.create({ taskId: task._id, action: 'created', performedBy: req.user._id, details: { title } });

    const saved = await Task.findById(task._id).populate('assignedTo createdBy', 'name email role');
    req.io && assignedTo && req.io.to(String(assignedTo)).emit('task-created', saved);
    res.status(201).json(saved);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error creating task' });
  }
};

exports.getTasks = async (req, res) => {
  try {
    const { page = 1, limit = 10, assignedTo, createdBy, status } = req.query;
    const filters = {};
    if (assignedTo) filters.assignedTo = assignedTo;
    if (createdBy) filters.createdBy = createdBy;
    if (status) filters.status = status;

    if (req.user.role === 'user') {
      filters.assignedTo = req.user._id;
    }

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Task.find(filters).populate('assignedTo createdBy','name email role').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Task.countDocuments(filters)
    ]);

    res.json({ items, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching tasks' });
  }
};

exports.getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('assignedTo createdBy','name email role');
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (req.user.role === 'user' && String(task.assignedTo?._id) !== String(req.user._id) && String(task.createdBy._id) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching task' });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const update = req.body;

    const task = await Task.findById(id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    if (req.user.role === 'user') {
      if (String(task.assignedTo) !== String(req.user._id)) return res.status(403).json({ message: 'Forbidden' });
      if (!update.status) return res.status(403).json({ message: 'Users can only update status' });
    }

    const prev = task.toObject();
    Object.assign(task, update);
    await task.save();

    await Activity.create({ taskId: task._id, action: 'updated', performedBy: req.user._id, details: { before: prev, after: task } });

    const populated = await Task.findById(task._id).populate('assignedTo createdBy','name email role');

    req.io && populated.assignedTo && req.io.to(String(populated.assignedTo._id)).emit('task-updated', populated);

    res.json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error updating task' });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    if (req.user.role !== 'manager') return res.status(403).json({ message: 'Only managers can delete tasks' });

    await Task.deleteOne({ _id: task._id });
    await Activity.create({ taskId: task._id, action: 'deleted', performedBy: req.user._id, details: { title: task.title } });

    req.io && task.assignedTo && req.io.to(String(task.assignedTo)).emit('task-deleted', { id: task._id });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error deleting task' });
  }
};

exports.getActivitiesForTask = async (req, res) => {
  try {
    const activities = await Activity.find({ taskId: req.params.id }).populate('performedBy','name email').sort({ createdAt: -1 });
    res.json(activities);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching activities' });
  }
};
