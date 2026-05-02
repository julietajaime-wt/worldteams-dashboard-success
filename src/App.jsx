import { useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ComposedChart, Line, Area } from "recharts";

const COLORS = {
  primary: "#142D2B",
  primaryLight: "#58958c",
  accent: "#f900a8",
  accentSoft: "#ffbdf4",
  lime: "#d2f176",
  cream: "#fff7f3",
  warmTan: "#d4b5aa",
  darkPlum: "#3e0d2a",
  dark: "#131313",
};

const LEVEL_COLORS = {
  Amazing: "#d2f176",
  Successful: "#ffbdf4",
  Expected: "#d4b5aa",
  "No alcanzado": "#f5c6c6",
  "No aplica": "#e0e0e0",
};

const MONTHS = ["January", "February", "March", "April"];
const MONTH_LABELS = { January: "Enero", February: "Febrero", March: "Marzo", April: "Abril" };

const tollRevenue   = { Reality:[151883,185537,220926,210130], Amazing:[175000,160000,165000,170000] };
const hb2025Revenue = { Reality:[88885,80730,117160,72075],   Amazing:[75000,70000,80000,90000] };

const carteraRevenue = {
  ALPHA:   { Amazing:[190000,199000,225000,243000], Successful:[178824,187294,211765,228706], Expected:[167647,175588,198529,214412], Reality:[196571,191314,230759,245027] },
  BETA:    { Amazing:[139000,142000,170000,167000], Successful:[130824,133647,160000,157176], Expected:[122647,125294,150000,147353], Reality:[136414,140856,162028,159419] },
  GAMMA:   { Amazing:[187000,185000,222000,220000], Successful:[176000,174118,208941,207059], Expected:[165000,163235,195882,194118], Reality:[179638,195389,215845,221826] },
  DELTA:   { Amazing:[125000,125000,143000,120000], Successful:[117647,117647,134588,112941], Expected:[110294,110294,126176,105882], Reality:[94511,97351,115815,113932] },
  EPSILON: { Amazing:[189000,187000,170000,180000], Successful:[177882,176000,160000,169412], Expected:[166765,165000,150000,158824], Reality:[179924,149315,161658,160199] },
  ZETA:    { Amazing:[0,7000,30000,75000], Successful:[0,6588,28235,70588], Expected:[0,6176,26471,66176], Reality:[21460,25842,49825,66000] },
  HOMEBUILDERS: { Amazing:[250000,235000,260000,295000], Successful:[235294,221176,244706,277647], Expected:[220588,207353,229412,260294], Reality:[240768,266267,338086,282205] },
};

const totalRevenue = {
  Amazing:[1080000,1080000,1220000,1300000], Successful:[1016471,1016471,1148235,1223529],
  Expected:[952941,952941,1076471,1147059],  Reality:[1049286,1066333,1274017,1248606],
};

const carteraCierres = {
  ALPHA:   { Amazing:[8,9,9,10], Expected:[7,8,8,9], Reality:[3,5,11,10] },
  BETA:    { Amazing:[7,10,10,9], Expected:[6,9,9,8], Reality:[9,10,9,9] },
  GAMMA:   { Amazing:[8,9,8,9], Expected:[7,8,7,8], Reality:[6,8,9,7] },
  DELTA:   { Amazing:[9,9,10,10], Expected:[8,7,9,9], Reality:[7,7,9,2] },
  EPSILON: { Amazing:[8,9,9,9], Expected:[7,8,8,8], Reality:[5,2,8,8] },
  ZETA:    { Amazing:[0,2,4,6], Expected:[0,2,3,5], Reality:[0,0,0,6] },
};

const coordMila = { Amazing:[768000,763000,825000,885000], Successful:[722824,718118,776471,832941], Expected:[677647,673235,727941,780882], Reality:[753677,747751,892531,846849] };
const coordManu = { Amazing:[312000,317000,395000,415000], Successful:[293647,298353,371765,390588], Expected:[275294,279706,348529,366176], Reality:[295609,318582,381485,401757] };

function determineLevel4(reality, amazing, successful, expected) {
  if (reality >= amazing) return "Amazing";
  if (reality >= successful) return "Successful";
  if (reality >= expected) return "Expected";
  return "No alcanzado";
}
function determineLevel3(reality, amazing, expected) {
  if (reality >= amazing) return "Amazing";
  if (reality >= expected) return "Expected";
  return "No alcanzado";
}
// Regla de proximidad ≤ $2000 → se considera alcanzado el nivel
function determineLevel4Proximity(reality, amazing, successful, expected) {
  if (reality >= amazing) return "Amazing";
  if (reality >= successful) return "Successful";
  if (reality >= expected || (expected - reality) <= 2000) return "Expected";
  return "No alcanzado";
}

const TEAM = [
  { name:"Martina Obregon",    position:"Head",        cartera:"GENERAL",      coordinator:null,         group:"Manager",     tier:"T2", bonos:{Expected:1250,Successful:1500,Amazing:1750}, kpiType:"revenue_total",       showMoney:false, startMonth:0 },
  { name:"Camila Malvaso",     position:"Coordinator", cartera:"MILA",         coordinator:null,         group:"Coord. Mila", tier:"T3", bonos:{Expected:1000,Successful:1500,Amazing:2000}, kpiType:"revenue_coord_mila",  showMoney:false, startMonth:0 },
  { name:"Manuela Galan",      position:"Coordinator", cartera:"MANU",         coordinator:null,         group:"Coord. Manu", tier:"T3", bonos:{Expected:500,Successful:750,Amazing:1000},   kpiType:"revenue_coord_manu",  showMoney:false, startMonth:0 },
  { name:"Delfina Malone",     position:"AM",          cartera:"ALPHA",        coordinator:"C. Malvaso", group:"Alpha",       tier:"T4", bonos:{Expected:250,Successful:500,Amazing:750},    kpiType:"revenue_cartera",     showMoney:true,  startMonth:0 },
  { name:"Micaela Olivares",   position:"Core Coach",  cartera:"ALPHA",        coordinator:"C. Malvaso", group:"Alpha",       tier:"T4", bonos:{Expected:350,Successful:425,Amazing:500},    kpiType:"revenue_cartera",     showMoney:true,  startMonth:0, bono2:{name:"HB",amount:250} },
  { name:"Sofia Oppenheimer",  position:"Assistant",   cartera:"ALPHA",        coordinator:"C. Malvaso", group:"Alpha",       tier:"T5", bonos:{Expected:150,Amazing:300},                   kpiType:"cierres_cartera",     showMoney:true,  startMonth:0 },
  { name:"Camila Villagran",   position:"AM",          cartera:"BETA",         coordinator:"C. Malvaso", group:"Beta",        tier:"T4", bonos:{Expected:250,Successful:500,Amazing:750},    kpiType:"revenue_cartera",     showMoney:true,  startMonth:0 },
  { name:"Manuela Salvador",   position:"Core Coach",  cartera:"BETA",         coordinator:"C. Malvaso", group:"Beta",        tier:"T4", bonos:{Expected:250,Successful:300,Amazing:350},    kpiType:"revenue_cartera",     showMoney:true,  startMonth:0 },
  { name:"Valentina Cavolo",   position:"Assistant",   cartera:"BETA",         coordinator:"C. Malvaso", group:"Beta",        tier:"T5", bonos:{Expected:150,Amazing:300},                   kpiType:"cierres_cartera",     showMoney:true,  startMonth:0 },
  { name:"M.E. Rojas Pugin",   position:"AM",          cartera:"GAMMA",        coordinator:"M. Galan",   group:"Gamma",       tier:"T4", bonos:{Expected:500,Successful:750,Amazing:1000},   kpiType:"revenue_cartera",     showMoney:true,  startMonth:0 },
  { name:"Jazmin Baimeluj",    position:"Core Coach",  cartera:"GAMMA",        coordinator:"M. Galan",   group:"Gamma",       tier:"T4", bonos:{Expected:250,Successful:300,Amazing:350},    kpiType:"revenue_cartera",     showMoney:true,  startMonth:0 },
  { name:"Camila Devaux",      position:"Assistant",   cartera:"GAMMA",        coordinator:"M. Galan",   group:"Gamma",       tier:"T5", bonos:{Expected:150,Amazing:300},                   kpiType:"cierres_cartera",     showMoney:true,  startMonth:4 },
  { name:"Victoria Mayocchi",  position:"AM",          cartera:"DELTA",        coordinator:"M. Galan",   group:"Delta",       tier:"T4", bonos:{Expected:250,Successful:500,Amazing:750},    kpiType:"revenue_cartera",     showMoney:true,  startMonth:0 },
  { name:"Yael Nainstein",     position:"Core Coach",  cartera:"DELTA",        coordinator:"M. Galan",   group:"Delta",       tier:"T4", bonos:{Expected:250,Successful:300,Amazing:350},    kpiType:"revenue_cartera",     showMoney:true,  startMonth:0 },
  { name:"Victoria Mainero",   position:"Assistant",   cartera:"DELTA",        coordinator:"M. Galan",   group:"Delta",       tier:"T5", bonos:{Expected:150,Amazing:300},                   kpiType:"cierres_cartera",     showMoney:true,  startMonth:0, bono2:{name:"ZETA",cartera:"ZETA",bonos:{Expected:150,Amazing:300},startMonth:3} },
  { name:"Julieta Di Cio",     position:"AM",          cartera:"EPSILON",      coordinator:"C. Malvaso", group:"Epsilon",     tier:"T4", bonos:{Expected:350,Successful:600,Amazing:850},    kpiType:"revenue_cartera",     showMoney:true,  startMonth:0 },
  { name:"Lucila Trouboul",    position:"Core Coach",  cartera:"EPSILON",      coordinator:"C. Malvaso", group:"Epsilon",     tier:"T4", bonos:{Expected:250,Successful:300,Amazing:350},    kpiType:"revenue_cartera",     showMoney:true,  startMonth:0 },
  { name:"Maia Gonzalez",      position:"Assistant",   cartera:"EPSILON",      coordinator:"C. Malvaso", group:"Epsilon",     tier:"T5", bonos:{Expected:150,Amazing:300},                   kpiType:"cierres_cartera",     showMoney:true,  startMonth:0 },
  { name:"Morgan Gilbert",     position:"AM",          cartera:"ZETA",         coordinator:"M. Galan",   group:"Zeta",        tier:"T4", bonos:{Expected:250,Successful:500,Amazing:750},    kpiType:"revenue_cartera_prox",showMoney:true,  startMonth:0 },
  { name:"Michelle Hernandez", position:"AM",          cartera:"HOMEBUILDERS", coordinator:"C. Malvaso", group:"Homebuilders",tier:"T4", bonos:{Expected:500,Successful:800,Amazing:1200},   kpiType:"revenue_hb",          showMoney:true,  startMonth:4 },
];

function getPersonLevel(person, mi) {
  if (mi < person.startMonth) return "No aplica";
  const { kpiType, cartera } = person;
  if (kpiType === "revenue_cartera") { const d=carteraRevenue[cartera]; return determineLevel4(d.Reality[mi],d.Amazing[mi],d.Successful[mi],d.Expected[mi]); }
  if (kpiType === "revenue_cartera_prox") { const d=carteraRevenue[cartera]; return determineLevel4Proximity(d.Reality[mi],d.Amazing[mi],d.Successful[mi],d.Expected[mi]); }
  if (kpiType === "cierres_cartera") { const d=carteraCierres[cartera]; return determineLevel3(d.Reality[mi],d.Amazing[mi],d.Expected[mi]); }
  if (kpiType === "revenue_total")      return determineLevel4(totalRevenue.Reality[mi],totalRevenue.Amazing[mi],totalRevenue.Successful[mi],totalRevenue.Expected[mi]);
  if (kpiType === "revenue_coord_mila") return determineLevel4(coordMila.Reality[mi],coordMila.Amazing[mi],coordMila.Successful[mi],coordMila.Expected[mi]);
  if (kpiType === "revenue_coord_manu") return determineLevel4(coordManu.Reality[mi],coordManu.Amazing[mi],coordManu.Successful[mi],coordManu.Expected[mi]);
  if (kpiType === "revenue_hb")         { const d=carteraRevenue.HOMEBUILDERS; return determineLevel4(d.Reality[mi],d.Amazing[mi],d.Successful[mi],d.Expected[mi]); }
  return "No aplica";
}

function getPersonBonus(person, mi) {
  const level = getPersonLevel(person, mi);
  return person.bonos[level] || 0;
}

function getBono2(person, mi) {
  if (!person.bono2) return { name:null, level:null, bonus:0 };
  const b2 = person.bono2;
  if (b2.startMonth !== undefined && mi < b2.startMonth) return { name:b2.name, level:"No aplica", bonus:0 };
  if (b2.name === "HB") {
    const d = carteraRevenue.HOMEBUILDERS;
    const level = determineLevel4(d.Reality[mi],d.Amazing[mi],d.Successful[mi],d.Expected[mi]);
    return { name:"HB", level, bonus: level !== "No alcanzado" ? b2.amount : 0 };
  }
  if (b2.cartera) {
    const d = carteraCierres[b2.cartera];
    const level = determineLevel3(d.Reality[mi],d.Amazing[mi],d.Expected[mi]);
    return { name:b2.name, level, bonus: b2.bonos[level] || 0 };
  }
  return { name:null, level:null, bonus:0 };
}

const fmt  = v => `$${Number(v).toLocaleString("en-US",{minimumFractionDigits:0,maximumFractionDigits:0})}`;
const fmtK = v => `$${Math.round(v/1000)}k`;

const CustomTooltip = ({ active, payload, label, isCierres }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:COLORS.cream, border:`1px solid ${COLORS.warmTan}`, borderRadius:8, padding:"10px 14px", fontFamily:"Manrope, sans-serif", fontSize:12 }}>
      <p style={{ fontFamily:"Space Grotesk, sans-serif", fontWeight:700, marginBottom:6, color:COLORS.primary }}>{label}</p>
      {payload.map((p,i) => (
        <p key={i} style={{ color:p.color||COLORS.dark, margin:"2px 0" }}>
          {p.name}: <strong>{typeof p.value==="number" ? (isCierres ? p.value : fmt(p.value)) : p.value}</strong>
        </p>
      ))}
    </div>
  );
};

const CierresTooltip = (props) => <CustomTooltip {...props} isCierres={true}/>;

const LevelBadge = ({ level, small }) => (
  <span style={{
    display:"inline-block", padding: small ? "2px 8px" : "4px 12px", borderRadius:20,
    background: LEVEL_COLORS[level] || "#eee", color: COLORS.dark,
    fontFamily:"Space Grotesk, sans-serif", fontSize: small ? 10 : 11, fontWeight:600, letterSpacing:0.3,
  }}>{level}</span>
);

const GroupSeparator = ({ label }) => (
  <tr>
    <td colSpan={8} style={{
      padding:"6px 14px 4px", fontFamily:"Space Grotesk, sans-serif", fontSize:10, fontWeight:700,
      color:COLORS.primaryLight, textTransform:"uppercase", letterSpacing:1.2,
      background:COLORS.cream, borderBottom:`1px solid ${COLORS.warmTan}`,
    }}>{label}</td>
  </tr>
);

export default function Dashboard() {
  const [selectedMonth, setSelectedMonth] = useState(3);
  const [view, setView] = useState("overview");
  const mi = selectedMonth;

  const teamResults = useMemo(() => TEAM.map(p => {
    const level = getPersonLevel(p, mi);
    const bonus = p.showMoney ? getPersonBonus(p, mi) : null;
    const b2    = getBono2(p, mi);
    return { ...p, level, bonus, bono2:b2, totalBonus:(bonus||0)+b2.bonus };
  }), [mi]);

  const totalBonusPaid = useMemo(() =>
    teamResults.filter(p => p.showMoney).reduce((s,p) => s + p.totalBonus, 0),
  [teamResults]);

  // Overview: Alpha, Beta, Gamma, Delta, Epsilon, Zeta + Toll + HB2025
  const carteraRevenueChart = useMemo(() => [
    ...["ALPHA","BETA","GAMMA","DELTA","EPSILON","ZETA"].map(c => ({
      name:c, Amazing:carteraRevenue[c].Amazing[mi], Reality:carteraRevenue[c].Reality[mi],
    })),
    { name:"TOLL",    Amazing:tollRevenue.Amazing[mi],   Reality:tollRevenue.Reality[mi] },
    { name:"HB 2025", Amazing:hb2025Revenue.Amazing[mi], Reality:hb2025Revenue.Reality[mi] },
  ], [mi]);

  const carteraCierresChart = useMemo(() =>
    ["ALPHA","BETA","GAMMA","DELTA","EPSILON","ZETA"].map(c => ({
      name:c, Amazing:carteraCierres[c].Amazing[mi], Reality:carteraCierres[c].Reality[mi], Expected:carteraCierres[c].Expected[mi],
    })),
  [mi]);

  const monthlyTrendData = useMemo(() =>
    MONTHS.map((m, i) => {
      let totalB = 0;
      TEAM.forEach(p => { if (p.showMoney) totalB += getPersonBonus(p,i) + getBono2(p,i).bonus; });
      return { month:MONTH_LABELS[m], totalRevenue:totalRevenue.Reality[i], targetAmazing:totalRevenue.Amazing[i], totalBonuses:totalB };
    }),
  []);

  return (
    <div style={{ fontFamily:"Manrope, sans-serif", background:COLORS.cream, minHeight:"100vh", color:COLORS.dark }}>
      <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Manrope:wght@300;400;500;600;700&display=swap" rel="stylesheet"/>

      {/* HEADER */}
      <div style={{ background:COLORS.primary, padding:"24px 32px", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:16 }}>
        <div>
          <h1 style={{ fontFamily:"Space Grotesk, sans-serif", fontSize:26, fontWeight:700, color:COLORS.lime, margin:0, letterSpacing:-0.5 }}>
            WorldTeams · Success Bonuses
          </h1>
          <p style={{ color:COLORS.warmTan, fontSize:13, margin:"4px 0 0", opacity:0.85 }}>
            Dashboard de seguimiento de targets y variables del equipo de Customer Success
          </p>
        </div>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          {["overview","carteras","team","trend"].map(v => (
            <button key={v} onClick={() => setView(v)} style={{
              padding:"8px 18px", borderRadius:20, border:"none", cursor:"pointer",
              fontFamily:"Space Grotesk, sans-serif", fontSize:12, fontWeight:600, letterSpacing:0.5,
              background: view===v ? COLORS.lime : "rgba(255,255,255,0.1)",
              color:       view===v ? COLORS.primary : COLORS.cream, transition:"all 0.2s",
            }}>{{ overview:"RESUMEN", carteras:"CARTERAS", team:"EQUIPO", trend:"TENDENCIA" }[v]}</button>
          ))}
        </div>
      </div>

      {/* FILTRO MES ÚNICAMENTE */}
      <div style={{ padding:"16px 32px", background:"white", borderBottom:`2px solid ${COLORS.warmTan}`, display:"flex", gap:16, flexWrap:"wrap", alignItems:"center" }}>
        <span style={{ fontFamily:"Space Grotesk, sans-serif", fontSize:12, fontWeight:600, color:COLORS.primaryLight, textTransform:"uppercase", letterSpacing:1 }}>Mes:</span>
        {MONTHS.map((m,i) => (
          <button key={m} onClick={() => setSelectedMonth(i)} style={{
            padding:"6px 14px", borderRadius:16,
            border:`1.5px solid ${selectedMonth===i ? COLORS.accent : COLORS.warmTan}`,
            background: selectedMonth===i ? COLORS.accentSoft : "white",
            cursor:"pointer", fontFamily:"Space Grotesk, sans-serif", fontSize:12, fontWeight:600,
            color: selectedMonth===i ? COLORS.darkPlum : COLORS.dark, transition:"all 0.15s",
          }}>{MONTH_LABELS[m]}</button>
        ))}
      </div>

      <div style={{ padding:"24px 32px" }}>

        {/* ── OVERVIEW ── */}
        {view === "overview" && (
          <>
            {/* Solo 3 KPI cards */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:16, marginBottom:28 }}>
              {[
                { label:"Revenue Real",        value:fmt(totalRevenue.Reality[mi]),  sub:`Target Amazing: ${fmt(totalRevenue.Amazing[mi])}`,  color:COLORS.primary },
                { label:"Total Bonos Pagados",  value:fmt(totalBonusPaid),            sub:`${teamResults.filter(p=>p.showMoney&&p.totalBonus>0).length} personas con bono`, color:COLORS.accent },
                { label:"Revenue vs Target",    value:`${Math.round(totalRevenue.Reality[mi]/totalRevenue.Amazing[mi]*100)}%`,
                  sub: totalRevenue.Reality[mi]>=totalRevenue.Amazing[mi]?"✓ Target Amazing alcanzado":totalRevenue.Reality[mi]>=totalRevenue.Successful[mi]?"~ Target Successful+":"~ Target Expected+",
                  color:COLORS.primaryLight },
              ].map((card,i) => (
                <div key={i} style={{ background:"white", borderRadius:14, padding:"20px 22px", border:`1px solid ${COLORS.warmTan}`, position:"relative", overflow:"hidden" }}>
                  <div style={{ position:"absolute", top:0, left:0, width:4, height:"100%", background:card.color }}/>
                  <p style={{ fontFamily:"Space Grotesk, sans-serif", fontSize:11, fontWeight:600, color:COLORS.primaryLight, textTransform:"uppercase", letterSpacing:1, margin:0 }}>{card.label}</p>
                  <p style={{ fontFamily:"Space Grotesk, sans-serif", fontSize:28, fontWeight:700, color:COLORS.primary, margin:"8px 0 4px" }}>{card.value}</p>
                  <p style={{ fontSize:11, color:COLORS.primaryLight, margin:0 }}>{card.sub}</p>
                </div>
              ))}
            </div>

            {/* Facturación por Cartera — ancho completo, con Toll y HB 2025 */}
            <div style={{ background:"white", borderRadius:14, padding:20, border:`1px solid ${COLORS.warmTan}`, marginBottom:20 }}>
              <h3 style={{ fontFamily:"Space Grotesk, sans-serif", fontSize:14, fontWeight:700, color:COLORS.primary, margin:"0 0 12px" }}>
                Facturación por Cartera — {MONTH_LABELS[MONTHS[mi]]}
              </h3>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={carteraRevenueChart} barGap={2}>
                  <CartesianGrid strokeDasharray="3 3" stroke={COLORS.warmTan} opacity={0.5}/>
                  <XAxis dataKey="name" tick={{ fontFamily:"Space Grotesk", fontSize:11, fill:COLORS.primary }}/>
                  <YAxis tickFormatter={fmtK} tick={{ fontFamily:"Manrope", fontSize:10, fill:COLORS.primaryLight }}/>
                  <Tooltip content={<CustomTooltip/>}/>
                  <Bar dataKey="Amazing" fill={COLORS.lime}         radius={[4,4,0,0]} name="Target Amazing" opacity={0.4}/>
                  <Bar dataKey="Reality" fill={COLORS.primaryLight} radius={[4,4,0,0]} name="Reality"/>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Cierres por Cartera */}
            <div style={{ background:"white", borderRadius:14, padding:20, border:`1px solid ${COLORS.warmTan}` }}>
              <h3 style={{ fontFamily:"Space Grotesk, sans-serif", fontSize:14, fontWeight:700, color:COLORS.primary, margin:"0 0 12px" }}>
                Cierres por Cartera — {MONTH_LABELS[MONTHS[mi]]}
              </h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={carteraCierresChart} barGap={2}>
                  <CartesianGrid strokeDasharray="3 3" stroke={COLORS.warmTan} opacity={0.5}/>
                  <XAxis dataKey="name" tick={{ fontFamily:"Space Grotesk", fontSize:11, fill:COLORS.primary }}/>
                  <YAxis tick={{ fontFamily:"Manrope", fontSize:10, fill:COLORS.primaryLight }}/>
                  <Tooltip content={<CierresTooltip/>}/>
                  <Bar dataKey="Amazing" fill={COLORS.accentSoft} radius={[4,4,0,0]} name="Target Amazing" opacity={0.5}/>
                  <Bar dataKey="Reality" fill={COLORS.accent}     radius={[4,4,0,0]} name="Reality"/>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {/* ── CARTERAS ── */}
        {view === "carteras" && (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(340px, 1fr))", gap:20 }}>
            {["ALPHA","BETA","GAMMA","DELTA","EPSILON","ZETA","HOMEBUILDERS"].map(c => {
              const rev = carteraRevenue[c];
              const cie = carteraCierres[c];
              const revLevel = determineLevel4(rev.Reality[mi],rev.Amazing[mi],rev.Successful[mi],rev.Expected[mi]);
              const cieLevel = cie ? determineLevel3(cie.Reality[mi],cie.Amazing[mi],cie.Expected[mi]) : null;
              const members  = teamResults.filter(p => p.cartera === c);
              const pct      = Math.round(rev.Reality[mi]/rev.Amazing[mi]*100);
              return (
                <div key={c} style={{ background:"white", borderRadius:14, padding:22, border:`1px solid ${COLORS.warmTan}`, position:"relative" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
                    <h3 style={{ fontFamily:"Space Grotesk, sans-serif", fontSize:18, fontWeight:700, color:COLORS.primary, margin:0 }}>{c}</h3>
                    <LevelBadge level={revLevel}/>
                  </div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
                    <div style={{ background:COLORS.cream, borderRadius:10, padding:"10px 14px" }}>
                      <p style={{ fontFamily:"Space Grotesk", fontSize:10, fontWeight:600, color:COLORS.primaryLight, margin:0, textTransform:"uppercase", letterSpacing:0.8 }}>Revenue</p>
                      <p style={{ fontFamily:"Space Grotesk", fontSize:18, fontWeight:700, color:COLORS.primary, margin:"4px 0 0" }}>{fmtK(rev.Reality[mi])}</p>
                      <p style={{ fontSize:10, color:COLORS.primaryLight, margin:"2px 0 0" }}>de {fmtK(rev.Amazing[mi])} ({pct}%)</p>
                    </div>
                    {cie && (
                      <div style={{ background:COLORS.cream, borderRadius:10, padding:"10px 14px" }}>
                        <p style={{ fontFamily:"Space Grotesk", fontSize:10, fontWeight:600, color:COLORS.primaryLight, margin:0, textTransform:"uppercase", letterSpacing:0.8 }}>Cierres</p>
                        <p style={{ fontFamily:"Space Grotesk", fontSize:18, fontWeight:700, color:COLORS.primary, margin:"4px 0 0" }}>{cie.Reality[mi]}</p>
                        <p style={{ fontSize:10, color:COLORS.primaryLight, margin:"2px 0 0" }}>de {cie.Amazing[mi]} (Amazing) · <LevelBadge level={cieLevel} small/></p>
                      </div>
                    )}
                  </div>
                  <div style={{ height:6, background:"#eee", borderRadius:3, overflow:"hidden", marginBottom:14 }}>
                    <div style={{ height:"100%", width:`${Math.min(pct,100)}%`, background: pct>=100?COLORS.lime:pct>=88?COLORS.primaryLight:COLORS.accent, borderRadius:3, transition:"width 0.5s" }}/>
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                    {members.map(m => (
                      <div key={m.name} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"6px 10px", background:COLORS.cream, borderRadius:8 }}>
                        <div>
                          <span style={{ fontFamily:"Space Grotesk", fontSize:12, fontWeight:600, color:COLORS.primary }}>{m.name}</span>
                          <span style={{ fontSize:10, color:COLORS.primaryLight, marginLeft:6 }}>{m.position}</span>
                        </div>
                        <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                          <LevelBadge level={m.level} small/>
                          {m.showMoney && <span style={{ fontFamily:"Space Grotesk", fontSize:11, fontWeight:700, color:COLORS.primary }}>{fmt(m.totalBonus)}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── EQUIPO ── */}
        {view === "team" && (
          <div style={{ background:"white", borderRadius:14, border:`1px solid ${COLORS.warmTan}`, overflow:"hidden" }}>
            <div style={{ overflowX:"auto" }}>
              <table style={{ width:"100%", borderCollapse:"collapse", fontFamily:"Manrope, sans-serif", fontSize:12 }}>
                <thead>
                  <tr style={{ background:COLORS.primary }}>
                    {["Persona","Posición","Cartera","Coordinadora","ENE","FEB","MAR","ABR"].map(h => (
                      <th key={h} style={{ padding:"12px 14px", fontFamily:"Space Grotesk", fontSize:11, fontWeight:700, color:COLORS.lime, textAlign:"left", letterSpacing:0.5, whiteSpace:"nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    const rows = [];
                    let lastGroup = null;
                    teamResults.forEach((p, i) => {
                      if (p.group !== lastGroup) {
                        rows.push(<GroupSeparator key={`sep-${p.group}`} label={p.group}/>);
                        lastGroup = p.group;
                      }
                      rows.push(
                        <tr key={p.name} style={{ background: i%2===0?"white":COLORS.cream, borderBottom:`1px solid ${COLORS.warmTan}30` }}>
                          <td style={{ padding:"10px 14px", fontWeight:600, color:COLORS.primary, whiteSpace:"nowrap" }}>{p.name}</td>
                          <td style={{ padding:"10px 14px", color:COLORS.primaryLight }}>{p.position}</td>
                          <td style={{ padding:"10px 14px" }}><span style={{ fontFamily:"Space Grotesk", fontSize:11, fontWeight:600 }}>{p.cartera}</span></td>
                          <td style={{ padding:"10px 14px", fontSize:11, color:COLORS.primaryLight }}>{p.coordinator||"—"}</td>
                          {[0,1,2,3].map(m => (
                            <td key={m} style={{ padding:"10px 8px", textAlign:"center" }}>
                              <LevelBadge level={getPersonLevel(p,m)} small/>
                            </td>
                          ))}
                        </tr>
                      );
                    });
                    return rows;
                  })()}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── TENDENCIA ── */}
        {view === "trend" && (
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
            {/* Revenue vs Amazing */}
            <div style={{ background:"white", borderRadius:14, padding:22, border:`1px solid ${COLORS.warmTan}`, gridColumn:"1 / -1" }}>
              <h3 style={{ fontFamily:"Space Grotesk, sans-serif", fontSize:16, fontWeight:700, color:COLORS.primary, margin:"0 0 16px" }}>Revenue Mensual vs Target Amazing</h3>
              <ResponsiveContainer width="100%" height={280}>
                <ComposedChart data={monthlyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={COLORS.warmTan} opacity={0.4}/>
                  <XAxis dataKey="month" tick={{ fontFamily:"Space Grotesk", fontSize:12, fill:COLORS.primary }}/>
                  <YAxis tickFormatter={fmtK} tick={{ fontFamily:"Manrope", fontSize:10, fill:COLORS.primaryLight }}/>
                  <Tooltip content={<CustomTooltip/>}/>
                  <Area type="monotone" dataKey="targetAmazing" fill={COLORS.lime} stroke={COLORS.lime} fillOpacity={0.15} name="Target Amazing"/>
                  <Bar dataKey="totalRevenue" fill={COLORS.primaryLight} radius={[6,6,0,0]} name="Revenue Real" barSize={50}/>
                  <Line type="monotone" dataKey="targetAmazing" stroke={COLORS.lime} strokeWidth={2} dot={false} name="Línea Amazing"/>
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {/* Bonos por mes */}
            <div style={{ background:"white", borderRadius:14, padding:22, border:`1px solid ${COLORS.warmTan}` }}>
              <h3 style={{ fontFamily:"Space Grotesk, sans-serif", fontSize:14, fontWeight:700, color:COLORS.primary, margin:"0 0 16px" }}>Bonos Totales por Mes</h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={monthlyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={COLORS.warmTan} opacity={0.4}/>
                  <XAxis dataKey="month" tick={{ fontFamily:"Space Grotesk", fontSize:12, fill:COLORS.primary }}/>
                  <YAxis tickFormatter={fmt} tick={{ fontFamily:"Manrope", fontSize:10, fill:COLORS.primaryLight }}/>
                  <Tooltip content={<CustomTooltip/>}/>
                  <Bar dataKey="totalBonuses" fill={COLORS.accent} radius={[6,6,0,0]} name="Bonos" barSize={40}/>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Evolución revenue por cartera */}
            <div style={{ background:"white", borderRadius:14, padding:22, border:`1px solid ${COLORS.warmTan}` }}>
              <h3 style={{ fontFamily:"Space Grotesk, sans-serif", fontSize:14, fontWeight:700, color:COLORS.primary, margin:"0 0 16px" }}>Evolución por Cartera (Revenue)</h3>
              <ResponsiveContainer width="100%" height={240}>
                <ComposedChart data={MONTHS.map((m,i) => {
                  const d = { month:MONTH_LABELS[m] };
                  ["ALPHA","BETA","GAMMA","DELTA","EPSILON","ZETA"].forEach(c => { d[c] = carteraRevenue[c].Reality[i]; });
                  return d;
                })}>
                  <CartesianGrid strokeDasharray="3 3" stroke={COLORS.warmTan} opacity={0.4}/>
                  <XAxis dataKey="month" tick={{ fontFamily:"Space Grotesk", fontSize:11, fill:COLORS.primary }}/>
                  <YAxis tickFormatter={fmtK} tick={{ fontFamily:"Manrope", fontSize:10, fill:COLORS.primaryLight }}/>
                  <Tooltip content={<CustomTooltip/>}/>
                  {["ALPHA","BETA","GAMMA","DELTA","EPSILON","ZETA"].map((c,i) => (
                    <Line key={c} type="monotone" dataKey={c}
                      stroke={[COLORS.primary,COLORS.accent,COLORS.primaryLight,COLORS.darkPlum,COLORS.lime,COLORS.warmTan][i]}
                      strokeWidth={2} dot={{ r:3 }} name={c}/>
                  ))}
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {/* Cierres mensuales vs target — tabla full width */}
            <div style={{ background:"white", borderRadius:14, padding:22, border:`1px solid ${COLORS.warmTan}`, gridColumn:"1 / -1" }}>
              <h3 style={{ fontFamily:"Space Grotesk, sans-serif", fontSize:14, fontWeight:700, color:COLORS.primary, margin:"0 0 16px" }}>
                Cierres Mensuales vs Target por Cartera
              </h3>
              <div style={{ overflowX:"auto" }}>
                <table style={{ width:"100%", borderCollapse:"collapse", fontFamily:"Manrope, sans-serif", fontSize:12 }}>
                  <thead>
                    <tr style={{ background:COLORS.primary }}>
                      <th style={{ padding:"10px 14px", fontFamily:"Space Grotesk", fontSize:11, fontWeight:700, color:COLORS.lime, textAlign:"left", letterSpacing:0.5, minWidth:80 }}>Cartera</th>
                      {MONTHS.map(m => (
                        <th key={m} colSpan={3} style={{ padding:"10px 8px", fontFamily:"Space Grotesk", fontSize:11, fontWeight:700, color:COLORS.lime, textAlign:"center", letterSpacing:0.5, borderLeft:`1px solid rgba(255,255,255,0.1)` }}>
                          {MONTH_LABELS[m]}
                        </th>
                      ))}
                    </tr>
                    <tr style={{ background:COLORS.darkPlum }}>
                      <th style={{ padding:"5px 14px" }}/>
                      {MONTHS.map(m => (
                        ["Exp","Amz","Real"].map(lbl => (
                          <th key={`${m}-${lbl}`} style={{ padding:"5px 8px", fontFamily:"Space Grotesk", fontSize:9, fontWeight:600, color:COLORS.warmTan, textAlign:"center", letterSpacing:0.4 }}>{lbl}</th>
                        ))
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {["ALPHA","BETA","GAMMA","DELTA","EPSILON","ZETA"].map((c, ci) => (
                      <tr key={c} style={{ background: ci%2===0?"white":COLORS.cream, borderBottom:`1px solid ${COLORS.warmTan}30` }}>
                        <td style={{ padding:"10px 14px", fontFamily:"Space Grotesk", fontSize:12, fontWeight:700, color:COLORS.primary }}>{c}</td>
                        {[0,1,2,3].map(i => {
                          const real = carteraCierres[c].Reality[i];
                          const exp  = carteraCierres[c].Expected[i];
                          const amz  = carteraCierres[c].Amazing[i];
                          const lvl  = determineLevel3(real, amz, exp);
                          const bg   = lvl==="Amazing"?COLORS.lime:lvl==="Expected"?COLORS.warmTan:"#f5c6c6";
                          return [
                            <td key={`${i}-e`} style={{ padding:"10px 8px", textAlign:"center", color:COLORS.primaryLight, borderLeft:`1px solid ${COLORS.warmTan}30` }}>{exp}</td>,
                            <td key={`${i}-a`} style={{ padding:"10px 8px", textAlign:"center", color:COLORS.primaryLight }}>{amz}</td>,
                            <td key={`${i}-r`} style={{ padding:"10px 8px", textAlign:"center" }}>
                              <span style={{ display:"inline-block", padding:"2px 10px", borderRadius:10, background:bg, fontFamily:"Space Grotesk", fontSize:11, fontWeight:700, color:COLORS.dark }}>{real}</span>
                            </td>,
                          ];
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* FOOTER */}
        <div style={{ marginTop:32, padding:"16px 0", borderTop:`1px solid ${COLORS.warmTan}`, display:"flex", justifyContent:"space-between", alignItems:"center", opacity:0.6 }}>
          <p style={{ fontFamily:"Space Grotesk", fontSize:10, color:COLORS.primaryLight, margin:0 }}>WorldTeams · Customer Success Bonuses Dashboard · 2026</p>
          <p style={{ fontFamily:"Manrope", fontSize:10, color:COLORS.primaryLight, margin:0 }}>Datos: Targets Success + KPIs 2026</p>
        </div>
      </div>
    </div>
  );
}
