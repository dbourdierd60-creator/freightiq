import { useState, useEffect, useCallback } from "react";

// ─── CONFIG ───────────────────────────────────────────────────────────────────
// Change this to your Railway backend URL when deployed
// Example: https://freightiq-backend.railway.app
const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:3001";

const MPG = { "Dry Van": 6.5, "Reefer": 6.0, "Flatbed": 6.8, "Box Truck": 8.5, "Sprinter Van": 12.0 };

// ─── STYLES ──────────────────────────────────────────────────────────────────
const css = `
@import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg: #080a0e; --surface: #0f1117; --surface2: #161b25; --surface3: #1d2333;
  --border: #1f2937; --border2: #2d3748; --accent: #f59e0b; --accent2: #fbbf24;
  --green: #10b981; --red: #ef4444; --blue: #3b82f6;
  --text: #f1f5f9; --muted: #94a3b8; --dim: #475569;
}

body { background: var(--bg); font-family: 'DM Sans', sans-serif; color: var(--text); }
.app { min-height: 100vh; background: var(--bg); }

/* ── ONBOARDING ── */
.onboard { min-height:100vh; display:flex; align-items:center; justify-content:center;
  background: var(--bg);
  background-image: radial-gradient(ellipse 80% 50% at 50% -20%, rgba(245,158,11,0.08) 0%, transparent 60%);
  padding:20px; }
.onboard-card { width:100%; max-width:480px; background:var(--surface); border:1px solid var(--border);
  border-radius:16px; padding:40px; box-shadow:0 25px 80px rgba(0,0,0,0.6); }
.logo { display:flex; align-items:center; gap:12px; margin-bottom:32px; }
.logo-mark { width:44px; height:44px; background:var(--accent); border-radius:10px;
  display:flex; align-items:center; justify-content:center; font-size:22px; }
.logo-text { font-family:'Rajdhani',sans-serif; font-size:26px; font-weight:700; letter-spacing:1px; }
.logo-text span { color:var(--accent); }
.onboard-title { font-family:'Rajdhani',sans-serif; font-size:28px; font-weight:700; margin-bottom:6px; }
.onboard-sub { font-size:14px; color:var(--muted); margin-bottom:28px; }
.field-group { margin-bottom:16px; }
.field-label { font-size:11px; font-weight:600; letter-spacing:2px; text-transform:uppercase;
  color:var(--muted); margin-bottom:7px; display:block; }
.field-input, .field-select { width:100%; background:var(--surface2); border:1px solid var(--border);
  border-radius:8px; color:var(--text); font-family:'DM Sans',sans-serif; font-size:15px;
  padding:12px 14px; outline:none; transition:border-color 0.15s; }
.field-input:focus, .field-select:focus { border-color:var(--accent); }
.field-select option { background:var(--surface2); }
.grid2 { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
.btn-primary { width:100%; padding:14px; background:var(--accent); border:none; border-radius:8px;
  color:#000; font-family:'Rajdhani',sans-serif; font-size:17px; font-weight:700;
  letter-spacing:2px; text-transform:uppercase; cursor:pointer; transition:all 0.15s; margin-top:8px; }
.btn-primary:hover { background:var(--accent2); transform:translateY(-1px); box-shadow:0 6px 24px rgba(245,158,11,0.3); }
.btn-primary:disabled { opacity:0.45; cursor:not-allowed; transform:none; }

/* ── LAYOUT ── */
.layout { display:flex; min-height:100vh; }
.sidebar { width:64px; background:var(--surface); border-right:1px solid var(--border);
  display:flex; flex-direction:column; align-items:center; padding:18px 0; gap:8px;
  position:fixed; top:0; left:0; bottom:0; z-index:100; }
.sidebar-logo { width:40px; height:40px; background:var(--accent); border-radius:10px;
  display:flex; align-items:center; justify-content:center; font-size:20px; margin-bottom:16px; }
.sidebar-divider { width:32px; height:1px; background:var(--border); margin:4px 0; }
.nav-btn { width:44px; height:44px; border-radius:10px; border:none; background:transparent;
  color:var(--dim); font-size:20px; cursor:pointer; transition:all 0.15s;
  display:flex; align-items:center; justify-content:center; }
.nav-btn:hover, .nav-btn.active { background:rgba(245,158,11,0.12); color:var(--accent); }
.main-content { margin-left:64px; flex:1; display:flex; flex-direction:column; }

/* ── TOPBAR ── */
.topbar { height:60px; background:var(--surface); border-bottom:1px solid var(--border);
  display:flex; align-items:center; justify-content:space-between; padding:0 24px;
  position:sticky; top:0; z-index:90; }
.page-title { font-family:'Rajdhani',sans-serif; font-size:20px; font-weight:700; letter-spacing:1px; }
.live-badge { display:flex; align-items:center; gap:6px; background:rgba(16,185,129,0.1);
  border:1px solid rgba(16,185,129,0.25); border-radius:20px; padding:4px 10px;
  font-size:11px; font-weight:600; letter-spacing:1px; color:var(--green); }
.live-dot { width:6px; height:6px; border-radius:50%; background:var(--green); animation:pulse 1.5s infinite; }
@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
.driver-chip { display:flex; align-items:center; gap:8px; background:var(--surface2);
  border:1px solid var(--border); border-radius:8px; padding:6px 12px; font-size:13px; }
.driver-chip .mc { color:var(--accent); font-weight:600; font-size:11px; }
.source-badge { font-size:10px; font-weight:700; padding:3px 8px; border-radius:4px; letter-spacing:1px; }
.source-live { background:rgba(16,185,129,0.15); color:var(--green); border:1px solid rgba(16,185,129,0.3); }
.source-mock { background:rgba(245,158,11,0.1); color:var(--accent); border:1px solid rgba(245,158,11,0.25); }
.refresh-btn { width:36px; height:36px; background:var(--surface2); border:1px solid var(--border);
  border-radius:8px; color:var(--muted); font-size:16px; cursor:pointer;
  display:flex; align-items:center; justify-content:center; transition:all 0.15s; }
.refresh-btn:hover { border-color:var(--accent); color:var(--accent); }
.refresh-btn.spinning { animation:spin 0.8s linear infinite; }
@keyframes spin { to { transform:rotate(360deg); } }

/* ── CONTENT ── */
.content { padding:24px; flex:1; }
.stats-row { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:24px; }
.stat-card { background:var(--surface); border:1px solid var(--border); border-radius:10px; padding:18px; }
.stat-label { font-size:11px; font-weight:600; letter-spacing:2px; text-transform:uppercase;
  color:var(--dim); margin-bottom:8px; }
.stat-value { font-family:'Rajdhani',sans-serif; font-size:28px; font-weight:700; line-height:1; }
.stat-value.green { color:var(--green); }
.stat-value.amber { color:var(--accent); }
.stat-sub { font-size:12px; color:var(--dim); margin-top:4px; }

/* ── SEARCH ── */
.search-bar { background:var(--surface); border:1px solid var(--border); border-radius:10px;
  padding:16px 20px; display:flex; gap:14px; align-items:flex-end; margin-bottom:20px; flex-wrap:wrap; }
.search-field { display:flex; flex-direction:column; gap:5px; flex:1; min-width:120px; }
.search-label { font-size:10px; font-weight:600; letter-spacing:2px; text-transform:uppercase; color:var(--dim); }
.search-input, .search-select { background:var(--surface2); border:1px solid var(--border);
  border-radius:6px; color:var(--text); font-family:'DM Sans',sans-serif; font-size:14px;
  padding:9px 12px; outline:none; transition:border-color 0.15s; }
.search-input:focus, .search-select:focus { border-color:var(--accent); }
.search-select option { background:var(--surface2); }
.search-btn { padding:9px 24px; background:var(--accent); border:none; border-radius:6px;
  color:#000; font-family:'Rajdhani',sans-serif; font-size:15px; font-weight:700;
  letter-spacing:1px; cursor:pointer; white-space:nowrap; height:38px; transition:all 0.15s; }
.search-btn:hover { background:var(--accent2); }
.search-btn:disabled { opacity:0.5; cursor:not-allowed; }

/* ── AI PANEL ── */
.ai-panel { background:var(--surface); border:1px solid var(--border); border-radius:12px;
  overflow:hidden; margin-bottom:20px; }
.ai-header { padding:14px 20px;
  background:linear-gradient(90deg,rgba(245,158,11,0.08) 0%,transparent 100%);
  border-bottom:1px solid var(--border); display:flex; align-items:center; justify-content:space-between; }
.ai-title { font-family:'Rajdhani',sans-serif; font-size:15px; font-weight:700;
  letter-spacing:2px; text-transform:uppercase; color:var(--accent); display:flex; align-items:center; gap:8px; }
.ai-body { padding:20px; font-size:14px; line-height:1.8; color:#94a3b8; white-space:pre-wrap; }
.ai-loading { padding:30px 20px; display:flex; align-items:center; gap:14px; color:var(--muted); font-size:14px; }
.ai-spinner { width:28px; height:28px; border:2px solid var(--border2); border-top-color:var(--accent);
  border-radius:50%; animation:spin 0.8s linear infinite; flex-shrink:0; }

/* ── SECTION HEADER ── */
.section-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:14px; }
.section-title { font-family:'Rajdhani',sans-serif; font-size:14px; font-weight:700;
  letter-spacing:3px; text-transform:uppercase; color:var(--muted); display:flex; align-items:center; gap:8px; }
.section-title::before { content:''; width:3px; height:14px; background:var(--accent); border-radius:2px; }
.load-count { background:var(--surface2); border:1px solid var(--border); border-radius:20px;
  padding:3px 10px; font-size:12px; color:var(--muted); }

/* ── LOAD CARDS ── */
.loads-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(340px,1fr)); gap:14px; margin-bottom:24px; }
.load-card { background:var(--surface); border:1px solid var(--border); border-radius:12px;
  overflow:hidden; transition:border-color 0.15s,transform 0.15s; cursor:pointer;
  animation:fadeUp 0.3s ease both; }
.load-card:hover { border-color:var(--border2); transform:translateY(-2px); }
.load-card.selected { border-color:var(--accent); box-shadow:0 0 0 1px var(--accent),0 8px 30px rgba(245,158,11,0.15); }
.load-card.best { border-color:rgba(16,185,129,0.4); }
@keyframes fadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
.card-top { padding:14px 16px; display:flex; justify-content:space-between; align-items:flex-start; }
.route-cities { font-family:'Rajdhani',sans-serif; font-size:18px; font-weight:700;
  display:flex; align-items:center; gap:8px; }
.route-arrow { color:var(--accent); font-size:14px; }
.route-meta { font-size:12px; color:var(--dim); margin-top:3px; }
.card-badges { display:flex; flex-direction:column; align-items:flex-end; gap:5px; }
.badge { border-radius:4px; padding:3px 8px; font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase; }
.badge-best   { background:rgba(16,185,129,0.15); color:var(--green); border:1px solid rgba(16,185,129,0.3); }
.badge-hot    { background:rgba(239,68,68,0.1);   color:#ef4444;      border:1px solid rgba(239,68,68,0.25); }
.badge-normal { background:rgba(245,158,11,0.1);  color:var(--accent); border:1px solid rgba(245,158,11,0.25); }
.badge-slow   { background:rgba(59,130,246,0.1);  color:var(--blue);  border:1px solid rgba(59,130,246,0.25); }
.posted-time  { font-size:10px; color:var(--dim); }
.card-divider { height:1px; background:var(--border); }
.card-metrics { padding:12px 16px; display:grid; grid-template-columns:repeat(3,1fr); gap:10px; }
.metric-label { font-size:10px; letter-spacing:1px; text-transform:uppercase; color:var(--dim); margin-bottom:3px; }
.metric-value { font-family:'Rajdhani',sans-serif; font-size:17px; font-weight:700; }
.metric-value.green { color:var(--green); }
.metric-value.amber { color:var(--accent); }
.card-bottom { padding:10px 16px 14px; display:flex; justify-content:space-between; align-items:center; }
.broker-name  { font-size:13px; font-weight:600; }
.broker-rating { display:flex; align-items:center; gap:4px; font-size:11px; color:var(--accent); margin-top:2px; }
.score-ring { width:40px; height:40px; border-radius:50%; display:flex; align-items:center;
  justify-content:center; font-family:'Rajdhani',sans-serif; font-size:16px; font-weight:700; }
.score-high { background:rgba(16,185,129,0.15); border:2px solid var(--green); color:var(--green); }
.score-mid  { background:rgba(245,158,11,0.15); border:2px solid var(--accent); color:var(--accent); }
.score-low  { background:rgba(239,68,68,0.1);   border:2px solid #ef4444;      color:#ef4444; }
.contact-btn { width:100%; padding:11px; background:transparent; border:none;
  border-top:1px solid var(--border); color:var(--accent); font-family:'Rajdhani',sans-serif;
  font-size:14px; font-weight:700; letter-spacing:2px; text-transform:uppercase; cursor:pointer;
  transition:all 0.15s; display:flex; align-items:center; justify-content:center; gap:8px; }
.contact-btn:hover { background:rgba(245,158,11,0.08); }

/* ── MODAL ── */
.modal-overlay { position:fixed; inset:0; background:rgba(0,0,0,0.75); backdrop-filter:blur(4px);
  display:flex; align-items:center; justify-content:center; z-index:200; padding:20px; animation:fadeIn 0.15s ease; }
@keyframes fadeIn { from{opacity:0} to{opacity:1} }
.modal { background:var(--surface); border:1px solid var(--border2); border-radius:16px;
  width:100%; max-width:420px; overflow:hidden; animation:slideUp 0.2s ease; }
@keyframes slideUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
.modal-header { padding:20px 24px; border-bottom:1px solid var(--border);
  display:flex; justify-content:space-between; align-items:flex-start; }
.modal-title { font-family:'Rajdhani',sans-serif; font-size:20px; font-weight:700; }
.modal-route { font-size:13px; color:var(--muted); margin-top:3px; }
.modal-close { background:var(--surface2); border:1px solid var(--border); border-radius:6px;
  width:30px; height:30px; color:var(--muted); cursor:pointer; font-size:16px;
  display:flex; align-items:center; justify-content:center; }
.modal-body { padding:20px 24px; }
.modal-broker-card { background:var(--surface2); border:1px solid var(--border); border-radius:10px; padding:16px; margin-bottom:16px; }
.modal-broker-name { font-family:'Rajdhani',sans-serif; font-size:20px; font-weight:700; margin-bottom:8px; }
.modal-detail { display:flex; align-items:center; gap:8px; font-size:13px; color:var(--muted); margin-bottom:5px; }
.modal-detail strong { color:var(--text); }
.modal-pay { background:rgba(16,185,129,0.08); border:1px solid rgba(16,185,129,0.2);
  border-radius:8px; padding:12px 16px; display:flex; justify-content:space-between;
  align-items:center; margin-bottom:16px; }
.modal-pay-label { font-size:12px; color:var(--dim); text-transform:uppercase; letter-spacing:1px; }
.modal-pay-value { font-family:'Rajdhani',sans-serif; font-size:26px; font-weight:700; color:var(--green); }
.modal-pay-net { font-size:12px; color:var(--muted); margin-top:1px; }
.contact-actions { display:flex; flex-direction:column; gap:10px; }
.action-btn { padding:13px 16px; border-radius:8px; border:none; font-family:'Rajdhani',sans-serif;
  font-size:16px; font-weight:700; letter-spacing:1px; cursor:pointer; transition:all 0.15s;
  display:flex; align-items:center; gap:10px; width:100%; }
.action-call  { background:var(--green); color:#000; }
.action-call:hover  { background:#34d399; transform:translateY(-1px); }
.action-email { background:var(--surface2); border:1px solid var(--border2); color:var(--text); }
.action-email:hover { border-color:var(--accent); color:var(--accent); }
.days-to-pay { text-align:center; font-size:12px; color:var(--dim); margin-top:12px;
  padding-top:12px; border-top:1px solid var(--border); }

/* ── EMPTY / ERROR ── */
.empty-state { text-align:center; padding:60px 20px; color:var(--dim); }
.empty-icon  { font-size:48px; margin-bottom:12px; }
.empty-text  { font-size:15px; }
.error-banner { background:rgba(239,68,68,0.1); border:1px solid rgba(239,68,68,0.3);
  border-radius:8px; padding:12px 16px; font-size:13px; color:#ef4444; margin-bottom:16px; }

@media (max-width:640px) {
  .stats-row { grid-template-columns:1fr 1fr; }
  .loads-grid { grid-template-columns:1fr; }
  .search-bar { flex-direction:column; }
  .sidebar { display:none; }
  .main-content { margin-left:0; }
  .grid2 { grid-template-columns:1fr; }
}
`;

// ─── UTILS ────────────────────────────────────────────────────────────────────
function getScoreClass(s) {
  if (s >= 8) return "score-high";
  if (s >= 5) return "score-mid";
  return "score-low";
}

function getMarketBadge(m) {
  if (m === "hot")  return <span className="badge badge-hot">🔥 HOT</span>;
  if (m === "slow") return <span className="badge badge-slow">❄️ SLOW</span>;
  return <span className="badge badge-normal">📊 NORMAL</span>;
}

// ─── API CALLS ────────────────────────────────────────────────────────────────
async function searchLoads({ origin, truckType, maxMiles, fuelPrice, market }) {
  const res = await fetch(`${API_BASE}/api/loads/search`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ origin, truckType, maxMiles, fuelPrice, market }),
  });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

async function getFuelPrice() {
  const res = await fetch(`${API_BASE}/api/fuel/price`);
  if (!res.ok) return { price: "3.85" };
  return res.json();
}

// ─── CONTACT MODAL ────────────────────────────────────────────────────────────
function ContactModal({ load, onClose }) {
  if (!load) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">Contactar Broker</div>
            <div className="modal-route">{load.origin} → {load.destination} · {load.miles} mi</div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="modal-broker-card">
            <div className="modal-broker-name">{load.broker}</div>
            <div className="modal-detail"><span>📞</span><strong>{load.phone || "Ver en load board"}</strong></div>
            <div className="modal-detail"><span>✉️</span><strong>{load.email || "Ver en load board"}</strong></div>
            <div className="modal-detail"><span>⭐</span><strong>{load.brokerRating}/5.0</strong><span>· Rating</span></div>
            <div className="modal-detail"><span>📦</span><span>Carga: <strong>{load.commodity}</strong></span></div>
            <div className="modal-detail"><span>⚖️</span><span>Peso: <strong>{load.weight}</strong></span></div>
          </div>
          <div className="modal-pay">
            <div>
              <div className="modal-pay-label">Pago Total</div>
              <div className="modal-pay-value">${load.pay?.toLocaleString()}</div>
              <div className="modal-pay-net">
                Net profit est. ${load.netProfit?.toLocaleString()} · Fuel ${load.fuelCost?.toFixed(0)}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="modal-pay-label">RPM</div>
              <div style={{ fontFamily:"Rajdhani,sans-serif", fontSize:22, fontWeight:700, color:"var(--accent)" }}>
                ${load.rpm}
              </div>
            </div>
          </div>
          <div className="contact-actions">
            {load.phone && (
              <a href={`tel:${load.phone.replace(/\D/g,"")}`} style={{ textDecoration:"none" }}>
                <button className="action-btn action-call" style={{ width:"100%" }}>
                  <span>📞</span> Llamar al Broker Ahora
                </button>
              </a>
            )}
            {load.email && (
              <a href={`mailto:${load.email}?subject=Load Inquiry - ${load.origin} to ${load.destination}&body=Hi, I'm interested in the load from ${load.origin} to ${load.destination} for $${load.pay}. Please confirm availability.`}
                style={{ textDecoration:"none" }}>
                <button className="action-btn action-email">
                  <span>✉️</span> Enviar Email al Broker
                </button>
              </a>
            )}
          </div>
          <div className="days-to-pay">💳 Pago en {load.daysToPlay} días hábiles</div>
        </div>
      </div>
    </div>
  );
}

// ─── LOAD CARD ────────────────────────────────────────────────────────────────
function LoadCard({ load, isSelected, isBest, onClick, onContact }) {
  return (
    <div className={`load-card ${isSelected?"selected":""} ${isBest?"best":""}`} onClick={onClick}>
      <div className="card-top">
        <div>
          <div className="route-cities">
            <span>{load.origin?.split(",")[0]}</span>
            <span className="route-arrow">→</span>
            <span>{load.destination?.split(",")[0]}</span>
          </div>
          <div className="route-meta">{load.miles} mi · {load.equipment} · {load.weight}</div>
        </div>
        <div className="card-badges">
          {isBest && <span className="badge badge-best">⭐ TOP PICK</span>}
          {getMarketBadge(load.market)}
          <span className="posted-time">{load.postedAgo}</span>
        </div>
      </div>
      <div className="card-divider" />
      <div className="card-metrics">
        <div><div className="metric-label">Pago</div><div className="metric-value green">${load.pay?.toLocaleString()}</div></div>
        <div><div className="metric-label">RPM</div><div className="metric-value amber">${load.rpm}</div></div>
        <div><div className="metric-label">Net Profit</div><div className="metric-value green">${load.netProfit?.toLocaleString()}</div></div>
      </div>
      <div className="card-bottom">
        <div>
          <div className="broker-name">{load.broker}</div>
          <div className="broker-rating">{"★".repeat(Math.round(load.brokerRating || 4))} {load.brokerRating}</div>
        </div>
        <div className={`score-ring ${getScoreClass(load.score)}`}>{load.score}</div>
      </div>
      <button className="contact-btn" onClick={e => { e.stopPropagation(); onContact(load); }}>
        📞 Contactar Broker
      </button>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function FreightIQ() {
  const [screen, setScreen]       = useState("onboard");
  const [driver, setDriver]       = useState({ name:"", mc:"", dot:"", truck:"Dry Van" });
  const [search, setSearch]       = useState({ location:"", hours:"10", fuel:"3.85", market:"normal", maxMiles:"" });
  const [loads, setLoads]         = useState([]);
  const [dataSource, setDataSource] = useState("mock");
  const [selectedLoad, setSelectedLoad] = useState(null);
  const [contactLoad, setContactLoad]   = useState(null);
  const [aiResult, setAiResult]   = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError]         = useState(null);

  const bestLoad = loads[0];

  // Auto-fetch current diesel price on mount
  useEffect(() => {
    getFuelPrice().then(data => {
      if (data?.price) setSearch(s => ({ ...s, fuel: data.price }));
    }).catch(() => {});
  }, []);

  // Fetch loads from backend
  const fetchLoads = useCallback(async () => {
    if (!search.location) return;
    setRefreshing(true);
    setHasSearched(true);
    setError(null);
    setAiResult("");

    try {
      const data = await searchLoads({
        origin:    search.location,
        truckType: driver.truck,
        maxMiles:  search.maxMiles,
        fuelPrice: parseFloat(search.fuel) || 3.85,
        market:    search.market,
      });
      setLoads(data.loads || []);
      setDataSource(data.source || "mock");
    } catch (err) {
      setError(`Error conectando al servidor: ${err.message}. ¿Está corriendo el backend?`);
      setLoads([]);
    } finally {
      setRefreshing(false);
    }
  }, [search, driver.truck]);

  // AI Analysis via Claude API
  const runAI = useCallback(async () => {
    if (loads.length === 0) return;
    setAiLoading(true);
    setAiResult("");

    const prompt = `You are an elite AI trucking dispatcher. Analyze these loads and give a fast, profitable decision.

DRIVER: ${driver.name} | MC#${driver.mc} | Truck: ${driver.truck} (${MPG[driver.truck]} MPG)
LOCATION: ${search.location} | HOURS: ${search.hours}h | FUEL: $${search.fuel}/gal | MARKET: ${search.market.toUpperCase()}

LOADS (pre-calculated):
${loads.map((l, i) => `Load ${i+1}: ${l.origin} → ${l.destination} | ${l.miles}mi | $${l.pay} pay | $${l.rpm} RPM | $${l.netProfit} net profit | Score: ${l.score}/10 | Broker: ${l.broker}`).join("\n")}

Provide:
🏆 BEST LOAD: State which load and why in 2 sentences max.
⚠️ AVOID: Which load(s) to skip and why in 1 sentence.
🧠 STRATEGY: TAKE / WAIT / MOVE — 1 sentence explanation.
💡 DISPATCHER INSIGHT: One punchy sentence a real dispatcher would say.

Be brief, direct, and decisive.`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model:      "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages:   [{ role:"user", content:prompt }],
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);
      setAiResult(data.content.map(b => b.text || "").join(""));
    } catch (err) {
      setAiResult("⚠️ Error IA: " + err.message);
    } finally {
      setAiLoading(false);
    }
  }, [loads, driver, search]);

  useEffect(() => {
    if (loads.length > 0 && !aiResult && !aiLoading) runAI();
  }, [loads]);

  // ── ONBOARDING ──
  if (screen === "onboard") {
    const valid = driver.name && driver.mc && driver.dot;
    return (
      <>
        <style>{css}</style>
        <div className="onboard">
          <div className="onboard-card">
            <div className="logo">
              <div className="logo-mark">🚛</div>
              <div className="logo-text">Freight<span>IQ</span></div>
            </div>
            <div className="onboard-title">Bienvenido, Driver</div>
            <div className="onboard-sub">Ingresa tus datos de carrier para comenzar</div>
            <div className="field-group">
              <label className="field-label">Tu Nombre</label>
              <input className="field-input" placeholder="ej. Carlos Rivera" value={driver.name}
                onChange={e => setDriver(d => ({ ...d, name:e.target.value }))} />
            </div>
            <div className="grid2">
              <div className="field-group">
                <label className="field-label">MC Number</label>
                <input className="field-input" placeholder="ej. 123456" value={driver.mc}
                  onChange={e => setDriver(d => ({ ...d, mc:e.target.value }))} />
              </div>
              <div className="field-group">
                <label className="field-label">DOT Number</label>
                <input className="field-input" placeholder="ej. 9876543" value={driver.dot}
                  onChange={e => setDriver(d => ({ ...d, dot:e.target.value }))} />
              </div>
            </div>
            <div className="field-group">
              <label className="field-label">Tipo de Equipo</label>
              <select className="field-select" value={driver.truck}
                onChange={e => setDriver(d => ({ ...d, truck:e.target.value }))}>
                {Object.keys(MPG).map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <button className="btn-primary" disabled={!valid} onClick={() => setScreen("dashboard")}>
              Entrar al Dashboard →
            </button>
          </div>
        </div>
      </>
    );
  }

  // ── DASHBOARD ──
  return (
    <>
      <style>{css}</style>
      <div className="app">
        {contactLoad && <ContactModal load={contactLoad} onClose={() => setContactLoad(null)} />}
        <div className="layout">
          <div className="sidebar">
            <div className="sidebar-logo">🚛</div>
            <div className="sidebar-divider" />
            <button className="nav-btn active" title="Dashboard">📊</button>
            <button className="nav-btn" title="Historial">🗂️</button>
            <button className="nav-btn" title="Analytics">📈</button>
            <button className="nav-btn" title="Configuración">⚙️</button>
            <div style={{ flex:1 }} />
            <button className="nav-btn" title="Cerrar Sesión" onClick={() => setScreen("onboard")}>🚪</button>
          </div>

          <div className="main-content">
            <div className="topbar">
              <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                <div className="page-title">Load Board</div>
                <div className="live-badge"><div className="live-dot" />LIVE</div>
                <span className={`source-badge ${dataSource === "123loadboard" ? "source-live" : "source-mock"}`}>
                  {dataSource === "123loadboard" ? "123LB LIVE" : "DEMO DATA"}
                </span>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                <div className="driver-chip">
                  <span>👤 {driver.name}</span>
                  <span className="mc">MC#{driver.mc}</span>
                </div>
                <button className={`refresh-btn ${refreshing?"spinning":""}`} onClick={fetchLoads}>🔄</button>
              </div>
            </div>

            <div className="content">
              <div className="stats-row">
                <div className="stat-card">
                  <div className="stat-label">Cargas Disponibles</div>
                  <div className="stat-value amber">{loads.length}</div>
                  <div className="stat-sub">En tu zona</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Mejor Net Profit</div>
                  <div className="stat-value green">${bestLoad ? bestLoad.netProfit?.toLocaleString() : "—"}</div>
                  <div className="stat-sub">{bestLoad ? `${bestLoad.origin?.split(",")[0]} → ${bestLoad.destination?.split(",")[0]}` : "Busca cargas"}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Mejor RPM</div>
                  <div className="stat-value amber">{bestLoad ? `$${bestLoad.rpm}` : "—"}</div>
                  <div className="stat-sub">Por milla</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Diesel Actual</div>
                  <div className="stat-value" style={{ fontSize:22, paddingTop:3 }}>${search.fuel}</div>
                  <div className="stat-sub">Por galón · EIA</div>
                </div>
              </div>

              <div className="search-bar">
                <div className="search-field">
                  <span className="search-label">Ubicación Actual</span>
                  <input className="search-input" placeholder="ej. Dallas, TX"
                    value={search.location}
                    onChange={e => setSearch(s => ({ ...s, location:e.target.value }))}
                    onKeyDown={e => e.key === "Enter" && fetchLoads()} />
                </div>
                <div className="search-field" style={{ maxWidth:90 }}>
                  <span className="search-label">HOS Hrs</span>
                  <input className="search-input" type="number" placeholder="10"
                    value={search.hours} onChange={e => setSearch(s => ({ ...s, hours:e.target.value }))} />
                </div>
                <div className="search-field" style={{ maxWidth:100 }}>
                  <span className="search-label">Diesel $/gal</span>
                  <input className="search-input" type="number" step="0.01" placeholder="3.85"
                    value={search.fuel} onChange={e => setSearch(s => ({ ...s, fuel:e.target.value }))} />
                </div>
                <div className="search-field" style={{ maxWidth:110 }}>
                  <span className="search-label">Máx Millas</span>
                  <input className="search-input" type="number" placeholder="Sin límite"
                    value={search.maxMiles} onChange={e => setSearch(s => ({ ...s, maxMiles:e.target.value }))} />
                </div>
                <div className="search-field" style={{ maxWidth:120 }}>
                  <span className="search-label">Mercado</span>
                  <select className="search-select" value={search.market}
                    onChange={e => setSearch(s => ({ ...s, market:e.target.value }))}>
                    <option value="hot">🔥 Hot</option>
                    <option value="normal">📊 Normal</option>
                    <option value="slow">❄️ Slow</option>
                    <option value="unknown">❓ Unknown</option>
                  </select>
                </div>
                <button className="search-btn" onClick={fetchLoads} disabled={refreshing || !search.location}>
                  {refreshing ? "⏳ Buscando..." : "🔍 Buscar Cargas"}
                </button>
              </div>

              {error && <div className="error-banner">⚠️ {error}</div>}

              {(aiLoading || aiResult) && (
                <div className="ai-panel">
                  <div className="ai-header">
                    <div className="ai-title">🤖 AI Dispatcher · Análisis en Tiempo Real</div>
                    {!aiLoading && <button className="refresh-btn" onClick={runAI}>🔄</button>}
                  </div>
                  {aiLoading
                    ? <div className="ai-loading"><div className="ai-spinner" />Analizando {loads.length} cargas con IA...</div>
                    : <div className="ai-body">{aiResult}</div>
                  }
                </div>
              )}

              {loads.length > 0 && (
                <>
                  <div className="section-header">
                    <div className="section-title">Cargas Disponibles</div>
                    <span className="load-count">{loads.length} cargas · ordenadas por net profit</span>
                  </div>
                  <div className="loads-grid">
                    {loads.map((load, i) => (
                      <LoadCard key={load.id || i} load={load}
                        isSelected={selectedLoad?.id === load.id}
                        isBest={i === 0}
                        onClick={() => setSelectedLoad(s => s?.id === load.id ? null : load)}
                        onContact={setContactLoad} />
                    ))}
                  </div>
                </>
              )}

              {!hasSearched && (
                <div className="empty-state">
                  <div className="empty-icon">🚛</div>
                  <div className="empty-text">Ingresa tu ubicación y busca cargas disponibles</div>
                </div>
              )}

              {hasSearched && loads.length === 0 && !refreshing && !error && (
                <div className="empty-state">
                  <div className="empty-icon">📭</div>
                  <div className="empty-text">No se encontraron cargas. Ajusta los filtros o cambia de ubicación.</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
