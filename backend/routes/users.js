const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const permit = require('../middleware/rbac');
const { listUsers } = require('../controllers/userController');

router.use(auth);
router.get('/', permit('manager'), listUsers);

module.exports = router;
