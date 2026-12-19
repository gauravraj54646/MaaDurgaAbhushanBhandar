const express = require('express');
const rateLimit = require('express-rate-limit');
const { getPublicDue,
        getPublicBill,
        getPublicBillPhoto, } = require('../controllers/publicBillController');

const router = express.Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again later.' },
});

router.get('/bill-due', limiter, getPublicDue); // GET only, no login
router.get('/bill', limiter, getPublicBill);
router.get('/bill-photo', limiter, getPublicBillPhoto);

module.exports = router;