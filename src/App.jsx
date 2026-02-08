import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "longevity-tracker-v2";

// ── Profile Templates ──
const THOMAS_PROFILE = {
  id: "thomas",
  name: "Thomas",
  avatar: "T",
  avatarGradient: "linear-gradient(135deg, #1e3a5f, #10b981)",
  age: 40, weight: 85, height: 170, targetWeight: [75, 78],
  diet: "Pesco-végétarien",
  fasting: "16:8 (12h-20h)",
  conditions: ["TDAH", "Hypertension tendancielle"],
  goals: ["Longévité", "Baisse tension", "Progression tractions", "Perte de gras"],
};

const IANA_PROFILE = {
  id: "iana",
  name: "Iana",
  avatar: "I",
  avatarGradient: "linear-gradient(135deg, #7c3aed, #ec4899)",
  age: null, weight: null, height: null, targetWeight: null,
  diet: "",
  fasting: "",
  conditions: ["Césarienne (7 mois)", "Cholécystectomie (récente)"],
  goals: ["Reprise Step niveau 3", "Rééducation abdominale", "Récupération post-op"],
};

// ── Supplements ──
const THOMAS_SUPPLEMENTS = [
  { id: "d3k2", name: "Vitamine D3+K2", phase: 1, dosage: "5000 UI + 100µg", timing: "midi", costMonth: 5, daysSupply: 90, daysLeft: 90, reorderAt: 14, url: "https://www.iherb.com", notes: "Avec repas gras" },
  { id: "omega3", name: "Oméga-3 EPA/DHA", phase: 1, dosage: "2-3g", timing: "midi", costMonth: 14, daysSupply: 60, daysLeft: 60, reorderAt: 10, url: "https://www.iherb.com", notes: "California Gold Nutrition" },
  { id: "mag", name: "Magnésium Bisglycinate", phase: 1, dosage: "400mg", timing: "coucher", costMonth: 5, daysSupply: 90, daysLeft: 90, reorderAt: 14, url: "https://www.iherb.com", notes: "NOW Foods, 30 min avant zinc" },
  { id: "creatine", name: "Créatine Monohydrate", phase: 1, dosage: "5g", timing: "matin", costMonth: 6, daysSupply: 120, daysLeft: 120, reorderAt: 14, url: "https://www.iherb.com", notes: "Compatible jeûne" },
  { id: "zinc", name: "Zinc Bisglycinate", phase: 1, dosage: "25mg", timing: "coucher", costMonth: 3, daysSupply: 90, daysLeft: 90, reorderAt: 14, url: "https://www.iherb.com", notes: "30 min après magnésium" },
  { id: "protein", name: "Protéines Pois+Riz", phase: 1, dosage: "25-30g", timing: "après-midi", costMonth: 25, daysSupply: 30, daysLeft: 30, reorderAt: 7, url: "https://www.iherb.com", notes: "Shake 16h" },
  { id: "nmn", name: "NMN Sublingual", phase: 2, dosage: "500mg", timing: "matin", costMonth: 35, daysSupply: 30, daysLeft: 30, reorderAt: 7, url: "https://donotage.org", notes: "60 sec sous la langue, à jeun" },
  { id: "coq10", name: "CoQ10 Ubiquinol", phase: 2, dosage: "100mg", timing: "midi", costMonth: 10, daysSupply: 60, daysLeft: 60, reorderAt: 10, url: "https://www.iherb.com", notes: "Jarrow Formulas" },
  { id: "ashwa", name: "Ashwagandha KSM-66", phase: 2, dosage: "600mg", timing: "dîner", costMonth: 8, daysSupply: 60, daysLeft: 60, reorderAt: 10, url: "https://www.iherb.com", notes: "Cycles 8 sem ON / 2 OFF" },
  { id: "lion", name: "Lion's Mane", phase: 2, dosage: "1000mg", timing: "après-midi", costMonth: 14, daysSupply: 30, daysLeft: 30, reorderAt: 7, url: "https://www.iherb.com", notes: "Real Mushrooms" },
  { id: "taurine", name: "Taurine", phase: 2, dosage: "2g", timing: "matin", costMonth: 3, daysSupply: 90, daysLeft: 90, reorderAt: 14, url: "https://www.iherb.com", notes: "Poudre, avec créatine" },
];

// ── Training Templates ──
const THOMAS_TRAININGS = [
  { id: "push_pull", name: "💪 Push/Pull", day: "Lundi", exercises: ["Tractions (5×max)", "Pompes (4×15-20)", "Dips (4×max)", "Rows inversés (3×10-12)", "Pike push-ups (3×8-10)"], type: "calisthenics", zone: "Z2 fin", duration: 55 },
  { id: "hiit", name: "🏃 HIIT", day: "Mardi", exercises: ["8-10× (30s sprint / 90s marche)", "OU Corde à sauter 10× (1min/1min)"], type: "cardio", zone: "Z4-5", duration: 30 },
  { id: "legs", name: "🦵 Legs/Core", day: "Mercredi", exercises: ["Squats (20 reps)", "Fentes bulgares (10/jambe)", "Glute bridges 1 jambe (12/côté)", "Step-ups chaise (10/jambe)", "Wall sit (45s)", "Planche (60s)"], type: "calisthenics", zone: "Z2 fin", duration: 55 },
  { id: "zone2", name: "🚶 Zone 2", day: "Jeudi", exercises: ["Marche rapide 40-60 min (108-126 bpm)", "OU Vélo léger 40-50 min"], type: "cardio", zone: "Z2", duration: 50 },
  { id: "fullbody", name: "⚡ Full Body AMRAP", day: "Vendredi", exercises: ["AMRAP 20 min: 5 tractions + 10 pompes + 15 squats + 5 dips + 10 fentes + 30s planche"], type: "calisthenics", zone: "Z3→Z2", duration: 45 },
  { id: "swim", name: "🏊 Natation", day: "Samedi", exercises: ["10×100m crawl", "4×50m dos", "4×50m brasse", "200m souple"], type: "cardio", zone: "Z2", duration: 55 },
  { id: "rest", name: "🧘 Repos actif", day: "Dimanche", exercises: ["Étirements", "Foam roller", "Cohérence cardiaque", "Marche légère famille"], type: "recovery", zone: "Z1", duration: 30 },
];

const IANA_STEP_PHASES = [
  { id: "s1", week: "S1-S3", name: "🔴 Cicatrisation", status: "Repos actif", stepAllowed: false, stepLevel: null,
    exercises: ["Marche douce 15-20 min × 2/jour", "Respiration diaphragmatique 5 min × 3/jour", "Mobilité douce: cercles hanches, cat-cow"],
    alerts: ["Douleur cicatrices", "Fièvre > 38°C", "Rougeur incisions", "Douleur épaule droite", "Nausées persistantes"] },
  { id: "s2", week: "S4-S5", name: "🟡 Pré-rééducation", status: "Renforcement doux", stepAllowed: false, stepLevel: null,
    exercises: ["Marche 25-30 min", "Glute bridges 3×12", "Dead bugs 3×8/côté", "Bird dogs 3×8/côté", "Clam shells 3×12/côté", "Planche genoux 3×20s"],
    alerts: ["Tiraillement abdominal", "Pesanteur pelvienne", "Essoufflement anormal"] },
  { id: "s3", week: "S6-S8", name: "🟢 Step Niveau 1", status: "Reprise !", stepAllowed: true, stepLevel: 1,
    exercises: ["STEP N1: Basic step, V-step, tap (20-25 min)", "Hauteur basse 10-15 cm", "PAS de sauts", "Squats PDC 3×15", "Fentes 3×10/jambe", "Gainage 3×30s"],
    alerts: ["Douleur abdominale sur montées", "Fuites urinaires", "Fatigue excessive post-séance"] },
  { id: "s4", week: "S8-S12", name: "🟢 Step N1→N2", status: "Transition", stepAllowed: true, stepLevel: "1→2",
    exercises: ["STEP N1 complet: knee lifts, leg curls, over the top (35-45 min)", "Intro N2: rythme plus rapide, combos", "Hauteur 15-20 cm", "PAS de sauts encore", "Renforcement circuit: squats + fentes + pompes genoux"],
    alerts: ["Si 3 sem sans douleur → augmenter", "Jours fatigués → rester N1"] },
  { id: "s5", week: "Mois 3-4", name: "🔵 Step Niveau 2", status: "Complet", stepAllowed: true, stepLevel: 2,
    exercises: ["STEP N2: 45-60 min complètes", "Impulsions, propulsions légères", "Hauteur 20 cm", "Renforcement + bandes élastiques", "Abdos doux: pallof press, hollow hold"],
    alerts: ["Ventre qui pointe pendant abdos → kiné"] },
  { id: "s6", week: "Mois 4-6+", name: "🟣 Step Niveau 3", status: "Retour complet !", stepAllowed: true, stepLevel: 3,
    exercises: ["STEP N3: sauts, power moves, haute intensité", "Hauteur step max", "45-60 min sans restriction", "Abdos complets autorisés", "Poids libres si souhaité", "🎉 Objectif atteint !"],
    alerts: [] },
];

const IANA_TRAININGS = IANA_STEP_PHASES.map(p => ({
  id: p.id, name: p.name, day: p.week, exercises: p.exercises, type: p.stepAllowed ? "step" : "recovery", zone: p.stepAllowed ? "Z2-Z3" : "Z1", duration: p.stepAllowed ? 45 : 25,
}));

// ── Blood targets ──
const BLOOD_TARGETS = [
  { id: "vitd", name: "Vitamine D (25-OH)", unit: "ng/mL", min: 50, max: 70, optimal: 60 },
  { id: "mg", name: "Magnésium érythrocytaire", unit: "mmol/L", min: 2.0, max: 2.6, optimal: 2.4 },
  { id: "zinc", name: "Zinc sérique", unit: "µg/dL", min: 80, max: 120, optimal: 100 },
  { id: "ferritin", name: "Ferritine", unit: "ng/mL", min: 40, max: 150, optimal: 80 },
  { id: "crp", name: "CRP", unit: "mg/L", min: 0, max: 1, optimal: 0.3 },
  { id: "hba1c", name: "HbA1c", unit: "%", min: 4.0, max: 5.4, optimal: 5.0 },
  { id: "glyc", name: "Glycémie à jeun", unit: "g/L", min: 0.70, max: 1.0, optimal: 0.85 },
  { id: "testo", name: "Testostérone totale", unit: "ng/dL", min: 400, max: 900, optimal: 600 },
  { id: "ldl", name: "LDL Cholestérol", unit: "g/L", min: 0, max: 1.3, optimal: 1.0 },
  { id: "hdl", name: "HDL Cholestérol", unit: "g/L", min: 0.4, max: 1.0, optimal: 0.6 },
];

// ── Helpers ──
const fmtDate = d => new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
const fmtDateFull = d => new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
const toDay = () => new Date().toISOString().split("T")[0];
const daysSince = d => Math.floor((Date.now() - new Date(d).getTime()) / 86400000);
const weeksSince = d => Math.floor(daysSince(d) / 7);

// ── Storage ──
async function load() { try { const r = await window.storage.get(STORAGE_KEY); return r ? JSON.parse(r.value) : null; } catch { return null; } }
async function save(d) { try { await window.storage.set(STORAGE_KEY, JSON.stringify(d)); } catch (e) { console.error(e); } }

// ── Components ──
function Spark({ data, w = 220, h = 50, color = "#10b981", mn: fmn, mx: fmx }) {
  if (!data || data.length < 2) return null;
  const vs = data.map(d => d.value);
  const mn = fmn ?? Math.min(...vs) * 0.95; const mx = fmx ?? Math.max(...vs) * 1.05; const rg = mx - mn || 1;
  const pts = vs.map((v, i) => `${(i / (vs.length - 1)) * w},${h - ((v - mn) / rg) * h}`).join(" ");
  return <svg width={w} height={h} style={{ overflow: "visible" }}><polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />{vs.map((v, i) => <circle key={i} cx={(i / (vs.length - 1)) * w} cy={h - ((v - mn) / rg) * h} r="3" fill={color} />)}</svg>;
}

function Bar({ val, max, color = "#10b981" }) {
  return <div style={{ width: "100%", height: 6, borderRadius: 3, background: "#1e293b", overflow: "hidden" }}><div style={{ width: `${Math.min(100, Math.max(0, (val / max) * 100))}%`, height: "100%", borderRadius: 3, background: color, transition: "width 0.5s" }} /></div>;
}

function Modal({ children, onClose, title }) {
  return <div style={S.overlay} onClick={onClose}><div style={S.modal} onClick={e => e.stopPropagation()}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
      <div style={{ color: "#f1f5f9", fontWeight: 700, fontSize: 16 }}>{title}</div>
      <button style={{ background: "none", border: "none", color: "#94a3b8", fontSize: 24, cursor: "pointer", padding: "0 4px" }} onClick={onClose}>×</button>
    </div>{children}
  </div></div>;
}

function SuppForm({ supp, onSave, onDelete }) {
  const [f, setF] = useState({ ...supp });
  const s = (k, v) => setF({ ...f, [k]: v });
  return <div>
    <label style={S.label}>Nom</label><input style={S.input} value={f.name} onChange={e => s("name", e.target.value)} />
    <label style={S.label}>Dosage</label><input style={S.input} value={f.dosage} onChange={e => s("dosage", e.target.value)} />
    <div style={{ display: "flex", gap: 8 }}>
      <div style={{ flex: 1 }}><label style={S.label}>Phase</label><select style={S.input} value={f.phase} onChange={e => s("phase", +e.target.value)}><option value={1}>1</option><option value={2}>2</option><option value={3}>3</option></select></div>
      <div style={{ flex: 1 }}><label style={S.label}>Timing</label><select style={S.input} value={f.timing} onChange={e => s("timing", e.target.value)}><option value="matin">Matin</option><option value="midi">Midi</option><option value="après-midi">Après-midi</option><option value="dîner">Dîner</option><option value="coucher">Coucher</option></select></div>
    </div>
    <div style={{ display: "flex", gap: 8 }}>
      <div style={{ flex: 1 }}><label style={S.label}>€/mois</label><input type="number" style={S.input} value={f.costMonth} onChange={e => s("costMonth", +e.target.value || 0)} /></div>
      <div style={{ flex: 1 }}><label style={S.label}>Stock (j)</label><input type="number" style={S.input} value={f.daysSupply} onChange={e => s("daysSupply", +e.target.value || 30)} /></div>
    </div>
    <div style={{ display: "flex", gap: 8 }}>
      <div style={{ flex: 1 }}><label style={S.label}>Restant (j)</label><input type="number" style={S.input} value={f.daysLeft} onChange={e => s("daysLeft", +e.target.value || 0)} /></div>
      <div style={{ flex: 1 }}><label style={S.label}>Alerte à (j)</label><input type="number" style={S.input} value={f.reorderAt} onChange={e => s("reorderAt", +e.target.value || 7)} /></div>
    </div>
    <label style={S.label}>URL</label><input style={S.input} value={f.url || ""} onChange={e => s("url", e.target.value)} />
    <label style={S.label}>Notes</label><input style={S.input} value={f.notes || ""} onChange={e => s("notes", e.target.value)} />
    <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
      <button style={{ ...S.btn, flex: 1 }} onClick={() => onSave(f)}>Sauvegarder</button>
      {onDelete && <button style={{ ...S.ghost, color: "#ef4444", borderColor: "#ef4444" }} onClick={onDelete}>Supprimer</button>}
    </div>
  </div>;
}

// ── Main App ──
export default function App() {
  const [activeProfile, setActiveProfile] = useState("thomas");
  const [tab, setTab] = useState("dashboard");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [subTab, setSubTab] = useState("weight");

  const initProfile = (id) => ({
    profile: id === "thomas" ? { ...THOMAS_PROFILE } : { ...IANA_PROFILE },
    supplements: id === "thomas" ? THOMAS_SUPPLEMENTS.map(s => ({ ...s })) : [],
    bloodWork: BLOOD_TARGETS.map(b => ({ ...b, values: [] })),
    weights: id === "thomas" ? [{ date: toDay(), value: 85 }] : [],
    trainings: [],
    pullups: id === "thomas" ? [{ date: toDay(), max: 4 }] : [],
    stepPhase: id === "iana" ? 0 : null,
    stepStartDate: id === "iana" ? toDay() : null,
    measurements: [],
    photos: [],
    startDate: toDay(),
  });

  useEffect(() => {
    (async () => {
      const stored = await load();
      if (stored && stored.profiles) { setData(stored); }
      else {
        const init = { profiles: { thomas: initProfile("thomas"), iana: initProfile("iana") }, activeProfile: "thomas" };
        setData(init); await save(init);
      }
      setLoading(false);
    })();
  }, []);

  const u = useCallback(async (nd) => { setData(nd); await save(nd); }, []);
  const prof = data?.profiles?.[activeProfile];
  const upProf = async (newProf) => { const nd = { ...data, profiles: { ...data.profiles, [activeProfile]: newProf } }; await u(nd); };

  const switchProfile = (id) => { setActiveProfile(id); setTab("dashboard"); setSubTab("weight"); };

  if (loading || !data || !prof) return <div style={S.loading}><div style={{ fontSize: 48, animation: "pulse 1.5s infinite" }}>⚡</div><div style={{ color: "#94a3b8", marginTop: 16, fontSize: 13, letterSpacing: 2 }}>CHARGEMENT...</div></div>;

  const isThomas = activeProfile === "thomas";
  const isIana = activeProfile === "iana";
  const accent = isThomas ? "#38bdf8" : "#c084fc";
  const accentDark = isThomas ? "#1e3a5f" : "#4c1d95";
  const lowStock = prof.supplements.filter(s => s.daysLeft <= s.reorderAt);
  const lastW = prof.weights[prof.weights.length - 1];
  const weekT = prof.trainings.filter(t => daysSince(t.date) < 7);

  // ── Profile switcher ──
  function ProfileSwitcher() {
    return <div style={{ display: "flex", padding: "12px 16px 4px", gap: 8 }}>
      {["thomas", "iana"].map(id => {
        const p = id === "thomas" ? THOMAS_PROFILE : IANA_PROFILE;
        const active = activeProfile === id;
        return <button key={id} onClick={() => switchProfile(id)} style={{
          flex: 1, display: "flex", alignItems: "center", gap: 10, padding: "10px 14px",
          background: active ? (id === "thomas" ? "linear-gradient(135deg, #0f172a, #1e3a5f)" : "linear-gradient(135deg, #0f172a, #4c1d95)") : "#111827",
          border: `1.5px solid ${active ? (id === "thomas" ? "#38bdf8" : "#c084fc") : "#1e293b"}`,
          borderRadius: 12, cursor: "pointer", transition: "all 0.3s",
        }}>
          <div style={{ width: 36, height: 36, borderRadius: 18, background: p.avatarGradient, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 800, color: "#fff", flexShrink: 0 }}>{p.avatar}</div>
          <div style={{ textAlign: "left" }}>
            <div style={{ color: active ? "#f1f5f9" : "#64748b", fontWeight: 700, fontSize: 14 }}>{p.name}</div>
            <div style={{ color: "#475569", fontSize: 10 }}>{id === "thomas" ? "Longévité" : "Reprise Step"}</div>
          </div>
        </button>;
      })}
    </div>;
  }

  // ── DASHBOARD ──
  function Dashboard() {
    if (isIana) return <IanaDashboard />;
    const wc = prof.weights.length >= 2 ? (lastW.value - prof.weights[prof.weights.length - 2].value).toFixed(1) : 0;
    const lastPU = prof.pullups[prof.pullups.length - 1];
    const z2 = weekT.filter(t => t.type === "cardio" && t.template !== "hiit").reduce((a, t) => a + (t.duration || 0), 0);
    const str = weekT.filter(t => t.type === "calisthenics").length;

    return <div style={S.page}>
      <div style={{ ...S.hero, background: `linear-gradient(135deg, #0f172a 0%, ${accentDark} 100%)` }}>
        <div style={{ fontSize: 12, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 2, marginBottom: 4 }}>🧬 Longévité Tracker</div>
        <div style={{ fontSize: 24, fontWeight: 800, color: "#f1f5f9" }}>Salut Thomas</div>
        <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>{new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} · Jour {daysSince(prof.startDate)} du programme</div>
      </div>

      <div style={S.grid}>
        <MetricCard label="Poids" value={lastW?.value} unit="kg" sub={wc != 0 ? `${wc > 0 ? "+" : ""}${wc} kg` : null} subColor={wc < 0 ? "#10b981" : "#f59e0b"} target="Obj: 75-78 kg" gradient="#1e3a5f" />
        <MetricCard label="Tractions" value={lastPU?.max} unit="reps" target="Obj 6 mois: 10" gradient="#14532d" />
        <MetricCard label="Zone 2 / sem" value={z2} unit="min" target="Obj: 150 min" gradient="#4c1d95" bar={{ val: z2, max: 150, color: "#a78bfa" }} />
        <MetricCard label="Muscu / sem" value={str} unit="/3" gradient="#713f12" bar={{ val: str, max: 3, color: "#f59e0b" }} />
      </div>

      {lowStock.length > 0 && <div style={S.alert}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#fbbf24", marginBottom: 6 }}>⚠️ Stock bas — commander</div>
        {lowStock.map(s => <div key={s.id} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
          <span style={{ color: "#f1f5f9", fontSize: 13 }}>{s.name}</span>
          <span style={{ color: s.daysLeft <= 3 ? "#ef4444" : "#fbbf24", fontWeight: 600, fontSize: 13 }}>{s.daysLeft}j</span>
        </div>)}
        <button style={S.alertBtn} onClick={() => setTab("stack")}>Voir le stock →</button>
      </div>}

      <ProtocolCard />
      <WeekTrainingsSummary />
    </div>;
  }

  function IanaDashboard() {
    const ws = weeksSince(prof.stepStartDate || prof.startDate);
    const currentPhase = ws < 3 ? 0 : ws < 5 ? 1 : ws < 8 ? 2 : ws < 12 ? 3 : ws < 16 ? 4 : 5;
    const phase = IANA_STEP_PHASES[currentPhase];
    const nextPhase = IANA_STEP_PHASES[currentPhase + 1];
    const cholecWeeks = ws;

    return <div style={S.page}>
      <div style={{ ...S.hero, background: "linear-gradient(135deg, #0f172a 0%, #4c1d95 50%, #7c3aed20 100%)" }}>
        <div style={{ fontSize: 12, color: "#d8b4fe", textTransform: "uppercase", letterSpacing: 2, marginBottom: 4 }}>🩰 Reprise Step</div>
        <div style={{ fontSize: 24, fontWeight: 800, color: "#f1f5f9" }}>Salut Iana</div>
        <div style={{ fontSize: 12, color: "#a78bfa", marginTop: 4 }}>Semaine {cholecWeeks} post-cholécystectomie</div>
      </div>

      {/* Current phase */}
      <div style={{ ...S.card, borderLeft: `3px solid ${accent}`, background: "linear-gradient(135deg, #111827, #1e1b4b20)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <div>
            <div style={{ fontSize: 11, color: accent, textTransform: "uppercase", letterSpacing: 1 }}>Phase actuelle</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#f1f5f9", marginTop: 2 }}>{phase.name}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: phase.stepAllowed ? "#10b981" : "#f59e0b" }}>
              {phase.stepAllowed ? `N${phase.stepLevel}` : "—"}
            </div>
            <div style={{ fontSize: 10, color: "#64748b" }}>{phase.stepAllowed ? "Step autorisé" : "Pas encore"}</div>
          </div>
        </div>
        <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 8 }}>{phase.status}</div>
        <Bar val={currentPhase + 1} max={6} color={accent} />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#475569", marginTop: 4 }}>
          <span>Début</span><span>N1</span><span>N2</span><span>N3 🎉</span>
        </div>
      </div>

      {/* Exercises */}
      <div style={S.card}>
        <div style={S.cardTitle}>📋 Programme de cette période ({phase.week})</div>
        {phase.exercises.map((ex, i) => <div key={i} style={{ color: "#94a3b8", fontSize: 12, padding: "4px 0", paddingLeft: 8, borderLeft: `2px solid ${accent}30` }}>
          {ex}
        </div>)}
      </div>

      {/* Alerts */}
      {phase.alerts.length > 0 && <div style={{ ...S.card, borderLeft: "3px solid #ef4444" }}>
        <div style={{ ...S.cardTitle, color: "#fca5a5" }}>🚨 Signaux d'alerte → STOP</div>
        {phase.alerts.map((a, i) => <div key={i} style={{ color: "#fca5a5", fontSize: 12, padding: "3px 0" }}>• {a}</div>)}
      </div>}

      {/* Next phase */}
      {nextPhase && <div style={{ ...S.card, opacity: 0.7 }}>
        <div style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: 1 }}>Prochaine étape</div>
        <div style={{ color: "#94a3b8", fontSize: 14, fontWeight: 600, marginTop: 4 }}>{nextPhase.name}</div>
        <div style={{ color: "#64748b", fontSize: 12, marginTop: 2 }}>{nextPhase.week}</div>
      </div>}

      {/* Log training */}
      <WeekTrainingsSummary />

      {/* Alimentation reminder */}
      <div style={{ ...S.card, background: "linear-gradient(135deg, #1a0a0a, #111827)", border: "1px solid #7f1d1d40" }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: "#fca5a5", marginBottom: 6 }}>🍽️ Rappel alimentation</div>
        <div style={{ color: "#94a3b8", fontSize: 12, lineHeight: 1.6 }}>
          Sans vésicule: petits repas fréquents, limiter graisses saturées, introduire graisses saines progressivement. Énergie peut être basse les premières semaines — c'est normal.
        </div>
      </div>
    </div>;
  }

  function MetricCard({ label, value, unit, sub, subColor, target, gradient, bar }) {
    return <div style={{ ...S.metric, background: `linear-gradient(135deg, #0f172a, ${gradient})` }}>
      <div style={{ color: "#94a3b8", fontSize: 10, textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>
      <div style={{ color: "#f1f5f9", fontSize: 26, fontWeight: 800, margin: "4px 0" }}>{value}<span style={{ fontSize: 12, color: "#64748b", marginLeft: 2 }}>{unit}</span></div>
      {sub && <div style={{ fontSize: 11, fontWeight: 600, color: subColor }}>{sub}</div>}
      {bar && <><Bar val={bar.val} max={bar.max} color={bar.color} /><div style={{ height: 4 }} /></>}
      {target && <div style={{ color: "#475569", fontSize: 10 }}>{target}</div>}
    </div>;
  }

  function ProtocolCard() {
    if (!isThomas) return null;
    const slots = [
      { time: "7h-8h ☀️", label: "JEUN", items: "NMN sublingual · Créatine + Taurine · Eau H₂", color: "#38bdf8" },
      { time: "12h-13h 🍽️", label: "REPAS", items: "D3+K2 · Oméga-3 · CoQ10 · Astax · Resv (avec gras)", color: "#10b981" },
      { time: "16h-17h 🥤", label: "SHAKE", items: "Protéines végétales 25-30g · Lion's Mane", color: "#a78bfa" },
      { time: "19h-20h 🍲", label: "DÎNER", items: "Ashwagandha · Berbérine · Ail · Bore", color: "#f59e0b" },
      { time: "21h-22h 🌙", label: "NUIT", items: "Magnésium → 30min → Zinc + PS", color: "#6366f1" },
    ];
    return <div style={S.card}>
      <div style={S.cardTitle}>📋 Protocole du jour</div>
      {slots.map((s, i) => <div key={i} style={{ padding: "8px 10px", marginBottom: 4, borderRadius: 6, background: "#0f172a", borderLeft: `3px solid ${s.color}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
          <span style={{ fontWeight: 700, color: "#f1f5f9", fontSize: 12 }}>{s.time}</span>
          <span style={{ fontSize: 10, color: "#64748b", letterSpacing: 1 }}>{s.label}</span>
        </div>
        <div style={{ fontSize: 11, color: "#94a3b8" }}>{s.items}</div>
      </div>)}
    </div>;
  }

  function WeekTrainingsSummary() {
    const templates = isThomas ? THOMAS_TRAININGS : IANA_STEP_PHASES.slice(0, 1).flatMap(p => p.exercises.map((e, i) => ({ id: `ex_${i}`, name: e })));
    return <div style={S.card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div style={S.cardTitle}>🏋️ Cette semaine</div>
        <span style={{ color: "#64748b", fontSize: 12 }}>{weekT.length} séance{weekT.length > 1 ? "s" : ""}</span>
      </div>
      {weekT.length === 0 ? <div style={{ color: "#475569", fontSize: 12, padding: "8px 0" }}>Aucune séance cette semaine</div>
      : weekT.slice(-5).map((t, i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid #1e293b" }}>
        <span style={{ color: "#94a3b8", fontSize: 12 }}>{fmtDate(t.date)}</span>
        <span style={{ color: "#f1f5f9", fontSize: 12, fontWeight: 600 }}>{t.name}</span>
        <span style={{ color: "#64748b", fontSize: 12 }}>{t.duration}min</span>
      </div>)}
      <button style={{ ...S.btn, width: "100%", marginTop: 8, background: accentDark, color: accent }} onClick={() => setTab("training")}>Logger une séance</button>
    </div>;
  }

  // ── STACK ──
  function StackTab() {
    if (isIana && prof.supplements.length === 0) {
      return <div style={S.page}>
        <div style={S.header}><h2 style={S.title}>💊 Compléments</h2></div>
        <div style={{ ...S.card, textAlign: "center", padding: "32px 16px" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>💊</div>
          <div style={{ color: "#94a3b8", fontSize: 14, marginBottom: 16 }}>Pas encore de compléments pour Iana</div>
          <button style={S.btn} onClick={() => setModal({ type: "addSupp" })}>+ Ajouter un complément</button>
        </div>
      </div>;
    }

    const total = prof.supplements.reduce((a, s) => a + s.costMonth, 0);
    return <div style={S.page}>
      <div style={S.header}><h2 style={S.title}>💊 Stack</h2><span style={{ color: "#64748b", fontSize: 12 }}>{total}€/mois</span></div>

      {lowStock.length > 0 && <div style={S.alert}>
        <div style={{ fontWeight: 700, color: "#fbbf24", fontSize: 13, marginBottom: 6 }}>🛒 À commander</div>
        {lowStock.map(s => <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "5px 0" }}>
          <div><div style={{ color: "#f1f5f9", fontSize: 12 }}>{s.name}</div><div style={{ color: "#ef4444", fontSize: 10 }}>{s.daysLeft}j restants</div></div>
          <div style={{ display: "flex", gap: 6 }}>
            <button style={S.tiny} onClick={async () => { const ns = prof.supplements.map(x => x.id === s.id ? { ...x, daysLeft: x.daysSupply } : x); await upProf({ ...prof, supplements: ns }); }}>✅ Reçu</button>
            {s.url && <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ ...S.tiny, background: "#10b981", color: "#fff", textDecoration: "none" }}>Acheter</a>}
          </div>
        </div>)}
      </div>}

      {[1, 2, 3].map(phase => {
        const ps = prof.supplements.filter(s => s.phase === phase);
        if (!ps.length) return null;
        return <div key={phase} style={{ marginBottom: 16 }}>
          <div style={{ ...S.badge, background: [, "#10b981", "#3b82f6", "#a78bfa"][phase] }}>Phase {phase} — {["", "Socle", "Optimisation", "Avancé"][phase]}</div>
          {ps.map(s => {
            const urg = s.daysLeft <= s.reorderAt; const crit = s.daysLeft <= 3;
            return <div key={s.id} style={{ ...S.card, marginBottom: 6, borderLeft: `3px solid ${crit ? "#ef4444" : urg ? "#fbbf24" : "#1e293b"}`, padding: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div><div style={{ color: "#f1f5f9", fontWeight: 600, fontSize: 13 }}>{s.name}</div><div style={{ color: "#94a3b8", fontSize: 11 }}>{s.dosage} · {s.timing}</div>{s.notes && <div style={{ color: "#64748b", fontSize: 10, fontStyle: "italic" }}>{s.notes}</div>}</div>
                <div style={{ textAlign: "right" }}><div style={{ color: crit ? "#ef4444" : urg ? "#fbbf24" : "#10b981", fontWeight: 700, fontSize: 15 }}>{s.daysLeft}j</div><div style={{ color: "#64748b", fontSize: 10 }}>{s.costMonth}€/m</div></div>
              </div>
              <div style={{ marginTop: 6 }}><Bar val={s.daysLeft} max={s.daysSupply} color={crit ? "#ef4444" : urg ? "#fbbf24" : "#10b981"} /></div>
              <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                <button style={S.tiny} onClick={async () => { const ns = prof.supplements.map(x => x.id === s.id ? { ...x, daysLeft: Math.max(0, x.daysLeft - 1) } : x); await upProf({ ...prof, supplements: ns }); }}>-1j</button>
                <button style={S.tiny} onClick={async () => { const ns = prof.supplements.map(x => x.id === s.id ? { ...x, daysLeft: x.daysSupply } : x); await upProf({ ...prof, supplements: ns }); }}>🔄</button>
                <button style={S.tiny} onClick={() => setModal({ type: "editSupp", supp: s })}>✏️</button>
              </div>
            </div>;
          })}
        </div>;
      })}
      <button style={{ ...S.btn, width: "100%" }} onClick={() => setModal({ type: "addSupp" })}>+ Ajouter un complément</button>
    </div>;
  }

  // ── SUIVI ──
  function SuiviTab() {
    return <div style={S.page}>
      <div style={S.header}><h2 style={S.title}>📊 Suivi</h2></div>
      <div style={S.subTabs}>
        {[["weight", "⚖️ Poids"], ["blood", "🩸 Sang"], ...(isThomas ? [["pullups", "💪 Tractions"]] : [["measurements", "📏 Mensurations"]])].map(([k, l]) =>
          <button key={k} onClick={() => setSubTab(k)} style={{ ...S.subTab, ...(subTab === k ? { background: accentDark, color: accent, borderColor: accent } : {}) }}>{l}</button>
        )}
      </div>
      {subTab === "weight" && <WeightSection />}
      {subTab === "blood" && <BloodSection />}
      {subTab === "pullups" && isThomas && <PullupSection />}
      {subTab === "measurements" && isIana && <MeasurementsSection />}
    </div>;
  }

  function WeightSection() {
    const [v, setV] = useState("");
    return <div>
      <div style={S.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div style={S.cardTitle}>Évolution du poids</div>
          <button style={S.small} onClick={() => setModal({ type: "addWeight" })}>+ Ajouter</button>
        </div>
        {prof.weights.length >= 2 && <div style={{ display: "flex", justifyContent: "center", padding: "8px 0" }}><Spark data={prof.weights} w={260} h={70} color={accent} /></div>}
        {prof.weights.length > 0 && <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#64748b", padding: "4px 0" }}>
          <span>Début: {prof.weights[0]?.value} kg</span><span>Actuel: {lastW?.value} kg</span>
          {isThomas && <span style={{ color: "#10b981" }}>Cible: 75-78</span>}
        </div>}
      </div>
      <div style={S.card}>
        <div style={S.cardTitle}>Historique</div>
        {[...prof.weights].reverse().slice(0, 10).map((w, i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid #0f172a", fontSize: 12 }}>
          <span style={{ color: "#94a3b8" }}>{fmtDateFull(w.date)}</span><span style={{ color: "#f1f5f9", fontWeight: 600 }}>{w.value} kg</span>
        </div>)}
      </div>
    </div>;
  }

  function BloodSection() {
    return <div>
      <div style={S.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div style={S.cardTitle}>Bilan sanguin</div>
          <button style={S.small} onClick={() => setModal({ type: "addBlood" })}>+ Résultats</button>
        </div>
        {prof.bloodWork.map(m => {
          const last = m.values[m.values.length - 1];
          const inR = last ? last.value >= m.min && last.value <= m.max : null;
          const opt = last ? Math.abs(last.value - m.optimal) / m.optimal < 0.1 : null;
          return <div key={m.id} style={{ padding: "8px 0", borderBottom: "1px solid #1e293b" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div><div style={{ color: "#f1f5f9", fontSize: 12, fontWeight: 500 }}>{m.name}</div><div style={{ color: "#64748b", fontSize: 10 }}>Cible: {m.min}-{m.max} {m.unit}</div></div>
              <div style={{ textAlign: "right" }}>{last ? <><div style={{ color: opt ? "#10b981" : inR ? "#fbbf24" : "#ef4444", fontWeight: 700, fontSize: 14 }}>{last.value}</div><div style={{ color: "#64748b", fontSize: 10 }}>{fmtDate(last.date)}</div></> : <div style={{ color: "#475569", fontSize: 12 }}>—</div>}</div>
            </div>
            {m.values.length >= 2 && <div style={{ marginTop: 6 }}><Spark data={m.values} w={240} h={30} color={inR ? "#10b981" : "#f59e0b"} mn={m.min * 0.8} mx={m.max * 1.2} /></div>}
          </div>;
        })}
      </div>
    </div>;
  }

  function PullupSection() {
    const last = prof.pullups[prof.pullups.length - 1];
    return <div>
      <div style={S.card}>
        <div style={S.cardTitle}>Progression tractions</div>
        <div style={{ textAlign: "center", padding: "16px 0" }}>
          <div style={{ fontSize: 48, fontWeight: 800, color: accent }}>{last?.max || 0}</div>
          <div style={{ color: "#64748b", fontSize: 12 }}>reps max</div>
          <div style={{ margin: "10px auto", maxWidth: 180 }}><Bar val={last?.max || 0} max={10} color={accent} /></div>
          <div style={{ color: "#94a3b8", fontSize: 11 }}>Objectif: 10 reps en 6 mois</div>
        </div>
        <button style={{ ...S.btn, width: "100%" }} onClick={() => setModal({ type: "addPullup" })}>Enregistrer un nouveau max</button>
        {prof.pullups.length >= 2 && <div style={{ display: "flex", justifyContent: "center", marginTop: 12 }}><Spark data={prof.pullups.map(p => ({ ...p, value: p.max }))} w={240} h={50} color={accent} /></div>}
      </div>
      <div style={S.card}>
        <div style={S.cardTitle}>💡 Grease the Groove</div>
        <div style={{ color: "#94a3b8", fontSize: 12, lineHeight: 1.6 }}>Fais <strong style={{ color: accent }}>{Math.max(1, Math.floor((last?.max || 4) / 2))} tractions</strong> à chaque passage sous ta barre, 5-8×/jour. Fin de séance: 3×5 négatifs (descente 5s).</div>
      </div>
    </div>;
  }

  function MeasurementsSection() {
    return <div>
      <div style={S.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div style={S.cardTitle}>📏 Mensurations</div>
          <button style={S.small} onClick={() => setModal({ type: "addMeasurement" })}>+ Ajouter</button>
        </div>
        {(!prof.measurements || prof.measurements.length === 0)
          ? <div style={{ color: "#475569", fontSize: 12, padding: "16px 0", textAlign: "center" }}>Pas encore de mensurations enregistrées</div>
          : [...prof.measurements].reverse().slice(0, 5).map((m, i) => <div key={i} style={{ padding: "8px 0", borderBottom: "1px solid #1e293b" }}>
            <div style={{ color: "#94a3b8", fontSize: 11, marginBottom: 4 }}>{fmtDateFull(m.date)}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {m.waist && <span style={{ color: "#f1f5f9", fontSize: 12 }}>Taille: {m.waist}cm</span>}
              {m.hips && <span style={{ color: "#f1f5f9", fontSize: 12 }}>Hanches: {m.hips}cm</span>}
              {m.thigh && <span style={{ color: "#f1f5f9", fontSize: 12 }}>Cuisse: {m.thigh}cm</span>}
              {m.arm && <span style={{ color: "#f1f5f9", fontSize: 12 }}>Bras: {m.arm}cm</span>}
            </div>
          </div>)}
      </div>
      <div style={S.card}>
        <div style={S.cardTitle}>📸 Photos progression</div>
        <div style={{ color: "#475569", fontSize: 12, padding: "16px 0", textAlign: "center" }}>
          Fonctionnalité disponible dans la version GitHub avec upload de photos face/profil/dos chaque mois pour comparaison visuelle.
        </div>
      </div>
    </div>;
  }

  // ── TRAINING ──
  function TrainingTab() {
    const [selTpl, setSelTpl] = useState(null);
    const [dur, setDur] = useState("45");
    const [notes, setNotes] = useState("");
    const [feel, setFeel] = useState(3);
    const templates = isThomas ? THOMAS_TRAININGS : IANA_TRAININGS;
    const dow = new Date().getDay();
    const todayTpl = isThomas ? THOMAS_TRAININGS[(dow + 6) % 7] : null;

    const logS = async () => {
      if (!selTpl) return;
      const tpl = templates.find(t => t.id === selTpl);
      const nt = { id: `t_${Date.now()}`, date: toDay(), template: selTpl, name: tpl.name, type: tpl.type, duration: +dur, notes, feeling: feel, exercises: tpl.exercises };
      await upProf({ ...prof, trainings: [...prof.trainings, nt] });
      setSelTpl(null); setDur("45"); setNotes(""); setFeel(3);
    };

    return <div style={S.page}>
      <div style={S.header}><h2 style={S.title}>🏋️ Entraînement</h2></div>

      {isThomas && todayTpl && <div style={{ ...S.card, borderLeft: `3px solid ${accent}` }}>
        <div style={{ fontSize: 10, color: accent, textTransform: "uppercase", letterSpacing: 1 }}>Séance du jour — {todayTpl.day}</div>
        <div style={{ color: "#f1f5f9", fontWeight: 700, fontSize: 15, marginTop: 4 }}>{todayTpl.name}</div>
        <div style={{ marginTop: 6 }}>{todayTpl.exercises.map((e, i) => <div key={i} style={{ color: "#94a3b8", fontSize: 11, padding: "2px 0" }}>• {e}</div>)}</div>
        <div style={{ display: "flex", gap: 8, marginTop: 6 }}><span style={{ fontSize: 10, color: "#64748b" }}>⏱ ~{todayTpl.duration} min</span><span style={{ fontSize: 10, color: "#64748b" }}>❤️ {todayTpl.zone}</span></div>
      </div>}

      <div style={S.card}>
        <div style={S.cardTitle}>Logger une séance</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 10 }}>
          {templates.map(t => <button key={t.id} onClick={() => setSelTpl(t.id)} style={{
            borderRadius: 16, padding: "5px 10px", fontSize: 10, cursor: "pointer", fontWeight: 500,
            background: selTpl === t.id ? accentDark : "#0f172a", border: `1px solid ${selTpl === t.id ? accent : "#1e293b"}`, color: selTpl === t.id ? accent : "#94a3b8",
          }}>{t.name.split(" ").slice(0, 2).join(" ")}</button>)}
          <button onClick={() => setSelTpl("custom")} style={{
            borderRadius: 16, padding: "5px 10px", fontSize: 10, cursor: "pointer", fontWeight: 500,
            background: selTpl === "custom" ? accentDark : "#0f172a", border: `1px solid ${selTpl === "custom" ? accent : "#1e293b"}`, color: selTpl === "custom" ? accent : "#94a3b8",
          }}>✨ Autre</button>
        </div>
        {selTpl && <>
          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <div style={{ flex: 1 }}><label style={S.label}>Durée (min)</label><input type="number" value={dur} onChange={e => setDur(e.target.value)} style={S.input} /></div>
            <div style={{ flex: 1 }}><label style={S.label}>Ressenti</label>
              <div style={{ display: "flex", gap: 4, marginTop: 6 }}>{["😫", "😐", "🙂", "💪", "🔥"].map((e, i) => <button key={i} onClick={() => setFeel(i + 1)} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", opacity: feel === i + 1 ? 1 : 0.3, transform: feel === i + 1 ? "scale(1.2)" : "scale(1)", transition: "all 0.2s" }}>{e}</button>)}</div>
            </div>
          </div>
          <textarea placeholder="Notes..." value={notes} onChange={e => setNotes(e.target.value)} rows={2} style={{ ...S.input, resize: "none" }} />
          <button style={{ ...S.btn, width: "100%", marginTop: 6, background: accentDark, color: accent }} onClick={logS}>✓ Enregistrer</button>
        </>}
      </div>

      <div style={S.card}>
        <div style={S.cardTitle}>Historique</div>
        {prof.trainings.length === 0 ? <div style={{ color: "#475569", fontSize: 12, padding: "8px 0" }}>Aucune séance</div>
        : [...prof.trainings].reverse().slice(0, 15).map((t, i) => <div key={i} style={{ padding: "8px 0", borderBottom: "1px solid #1e293b" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div><div style={{ color: "#f1f5f9", fontSize: 12, fontWeight: 500 }}>{t.name}</div><div style={{ color: "#64748b", fontSize: 10 }}>{fmtDateFull(t.date)} · {t.duration}min</div></div>
            <div style={{ fontSize: 16 }}>{["", "😫", "😐", "🙂", "💪", "🔥"][t.feeling]}</div>
          </div>
          {t.notes && <div style={{ color: "#94a3b8", fontSize: 10, marginTop: 3, fontStyle: "italic" }}>{t.notes}</div>}
        </div>)}
      </div>

      {isThomas && <div style={S.card}>
        <div style={S.cardTitle}>✅ Semaine type</div>
        {THOMAS_TRAININGS.map((t, i) => {
          const done = weekT.some(wt => wt.template === t.id);
          return <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", borderBottom: "1px solid #1e293b" }}>
            <span style={{ fontSize: 14 }}>{done ? "✅" : "⬜"}</span>
            <span style={{ flex: 1, color: done ? "#10b981" : "#94a3b8", fontSize: 12 }}>{t.name}</span>
            <span style={{ color: "#475569", fontSize: 10 }}>{t.day}</span>
          </div>;
        })}
      </div>}
    </div>;
  }

  // ── PROFILE ──
  function ProfileTab() {
    const [resetC, setResetC] = useState(false);
    const p = prof.profile;
    const days = daysSince(prof.startDate);

    return <div style={S.page}>
      <div style={S.header}><h2 style={S.title}>⚙️ Profil</h2></div>

      <div style={S.card}>
        <div style={{ textAlign: "center", padding: "16px 0" }}>
          <div style={{ width: 64, height: 64, borderRadius: 32, background: p.avatarGradient, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto", fontSize: 24, fontWeight: 800, color: "#fff" }}>{p.avatar}</div>
          <div style={{ color: "#f1f5f9", fontSize: 18, fontWeight: 700, marginTop: 10 }}>{p.name}</div>
          {p.age && <div style={{ color: "#64748b", fontSize: 12 }}>{p.age} ans · {p.height}cm · {lastW?.value || p.weight}kg</div>}
          <div style={{ color: accent, fontSize: 11, marginTop: 4 }}>Jour {days} du programme</div>
        </div>
      </div>

      {p.conditions.length > 0 && <div style={S.card}>
        <div style={S.cardTitle}>{isThomas ? "🩺 Conditions" : "🏥 Historique médical"}</div>
        {p.conditions.map((c, i) => <div key={i} style={{ color: "#f59e0b", fontSize: 12, padding: "3px 0" }}>• {c}</div>)}
      </div>}

      <div style={S.card}>
        <div style={S.cardTitle}>🎯 Objectifs</div>
        {p.goals.map((g, i) => <div key={i} style={{ color: "#94a3b8", fontSize: 12, padding: "3px 0" }}>• {g}</div>)}
      </div>

      {isThomas && <div style={S.card}>
        <div style={S.cardTitle}>📋 Protocole quotidien</div>
        {["Pesco-végétarien · Jeûne 16:8 (12h-20h)", "Eau hydrogénée 1.6L/jour", "Cohérence cardiaque 3×5 min/jour", "Douche froide 2-3 min post-sport", "Sommeil 7-8h · 18°C · Pas d'écran 1h avant", "Soleil matinal 10-20 min", "Café limité 1/jour avant 12h"].map((it, i) =>
          <div key={i} style={{ color: "#94a3b8", fontSize: 11, padding: "3px 0", borderBottom: "1px solid #0f172a" }}>{it}</div>
        )}
      </div>}

      {isIana && <div style={S.card}>
        <div style={S.cardTitle}>📋 Rappels post-opératoire</div>
        {["Petits repas fréquents (sans vésicule)", "Limiter graisses saturées", "Pas de port de charge > 5kg (attention bébé)", "RDV contrôle chirurgien S4-S6", "Évaluer diastasis avec kiné spécialisé"].map((it, i) =>
          <div key={i} style={{ color: "#94a3b8", fontSize: 11, padding: "3px 0", borderBottom: "1px solid #0f172a" }}>{it}</div>
        )}
      </div>}

      <div style={S.card}>
        <div style={S.cardTitle}>📊 Données</div>
        <div style={{ color: "#64748b", fontSize: 11, marginBottom: 8 }}>{prof.supplements.length} compléments · {prof.weights.length} pesées · {prof.trainings.length} séances</div>
        {!resetC ? <button style={{ ...S.ghost, color: "#ef4444", borderColor: "#7f1d1d" }} onClick={() => setResetC(true)}>Réinitialiser les données de {p.name}</button>
        : <div style={{ display: "flex", gap: 8 }}><button style={{ ...S.btn, background: "#ef4444" }} onClick={async () => { const nd = { ...data, profiles: { ...data.profiles, [activeProfile]: initProfile(activeProfile) } }; await u(nd); setResetC(false); }}>Confirmer</button><button style={S.ghost} onClick={() => setResetC(false)}>Annuler</button></div>}
      </div>

      <div style={{ ...S.card, background: "linear-gradient(135deg, #111827, #0f172a)", border: "1px dashed #334155", textAlign: "center" }}>
        <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 8 }}>Version GitHub (prochaine étape)</div>
        <div style={{ color: "#64748b", fontSize: 11, lineHeight: 1.6 }}>
          📸 Upload photos progression · 🔔 Notifications push rappels · 📊 Export PDF bilans sang · 🔄 Sync multi-appareils · 📱 PWA installable
        </div>
      </div>
    </div>;
  }

  // ── MODALS ──
  function Modals() {
    if (!modal) return null;
    if (modal.type === "addWeight") {
      const [v, setV] = useState("");
      return <Modal title="⚖️ Ajouter un poids" onClose={() => setModal(null)}>
        <input type="number" step="0.1" placeholder="Poids en kg" value={v} onChange={e => setV(e.target.value)} style={S.input} autoFocus />
        <button style={{ ...S.btn, width: "100%", marginTop: 8 }} onClick={async () => {
          if (!v) return; const nw = [...prof.weights, { date: toDay(), value: +v }];
          await upProf({ ...prof, weights: nw, profile: { ...prof.profile, weight: +v } }); setModal(null);
        }}>Enregistrer</button>
      </Modal>;
    }
    if (modal.type === "addPullup") {
      const [v, setV] = useState("");
      return <Modal title="💪 Nouveau max tractions" onClose={() => setModal(null)}>
        <input type="number" placeholder="Nombre de reps" value={v} onChange={e => setV(e.target.value)} style={S.input} autoFocus />
        <button style={{ ...S.btn, width: "100%", marginTop: 8 }} onClick={async () => {
          if (!v) return; await upProf({ ...prof, pullups: [...prof.pullups, { date: toDay(), max: +v }] }); setModal(null);
        }}>Enregistrer</button>
      </Modal>;
    }
    if (modal.type === "addBlood") {
      const [marker, setMarker] = useState("");
      const [v, setV] = useState("");
      const [d, setD] = useState(toDay());
      return <Modal title="🩸 Ajouter résultat sanguin" onClose={() => setModal(null)}>
        <select value={marker} onChange={e => setMarker(e.target.value)} style={S.input}>
          <option value="">Choisir un marqueur</option>
          {prof.bloodWork.map(b => <option key={b.id} value={b.id}>{b.name} ({b.unit})</option>)}
        </select>
        <div style={{ display: "flex", gap: 8 }}>
          <input type="date" value={d} onChange={e => setD(e.target.value)} style={{ ...S.input, flex: 1 }} />
          <input type="number" step="0.01" placeholder="Valeur" value={v} onChange={e => setV(e.target.value)} style={{ ...S.input, flex: 1 }} />
        </div>
        <button style={{ ...S.btn, width: "100%", marginTop: 8 }} onClick={async () => {
          if (!marker || !v) return;
          const nb = prof.bloodWork.map(b => b.id === marker ? { ...b, values: [...b.values, { date: d, value: +v }] } : b);
          await upProf({ ...prof, bloodWork: nb }); setModal(null);
        }}>Enregistrer</button>
      </Modal>;
    }
    if (modal.type === "addMeasurement") {
      const [waist, setWaist] = useState(""); const [hips, setHips] = useState(""); const [thigh, setThigh] = useState(""); const [arm, setArm] = useState("");
      return <Modal title="📏 Mensurations" onClose={() => setModal(null)}>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ flex: 1 }}><label style={S.label}>Tour de taille (cm)</label><input type="number" value={waist} onChange={e => setWaist(e.target.value)} style={S.input} /></div>
          <div style={{ flex: 1 }}><label style={S.label}>Hanches (cm)</label><input type="number" value={hips} onChange={e => setHips(e.target.value)} style={S.input} /></div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ flex: 1 }}><label style={S.label}>Cuisse (cm)</label><input type="number" value={thigh} onChange={e => setThigh(e.target.value)} style={S.input} /></div>
          <div style={{ flex: 1 }}><label style={S.label}>Bras (cm)</label><input type="number" value={arm} onChange={e => setArm(e.target.value)} style={S.input} /></div>
        </div>
        <button style={{ ...S.btn, width: "100%", marginTop: 8 }} onClick={async () => {
          const m = { date: toDay(), waist: +waist || null, hips: +hips || null, thigh: +thigh || null, arm: +arm || null };
          await upProf({ ...prof, measurements: [...(prof.measurements || []), m] }); setModal(null);
        }}>Enregistrer</button>
      </Modal>;
    }
    if (modal.type === "editSupp") {
      return <Modal title={`Modifier ${modal.supp.name}`} onClose={() => setModal(null)}>
        <SuppForm supp={modal.supp} onSave={async (up) => {
          const ns = prof.supplements.map(s => s.id === up.id ? up : s); await upProf({ ...prof, supplements: ns }); setModal(null);
        }} onDelete={async () => {
          const ns = prof.supplements.filter(s => s.id !== modal.supp.id); await upProf({ ...prof, supplements: ns }); setModal(null);
        }} />
      </Modal>;
    }
    if (modal.type === "addSupp") {
      return <Modal title="Nouveau complément" onClose={() => setModal(null)}>
        <SuppForm supp={{ id: `c_${Date.now()}`, name: "", phase: 1, dosage: "", timing: "midi", costMonth: 0, daysSupply: 30, daysLeft: 30, reorderAt: 7, url: "", notes: "" }} onSave={async (ns) => {
          await upProf({ ...prof, supplements: [...prof.supplements, ns] }); setModal(null);
        }} />
      </Modal>;
    }
    return null;
  }

  // ── Render ──
  const tabs = [
    { id: "dashboard", icon: "🏠", label: "Accueil" },
    { id: "stack", icon: "💊", label: "Stack" },
    { id: "suivi", icon: "📊", label: "Suivi" },
    { id: "training", icon: "🏋️", label: "Sport" },
    { id: "profile", icon: "⚙️", label: "Profil" },
  ];

  return <div style={S.app}>
    <ProfileSwitcher />
    <div style={S.content}>
      {tab === "dashboard" && <Dashboard />}
      {tab === "stack" && <StackTab />}
      {tab === "suivi" && <SuiviTab />}
      {tab === "training" && <TrainingTab />}
      {tab === "profile" && <ProfileTab />}
    </div>
    <nav style={{ ...S.nav, borderTopColor: `${accent}30` }}>
      {tabs.map(t => <button key={t.id} onClick={() => setTab(t.id)} style={{ ...S.navBtn, color: tab === t.id ? accent : "#475569" }}>
        <span style={{ fontSize: 18 }}>{t.icon}</span>
        <span style={{ fontSize: 9, marginTop: 2 }}>{t.label}</span>
      </button>)}
    </nav>
    <Modals />
  </div>;
}

// ── Styles ──
const S = {
  app: { maxWidth: 430, margin: "0 auto", background: "#0a0e1a", minHeight: "100vh", fontFamily: "'DM Sans', -apple-system, sans-serif", display: "flex", flexDirection: "column" },
  content: { flex: 1, paddingBottom: 72, overflowY: "auto" },
  loading: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", background: "#0a0e1a" },
  page: { padding: "12px 16px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  title: { color: "#f1f5f9", fontSize: 20, fontWeight: 800, margin: 0 },
  hero: { borderRadius: 14, padding: "20px 18px", marginBottom: 14 },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 },
  metric: { borderRadius: 10, padding: "12px 10px", border: "1px solid #1e293b" },
  card: { background: "#111827", borderRadius: 10, padding: 12, marginBottom: 10, border: "1px solid #1e293b" },
  cardTitle: { color: "#e2e8f0", fontSize: 13, fontWeight: 700, marginBottom: 8 },
  alert: { background: "linear-gradient(135deg, #1a1207, #1e1a0a)", borderRadius: 10, padding: 12, border: "1px solid #92400e", marginBottom: 10 },
  alertBtn: { background: "none", border: "1px solid #fbbf24", color: "#fbbf24", borderRadius: 6, padding: "5px 12px", fontSize: 11, cursor: "pointer", marginTop: 6, fontWeight: 600 },
  badge: { color: "#fff", fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 16, display: "inline-block", marginBottom: 8 },
  subTabs: { display: "flex", gap: 4, marginBottom: 14 },
  subTab: { flex: 1, background: "#0f172a", color: "#64748b", border: "1px solid #1e293b", borderRadius: 8, padding: "7px 4px", fontSize: 11, cursor: "pointer", fontWeight: 600, textAlign: "center" },
  btn: { background: "#1e3a5f", color: "#38bdf8", border: "none", borderRadius: 8, padding: "9px 16px", fontSize: 12, fontWeight: 600, cursor: "pointer" },
  ghost: { background: "none", color: "#94a3b8", border: "1px solid #334155", borderRadius: 8, padding: "9px 16px", fontSize: 12, cursor: "pointer" },
  small: { background: "#1e293b", color: "#94a3b8", border: "none", borderRadius: 6, padding: "5px 10px", fontSize: 10, cursor: "pointer", fontWeight: 600 },
  tiny: { background: "#0f172a", color: "#64748b", border: "1px solid #1e293b", borderRadius: 5, padding: "3px 7px", fontSize: 10, cursor: "pointer" },
  input: { width: "100%", background: "#0f172a", color: "#f1f5f9", border: "1px solid #1e293b", borderRadius: 8, padding: "9px 10px", fontSize: 12, marginTop: 4, marginBottom: 6, boxSizing: "border-box", outline: "none", fontFamily: "inherit" },
  label: { color: "#94a3b8", fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, display: "block" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 100, display: "flex", alignItems: "flex-end", justifyContent: "center" },
  modal: { background: "#111827", borderRadius: "14px 14px 0 0", padding: 18, width: "100%", maxWidth: 430, maxHeight: "85vh", overflowY: "auto", border: "1px solid #1e293b" },
  nav: { position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430, display: "flex", background: "rgba(10,14,26,0.95)", backdropFilter: "blur(12px)", borderTop: "1px solid #1e293b", zIndex: 50, padding: "5px 0 10px" },
  navBtn: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "4px 0", background: "none", border: "none", cursor: "pointer", transition: "color 0.2s", fontFamily: "inherit" },
};
