import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowRight,
  ChevronDown,
  Check,
  ShieldCheck,
  RotateCcw,
  Bookmark,
  X,
  Menu,
  Info,
  Clock3,
  Zap,
  IndianRupee,
  Gauge,
  Layers,
  Download,
  CheckCheck,
} from "lucide-react";
import "./styles.css";
import {
  api,
  AuthDialog,
  AnimatedPrice,
  Inspection,
  Simulator,
  Comparison,
  MarketLab,
  downloadPDF,
} from "./advanced.jsx";
import {
  UserRound,
  LogOut,
  Share2,
  GitCompareArrows,
  FileDown,
  Link2,
} from "lucide-react";
import "./theme.css";
import "./motion.css";
import "./editorial.css";
import { useStudioMotion } from "./motion.js";
import { ComparablePanel } from "./comparables.jsx";
import { Brand } from "./brand.jsx";
import { SharedReport } from "./shared-report.jsx";

const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
const initial = {
  make: "Royal Enfield",
  model: "Classic 350",
  variant: "Halcyon",
  year: new Date().getFullYear() - 3,
  km: 24000,
  owners: 1,
  condition: "good",
  service: "complete",
  insurance: "active",
  accident: false,
};

function Motorcycle() {
  return (
    <svg
      className="motorcycle"
      viewBox="0 0 760 390"
      role="img"
      aria-label="Illustration of a terracotta classic motorcycle"
    >
      <defs>
        <linearGradient id="tank" x2="0" y2="1">
          <stop stopColor="#C58F70" />
          <stop offset="1" stopColor="#854B39" />
        </linearGradient>
        <linearGradient id="chrome" x2=".7" y2="1">
          <stop stopColor="#fafbf7" />
          <stop offset=".45" stopColor="#aab0ab" />
          <stop offset=".6" stopColor="#f4f5ed" />
          <stop offset="1" stopColor="#747d74" />
        </linearGradient>
        <filter id="shadow">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      <ellipse
        cx="380"
        cy="337"
        rx="291"
        ry="15"
        fill="#16391d"
        opacity=".12"
        filter="url(#shadow)"
      />
      {[180, 584].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="262" r="78" fill="#222824" />
          <circle cx={cx} cy="262" r="62" fill="#a2aaa0" />
          <circle cx={cx} cy="262" r="56" fill="#e1e7d9" />
          {Array.from({ length: 18 }, (_, i) => (
            <line
              key={i}
              x1={cx}
              y1="262"
              x2={cx + Math.cos((i * Math.PI) / 9) * 56}
              y2={262 + Math.sin((i * Math.PI) / 9) * 56}
              stroke="#8c958a"
              strokeWidth="1.5"
            />
          ))}
          <circle
            cx={cx}
            cy="262"
            r="17"
            fill="url(#chrome)"
            stroke="#687466"
            strokeWidth="3"
          />
        </g>
      ))}
      <path
        d="M105 225 Q168 153 245 207"
        fill="none"
        stroke="#A96950"
        strokeWidth="17"
      />
      <path
        d="M516 208 Q580 157 649 221"
        fill="none"
        stroke="#A96950"
        strokeWidth="15"
      />
      <path
        d="M186 262 L268 172 L378 262 Z M268 172 L450 167 L378 262 L186 262 M450 167 L505 262"
        fill="none"
        stroke="#303b31"
        strokeWidth="10"
        strokeLinejoin="round"
      />
      <path d="M274 183 L246 256" stroke="url(#chrome)" strokeWidth="15" />
      <path
        d="M275 182 L248 253"
        stroke="#444e43"
        strokeWidth="7"
        strokeDasharray="3 4"
      />
      <path
        d="M520 120 L584 262 M539 117 L598 257"
        stroke="url(#chrome)"
        strokeWidth="10"
      />
      <path d="M523 127 L559 204" stroke="#333f33" strokeWidth="13" />
      <path
        d="M503 102 L526 89 L553 95 M522 88 L512 64 L480 61"
        stroke="#384538"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse
        cx="543"
        cy="126"
        rx="21"
        ry="25"
        fill="#303b2e"
        transform="rotate(-20 543 126)"
      />
      <ellipse
        cx="553"
        cy="125"
        rx="11"
        ry="21"
        fill="#f4edcf"
        transform="rotate(-20 553 125)"
      />
      <path
        d="M339 128 C361 94 418 96 456 118 L476 155 Q426 178 341 158 Z"
        fill="url(#tank)"
        stroke="#7B4F3C"
        strokeWidth="2"
      />
      <path
        d="M352 129 Q395 108 443 128"
        stroke="#bac4a6"
        strokeWidth="2"
        fill="none"
      />
      <text
        x="368"
        y="148"
        fill="#e5e7cf"
        fontSize="12"
        fontFamily="Georgia"
        letterSpacing="2"
      >
        RIDELEDGER
      </text>
      <path
        d="M223 148 Q275 134 339 142 L340 160 L230 166 Q214 163 223 148"
        fill="#433d30"
      />
      <path d="M233 148 L325 147" stroke="#7e735c" strokeWidth="3" />
      <path
        d="M285 177 L331 177 L345 211 L286 219 Z"
        fill="#AF7458"
        stroke="#3f5138"
        strokeWidth="2"
      />
      <g fill="url(#chrome)" stroke="#66715f" strokeWidth="2">
        <path d="M354 184 L399 178 L424 238 L370 252 L340 229 Z" />
        <rect x="348" y="224" width="76" height="47" rx="14" />
        <circle cx="385" cy="247" r="21" />
      </g>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path
          key={i}
          d={`M351 ${188 + i * 7} L405 ${182 + i * 7}`}
          stroke="#535f51"
          strokeWidth="3"
        />
      ))}
      <path
        d="M409 218 Q453 232 439 272 L583 279"
        fill="none"
        stroke="#737c70"
        strokeWidth="13"
      />
      <path
        d="M409 218 Q453 232 439 272 L583 279"
        fill="none"
        stroke="url(#chrome)"
        strokeWidth="9"
      />
      <rect
        x="481"
        y="267"
        width="131"
        height="18"
        rx="8"
        fill="url(#chrome)"
      />
      <path
        d="M338 271 L305 292 M377 267 L384 310 M276 244 L310 244"
        stroke="#333f30"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <rect x="207" y="180" width="16" height="10" rx="3" fill="#d17842" />
      <rect x="516" y="151" width="15" height="10" rx="4" fill="#d17842" />
    </svg>
  );
}

function App() {
  const [step, setStep] = useState(1);
  function goStep(next) {
    setStep(next);
    requestAnimationFrame(() =>
      document.querySelector(".step-heading")?.focus({ preventScroll: true }),
    );
  }
  function nextStep(event) {
    const formElement = event.currentTarget.closest("form");
    const fields = [
      ...formElement.querySelectorAll(
        ".wizard-page:not([hidden]) input, .wizard-page:not([hidden]) select",
      ),
    ];
    if (fields.some((field) => !field.reportValidity())) return;
    goStep(Math.min(3, step + 1));
  }
  const [catalog, setCatalog] = useState([]),
    [year, setYear] = useState(new Date().getFullYear());
  const [form, setForm] = useState(initial),
    [result, setResult] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [tab, setTab] = useState("estimate"),
    [modal, setModal] = useState(false),
    [saved, setSaved] = useState([]);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState(null),
    [authOpen, setAuthOpen] = useState(false),
    [compareOpen, setCompareOpen] = useState(false),
    [shareLink, setShareLink] = useState("");
  useStudioMotion(Boolean(user) && authReady);
  const [toast, setToast] = useState(""),
    [menu, setMenu] = useState(false);
  async function loadCatalog() {
    try {
      const r = await fetch("/api/catalog");
      if (!r.ok) throw Error();
      const data = await r.json();
      setCatalog(data.bikes);
      setYear(data.currentYear);
      setError("");
    } catch {
      setError(
        "Could not connect to the server. Check your connection and retry.",
      );
    }
  }
  useEffect(() => {
    api("/api/auth/me")
      .then(async (data) => {
        setUser(data.user);
        if (data.user) setSaved((await api("/api/saved")).estimates);
      })
      .catch(() => {})
      .finally(() => setAuthReady(true));
  }, []);
  useEffect(() => {
    if (user) loadCatalog();
  }, [user?.id]);
  useEffect(() => {
    const expired = () => {
      setUser(null);
      setSaved([]);
      setResult(null);
    };
    window.addEventListener("rideledger:session-expired", expired);
    return () =>
      window.removeEventListener("rideledger:session-expired", expired);
  }, []);
  async function signedIn(nextUser) {
    setUser(nextUser);
    try {
      setSaved((await api("/api/saved")).estimates);
      setToast("Welcome! Your account estimates are ready.");
    } catch (e) {
      setToast(e.message);
    }
  }
  async function logout() {
    try {
      await api("/api/auth/logout", {});
      setUser(null);
      window.scrollTo(0, 0);
      setAuthOpen(false);
      setSaved([]);
      setResult(null);
      setShareLink("");
      setForm(initial);
      setStep(1);
      setTab("estimate");
      setToast("Signed out");
    } catch (e) {
      setToast(e.message);
    }
  }
  async function removeSaved(id) {
    try {
      await api(`/api/saved/${id}`, undefined, "DELETE");
      const next = saved.filter((x) => x.id !== id);

      setSaved(next);
    } catch (e) {
      setToast(e.message);
    }
  }
  async function shareEstimate(item = result) {
    if (!user) {
      setAuthOpen(true);
      setToast("Sign in to create a shareable report");
      return;
    }
    try {
      const existing = saved.find(
        (x) =>
          x.id === item?.id ||
          JSON.stringify(x.input) === JSON.stringify(item?.input),
      );
      const savedItem =
        existing || (await api("/api/saved", item.input)).estimate;
      if (!existing) setSaved((previous) => [savedItem, ...previous]);
      const data = await api(`/api/saved/${savedItem.id}/share`, {});
      const url = location.origin + data.path;
      setShareLink(url);
      setSaved((previous) =>
        previous.map((x) =>
          x.id === savedItem.id ? { ...x, shareToken: data.token } : x,
        ),
      );
      try {
        await navigator.clipboard.writeText(url);
        setToast("Share link copied");
      } catch {
        setToast("Share link ready below");
      }
    } catch (e) {
      setToast(e.message);
    }
  }
  async function revokeShare(item) {
    try {
      await api(`/api/saved/${item.id}/share`, undefined, "DELETE");
      setSaved((previous) =>
        previous.map((x) =>
          x.id === item.id ? { ...x, shareToken: null } : x,
        ),
      );
      setShareLink("");
      setToast("Shared link revoked");
    } catch (e) {
      setToast(e.message);
    }
  }

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 3500);
      return () => clearTimeout(t);
    }
  }, [toast]);
  useEffect(() => {
    if (!modal) return;
    const previous = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e) {
      if (e.key === "Escape") setModal(false);
      if (e.key === "Tab") {
        const nodes = [...document.querySelectorAll(".modal button")];
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [modal]);
  const update = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setResult(null);
    setShareLink("");
    setError("");
  };
  const makes = [...new Set(catalog.map((b) => b.make))];
  const models = catalog.filter((b) => b.make === form.make);
  const variants = models.find((b) => b.model === form.model)?.variants || [];
  const progress = result ? 100 : 66;
  async function calculate(e) {
    e.preventDefault();
    if (step < 3) {
      goStep(step + 1);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/estimates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (response.status === 401) {
        setUser(null);
        setSaved([]);
        return;
      }
      if (!response.ok)
        throw Error(
          data.fields?.map((f) => `${f.field}: ${f.message}`).join(" · ") ||
            data.error,
        );
      setShareLink("");
      setResult(data);
      setTab("estimate");
      if (window.innerWidth < 950)
        setTimeout(
          () =>
            document
              .getElementById("valuation")
              .scrollIntoView({ behavior: "smooth", block: "start" }),
          80,
        );
    } catch (err) {
      setError(err.message || "Something went wrong. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  async function saveEstimate() {
    if (!result) return;
    try {
      const data = await api("/api/saved", result.input);
      setSaved((previous) => [data.estimate, ...previous]);
      setToast("Estimate saved to your account");
    } catch (error) {
      setToast(error.message);
    }
  }
  const select = (label, key, options, onChange) => (
    <label className="field">
      <span>{label}</span>
      <div className="select-wrap">
        <select
          aria-label={label}
          value={form[key]}
          onChange={(e) =>
            onChange ? onChange(e.target.value) : update(key, e.target.value)
          }
        >
          {options.map((o) => (
            <option
              key={typeof o === "object" ? o.value : o}
              value={typeof o === "object" ? o.value : o}
            >
              {typeof o === "object" ? o.label : o}
            </option>
          ))}
        </select>
        <ChevronDown size={15} />
      </div>
    </label>
  );

  if (!authReady)
    return (
      <main className="auth-loading">
        <Brand />
        <p role="status">Checking your session…</p>
      </main>
    );
  if (!user) return <AuthDialog page onSuccess={signedIn} onClose={() => {}} />;
  return (
    <>
      <header>
        <Brand />
        <nav className={menu ? "open" : ""}>
          <a href="#estimator" onClick={() => setMenu(false)}>
            Price estimator <span className="nav-dot" />
          </a>
          <a href="#research" onClick={() => setMenu(false)}>
            Research
          </a>
          <button
            onClick={() => {
              setModal(true);
              setMenu(false);
            }}
          >
            How it works <ArrowUpRight size={14} />
          </button>
        </nav>
        <button
          className="saved-button"
          onClick={() => {
            setTab(tab === "saved" ? "estimate" : "saved");
            setTimeout(
              () =>
                document
                  .getElementById("valuation")
                  .scrollIntoView({ behavior: "smooth" }),
              50,
            );
          }}
        >
          <Bookmark size={16} /> Saved estimates{" "}
          <span>{saved.length.toString().padStart(2, "0")}</span>
        </button>
        <div className="account-actions">
          {user ? (
            <>
              <span className="account-name">
                <UserRound size={14} />
                {user.name.split(" ")[0]}
              </span>
              <button onClick={logout} aria-label="Sign out">
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <button className="sign-in" onClick={() => setAuthOpen(true)}>
              <UserRound size={14} /> Sign in
            </button>
          )}
        </div>
        <button
          className="menu"
          onClick={() => setMenu(!menu)}
          aria-label="Toggle navigation"
        >
          <Menu />
        </button>
      </header>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">Independent bike valuation / India</div>
            <h1>
              What's your
              <br />
              <em>bike worth?</em>
            </h1>
            <p>
              Before you sell, trade or make an offer.
              <br />
              Get a price breakdown you can actually read.
            </p>
            <a className="hero-cta" href="#estimator">
              Value your bike <ArrowRight size={18} />
            </a>
            <div className="hero-caption">
              <span>01 — THE BIKE</span>
              <span>02 — THE HISTORY</span>
              <span>03 — THE NUMBERS</span>
            </div>
          </div>
          <div className="hero-art">
            <div className="illustration-grid" />
            <div className="bike-stage">
              <Motorcycle />
            </div>
            <div className="bike-spec">
              <span>FIELD NOTES / 001</span>
              <strong>A classic, for a reason.</strong>
              <p>
                Every kilometre changes the story.
                <br />
                Know what changes the price.
              </p>
            </div>
            <span className="art-index">RL / EST. 2026</span>
          </div>
        </section>
        <section className="workspace" id="estimator">
          <div className="section-top">
            <div>
              <span className="eyebrow muted">YOUR BIKE, ON PAPER</span>
              <h2>A fair starting point.</h2>
            </div>
            <span className="private-note">
              <ShieldCheck size={15} /> No contact details needed
            </span>
          </div>
          <div className="studio-grid">
            <form className="form-card" onSubmit={calculate}>
              <div className="card-heading wizard-heading">
                <div>
                  <span className="eyebrow">VALUATION WORKSHEET</span>
                  <h3 className="step-heading" tabIndex="-1">
                    {
                      [
                        "Your motorcycle",
                        "Usage & condition",
                        "Check your details",
                      ][step - 1]
                    }
                  </h3>
                  <p>
                    {
                      [
                        "Start with the exact model and registration year.",
                        "A few honest details make a better estimate.",
                        "A quick review before we run the numbers.",
                      ][step - 1]
                    }
                  </p>
                </div>
                <span className="step-counter">
                  0{step}
                  <small>/ 03</small>
                </span>
              </div>
              <nav className="wizard-steps" aria-label="Valuation steps">
                {["Bike", "History", "Review"].map((label, index) => (
                  <button
                    type="button"
                    key={label}
                    aria-current={step === index + 1 ? "step" : undefined}
                    disabled={index + 1 > step}
                    onClick={() => goStep(index + 1)}
                  >
                    <span>
                      {index + 1 < step ? <Check size={13} /> : index + 1}
                    </span>
                    {label}
                  </button>
                ))}
              </nav>
              <div className="form-body">
                <div className="wizard-page" hidden={step !== 1} key="bike">
                  {" "}
                  <div className="field-grid">
                    {select("Make / Brand", "make", makes, (value) => {
                      const b = catalog.find((b) => b.make === value);
                      setForm((f) => ({
                        ...f,
                        make: value,
                        model: b.model,
                        variant: b.variants[0].name,
                      }));
                      setResult(null);
                    })}
                    {select(
                      "Model",
                      "model",
                      models.map((b) => b.model),
                      (value) => {
                        const b = models.find((b) => b.model === value);
                        setForm((f) => ({
                          ...f,
                          model: value,
                          variant: b.variants[0].name,
                        }));
                        setResult(null);
                      },
                    )}
                    {select(
                      "Variant",
                      "variant",
                      variants.map((v) => v.name),
                    )}
                    {select(
                      "Registration year",
                      "year",
                      Array.from({ length: 26 }, (_, i) => year - i),
                      (value) => update("year", Number(value)),
                    )}
                  </div>
                </div>
                <div className="wizard-page" hidden={step !== 2} key="history">
                  {" "}
                  <div className="form-divider" />
                  <div className="subheading">
                    <Gauge size={17} />
                    <h4>The road so far</h4>
                    <span>Every kilometre tells a story.</span>
                  </div>
                  <div className="field-grid">
                    <label className="field">
                      <span>Kilometres driven</span>
                      <div className="input-wrap">
                        <input
                          aria-label="Kilometres driven"
                          type="number"
                          min="0"
                          max="500000"
                          step="1"
                          required
                          value={form.km}
                          onChange={(e) =>
                            update(
                              "km",
                              e.target.value === ""
                                ? ""
                                : Number(e.target.value),
                            )
                          }
                        />
                        <span>km</span>
                      </div>
                    </label>
                    {select(
                      "Number of owners",
                      "owners",
                      [1, 2, 3, 4, 5].map((n) => ({
                        value: n,
                        label: n === 1 ? "1st owner" : `${n} owners`,
                      })),
                      (value) => update("owners", Number(value)),
                    )}
                  </div>
                  <fieldset className="condition-field">
                    <legend>
                      Overall condition <span>How's your bike doing?</span>
                    </legend>
                    <div className="condition-options">
                      {[
                        ["excellent", "Excellent", "Almost like new"],
                        ["good", "Good", "Well maintained"],
                        ["fair", "Fair", "Some wear & tear"],
                        ["poor", "Poor", "Needs some love"],
                      ].map(([value, label, description]) => (
                        <label
                          key={value}
                          className={
                            form.condition === value
                              ? "condition selected"
                              : "condition"
                          }
                        >
                          <input
                            type="radio"
                            name="condition"
                            value={value}
                            checked={form.condition === value}
                            onChange={() => update("condition", value)}
                          />
                          <span className="radio-dot" />
                          <strong>{label}</strong>
                          <small>{description}</small>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <Inspection
                    value={form.inspection}
                    onChange={(value) => update("inspection", value)}
                  />
                  <div className="form-divider" />
                  <div className="subheading">
                    <Layers size={17} />
                    <h4>The finer details</h4>
                    <span>A little more accuracy.</span>
                  </div>
                  <div className="field-grid">
                    {select("Service history", "service", [
                      { value: "complete", label: "Complete records" },
                      { value: "partial", label: "Partial records" },
                      { value: "none", label: "No records" },
                    ])}
                    {select("Insurance", "insurance", [
                      { value: "active", label: "Active insurance" },
                      { value: "expired", label: "Expired insurance" },
                    ])}
                  </div>
                  <label className="checkbox">
                    <input
                      type="checkbox"
                      checked={form.accident}
                      onChange={(e) => update("accident", e.target.checked)}
                    />
                    <span>
                      Has the bike been in a major accident?
                      <small>
                        Select if it involved structural or major mechanical
                        damage.
                      </small>
                    </span>
                  </label>
                </div>
                <div
                  className="wizard-page review-page"
                  hidden={step !== 3}
                  key="review"
                >
                  <div className="review-bike">
                    <span>{form.make}</span>
                    <h4>{form.model}</h4>
                    <p>
                      {form.variant} · {form.year}
                    </p>
                  </div>
                  <dl>
                    {[
                      [
                        "Odometer",
                        `${Number(form.km).toLocaleString("en-IN")} km`,
                      ],
                      ["Ownership", `${form.owners} owner(s)`],
                      [
                        "Condition",
                        form.inspection
                          ? "Detailed assessment"
                          : form.condition,
                      ],
                      ["Service records", form.service],
                      ["Insurance", form.insurance],
                      [
                        "Major accident",
                        form.accident ? "Reported" : "Not reported",
                      ],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="review-note">
                    <Info size={16} />
                    <p>
                      The main valuation uses published rules and illustrative
                      reference prices. Source observations and the historical
                      model appear separately.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => goStep(2)}
                  >
                    Edit usage & condition <ArrowUpRight size={13} />
                  </button>
                </div>
                {error && (
                  <div className="error" role="alert">
                    {error}{" "}
                    {!catalog.length && (
                      <button type="button" onClick={loadCatalog}>
                        Retry connection
                      </button>
                    )}
                  </div>
                )}
                <div className="wizard-actions">
                  {step > 1 && (
                    <button
                      type="button"
                      className="back-button"
                      onClick={() => goStep(step - 1)}
                    >
                      Back
                    </button>
                  )}
                  {step < 3 && (
                    <button
                      type="button"
                      className="estimate-button"
                      onClick={nextStep}
                      disabled={!catalog.length}
                    >
                      {step === 1 ? "Continue to history" : "Review details"}
                      <ArrowRight size={18} />
                    </button>
                  )}
                  <button
                    className="estimate-button"
                    hidden={step !== 3}
                    disabled={busy || !catalog.length}
                  >
                    {busy ? (
                      <>
                        <span className="spinner" /> Calculating your valuation…
                      </>
                    ) : (
                      <>
                        Find my bike's value <ArrowRight size={19} />
                      </>
                    )}
                  </button>
                </div>
                <div className="form-footer">
                  <span>
                    <ShieldCheck size={13} /> Your estimate is free. No sales
                    calls.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setForm(initial);
                      setStep(1);
                      setResult(null);
                      setError("");
                    }}
                  >
                    <RotateCcw size={12} /> Reset
                  </button>
                </div>
              </div>
            </form>
            <aside id="valuation">
              <div className="result-card">
                <div className="result-top">
                  <span className="eyebrow">YOUR VALUATION</span>
                  <span className="live-dot">
                    {result ? "Estimate ready" : "Ready when you are"}
                  </span>
                </div>
                <div className="result-tabs">
                  <button
                    className={tab === "estimate" ? "active" : ""}
                    onClick={() => setTab("estimate")}
                  >
                    Price overview
                  </button>
                  <button
                    className={tab === "saved" ? "active" : ""}
                    onClick={() => setTab("saved")}
                  >
                    Saved <span>{saved.length}</span>
                  </button>
                </div>
                {tab === "saved" ? (
                  <div className="saved-list">
                    <div className="saved-heading">
                      <h3>Your saved rides</h3>
                      <button
                        className="text-button"
                        onClick={() => setCompareOpen(true)}
                      >
                        <GitCompareArrows size={14} /> Compare
                      </button>
                    </div>
                    <p>
                      {user
                        ? "Private to your account. Share only when you choose."
                        : "Stored in this browser. Sign in for account storage."}
                    </p>
                    {!saved.length && (
                      <div className="empty-saved">
                        <Bookmark size={28} />
                        <p>
                          No saved estimates yet.
                          <br />
                          Value a bike and save it for later.
                        </p>
                      </div>
                    )}
                    {saved.map((item) => (
                      <div className="saved-item" key={item.id}>
                        <button
                          onClick={() => {
                            setForm(item.input);
                            setResult(item);
                            setStep(3);
                            setTab("estimate");
                          }}
                        >
                          <strong>{item.input.model}</strong>
                          <span>
                            {item.input.year} ·{" "}
                            {item.input.km.toLocaleString("en-IN")} km
                          </span>
                          <b>{money(item.fairValue)}</b>
                        </button>
                        <div className="saved-tools">
                          {user && (
                            <>
                              <button
                                aria-label={`Share saved ${item.input.model}`}
                                onClick={() => shareEstimate(item)}
                              >
                                <Share2 size={14} />
                              </button>
                              {item.shareToken && (
                                <button
                                  className="revoke-link"
                                  onClick={() => revokeShare(item)}
                                >
                                  Revoke link
                                </button>
                              )}
                            </>
                          )}
                          <button
                            aria-label={`Delete saved ${item.input.model}`}
                            onClick={() => removeSaved(item.id)}
                          >
                            <X size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : result ? (
                  <div
                    className="result-content"
                    key={JSON.stringify(result.input)}
                  >
                    <div className="result-bike">
                      <span>
                        {result.input.make} · {result.input.year}
                      </span>
                      <h3>
                        {result.input.model}{" "}
                        <small>{result.input.variant}</small>
                      </h3>
                    </div>
                    <div className="price-label">
                      Indicative bike value <Info size={13} />
                    </div>
                    <div className="big-price">
                      <AnimatedPrice value={result.fairValue} />
                    </div>
                    <div className="price-range">
                      Expected range{" "}
                      <strong>
                        {money(result.range.low)} – {money(result.range.high)}
                      </strong>
                    </div>
                    <div className="range-track">
                      <i />
                    </div>
                    <div className="price-pair">
                      <div>
                        <span>Dealer buying price</span>
                        <strong>{money(result.buyingPrice)}</strong>
                        <small>After 10% dealer allowance</small>
                      </div>
                      <div>
                        <span>Suggested listing price</span>
                        <strong>{money(result.sellingPrice)}</strong>
                        <small>Includes 5% negotiation room</small>
                      </div>
                    </div>
                    <div className="breakdown-heading">
                      <h4>Valuation ledger</h4>
                      <span>Factor by factor</span>
                    </div>
                    <div className="factor-row base">
                      <span>Illustrative new-bike reference</span>
                      <strong>{money(result.basePrice)}</strong>
                    </div>
                    {result.factors.map((f) => (
                      <details key={f.key} className="factor-detail">
                        <summary>
                          <span>
                            {f.label}
                            <ChevronDown size={12} />
                          </span>
                          <strong
                            className={
                              f.amount > 0
                                ? "positive"
                                : f.amount < 0
                                  ? "negative"
                                  : ""
                            }
                          >
                            {f.amount > 0 ? "+" : f.amount < 0 ? "−" : ""}
                            {money(Math.abs(f.amount))}
                          </strong>
                        </summary>
                        <p>{f.explanation} Applied to the remaining value.</p>
                      </details>
                    ))}
                    <div className="factor-row total">
                      <span>Your bike's estimated value</span>
                      <strong>{money(result.fairValue)}</strong>
                    </div>
                    {result.warnings.map((w) => (
                      <p className="warning" key={w}>
                        <Info size={14} />
                        {w}
                      </p>
                    ))}
                    <details className="reference-details">
                      <summary>
                        Where does the reference price come from?
                      </summary>
                      <p>
                        {result.reference?.source ||
                          "Curated assignment catalog; not live or dealer-verified."}
                        <br />
                        Reference catalog date:{" "}
                        {result.reference?.date || "2026-12-30"}. Exact variant:{" "}
                        {result.input.variant}. Recheck dealer prices before
                        transacting.
                      </p>
                    </details>
                    <div className="result-actions">
                      <button onClick={saveEstimate}>
                        <Bookmark size={15} /> Save estimate
                      </button>
                      <button
                        onClick={() => downloadPDF(result)}
                        aria-label="Download PDF report"
                      >
                        <FileDown size={17} /> Download PDF report
                      </button>

                      <button
                        onClick={() => shareEstimate()}
                        aria-label="Share valuation"
                      >
                        <Share2 size={17} />
                      </button>
                    </div>
                    <p className="estimate-disclaimer">
                      Illustrative model · {result.referenceYear} reference · ±
                      {result.confidence.startsWith("Wider") ? "15" : "10"}%
                      range. This is not a purchase offer. Actual prices depend
                      on inspection and local demand.
                    </p>
                  </div>
                ) : (
                  <div className="empty-result">
                    <div className="ledger-preview">
                      <span className="ledger-serial">
                        RL—VALUATION / DRAFT
                      </span>
                      <div className="preview-bike-name">{form.model}</div>
                      <div className="preview-bike-meta">
                        {form.year} · {form.variant}
                      </div>
                      <div className="preview-price">₹ —,— — —</div>
                      <div className="preview-line">
                        <span>Age & depreciation</span>
                        <span>—</span>
                      </div>
                      <div className="preview-line">
                        <span>Mileage & ownership</span>
                        <span>—</span>
                      </div>
                      <div className="preview-line">
                        <span>Condition & records</span>
                        <span>—</span>
                      </div>
                      <div className="preview-total">
                        <span>Indicative value</span>
                        <span>Pending</span>
                      </div>
                    </div>
                    <h3>
                      A number is only useful
                      <br />
                      when you know what’s behind it.
                    </h3>
                    <p>
                      Complete the worksheet to see your buying price, listing
                      price and every adjustment in between.
                    </p>
                  </div>
                )}
              </div>
              {shareLink && (
                <div className="share-box">
                  <label>
                    Anyone with this link can view the bike valuation, without
                    your account details.
                    <input
                      aria-label="Shareable valuation link"
                      readOnly
                      value={shareLink}
                      onFocus={(e) => e.target.select()}
                    />
                  </label>
                </div>
              )}
              {result && tab === "estimate" && (
                <Simulator key={JSON.stringify(result.input)} result={result} />
              )}
              {result && tab === "estimate" && (
                <ComparablePanel input={result.input} />
              )}
              <div className="trust-card">
                <div className="trust-icon">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <h4>Read the calculation.</h4>
                  <p>
                    The rules, reference prices and limitations are available to
                    inspect before you use this estimate.
                  </p>
                  <button onClick={() => setModal(true)}>
                    Explore our pricing approach <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>
              <div className="small-note">
                <Info size={14} />
                <p>
                  Estimates use an illustrative pricing model, not live market
                  data. A great starting point for your next conversation.
                </p>
              </div>
            </aside>
          </div>
        </section>
        <section className="archive-section" id="research">
          <details open>
            <summary>
              <div>
                <span className="eyebrow">RESEARCH ARCHIVE</span>
                <h2>What does the historical data say?</h2>
                <p>
                  An optional look at 2021 listings, model quality and
                  limitations.
                </p>
              </div>
              <span className="archive-toggle">
                2021 study <ArrowUpRight size={18} />
              </span>
            </summary>
            <MarketLab />
          </details>
        </section>
        <section className="editorial-notes">
          <div>
            <span>01 / Condition matters</span>
            <h3>Be honest about the wear.</h3>
            <p>
              Small repairs and missing records affect buyer confidence. A
              physical inspection still matters.
            </p>
          </div>
          <div>
            <span>02 / Know your number</span>
            <h3>Asking isn’t selling.</h3>
            <p>
              Listing prices are a starting point. Negotiation, documents and
              local demand decide the final deal.
            </p>
          </div>
          <div>
            <span>03 / Keep the receipt</span>
            <h3>Take the breakdown with you.</h3>
            <p>
              Save, compare or download your valuation. Use it to ask better
              questions, not as a guaranteed offer.
            </p>
          </div>
        </section>
      </main>
      <footer>
        <Brand footer />
        <p>A considered price. A better-informed decision.</p>
        <span>Independent valuation tool. © {year} RideLedger</span>
      </footer>
      {authOpen && (
        <AuthDialog onClose={() => setAuthOpen(false)} onSuccess={signedIn} />
      )}
      {compareOpen && (
        <Comparison estimates={saved} onClose={() => setCompareOpen(false)} />
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={17} />
          {toast}
        </div>
      )}
      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(false)}>
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === "Escape") setModal(false);
            }}
          >
            <button
              autoFocus
              className="modal-close"
              onClick={() => setModal(false)}
              aria-label="Close pricing explanation"
            >
              <X />
            </button>
            <span className="eyebrow">PRICING NOTES</span>
            <h2 id="modal-title">
              How we calculate
              <br />
              <em>understand.</em>
            </h2>
            <p>
              We start with an illustrative new-bike reference price for your
              exact make, model and variant. Each adjustment is applied to the
              remaining value, in the order below.
            </p>
            <ol>
              <li>
                <strong>Age:</strong> 90% retained in the registration year; 80%
                at one year; then 10% annual depreciation.
              </li>
              <li>
                <strong>Mileage:</strong> 8,000 km per year benchmark. ±2% per
                10,000 km difference, capped at +5% / −20%.
              </li>
              <li>
                <strong>Owners:</strong> −5% for each owner after the first,
                capped at −20%.
              </li>
              <li>
                <strong>Condition:</strong> excellent +5%, good 0%, fair −10%,
                poor −22%.
              </li>
              <li>
                <strong>Records & insurance:</strong> complete service +3%, no
                records −5%; expired insurance −2%.
              </li>
              <li>
                <strong>Major accident:</strong> −15%, with inspection strongly
                recommended.
              </li>
            </ol>
            <div className="modal-note">
              An 8% reference-price floor protects residual value. Dealer buying
              price is 90% of fair value; listing price is 105%. Ranges are
              ±10%, widened to ±15% for accident history, poor condition or
              missing records. These are heuristic assumptions, not
              statistically calibrated confidence intervals.
            </div>
            <p className="estimate-disclaimer">
              Prices exclude transfer charges and taxes. City, demand,
              modifications, loan status and physical inspection are outside
              this model. Reference prices are curated examples, not live
              quotes.
            </p>
            <button className="estimate-button" onClick={() => setModal(false)}>
              Got it. Let's find my value <ArrowRight size={18} />
            </button>
          </section>
        </div>
      )}
    </>
  );
}

const sharedToken = new URLSearchParams(location.search).get("share");
createRoot(document.getElementById("root")).render(
  sharedToken ? <SharedReport token={sharedToken} /> : <App />,
);
