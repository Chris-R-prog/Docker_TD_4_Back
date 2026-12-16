const express = require('express');
const router = express.Router();
const { getProfile } = require('../controller/user.controller');

router.get('/me', getProfile);

module.exports = router;
