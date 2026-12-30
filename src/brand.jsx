import React from "react";

export function Brand({ footer = false }) {
  return (
    <a
      className={`logo brand-lockup${footer ? " brand-footer" : ""}`}
      href="#"
      aria-label="RideLedger home"
    >
      <svg className="brand-symbol" viewBox="0 0 40 40" aria-hidden="true">
        <rect
          className="brand-frame"
          x="1"
          y="1"
          width="38"
          height="38"
          rx="7"
        />
        <path
          className="brand-route"
          d="M12 29V12h8c5 0 7 3 7 6s-2 5-7 5h-8m8 0 8 6"
        />
        <path className="brand-rule" d="M7 33h26" />
        <circle className="brand-node" cx="12" cy="12" r="2" />
      </svg>
      <span className="brand-word">
        ride<span>ledger</span>
        <i>.</i>
      </span>
    </a>
  );
}
