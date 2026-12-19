import React, { useEffect, useState } from "react";

const SHOP_NAME = "Maa Durga Abhushan Bhandar";

const formatDate = (v) => {
  const d = new Date(v);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const BillPage = () => {
  const [status, setStatus] = useState("loading"); // loading | ok | notfound | error
  const [bill, setBill] = useState(null);

  const params = new URLSearchParams(window.location.search);
  const billNo = (params.get("billNo") || "").trim();
  const last4 = (params.get("m") || "").trim();
  const photoSrc = `/api/public/bill-photo?billNo=${encodeURIComponent(billNo)}&m=${encodeURIComponent(last4)}`;
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch(
          `/api/public/bill?billNo=${encodeURIComponent(billNo)}&m=${encodeURIComponent(last4)}`
        );
        if (res.status === 404) return !cancelled && setStatus("notfound");
        if (!res.ok) throw new Error("Request failed");

        const data = await res.json();
        if (cancelled) return;
        setBill(data);
        setStatus("ok");
      } catch {
        if (!cancelled) setStatus("error");
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [billNo, last4]);

  if (status !== "ok") {
    const messages = {
      loading: "Loading your bill...",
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

  return (
    <main style={s.page}>
      <div style={s.card}>
        <h1 style={s.shop}>{SHOP_NAME}</h1>
        <p style={s.muted}>
          Bill {bill.billNo} · {formatDate(bill.billDate)}
        </p>

{bill.hasPhoto && !photoFailed ? (
  <>
    <img
      src={photoSrc}
      alt={`Bill ${bill.billNo}`}
      style={s.photo}
      onError={() => setPhotoFailed(true)}
    />
    <a href={photoSrc} target="_blank" rel="noopener noreferrer" style={s.link}>
      Open full size
    </a>
  </>
) : (
  <p style={s.muted}>Bill photo is not available.</p>
)}

        <p style={s.thanks}>Thank you for shopping with us!</p>
      </div>
    </main>
  );
};

const MAROON = "#5c0f22";
const GOLD = "#b8892b";
const MUTED = "#7a6a63";
const LINE = "#eadfce";

const s = {
  page: {
    minHeight: "100vh",
    background: "#f6f1e8",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    padding: "24px 16px",
    boxSizing: "border-box",
    fontFamily: "'Helvetica Neue', Arial, sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: "440px",
    background: "#fff",
    border: `1px solid ${LINE}`,
    borderTop: `3px solid ${GOLD}`,
    borderRadius: "14px",
    padding: "32px 24px",
    textAlign: "center",
    boxSizing: "border-box",
  },
  shop: {
    fontFamily: "Georgia, serif",
    fontSize: "22px",
    fontWeight: 400,
    color: MAROON,
    margin: "0 0 8px",
  },
  muted: { fontSize: "14px", color: MUTED, margin: 0, lineHeight: 1.7 },
  photo: {
    width: "100%",
    height: "auto",
    marginTop: "22px",
    borderRadius: "8px",
    border: `1px solid ${LINE}`,
  },
  link: {
    display: "inline-block",
    marginTop: "16px",
    fontSize: "14px",
    color: MAROON,
    textDecoration: "underline",
    textUnderlineOffset: "4px",
  },
  thanks: {
    fontFamily: "Georgia, serif",
    fontSize: "16px",
    color: MAROON,
    margin: "30px 0 0",
  },
};

export default BillPage;