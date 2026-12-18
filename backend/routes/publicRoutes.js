const express = require('express');
const rateLimit = require('express-rate-limit');
const { getPublicDue } = require('../controllers/publicBillController');

const router = express.Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again later.' },
});

router.get('/bill-due', limiter, getPublicDue); // GET only, no login

module.exports = router;