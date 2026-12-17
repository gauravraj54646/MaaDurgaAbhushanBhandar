import React, { useEffect, useRef, useState } from "react";
import {
  openWhatsAppChat,
  fetchBillPhotoFile,
  shareBillFile,
} from "../utils/whatsapp";

const WhatsAppShare = ({ bill }) => {
  const [state, setState] = useState("idle");
  const [note, setNote] = useState("");
  const fileRef = useRef(null);
  const requestRef = useRef(0);

  // Reset prepared photo when the bill or its photo changes
  useEffect(() => {
    requestRef.current += 1; // makes older downloads outdated
    fileRef.current = null;
    setState("idle");
    setNote("");
  }, [bill.id, bill.photoUrl]);

  // Share bill photo
  const handlePhotoButton = async () => {
    // Second tap: open native share sheet
    if (state === "ready" && fileRef.current) {
      setNote("");
      try {
        await shareBillFile(fileRef.current, bill);
      } catch (err) {
        if (err?.name !== "AbortError") {
          console.error(err);
          setNote("Could not open share sheet. Please try again.");
        }
      }
      return;
    }

    // First tap: prepare photo
    setState("preparing");
    setNote("");
    const requestId = requestRef.current;

    try {
      const file = await fetchBillPhotoFile(bill);
      if (requestId !== requestRef.current) return; // bill changed

      if (file) {
        fileRef.current = file;
        setState("ready");
      } else {
        setState("idle");
        setNote(
          "This browser cannot share photos. The WhatsApp button sends only the message."
        );
      }
    } catch (err) {
      if (requestId !== requestRef.current) return;
      console.error(err);
      setState("idle");
      setNote("Could not load bill photo. Please try again.");
    }
  };

  const photoLabel =
    state === "preparing"
      ? "Preparing..."
      : state === "ready"
      ? "Share Now"
      : "Send Photo";

  return (
    <div>
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        {/* WhatsApp message with due amount and UPI link */}
        <button
          type="button"
          onClick={() => openWhatsAppChat(bill)}
          style={waBtn}
        >
          WhatsApp
        </button>

        {/* Actual bill photo sharing */}
        {bill.photoUrl && (
          <button
            type="button"
            onClick={handlePhotoButton}
            disabled={state === "preparing"}
            style={{
              ...waBtn,
              opacity: state === "preparing" ? 0.6 : 1,
              cursor: state === "preparing" ? "wait" : "pointer",
            }}
          >
            {photoLabel}
          </button>
        )}
      </div>

      {note && (
        <p style={{ color: "#f59e0b", fontSize: "12px", margin: "8px 0 0" }}>
          {note}
        </p>
      )}
    </div>
  );
};

const waBtn = {
  flex: 1,
  padding: "10px 14px",
  borderRadius: "7px",
  border: "1px solid rgba(34,197,94,0.5)",
  background: "rgba(34,197,94,0.1)",
  color: "#22c55e",
  fontSize: "13px",
  fontWeight: "600",
  cursor: "pointer",
  whiteSpace: "nowrap",
};

export default WhatsAppShare;