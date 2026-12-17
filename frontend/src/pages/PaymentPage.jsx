
import React, { useMemo, useState } from "react";

const SHOP_NAME = "Maa Durga Abhushan Bhandar";
const SHOP_UPI_ID = "8529137373@ibl"; // Your currently verified UPI ID

const formatRupees = (value) =>
  Number(value).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const PaymentPage = () => {
  const [opening, setOpening] = useState(false);

  const { amount, billNo } = useMemo(() => {
    const params = new URLSearchParams(window.location.search);

    return {
      amount: Number(params.get("amount")),
      billNo: (params.get("billNo") || "").trim(),
    };
  }, []);

  const valid =
    Number.isFinite(amount) &&
    amount > 0 &&
    amount <= 10000000 &&
    /^\d+(\.\d{1,2})?$/.test(String(amount)) &&
    billNo.length > 0 &&
    billNo.length <= 60;

  const upiLink = useMemo(() => {
    if (!valid) return "";

    const params = new URLSearchParams({
      pa: SHOP_UPI_ID,
      pn: SHOP_NAME,
      tr: billNo,
      tn: `Bill No ${billNo}`,
      am: amount.toFixed(2),
      cu: "INR",
    });

    return `upi://pay?${params.toString()}`;
  }, [valid, amount, billNo]);

  const handlePayment = () => {
    if (!valid || !upiLink) return;

    setOpening(true);

    // Launch the generic UPI Intent from a direct user click.
    window.location.href = upiLink;

    // Restore button if the browser stays on the page.
    window.setTimeout(() => {
      setOpening(false);
    }, 3000);
  };

  if (!valid) {
    return (
      <main style={styles.page}>
        <div style={styles.card}>
          <h2>Invalid payment link</h2>
          <p>Please contact Maa Durga Abhushan Bhandar
             for the correct bill details.</p>
        </div>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>MD</div>

        <h2 style={styles.shopName}>{SHOP_NAME}</h2>

        <p style={styles.subtitle}>
          Secure UPI payment
        </p>

        <div style={styles.amountBox}>
          <p style={styles.label}>Outstanding Amount</p>

          <h1 style={styles.amount}>
            {formatRupees(amount)}
          </h1>

          <p style={styles.bill}>
            Bill No: {billNo}
          </p>
        </div>

        <button
          type="button"
          onClick={handlePayment}
          disabled={opening}
          style={{
            ...styles.payButton,
            opacity: opening ? 0.7 : 1,
          }}
        >
          {opening
            ? "Opening UPI app..."
            : "Pay by any UPI app"}
        </button>

        <p style={styles.instruction}>
          Select PhonePe, Google Pay, Paytm or another
          supported UPI app if your device offers a chooser.
        </p>

        <div style={styles.note}>
          <strong>Payment reference</strong>
          <p>Bill No: {billNo}</p>
          <p>Receiver: {SHOP_UPI_ID}</p>
        </div>

        <p style={styles.warning}>
          Please verify the receiver name and amount
          in your UPI app before authorizing payment.
        </p>

        <p style={styles.footer}>
          Thank you for shopping with us!
        </p>
      </div>
    </main>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f3f4f6",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    background: "#ffffff",
    width: "100%",
    maxWidth: "420px",
    padding: "28px 22px",
    borderRadius: "18px",
    boxShadow: "0 8px 30px rgba(0,0,0,0.08)",
    textAlign: "center",
  },
  logo: {
    width: "58px",
    height: "58px",
    borderRadius: "50%",
    background: "#7c2d12",
    color: "#ffffff",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    margin: "0 auto 14px",
    fontSize: "21px",
    fontWeight: "bold",
  },
  shopName: {
    fontSize: "21px",
    color: "#292524",
    margin: "8px 0",
  },
  subtitle: {
    color: "#78716c",
    fontSize: "13px",
  },
  amountBox: {
    background: "#f0fdf4",
    borderRadius: "12px",
    padding: "22px 10px",
    margin: "25px 0",
  },
  label: {
    color: "#64748b",
    fontSize: "13px",
  },
  amount: {
    fontSize: "32px",
    color: "#15803d",
    margin: "10px 0",
  },
  bill: {
    color: "#475569",
    fontSize: "14px",
  },
  payButton: {
    width: "100%",
    padding: "16px",
    border: "none",
    borderRadius: "10px",
    background: "#15803d",
    color: "#ffffff",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  instruction: {
    color: "#64748b",
    fontSize: "12px",
    lineHeight: 1.6,
    marginTop: "14px",
  },
  note: {
    textAlign: "left",
    background: "#f8fafc",
    padding: "14px",
    borderRadius: "10px",
    marginTop: "22px",
    fontSize: "13px",
    color: "#334155",
  },
  warning: {
    fontSize: "12px",
    color: "#92400e",
    lineHeight: 1.6,
    marginTop: "18px",
  },
  footer: {
    color: "#78716c",
    fontSize: "12px",
    marginTop: "25px",
  },
};

export default PaymentPage;
