import React, { useEffect, useState } from "react";
import { Brand } from "./brand.jsx";
import { api, money, downloadPDF } from "./advanced.jsx";
import { FileDown, ArrowRight } from "lucide-react";

export function SharedReport({ token }) {
  const [report, setReport] = useState(null),
    [error, setError] = useState("");
  useEffect(() => {
    api(`/api/shared/${encodeURIComponent(token)}`)
      .then((data) => setReport(data.estimate))
      .catch((e) => setError(e.message));
  }, [token]);
  return (
    <div className="shared-page">
      <header>
        <Brand />
        <a className="shared-login" href="/">
          Sign in to value your bike <ArrowRight size={15} />
        </a>
      </header>
      <main className="shared-content">
        <span className="eyebrow">SHARED VALUATION / READ ONLY</span>
        {error ? (
          <div role="alert" className="error">
            {error}
          </div>
        ) : !report ? (
          <p role="status">Loading shared valuation…</p>
        ) : (
          <>
            <div className="result-bike">
              <span>
                {report.input.make} · {report.input.year}
              </span>
              <h1>{report.input.model}</h1>
              <p>
                {report.input.variant} ·{" "}
                {report.input.km.toLocaleString("en-IN")} km ·{" "}
                {report.input.owners} owner(s)
              </p>
            </div>
            <div className="price-label">Indicative bike value</div>
            <div className="big-price">{money(report.fairValue)}</div>
            <p className="price-range">
              Range: {money(report.range.low)} – {money(report.range.high)}
            </p>
            <div className="price-pair">
              <div>
                <span>Dealer buying price</span>
                <strong>{money(report.buyingPrice)}</strong>
              </div>
              <div>
                <span>Suggested listing price</span>
                <strong>{money(report.sellingPrice)}</strong>
              </div>
            </div>
            <div className="factor-row base">
              <span>Illustrative reference</span>
              <strong>{money(report.basePrice)}</strong>
            </div>
            {report.factors.map((f) => (
              <details className="factor-detail" key={f.key}>
                <summary>
                  <span>{f.label}</span>
                  <strong>
                    {f.amount >= 0 ? "+" : "−"}
                    {money(Math.abs(f.amount))}
                  </strong>
                </summary>
                <p>{f.explanation}</p>
              </details>
            ))}
            <button
              className="estimate-button pdf-report-button"
              onClick={() => downloadPDF(report)}
            >
              <FileDown size={17} /> Download PDF report
            </button>
            <p className="estimate-disclaimer">
              Read-only snapshot · Model {report.modelVersion} · Reference year{" "}
              {report.referenceYear}. Rule-based illustrative estimate, not a
              live market quote or purchase offer. The owner's account details
              are not included.
            </p>
          </>
        )}
      </main>
    </div>
  );
}
