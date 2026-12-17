import React, { useState } from "react";
import { FaWhatsapp } from "react-icons/fa";

const SHOP_NAME = "Maa Durga Abhushan Bhandar";
const SHOP_UPI_ID = "8529137373@ibl";
const RECEIVER = "Gaurav Kumar";
const QR_PATH = "/shop-qr.png";

const Mark = ({ children }) => <strong style={s.mark}>{children}</strong>;

const PaymentPage = () => {
  const [copied, setCopied] = useState("");
  const [showHelp, setShowHelp] = useState(false);

  const params = new URLSearchParams(window.location.search);
  const amount = Number(params.get("amount"));
  const billNo = (params.get("billNo") || "").trim();

  const valid =
    Number.isFinite(amount) && amount > 0 && amount <= 10000000 &&
    billNo.length > 0 && billNo.length <= 60;

  if (!valid) {
    return (
      <main style={s.page}>
        <div style={s.card}>
          <h2>Invalid payment link</h2>
          <p>Please contact {SHOP_NAME} for your bill details.</p>
        </div>
      </main>
    );
  }

  const rupees = amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

  const upiLink =
    `upi://pay?pa=${SHOP_UPI_ID}` +
    `&pn=${encodeURIComponent(RECEIVER)}` +
    `&am=${amount.toFixed(2)}&cu=INR` +
    `&tn=${encodeURIComponent(`Bill No ${billNo}`)}`;

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(SHOP_UPI_ID);
      setCopied("UPI ID copied");
    } catch {
      setCopied("Press and hold the UPI ID to copy it");
    }
  };

  return (
    <main style={s.page}>
      <div style={s.card}>
        <h1 style={s.shop}>{SHOP_NAME}</h1>
        <p style={s.text}>Bill No: <Mark>{billNo}</Mark></p>
        <div style={s.amount}>{rupees}</div>

        <button
          type="button"
          onClick={() => {
            setShowHelp(true);
            window.location.href = upiLink;
          }}
          style={s.primary}
        >
          Pay by any UPI app
        </button>

        {showHelp && (
          <div>
            <p style={s.text}>
              <Mark>Payment not working?</Mark> Copy the UPI ID or use the QR
              code below. Check your UPI history first, so you don't pay twice.
            </p>
            <p style={s.upi}>{SHOP_UPI_ID}</p>
            <button type="button" onClick={copyId} style={s.secondary}>
              Copy UPI ID
            </button>
            <p role="status" style={s.text}>{copied}</p>
          </div>
        )}

        <p style={s.text}>Or pay using our <Mark>QR code</Mark></p>
        <img src={QR_PATH} alt="Shop UPI QR code" style={s.qr} />
        <p style={s.text}>Receiver name: <Mark>{RECEIVER}</Mark></p>

        <a href={QR_PATH} download="maa-durga-qr.png" style={s.secondary}>
          Download QR code
        </a>

        <ol style={s.steps}>
          <li><Mark>Download</Mark> the QR code.</li>
          <li>Open your UPI app and tap <Mark>Scan</Mark>.</li>
          <li>Choose the QR image from your <Mark>gallery</Mark>.</li>
          <li>Enter <Mark>{rupees}</Mark> and pay.</li>
        </ol>

        <p style={s.text}>
          After payment, please <Mark>send us the screenshot</Mark> on WhatsApp{" "}
          <FaWhatsapp aria-hidden="true" color="#25d366" size={18}
            style={{ verticalAlign: "middle" }} />
        </p>
        <p style={s.text}>Thank you for shopping with us!</p>
      </div>
    </main>
  );
};

const button = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  padding: "15px",
  borderRadius: "10px",
  border: "2px solid #5c0f22",
  fontSize: "16px",
  fontWeight: "bold",
  cursor: "pointer",
  textDecoration: "none",
};

const s = {
  page: {
    minHeight: "100vh",
    background: "#2a0710",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "16px",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: "400px",
    background: "#fffaf0",
    border: "3px solid #d9a42c",
    borderRadius: "12px",
    padding: "24px 22px",
    textAlign: "center",
    color: "#3b1a12",
  },
  shop: { fontFamily: "Georgia, serif", fontSize: "22px", color: "#5c0f22" },
  text: { fontSize: "14px", lineHeight: 1.6 },
  mark: { background: "#fde9a9", color: "#5c0f22", padding: "0 4px" },
  amount: {
    fontSize: "34px",
    fontWeight: "bold",
    color: "#5c0f22",
    background: "#fde9a9",
    padding: "10px",
    margin: "8px 0 20px",
  },
  qr: { width: "100%", maxWidth: "240px", margin: "12px auto", display: "block" },
  primary: { ...button, background: "#5c0f22", color: "#ffe9a8" },
  secondary: { ...button, background: "transparent", color: "#5c0f22" },
  steps: { textAlign: "left", fontSize: "14px", lineHeight: 2 },
  upi: { fontWeight: "bold", fontSize: "17px", userSelect: "all" },
};

export default PaymentPage;