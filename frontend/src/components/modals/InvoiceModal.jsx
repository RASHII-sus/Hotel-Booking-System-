import React, { useState } from "react";
import { formatPKR } from "../../services/api";
import { CloseIcon, CopyIcon, HotelBrandIcon, PrinterIcon } from "../ui/Icons";

export default function InvoiceModal({ invoice, onClose }) {
  const [copied, setCopied] = useState(false);
  if (!invoice) return null;

  const handleCopy = async () => {
    const text = [
      "====================================",
      "        GRAND HORIZON HOTEL         ",
      "           HOTEL INVOICE            ",
      "====================================",
      `Reservation ID : ${invoice.reservationId}`,
      `Date           : ${invoice.invoiceDate}`,
      `Guest Name     : ${invoice.customerName}`,
      `Contact        : ${invoice.contactDetails}`,
      `Room           : ${invoice.roomNumber} (${invoice.roomType})`,
      `Stay Dates     : ${invoice.startDate} to ${invoice.endDate} (${invoice.nights} nights)`,
      `Nightly Rate   : ${formatPKR(invoice.nightlyRate)}`,
      `Current Amount : ${formatPKR(invoice.currentAmount)}`,
      `Total Spent    : ${formatPKR(invoice.totalAmountSpent)}`,
      `Status         : ${invoice.status || "CONFIRMED"}`,
      "====================================",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="modal-backdrop invoice-print-root" onClick={onClose}>
      <div className="modal-card invoice-modal modal-3d-enter" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header no-print">
          <div>
            <span className="eyebrow">Official Receipt</span>
            <h2>Hotel Invoice</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <div className="invoice-sheet">
          <div className="invoice-brand">
            <div className="brand-badge">
              <HotelBrandIcon size={24} />
            </div>
            <div>
              <h3>Grand Horizon Hotel</h3>
              <p>Reservation &amp; Billing Statement</p>
            </div>
            <div className="invoice-id-box">
              <span>Invoice / Ref</span>
              <strong>{invoice.reservationId}</strong>
            </div>
          </div>

          <div className="invoice-meta-grid">
            <div>
              <span>Guest Name</span>
              <strong>{invoice.customerName}</strong>
            </div>
            <div>
              <span>Contact Number</span>
              <strong>{invoice.contactDetails}</strong>
            </div>
            <div>
              <span>Issue Date</span>
              <strong>{invoice.invoiceDate}</strong>
            </div>
            <div>
              <span>Booking Status</span>
              <strong>{invoice.status || "CONFIRMED"}</strong>
            </div>
          </div>

          <div className="invoice-line-items">
            <div className="invoice-row head">
              <span>Description</span>
              <span>Stay Dates</span>
              <span>Rate</span>
              <span>Amount</span>
            </div>
            <div className="invoice-row">
              <span>
                Room {invoice.roomNumber} · {invoice.roomType} ({invoice.nights}{" "}
                {invoice.nights === 1 ? "night" : "nights"})
              </span>
              <span>
                {invoice.startDate} → {invoice.endDate}
              </span>
              <span>{formatPKR(invoice.nightlyRate)}</span>
              <strong>{formatPKR(invoice.currentAmount)}</strong>
            </div>
          </div>

          <div className="invoice-totals">
            <div>
              <span>Current Booking Amount</span>
              <strong>{formatPKR(invoice.currentAmount)}</strong>
            </div>
            <div className="grand-total">
              <span>Customer Lifetime Spent</span>
              <strong>{formatPKR(invoice.totalAmountSpent)}</strong>
            </div>
          </div>

          <p className="invoice-footer-note">
            Thank you for choosing Grand Horizon Hotel. We look forward to serving you!
          </p>
        </div>

        <div className="modal-footer no-print">
          <button type="button" className="btn-secondary" onClick={handleCopy}>
            <CopyIcon />
            <span>{copied ? "Copied!" : "Copy Text"}</span>
          </button>
          <button type="button" className="btn-secondary" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn-primary btn-shine" onClick={() => window.print()}>
            <PrinterIcon />
            <span>Print Invoice</span>
          </button>
        </div>
      </div>
    </div>
  );
}
