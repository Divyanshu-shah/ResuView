const express = require('express');
const router = express.Router();
const { apiLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');
const contactController = require('../controllers/contact.controller');
const { contactSchema } = require('../validators/contact.validator');

// Public route with rate limiting
router.post('/', apiLimiter, validate(contactSchema), contactController.submitContact);

module.exports = router;
