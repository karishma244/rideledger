import React, { useEffect, useState } from "react";
import { ArrowUpRight, MapPin, Info } from "lucide-react";
import { api, money } from "./advanced.jsx";

export function ComparablePanel({ input }) {
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [city, setCity] = useState("");
  useEffect(() => {
    let active = true;
    setData(null);
    const timer = setTimeout(() => {
      const request = {
        make: input.make,
        model: input.model,
        year: input.year,
        km: input.km,
        owners: input.owners,
        ...(city.trim() ? { city: city.trim() } : {}),
      };
      api("/api/comparables", request)
        .then((next) => {
          if (active) {
            setData(next);
            setError("");
          }
        })
        .catch((e) => {
          if (active) setError(e.message);
        });
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [input, city]);
  return (
    <section className="comparable-panel">
      <div className="sheet-section-head">
        <span>02 / Market evidence</span>
        <span>Observed, not live</span>
      </div>
      <h3>Asking prices, with context.</h3>
      <p>
        Source observations are kept separate from your valuation. A price
        advertised online is not necessarily the price a buyer paid.
      </p>
      <label className="field city-filter">
        <span>
          <MapPin size={13} /> Filter by city (optional)
        </span>
        <input
          aria-label="Comparable city"
          value={city}
          maxLength={80}
          placeholder="Leave blank for the available sample"
          onChange={(e) => setCity(e.target.value)}
        />
      </label>
      {error ? (
        <p className="error">{error}</p>
      ) : !data ? (
        <p role="status" className="loading-evidence">
          Finding comparable observations…
        </p>
      ) : (
        <>
          <div className="evidence-source">
            <a href={data.sourceUrl} target="_blank" rel="noreferrer">
              {data.sourceName}
              <ArrowUpRight size={13} />
            </a>
            <span>Observed {data.observedAt}</span>
          </div>
          {data.median ? (
            <div className="evidence-price">
              <span>{data.count} matched observations · sample median</span>
              <strong>{money(data.median)}</strong>
              <small>
                Observed spread: {money(data.range.low)} –{" "}
                {money(data.range.high)}
              </small>
            </div>
          ) : (
            <div className="evidence-empty">
              <Info size={17} />
              <div>
                <strong>
                  {data.status === "stale"
                    ? "Observations need refreshing."
                    : "Not enough comparable evidence."}
                </strong>
                <p>
                  {data.count} matches. We need at least 3, observed within 30
                  days, to show a sample median. No market figure is invented.
                </p>
              </div>
            </div>
          )}
          {data.matches.length > 0 && (
            <div className="observations-table">
              <table>
                <thead>
                  <tr>
                    <th>Bike / year</th>
                    <th>Odometer</th>
                    <th>Asking price</th>
                  </tr>
                </thead>
                <tbody>
                  {data.matches.map((row) => (
                    <tr key={row.id}>
                      <td>
                        {row.model}
                        <small>
                          {row.year} · {row.yearType} year
                          <br />
                          {row.city || "City unavailable"} · {row.owners}{" "}
                          owner(s)
                        </small>
                      </td>
                      <td>{row.km.toLocaleString("en-IN")} km</td>
                      <td>{money(row.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <details>
            <summary>Matching rules & source limitations</summary>
            <p>{data.rules}</p>
            <p>{data.limitations}</p>
            <p>{data.scope}</p>
          </details>
        </>
      )}
    </section>
  );
}
