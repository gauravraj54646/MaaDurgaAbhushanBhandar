const Bill = require('../models/Bill');

const getPublicDue = async (req, res) => {
  try {
    const billNo = String(req.query.billNo || '').trim().toUpperCase();
    const last4 = String(req.query.m || '').replace(/\D/g, '');

    // Same message for every failure, so nobody can probe for valid bills
    const notFound = { message: 'Bill not found.' };

    if (!/^[A-Z0-9]{1,15}$/.test(billNo) || last4.length !== 4) {
      return res.status(404).json(notFound);
    }

    const bill = await Bill.findOne({
      billNo,
      isDeleted: false,
      isCancelled: { $ne: true },
    })
      .select('billNo balanceDue mobileNo')
      .lean();

    if (!bill || !String(bill.mobileNo || '').endsWith(last4)) {
      return res.status(404).json(notFound);
    }

    res.set('Cache-Control', 'no-store');
    res.json({
      billNo: bill.billNo,
      balanceDue: Number(bill.balanceDue) || 0,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Something went wrong.' });
  }
};

module.exports = { getPublicDue };