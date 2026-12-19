const Bill = require('../models/Bill');

const notFound = { message: 'Bill not found.' };

// Reads and checks the bill number and last 4 digits of the mobile number
const readQuery = (req) => {
  const billNo = String(req.query.billNo || '').trim().toUpperCase();
  const last4 = String(req.query.m || '').replace(/\D/g, '');
  const valid = /^[A-Z0-9]{1,15}$/.test(billNo) && last4.length === 4;
  return { billNo, last4, valid };
};

const getPublicDue = async (req, res) => {
  try {
    const { billNo, last4, valid } = readQuery(req);
    if (!valid) return res.status(404).json(notFound);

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

const getPublicBill = async (req, res) => {
  try {
    const { billNo, last4, valid } = readQuery(req);
    if (!valid) return res.status(404).json(notFound);

    const bill = await Bill.findOne({
      billNo,
      isDeleted: false,
      isCancelled: { $ne: true },
    })
      .select('billNo billDate mobileNo photo.url')
      .lean();

    if (!bill || !String(bill.mobileNo || '').endsWith(last4)) {
      return res.status(404).json(notFound);
    }

    // Only these three fields are ever sent 
    //photoUrl: bill.photo?.url || '',
    res.set('Cache-Control', 'no-store');
    res.json({
      billNo: bill.billNo,
      billDate: bill.billDate,
      hasPhoto: Boolean(bill.photo?.url),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Something went wrong.' });
  }
};

const { Readable } = require('stream');

const getPublicBillPhoto = async (req, res) => {
  try {
    const { billNo, last4, valid } = readQuery(req);
    if (!valid) return res.status(404).json(notFound);

    const bill = await Bill.findOne({
      billNo,
      isDeleted: false,
      isCancelled: { $ne: true },
    })
      .select('mobileNo photo.url')
      .lean();

    if (
      !bill ||
      !String(bill.mobileNo || '').endsWith(last4) ||
      !bill.photo?.url
    ) {
      return res.status(404).json(notFound);
    }

    // Only fetch from our own Cloudinary account
    const allowed = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`;
    if (!bill.photo.url.startsWith(allowed)) {
      return res.status(404).json(notFound);
    }

    const upstream = await fetch(bill.photo.url);
    if (!upstream.ok || !upstream.body) {
      return res.status(404).json(notFound);
    }

    res.set('Content-Type', upstream.headers.get('content-type') || 'image/jpeg');
    res.set('Cache-Control', 'private, no-store');
    Readable.fromWeb(upstream.body).pipe(res);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Something went wrong.' });
  }
};

module.exports = { getPublicDue, getPublicBill, getPublicBillPhoto };

module.exports = { getPublicDue, getPublicBill };