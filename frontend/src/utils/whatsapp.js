const SHOP_NAME = "Maa Durga Abhushan Bhandar";
const SHOP_UPI_ID = "8529137373@ibl";

// Format Indian currency
const formatRupees = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

// Clean text for WhatsApp formatting
const cleanText = (text) =>
  String(text || "").replace(/[*_~`]/g, "").trim();

// Safe, non-negative amount
const toAmount = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(n, 0) : 0;
};

// Format bill date
const formatMessageDate = (value) => {
  if (!value) return "";

  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";

  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// Convert Indian mobile number to WhatsApp format
export const toWhatsAppNumber = (mobile) => {
  let digits = String(mobile || "").replace(/\D/g, "");

  if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;

  return null;
};

// Generate dynamic UPI payment link
export const generateUPILink = (dueAmount, billNo) => {
  const due = toAmount(dueAmount);
  if (due <= 0) return null;

  // encodeURIComponent keeps spaces as %20 (not "+")
  return (
    `upi://pay?pa=${SHOP_UPI_ID}` +
    `&pn=${encodeURIComponent(SHOP_NAME)}` +
    `&am=${due.toFixed(2)}` +
    `&cu=INR` +
    `&tn=${encodeURIComponent(`Bill No ${cleanText(billNo)}`)}`
  );
};

// Web payment page link
const getPaymentPageUrl = (dueAmount, billNo, mobileNo) => {
  const due = Number(dueAmount);
  const billNumber = cleanText(billNo);
  const last4 = String(mobileNo || "").replace(/\D/g, "").slice(-4);

  if (!Number.isFinite(due) || due <= 0 || !billNumber || last4.length !== 4) {
    return null;
  }

  const params = new URLSearchParams({ billNo: billNumber, m: last4 });
  return `${window.location.origin}/pay?${params.toString()}`;
};

// Bill page link (photo, bill no. and date only)
const getBillPageUrl = (billNo, mobileNo) => {
  const billNumber = cleanText(billNo);
  const last4 = String(mobileNo || "").replace(/\D/g, "").slice(-4);

  if (!billNumber || last4.length !== 4) return null;

  const params = new URLSearchParams({ billNo: billNumber, m: last4 });
  return `${window.location.origin}/bill?${params.toString()}`;
};

// Build WhatsApp bill message
export const buildBillMessage = ({
  customerName,
  billNo,
  billDate,
  mobileNo,
  grandTotal,
  balanceDue,
  photoUrl,
}) => {
  const name = cleanText(customerName);
  const billNumber = cleanText(billNo);

  const total = toAmount(grandTotal);
  const due = toAmount(balanceDue);
  const paid = Math.max(total - due, 0);
  const date = formatMessageDate(billDate);

  const out = [];

  // Greeting (2 short lines)
  out.push(name ? `Namaste *${name}* ji,` : "Namaste,");
  out.push(`Thank you for shopping with \n*${SHOP_NAME}*.`);
  out.push("");

  // Bill summary (what the customer scans first)
  out.push(date ? `Bill No: *${billNumber}*  • Date:  ${date}` : `Bill No: *${billNumber}*`);

  if (total > 0) {
    out.push(paid > 0 && due > 0
      ? `Total: ${formatRupees(total)}  •  Paid: ${formatRupees(paid)}`
      : `Total: ${formatRupees(total)}`);
  }

  if (due > 0) {
    out.push(`*Balance due: ${formatRupees(due)}*`);
  } else if (total > 0) {
    out.push("*Paid in full*");
  }

  // Payment link on its own line so it is easy to tap
  const paymentPageUrl = getPaymentPageUrl(due, billNumber, mobileNo);

  if (paymentPageUrl) {
    out.push("");
    out.push("Tap to pay:");
    out.push(paymentPageUrl);
  }

const billPageUrl = photoUrl ? getBillPageUrl(billNumber, mobileNo) : null;

if (billPageUrl) {
  out.push("");
  out.push("View your bill:");
  out.push(billPageUrl);
}

  out.push("");
  out.push("Please visit again!");

  return out.join("\n");
};

// Open WhatsApp chat
export const openWhatsAppChat = (bill) => {
  const number = toWhatsAppNumber(bill.mobileNo);

  if (!number) {
    alert("This customer's mobile number is not valid.");
    return;
  }

  const message = buildBillMessage(bill);
  const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

  window.open(url, "_blank", "noopener,noreferrer");
};

// Download bill photo as File
export const fetchBillPhotoFile = async (bill) => {
  if (!bill.photoUrl) return null;

  const res = await fetch(bill.photoUrl);
  if (!res.ok) throw new Error("Could not load the photo.");

  const blob = await res.blob();

  const type = blob.type || "image/jpeg";
  const extension = type === "image/jpeg" ? "jpg" : type.split("/")[1];
  const fileName = cleanText(bill.billNo).replace(/[\\/:?"<>|]/g, "-") || "bill";

  const file = new File([blob], `${fileName}.${extension}`, { type });

  if (!navigator.canShare?.({ files: [file] })) return null;

  return file;
};

// Share actual bill photo
export const shareBillFile = (file, bill) => {
  if (!navigator.share) {
    throw new Error("File sharing is not supported.");
  }

  return navigator.share({
    files: [file],
    text: buildBillMessage({ ...bill, photoUrl: "" }),
  });
};