import React, { useState } from "react";

const SHOP_NAME = "Maa Durga Abhushan Bhandar";
const SHOP_UPI_ID = "8529137373@ibl";
const QR_PATH = "/shop-qr.png";

const PaymentPage = () => {
  const [copied, setCopied] = useState("");
  const [showSteps, setShowSteps] = useState(false);

  const params = new URLSearchParams(window.location.search);
  const amount = Number(params.get("amount"));
  const billNo = (params.get("billNo") || "").trim();

  const valid =
    Number.isFinite(amount) && amount > 0 && amount <= 10000000 &&
    billNo.length > 0 && billNo.length <= 60;

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(SHOP_UPI_ID);
      setCopied("UPI ID copied");
    } catch {
      setCopied("Press and hold the UPI ID to copy it");
    }
  };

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

  return (
    <main style={s.page}>
      <div style={s.card}>
        <h1 style={s.shop}>{SHOP_NAME}</h1>
        <p style={s.muted}>Bill No: {billNo}</p>
        <div style={s.amount}>{rupees}</div>

        {/* Method 1: UPI ID */}
        <button
          type="button"
          onClick={() => {
            setShowSteps(true);
            copyId();
          }}
          style={s.primary}
        >
          Pay by any UPI app
        </button>

        {showSteps && (
          <div>
            <p role="status" style={s.muted}>{copied}</p>
            <p style={s.upi}>{SHOP_UPI_ID}</p>
            <ol style={s.steps}>
              <li>Open PhonePe, Google Pay, Paytm or any UPI app.</li>
              <li>Choose "Pay to UPI ID" and paste the ID.</li>
              <li>Enter {rupees} and pay.</li>
            </ol>
          </div>
        )}

        {/* Method 2: QR code */}
        <p style={s.muted}>Or pay using our QR code</p>
        <img src={QR_PATH} alt="Shop UPI QR code" style={s.qr} />

        <a href={QR_PATH} download="maa-durga-qr.png" style={s.secondary}>
          Download QR code
        </a>

        <ol style={s.steps}>
          <li>Download the QR code.</li>
          <li>Open your UPI app and tap Scan.</li>
          <li>Choose the QR image from your gallery.</li>
          <li>Enter {rupees} and pay.</li>
        </ol>

        <p style={s.muted}>
          Check the receiver name before paying. After payment, please
          send us the screenshot on WhatsApp.
        </p>
        <p style={s.muted}>Thank you for shopping with us!</p>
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
    borderRadius: "180px 180px 18px 18px",
    padding: "56px 22px 24px",
    textAlign: "center",
    color: "#3b1a12",
  },
  shop: { fontFamily: "Georgia, serif", fontSize: "22px", color: "#5c0f22" },
  muted: { fontSize: "13px", color: "#6b5a50", lineHeight: 1.6 },
  amount: {
    fontSize: "34px",
    fontWeight: "bold",
    color: "#5c0f22",
    margin: "8px 0 20px",
  },
  qr: { width: "100%", maxWidth: "240px", margin: "12px auto", display: "block" },
  primary: { ...button, background: "#5c0f22", color: "#ffe9a8" },
  secondary: { ...button, background: "transparent", color: "#5c0f22" },
  steps: { textAlign: "left", fontSize: "14px", lineHeight: 1.8 },
  upi: { fontWeight: "bold", fontSize: "17px", userSelect: "all" },
};

export default PaymentPage;