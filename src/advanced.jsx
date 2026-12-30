import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  X,
  Sparkles,
  FlaskConical,
  Share2,
  Download,
  GitCompareArrows,
  Info,
  Check,
  Bookmark,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";
import { Brand } from "./brand.jsx";
export const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
export async function api(url, data, method = data ? "POST" : "GET") {
  const response = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
  });
  const result = await response.json();
  if (response.status === 401 && !url.startsWith("/api/auth/"))
    window.dispatchEvent(new Event("rideledger:session-expired"));
  if (!response.ok)
    throw new Error(result.error || "Request failed. Please retry.");
  return result;
}
export function Dialog({
  title,
  onClose,
  children,
  className = "",
  page = false,
}) {
  const ref = useRef();
  useEffect(() => {
    if (page) return;
    const previous = document.activeElement,
      overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current.querySelector("button,input,select")?.focus();
    function key(e) {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const nodes = [
          ...ref.current.querySelectorAll("button,input,select,a[href]"),
        ].filter((x) => !x.disabled);
        const first = nodes[0],
          last = nodes.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [page]);
  if (page)
    return (
      <main className="auth-page">
        <section aria-label={title} className={`modal ${className}`}>
          {children}
        </section>
        <p className="auth-page-footer">
          RideLedger · Independent bike valuation
        </p>
      </main>
    );
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`modal ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="modal-close"
          onClick={onClose}
          aria-label="Close dialog"
        >
          <X />
        </button>
        {children}
      </section>
    </div>
  );
}
export function AuthDialog({ onClose, onSuccess, page = false }) {
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState("login"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fields = new FormData(e.currentTarget);
    const body = {
      email: fields.get("email"),
      password: fields.get("password"),
    };
    if (mode === "register") body.name = fields.get("name");
    try {
      const data = await api(`/api/auth/${mode}`, body);
      onSuccess(data.user);
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      title="Your RideLedger account"
      onClose={onClose}
      className="auth-modal"
      page={page}
    >
      <aside className="auth-story">
        <Brand />
        <div className="auth-story-copy">
          <span className="eyebrow">YOUR PERSONAL GARAGE</span>
          <h3>
            The shortlist.
            <br />
            The numbers.
            <br />
            <em>All in one place.</em>
          </h3>
          <p>Keep the valuations worth coming back to.</p>
        </div>
        <div className="auth-ledger" aria-hidden="true">
          <div>
            <span>RL / YOUR GARAGE</span>
            <span>01</span>
          </div>
          <strong>One ride at a time.</strong>
          <p>Valuations, saved for later.</p>
          <i />
          <i />
          <i />
          <div className="auth-ledger-footer">
            <span>SAVE · COMPARE · SHARE</span>
            <Bookmark size={15} />
          </div>
        </div>
        <span className="auth-story-note">
          A considered price. A better-informed decision.
        </span>
      </aside>
      <div className="auth-form-panel">
        <span className="eyebrow">YOUR RIDELEDGER ACCOUNT</span>
        <h2>{mode === "login" ? "Good to see you." : "Start your garage."}</h2>
        <p>
          {mode === "login"
            ? "Sign in to pick up where you left off."
            : "Save your valuations and compare your next ride."}
        </p>
        <div className="auth-tabs">
          <button
            className={mode === "login" ? "active" : ""}
            onClick={() => {
              setMode("login");
              setError("");
              setShowPassword(false);
            }}
          >
            Sign in
          </button>
          <button
            className={mode === "register" ? "active" : ""}
            onClick={() => {
              setMode("register");
              setError("");
              setShowPassword(false);
            }}
          >
            Create account
          </button>
        </div>
        <form onSubmit={submit}>
          {mode === "register" && (
            <label className="field">
              <span>Your name</span>
              <input
                name="name"
                autoComplete="name"
                required
                minLength="2"
                maxLength="60"
                placeholder="What should we call you?"
              />
            </label>
          )}
          <label className="field">
            <span>Email address</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength="254"
              placeholder="you@example.com"
            />
          </label>
          <label className="field">
            <span>Password</span>
            <div className="password-control">
              <input
                name="password"
                aria-label="Password"
                type={showPassword ? "text" : "password"}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                required
                minLength="8"
                maxLength="128"
                placeholder="At least 8 characters"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((value) => !value)}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button className="estimate-button" disabled={busy}>
            {busy
              ? "One moment…"
              : mode === "login"
                ? "Sign in to RideLedger"
                : "Create my account"}
            <ArrowRight size={17} />
          </button>
        </form>
        <p className="estimate-disclaimer">
          <ShieldCheck size={13} /> Your saved estimates stay private until you
          share them.
        </p>
        {!page && (
          <button className="auth-guest" onClick={onClose}>
            Just looking? Continue without an account <ArrowRight size={13} />
          </button>
        )}
      </div>
    </Dialog>
  );
}
export function AnimatedPrice({ value }) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(value);
      return;
    }
    let frame, start;
    const animate = (t) => {
      start ??= t;
      const p = Math.min(1, (t - start) / 800);
      setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <span aria-label={money(value)}>{money(shown)}</span>;
}
export function Inspection({ value, onChange }) {
  return (
    <details className="inspection">
      <summary>
        <Sparkles size={14} /> Want a more detailed condition check?
        <span>Optional</span>
      </summary>
      <div className="inspection-body">
        <p>
          This replaces the general condition adjustment, so wear is counted
          once.
        </p>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={!!value}
            onChange={(e) =>
              onChange(
                e.target.checked
                  ? { tyres: "good", engine: "healthy", body: "clean" }
                  : undefined,
              )
            }
          />
          <span>Use detailed assessment</span>
        </label>
        {value && (
          <div className="inspection-grid">
            {[
              [
                "tyres",
                "Tyres",
                [
                  ["good", "Road-ready"],
                  ["worn", "Need replacement (−4%)"],
                ],
              ],
              [
                "engine",
                "Engine",
                [
                  ["healthy", "Runs smoothly"],
                  ["repair", "Needs repair (−15%)"],
                ],
              ],
              [
                "body",
                "Bodywork",
                [
                  ["clean", "Clean / minor wear"],
                  ["scratched", "Visible damage (−4%)"],
                ],
              ],
            ].map(([key, label, options]) => (
              <label className="field" key={key}>
                <span>{label}</span>
                <select
                  aria-label={label}
                  value={value[key]}
                  onChange={(e) =>
                    onChange({ ...value, [key]: e.target.value })
                  }
                >
                  {options.map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        )}
      </div>
    </details>
  );
}
export function Simulator({ result }) {
  const [condition, setCondition] = useState(result.input.condition),
    [service, setService] = useState(result.input.service),
    [km, setKm] = useState(result.input.km),
    [scenario, setScenario] = useState(result),
    [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    const t = setTimeout(async () => {
      try {
        const { inspection, ...input } = result.input;
        const next = await api("/api/estimates", {
          ...input,
          condition,
          service,
          km,
        });
        if (alive) {
          setScenario(next);
          setError("");
        }
      } catch (e) {
        if (alive) setError(e.message);
      }
    }, 250);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [condition, service, km, result]);
  const delta = scenario.fairValue - result.fairValue;
  return (
    <section className="simulator">
      <div className="panel-eyebrow">
        <Sparkles size={14} /> THE WHAT-IF CORNER
      </div>
      <h4>Little changes. Different possibilities.</h4>
      <p>
        Explore a scenario without changing your original valuation. Uses
        general condition; detailed inspection is excluded.
      </p>
      <div className="scenario-selects">
        <label className="field">
          <span>Condition</span>
          <select
            aria-label="Scenario condition"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
          >
            {["excellent", "good", "fair", "poor"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Service records</span>
          <select
            aria-label="Scenario service"
            value={service}
            onChange={(e) => setService(e.target.value)}
          >
            {["complete", "partial", "none"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="scenario-range">
        Mileage <strong>{km.toLocaleString("en-IN")} km</strong>
        <input
          aria-label="Scenario mileage"
          type="range"
          min="0"
          max="200000"
          step="1000"
          value={km}
          onChange={(e) => setKm(Number(e.target.value))}
        />
      </label>
      {error ? (
        <p className="error">{error}</p>
      ) : (
        <div className="scenario-result">
          <strong>{money(scenario.fairValue)}</strong>
          <span className={delta >= 0 ? "positive" : "negative"}>
            {delta > 0 ? "+" : ""}
            {money(delta)} vs original
          </span>
        </div>
      )}
    </section>
  );
}
export function Comparison({ estimates, onClose }) {
  const [left, setLeft] = useState(estimates[0]?.id),
    [right, setRight] = useState(estimates[1]?.id);
  const a = estimates.find((x) => x.id === left),
    b = estimates.find((x) => x.id === right);
  const rows = [
    ["Fair value", (x) => money(x.fairValue)],
    ["Dealer buying price", (x) => money(x.buyingPrice)],
    ["Listing price", (x) => money(x.sellingPrice)],
    ["Registration", (x) => x.input.year],
    ["Mileage", (x) => `${x.input.km.toLocaleString("en-IN")} km`],
    ["Owners", (x) => x.input.owners],
    [
      "Condition",
      (x) => (x.input.inspection ? "Detailed inspection" : x.input.condition),
    ],
    ["Reference year", (x) => x.referenceYear],
    ["Total adjustments", (x) => money(x.fairValue - x.basePrice)],
  ];
  return (
    <Dialog
      title="Compare saved estimates"
      onClose={onClose}
      className="compare-modal"
    >
      <span className="eyebrow">A LITTLE PERSPECTIVE</span>
      <h2>
        Two rides.
        <br />
        <em>One clearer choice.</em>
      </h2>
      {estimates.length < 2 ? (
        <p>Save at least two valuations to compare your shortlist.</p>
      ) : (
        <>
          <div className="compare-selects">
            {[
              [left, setLeft, "First bike"],
              [right, setRight, "Second bike"],
            ].map(([v, set, label]) => (
              <label className="field" key={label}>
                <span>{label}</span>
                <select
                  aria-label={label}
                  value={v}
                  onChange={(e) => set(e.target.value)}
                >
                  {estimates.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.input.model} · {x.input.year} · {money(x.fairValue)}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          {left === right && (
            <p className="warning">
              Choose two different estimates for a useful comparison.
            </p>
          )}
          <div className="comparison-table">
            <table>
              <thead>
                <tr>
                  <th>Details</th>
                  <th>{a.input.model}</th>
                  <th>{b.input.model}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, read]) => (
                  <tr key={label}>
                    <th>{label}</th>
                    <td>{read(a)}</td>
                    <td>{read(b)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="modal-note">
            Fair-value difference:{" "}
            <strong>{money(Math.abs(a.fairValue - b.fairValue))}</strong>.
            Different reference years and self-reported conditions can affect
            comparability.
          </div>
        </>
      )}
    </Dialog>
  );
}
export function MarketLab() {
  const [info, setInfo] = useState(null),
    [form, setForm] = useState({
      model: "Royal Enfield Classic 350cc",
      city: "Delhi",
      age: 4,
      km: 24000,
      owners: 1,
    }),
    [result, setResult] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    api("/api/market")
      .then(setInfo)
      .catch((e) => setError(e.message));
  }, []);
  async function predict(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      setResult(await api("/api/market/predict", form));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setResult(null);
  };
  return (
    <section className="market-lab" id="market">
      <div className="market-intro">
        <span className="eyebrow">
          <FlaskConical size={14} /> THE DATA NOTEBOOK
        </span>
        <h2>
          A little science.
          <br />
          <em>A lot of honesty.</em>
        </h2>
        <p>
          A trained model, grounded in real historical listings. Explore what
          the data can tell us—and where it stops.
        </p>
        <span className="archive-badge">ARCHIVE STUDY · JUNE 2021</span>
        {info && (
          <div className="data-stats">
            <div>
              <strong>{info.rows.clean.toLocaleString("en-IN")}</strong>
              <span>clean unique records</span>
            </div>
            <div>
              <strong>{info.models.length}</strong>
              <span>supported models</span>
            </div>
            <div>
              <strong>{money(info.metrics.medianAbsoluteError)}</strong>
              <span>test median absolute error</span>
            </div>
          </div>
        )}
        <p className="historical-note">
          This is a 2021 advertised-price benchmark, not a live market quote. It
          uses age directly, not a fabricated registration year. Condition and
          variant adjustments are not learned here.
        </p>
        <a
          href="https://www.kaggle.com/datasets/saisaathvik/used-bikes-prices-in-india"
          target="_blank"
          rel="noreferrer"
        >
          Original dataset · publisher-declared CC0 ↗
        </a>
      </div>
      <div className="market-calculator">
        <div className="panel-eyebrow">HISTORICAL PRICE EXPLORER</div>
        <form onSubmit={predict}>
          <label className="field">
            <span>Model in the archive</span>
            <select
              aria-label="Historical model"
              value={form.model}
              onChange={(e) => set("model", e.target.value)}
            >
              {info?.models.map((x) => (
                <option key={x.name}>{x.name}</option>
              ))}
            </select>
          </label>
          <div className="field-grid">
            <label className="field">
              <span>City</span>
              <select
                aria-label="Historical city"
                value={form.city}
                onChange={(e) => set("city", e.target.value)}
              >
                {info?.cities.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Bike age at listing</span>
              <input
                aria-label="Historical age"
                type="number"
                min="1"
                max="25"
                required
                value={form.age}
                onChange={(e) =>
                  set(
                    "age",
                    e.target.value === "" ? "" : Number(e.target.value),
                  )
                }
              />
            </label>
            <label className="field">
              <span>Kilometres driven</span>
              <input
                aria-label="Historical kilometres"
                type="number"
                min="0"
                max="500000"
                required
                value={form.km}
                onChange={(e) =>
                  set("km", e.target.value === "" ? "" : Number(e.target.value))
                }
              />
            </label>
            <label className="field">
              <span>Owners</span>
              <select
                aria-label="Historical owners"
                value={form.owners}
                onChange={(e) => set("owners", Number(e.target.value))}
              >
                {[1, 2, 3, 4].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          </div>
          <button className="estimate-button" disabled={!info || busy}>
            {busy ? "Exploring the archive…" : "Explore historical price"}
            <ArrowRight size={17} />
          </button>
        </form>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {result && (
          <div className="market-result">
            <span>Predicted historical listing price</span>
            <strong>
              <AnimatedPrice value={result.prediction} />
            </strong>
            <p>
              Historical prediction interval: {money(result.range.low)} –{" "}
              {money(result.range.high)}
            </p>
            <small>
              90% target calibration ·{" "}
              {(result.metrics.intervalCoverage * 100).toFixed(1)}% held-out
              coverage · {result.trainingExamples} training examples for this
              model
            </small>
            <details>
              <summary>How the trained model reached this number</summary>
              <p>
                Log-linear Ridge regression. Start with {money(result.baseline)}
                , then multiply these factors. They are associations, not causal
                effects.
              </p>
              {result.contributions.map((x) => (
                <div className="factor-row" key={x.name}>
                  <span>{x.name}</span>
                  <strong>×{x.multiplier.toFixed(3)}</strong>
                </div>
              ))}
            </details>
            {result.warnings.map((x) => (
              <p className="historical-note" key={x}>
                {x}
              </p>
            ))}
          </div>
        )}
        {info && (
          <details className="model-quality">
            <summary>Model quality & limitations</summary>
            <p>
              Untouched test set: {info.rows.test} rows. MAE{" "}
              {money(info.metrics.mae)}; model-median baseline MAE{" "}
              {money(info.metrics.medianBaselineMAE)}; R² {info.metrics.r2}. The
              improvement over baseline is modest; this is an educational
              historical benchmark.
            </p>
            <p>
              {info.split} Outliers, sparse models and marketplace selection
              bias limit reliability. No inflation or current-demand adjustment
              is invented.
            </p>
          </details>
        )}
      </div>
    </section>
  );
}
export async function downloadPDF(result) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();
  let y = 25;
  const line = (text, size = 10, color = "#6b5b4e") => {
    doc.setFontSize(size);
    doc.setTextColor(color);
    const lines = doc.splitTextToSize(text, 170);
    if (y + lines.length * 5 > 275) {
      doc.addPage();
      y = 25;
    }
    doc.text(lines, 20, y);
    y += lines.length * 5 + 4;
  };
  doc.setFillColor("#F7F2EA");
  doc.rect(0, 0, 210, 297, "F");
  line("rideledger.  /  VALUATION STUDIO", 24, "#352820");
  line("A little clarity. A better deal.", 11);
  y += 4;
  line(`${result.input.make} ${result.input.model}`, 18, "#352820");
  line(
    `${result.input.variant} | ${result.input.year} | ${result.input.km.toLocaleString("en-IN")} km | ${result.input.owners} owner(s)`,
  );
  line(
    `ESTIMATED FAIR VALUE: INR ${result.fairValue.toLocaleString("en-IN")}`,
    19,
    "#B8654B",
  );
  line(
    `Range: INR ${result.range.low.toLocaleString("en-IN")} - ${result.range.high.toLocaleString("en-IN")}`,
  );
  line(
    `Dealer buying: INR ${result.buyingPrice.toLocaleString("en-IN")} | Suggested listing: INR ${result.sellingPrice.toLocaleString("en-IN")}`,
  );
  y += 5;
  line("BEHIND THE NUMBER", 12, "#352820");
  line(
    `Illustrative reference: INR ${result.basePrice.toLocaleString("en-IN")}`,
  );
  result.factors.forEach((f) =>
    line(
      `${f.label}: ${f.amount >= 0 ? "+" : "-"}INR ${Math.abs(f.amount).toLocaleString("en-IN")} (${(f.rate * 100).toFixed(1)}%)`,
    ),
  );
  y += 5;
  line("ASSUMPTIONS & SCOPE", 12, "#352820");
  line(
    "Sequential heuristic adjustments. Not a live market quote or purchase offer. Range is a rule-of-thumb allowance, not a statistical confidence interval. Dealer allowance 10%; listing negotiation room 5%.",
  );
  line(
    "Reference prices are curated illustrative catalog values, not verified current dealer prices. Actual condition, documents and local demand require inspection. Detailed condition, when selected, replaces the general condition deduction.",
  );
  result.warnings.forEach((x) => line(x));
  line(
    `Model ${result.modelVersion} | Reference year ${result.referenceYear} | Report generated ${new Date().toISOString().slice(0, 10)}`,
  );
  doc.save("rideledger-valuation.pdf");
}
