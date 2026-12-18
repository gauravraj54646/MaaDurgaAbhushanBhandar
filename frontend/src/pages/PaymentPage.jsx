import React, { useEffect, useState } from "react";
import { FaWhatsapp } from "react-icons/fa";

const SHOP_NAME = "Maa Durga Abhushan Bhandar";
const SHOP_UPI_ID1 = "8529137373@ibl";
const SHOP_UPI_ID2 = "rajkishor.sah9@ybl";   //pephone
const SHOP_UPI_ID3 = "rajkishorsah5059@sbi";    //sbi
const RECEIVER1 = "Gaurav Kumar";
const RECEIVER2 = "Raj Kishor Sah";
const RECEIVER3 = "Raj Kishor Sah";
const QR_PATH1 = "/shop-qr1.png";
const QR_PATH2 = "/shop-qr2.png";
const QR_PATH3 = "/shop-qr3.png";
const WHATSAPP_NUMBER = "919204333944"; // country code 91 + number

const PaymentPage = () => {
 const [copied, setCopied] = useState("");
const [showHelp, setShowHelp] = useState(false);
const [status, setStatus] = useState("loading"); // loading | ok | notfound | paid | error
const [amount, setAmount] = useState(0);

const params = new URLSearchParams(window.location.search);
const billNo = (params.get("billNo") || "").trim();
const last4 = (params.get("m") || "").trim();

useEffect(() => {
  let cancelled = false;

  const loadDue = async () => {
    try {
      const res = await fetch(
        `/api/public/bill-due?billNo=${encodeURIComponent(billNo)}&m=${encodeURIComponent(last4)}`
      );
      if (res.status === 404) return !cancelled && setStatus("notfound");
      if (!res.ok) throw new Error("Request failed");

      const data = await res.json();
      if (cancelled) return;

      if (data.balanceDue <= 0) {
        setStatus("paid");
      } else {
        setAmount(data.balanceDue);
        setStatus("ok");
      }
    } catch {
      if (!cancelled) setStatus("error");
    }
  };

  loadDue();
  return () => { cancelled = true; };
}, [billNo, last4]);

 if (status !== "ok") {
  const messages = {
    loading: "Checking your bill...",
    paid: "This bill is fully paid. Thank you!",
    notfound: "We could not find this bill. Please contact the shop.",
    error: "Could not load the bill. Please check your internet and try again.",
  };

  return (
    <main style={s.page}>
      <div style={s.card}>
        <h1 style={s.shop}>{SHOP_NAME}</h1>
        <p style={s.muted}>{messages[status]}</p>
      </div>
    </main>
  );
}
  const rupees = amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });

  const upiLink =
    `upi://pay?pa=${SHOP_UPI_ID2}` +
    `&pn=${encodeURIComponent(RECEIVER2)}` +
    `&am=${amount.toFixed(2)}&cu=INR` +
    `&tn=${encodeURIComponent(`Bill No ${billNo}`)}`;

  const waLink =
    `https://wa.me/${WHATSAPP_NUMBER}` +
    `?text=${encodeURIComponent(`Hi\nBill No ${billNo}`)}`;

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(SHOP_UPI_ID2);
      setCopied("Copied");
    } catch {
      setCopied("Press and hold the ID to copy");
    }
  };

  return (
    <main style={s.page}>
      <div style={s.card}>
        {/* Header */}
        <header style={s.header}>
          <h1 style={s.shop}>{SHOP_NAME}</h1>
          <p style={s.muted}>Bill {billNo}</p>
        </header>

        {/* Amount */}
        <section style={s.amountBlock}>
          <div style={s.amount}>{rupees}</div>
        </section>

        {/* Primary action */}
        <section style={s.section}>
          <button
            type="button"
            onClick={() => {
              setShowHelp(true);
              window.location.href = upiLink;
            }}
            style={s.primary}
          >
            Pay with UPI
          </button>

          {showHelp && (
            <div style={s.help}>
              <p style={s.muted}>
                Didn't open? Copy the UPI ID below. Check your UPI history
                first to avoid paying twice.
              </p>
              <p style={s.upi}>{SHOP_UPI_ID2}</p>
              <button type="button" onClick={copyId} style={s.secondary}>
                Copy UPI ID
              </button>
              <p role="status" style={s.status}>
                {copied}
              </p>
            </div>
          )}
        </section>

        <hr style={s.divider} />

        {/* QR */}
        <section style={s.section}>
          <p style={s.label}>Scan the QR code</p>
          <img src={QR_PATH2} alt="Shop UPI QR code" style={s.qr} />
      {  /*  <p style={s.muted}>{RECEIVER2}</p> */}
          <a href={QR_PATH2} download="maa-durga-qr.png" style={s.link}>
            Download QR
          </a>
        </section>

        <hr style={s.divider} />

        {/* Footer */}
        <footer style={s.footer}>
          <p style={s.muted}>After paying, send us the screenshot</p>
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            style={s.wa}
          >
            <FaWhatsapp
              aria-hidden="true"
              color="#25d366"
              size={22}
              style={{ flexShrink: 0 }}
            />
            <span>Send on WhatsApp</span>
          </a>
          <p style={s.thanks}>Thank you!</p>
        </footer>
      </div>
    </main>
  );
};

const INK = "#2b1a16";
const MAROON = "#5c0f22";
const GOLD = "#b8892b";
const MUTED = "#7a6a63";
const LINE = "#eadfce";

const button = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  padding: "16px",
  borderRadius: "10px",
  fontSize: "16px",
  fontWeight: 600,
  cursor: "pointer",
  textDecoration: "none",
  textAlign: "center",
  fontFamily: "inherit",
};

const s = {
  page: {
    minHeight: "100vh",
    background: "#f6f1e8",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "32px 16px",
    boxSizing: "border-box",
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: "400px",
    background: "#ffffff",
    border: `1px solid ${LINE}`,
    borderTop: `3px solid ${GOLD}`,
    borderRadius: "14px",
    padding: "48px 32px",
    textAlign: "center",
    color: INK,
    boxSizing: "border-box",
  },
  header: { marginBottom: "40px" },
  shop: {
    fontFamily: "Georgia, serif",
    fontSize: "22px",
    fontWeight: 400,
    lineHeight: 1.35,
    color: MAROON,
    margin: "0 0 10px",
  },
  amountBlock: { marginBottom: "40px" },
  amount: {
    fontFamily: "Georgia, serif",
    fontSize: "44px",
    fontWeight: 400,
    color: INK,
    letterSpacing: "-0.5px",
  },
  section: { margin: 0 },
  label: {
    fontSize: "14px",
    color: MUTED,
    margin: "0 0 20px",
  },
  muted: {
    fontSize: "14px",
    lineHeight: 1.7,
    color: MUTED,
    margin: 0,
  },
  primary: {
    ...button,
    background: MAROON,
    color: "#fff",
    border: `1px solid ${MAROON}`,
  },
  secondary: {
    ...button,
    background: "transparent",
    color: MAROON,
    border: `1px solid ${MAROON}`,
    marginTop: "16px",
  },
  help: { marginTop: "32px" },
  upi: {
    fontSize: "17px",
    fontWeight: 600,
    margin: "20px 0 0",
    userSelect: "all",
    letterSpacing: "0.3px",
  },
  status: {
    fontSize: "13px",
    color: MUTED,
    margin: "12px 0 0",
    minHeight: "18px",
  },
  divider: {
    border: "none",
    borderTop: `1px solid ${LINE}`,
    margin: "40px 0",
  },
  qr: {
    width: "100%",
    maxWidth: "200px",
    display: "block",
    margin: "0 auto 20px",
  },
  link: {
    display: "inline-block",
    marginTop: "20px",
    fontSize: "14px",
    color: MAROON,
    textDecoration: "underline",
    textUnderlineOffset: "4px",
  },
  footer: { margin: 0 },
  wa: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    width: "100%",
    boxSizing: "border-box",
    marginTop: "24px",
    padding: "16px",
    borderRadius: "10px",
    border: `1px solid ${MAROON}`,
    fontSize: "16px",
    fontWeight: 600,
    lineHeight: 1,
    color: MAROON,
    textDecoration: "none",
  },
  thanks: {
    fontFamily: "Georgia, serif",
    fontSize: "16px",
    color: MAROON,
    margin: "40px 0 0",
  },
};

export default PaymentPage;