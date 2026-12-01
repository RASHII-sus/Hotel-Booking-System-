import React from "react";

export function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className={`toast no-print ${toast.type === "error" ? "toast-error" : "toast-success"}`}>
      {toast.message}
    </div>
  );
}
