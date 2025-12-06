const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const permit = require('../middleware/rbac');
const taskController = require('../controllers/taskController');

router.use(auth);

router.post('/', permit('manager'), taskController.createTask);
router.get('/', taskController.getTasks);
router.get('/:id', taskController.getTask);
router.put('/:id', taskController.updateTask);
router.delete('/:id', permit('manager'), taskController.deleteTask);
router.get('/:id/activities', taskController.getActivitiesForTask);

module.exports = router;
