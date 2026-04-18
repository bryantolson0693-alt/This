
import React, { useMemo, useState } from "react";

const starterLeads = [
  { id: 1, businessName: "Otto's Welding & Machine Shop", category: "Machine Shop", city: "Moorhead, MN", yearsInBusiness: 58, employees: "10-20", familyOwnedLanguage: true, founderNameInBusiness: true, multipleGenerations: true, outdatedWebsite: false, ownerAnswersPhone: false, boringBusiness: true, nicheBusiness: true, notes: "Family-owned and multi-generation signal.", status: "New", outreachAngle: "Mention long-term local ownership and smooth transition.", owner: "", phone: "", email: "", website: "", lastContact: "", nextFollowUp: "", source: "Manual entry" },
  { id: 2, businessName: "Close To Home Self Storage", category: "Self Storage", city: "Dilworth, MN", yearsInBusiness: 25, employees: "1-5", familyOwnedLanguage: true, founderNameInBusiness: false, multipleGenerations: false, outdatedWebsite: false, ownerAnswersPhone: true, boringBusiness: true, nicheBusiness: false, notes: "Locally owned boring business.", status: "Follow Up", outreachAngle: "Simple cash-flow business; ask about long-term plans.", owner: "", phone: "", email: "", website: "", lastContact: "", nextFollowUp: "", source: "Manual entry" },
  { id: 3, businessName: "D & D Appliance", category: "Appliance Repair", city: "Detroit Lakes, MN", yearsInBusiness: 40, employees: "1-5", familyOwnedLanguage: true, founderNameInBusiness: false, multipleGenerations: false, outdatedWebsite: true, ownerAnswersPhone: true, boringBusiness: true, nicheBusiness: true, notes: "Long tenure and small local operator.", status: "New", outreachAngle: "Say you want to keep things running smoothly and respect legacy.", owner: "", phone: "", email: "", website: "", lastContact: "", nextFollowUp: "", source: "Manual entry" }
];

const starterFinderResults = [
  { businessName: "Fargo Coin Laundry", category: "Laundromat", city: "Fargo, ND", yearsInBusiness: 45, boringBusiness: true, nicheBusiness: false, familyOwnedLanguage: false, founderNameInBusiness: false, multipleGenerations: false, ownerAnswersPhone: true, outdatedWebsite: true, notes: "Long tenure, boring cash-flow business." },
  { businessName: "Brenan's Drycleaning & Laundry", category: "Dry Cleaning", city: "West Fargo, ND", yearsInBusiness: 78, boringBusiness: true, nicheBusiness: true, familyOwnedLanguage: false, founderNameInBusiness: true, multipleGenerations: false, ownerAnswersPhone: false, outdatedWebsite: true, notes: "Very long operating history." },
  { businessName: "Close To Home Self Storage", category: "Self Storage", city: "Dilworth, MN", yearsInBusiness: 25, boringBusiness: true, nicheBusiness: false, familyOwnedLanguage: true, founderNameInBusiness: false, multipleGenerations: false, ownerAnswersPhone: true, outdatedWebsite: false, notes: "Local, owner-operated signal." }
];

const statusOptions = ["New", "Contacted", "Follow Up", "Interested", "Dead"];
const employeeOptions = ["1-5", "6-10", "10-20", "20+"];

const templates = {
  default: "Hey, I’m local and looking to buy a small business like yours in the area. Not sure if you’ve ever thought about selling, but I’d love to connect if you have.",
  "Self Storage": "Hey, I’m local and looking to buy a small storage business in the area. If you’ve ever considered selling or transitioning ownership, I’d love to talk.",
  Laundromat: "Hey, I’m local and looking to buy a laundromat in the area. I’m serious about keeping it running well and making a smooth transition if timing ever makes sense.",
  "Machine Shop": "Hey, I’m local and looking to buy a small machine or fabrication business in the area. If you’ve ever thought about selling or stepping back, I’d love to connect.",
  "Appliance Repair": "Hey, I’m local and looking to buy a small service business like yours. If you’ve ever thought about selling, I’d love to talk about a smooth transition.",
  "Dry Cleaning": "Hey, I’m local and looking to buy a long-standing laundry or dry-cleaning business in the area. If you’ve ever thought about selling, I’d love to connect."
};

function scoreLead(lead) {
  let score = 0;
  if ((lead.yearsInBusiness || 0) >= 40) score += 25;
  else if ((lead.yearsInBusiness || 0) >= 25) score += 18;
  else if ((lead.yearsInBusiness || 0) >= 15) score += 10;
  if (lead.familyOwnedLanguage) score += 18;
  if (lead.founderNameInBusiness) score += 14;
  if (lead.multipleGenerations) score += 16;
  if (lead.outdatedWebsite) score += 8;
  if (lead.ownerAnswersPhone) score += 10;
  if (lead.boringBusiness) score += 8;
  if (lead.nicheBusiness) score += 8;
  if (lead.employees === "1-5") score += 10;
  else if (lead.employees === "6-10") score += 6;
  else if (lead.employees === "10-20") score += 3;
  return Math.min(score, 100);
}
function scoreLabel(score) { if (score >= 70) return "High"; if (score >= 45) return "Medium"; return "Low"; }

function exportCsv(leads) {
  const headers = ["Business Name","Category","City","Owner","Phone","Email","Website","Years In Business","Employees","Family Owned Language","Founder Name In Business","Multiple Generations","Outdated Website","Owner Answers Phone","Boring Business","Niche Business","Status","Last Contact","Next Follow Up","Outreach Angle","Score","Notes","Source"];
  const rows = leads.map((lead) => [lead.businessName, lead.category, lead.city, lead.owner, lead.phone, lead.email, lead.website, lead.yearsInBusiness, lead.employees, lead.familyOwnedLanguage, lead.founderNameInBusiness, lead.multipleGenerations, lead.outdatedWebsite, lead.ownerAnswersPhone, lead.boringBusiness, lead.nicheBusiness, lead.status, lead.lastContact, lead.nextFollowUp, lead.outreachAngle, scoreLead(lead), lead.notes, lead.source]);
  const csv = [headers, ...rows].map((row) => row.map((cell) => `"\${String(cell ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "family-business-finder.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function parseCsv(text) {
  const lines = text.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const parseLine = (line) => {
    const result = []; let current = ""; let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i], next = line[i + 1];
      if (char === '"') { if (inQuotes && next === '"') { current += '"'; i++; } else inQuotes = !inQuotes; }
      else if (char === "," && !inQuotes) { result.push(current); current = ""; }
      else current += char;
    }
    result.push(current); return result;
  };
  const headers = parseLine(lines[0]).map((h) => h.trim());
  return lines.slice(1).map((line, index) => {
    const cols = parseLine(line); const get = (name) => cols[headers.indexOf(name)] ?? "";
    return {
      id: Date.now() + index, businessName: get("Business Name"), category: get("Category"), city: get("City"),
      owner: get("Owner"), phone: get("Phone"), email: get("Email"), website: get("Website"),
      yearsInBusiness: Number(get("Years In Business") || 0), employees: get("Employees") || "1-5",
      familyOwnedLanguage: get("Family Owned Language") === "true", founderNameInBusiness: get("Founder Name In Business") === "true",
      multipleGenerations: get("Multiple Generations") === "true", outdatedWebsite: get("Outdated Website") === "true",
      ownerAnswersPhone: get("Owner Answers Phone") === "true", boringBusiness: get("Boring Business") === "true",
      nicheBusiness: get("Niche Business") === "true", status: get("Status") || "New", lastContact: get("Last Contact"),
      nextFollowUp: get("Next Follow Up"), outreachAngle: get("Outreach Angle"), notes: get("Notes"), source: get("Source") || "CSV import"
    };
  });
}
function isDue(dateString) {
  if (!dateString) return false;
  const today = new Date();
  const input = new Date(dateString + "T00:00:00");
  return input <= new Date(today.getFullYear(), today.getMonth(), today.getDate());
}
function copyText(text) { navigator.clipboard.writeText(text); }
function buildOutreach(lead) {
  const template = templates[lead.category] || templates.default;
  const ownerPart = lead.owner ? `Hey \${lead.owner}, ` : "Hey, ";
  return ownerPart + template.replace(/^Hey,\s*/i, "");
}
function calcDeal(inputs) {
  const askingPrice = Number(inputs.askingPrice) || 0, revenue = Number(inputs.revenue) || 0, sde = Number(inputs.sde) || 0, downPayment = Number(inputs.downPayment) || 0;
  const interestRate = (Number(inputs.interestRate) || 0) / 100 / 12, termMonths = Number(inputs.termYears || 0) * 12;
  const monthlyOtherDebt = Number(inputs.monthlyOtherDebt) || 0, monthlyRent = Number(inputs.monthlyRent) || 0, monthlyPayroll = Number(inputs.monthlyPayroll) || 0, monthlyMisc = Number(inputs.monthlyMisc) || 0;
  const financed = Math.max(askingPrice - downPayment, 0);
  let monthlyLoan = 0;
  if (financed > 0 && termMonths > 0) monthlyLoan = interestRate > 0 ? (financed * interestRate) / (1 - Math.pow(1 + interestRate, -termMonths)) : financed / termMonths;
  const monthlySde = sde / 12, totalMonthlyObligations = monthlyLoan + monthlyOtherDebt + monthlyRent + monthlyPayroll + monthlyMisc, monthlyCashLeft = monthlySde - totalMonthlyObligations;
  const dscr = totalMonthlyObligations > 0 ? monthlySde / totalMonthlyObligations : 0;
  let verdict = "Needs review";
  if (dscr >= 1.5 && monthlyCashLeft > 3000) verdict = "Strong"; else if (dscr >= 1.2 && monthlyCashLeft > 0) verdict = "Possible"; else verdict = "Weak";
  return { financed, monthlyLoan, totalMonthlyObligations, monthlyCashLeft, dscr, verdict };
}

const shell = { minHeight: "100vh", background: "#f8fafc", padding: 16, color: "#0f172a", fontFamily: "Inter, system-ui, sans-serif" };
const wrap = { maxWidth: 1280, margin: "0 auto", display: "grid", gap: 16 };
const card = { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: 16, boxShadow: "0 1px 2px rgba(0,0,0,0.04)" };
const button = { borderRadius: 16, padding: "10px 14px", border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer" };
const darkButton = { ...button, background: "#0f172a", color: "#fff", border: "1px solid #0f172a" };
const inputStyle = { width: "100%", padding: 10, borderRadius: 10, border: "1px solid #cbd5e1", boxSizing: "border-box" };
const badge = { display: "inline-block", padding: "4px 10px", borderRadius: 999, background: "#e2e8f0", fontSize: 12, marginLeft: 6 };
const outlineBadge = { ...badge, background: "#fff", border: "1px solid #cbd5e1", marginLeft: 0, marginRight: 6 };

function Metric({ label, value }) {
  return <div style={card}><div style={{fontSize:14,color:"#64748b"}}>{label}</div><div style={{fontSize:32,fontWeight:700,marginTop:8}}>{value}</div></div>;
}

export default function App() {
  const [leads, setLeads] = useState(starterLeads);
  const [view, setView] = useState("dashboard");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [minScore, setMinScore] = useState(0);
  const [finderQuery, setFinderQuery] = useState("Fargo laundromat");
  const [finderResults, setFinderResults] = useState(starterFinderResults);
  const [dealInputs, setDealInputs] = useState({ askingPrice: 350000, revenue: 900000, sde: 150000, downPayment: 50000, interestRate: 8, termYears: 10, monthlyOtherDebt: 0, monthlyRent: 5000, monthlyPayroll: 2000, monthlyMisc: 1500 });
  const [form, setForm] = useState({ businessName: "", category: "", city: "", owner: "", phone: "", email: "", website: "", yearsInBusiness: 20, employees: "1-5", familyOwnedLanguage: false, founderNameInBusiness: false, multipleGenerations: false, outdatedWebsite: false, ownerAnswersPhone: false, boringBusiness: true, nicheBusiness: false, notes: "", lastContact: "", nextFollowUp: "", status: "New", outreachAngle: "", source: "Manual entry" });

  const enhancedLeads = useMemo(() => leads.map((lead) => ({ ...lead, score: scoreLead(lead), scoreTier: scoreLabel(scoreLead(lead)) })), [leads]);
  const filteredLeads = useMemo(() => enhancedLeads.filter((lead) => {
    const text = `${lead.businessName} ${lead.category} ${lead.city} ${lead.owner} ${lead.notes} ${lead.outreachAngle}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (statusFilter === "All" || lead.status === statusFilter) && lead.score >= minScore;
  }).sort((a, b) => b.score - a.score), [enhancedLeads, query, statusFilter, minScore]);
  const todayList = useMemo(() => enhancedLeads.filter((lead) => lead.status !== "Dead" && (isDue(lead.nextFollowUp) || lead.status === "New")).sort((a, b) => b.score - a.score).slice(0, 12), [enhancedLeads]);
  const taskList = useMemo(() => {
    const due = enhancedLeads.filter((lead) => lead.status !== "Dead" && isDue(lead.nextFollowUp)).sort((a, b) => b.score - a.score);
    const newHigh = enhancedLeads.filter((lead) => lead.status === "New" && lead.score >= 70).sort((a, b) => b.score - a.score);
    return [...due, ...newHigh].slice(0, 10);
  }, [enhancedLeads]);
  const metrics = useMemo(() => ({
    total: enhancedLeads.length, high: enhancedLeads.filter((lead) => lead.score >= 70).length, dueToday: enhancedLeads.filter((lead) => isDue(lead.nextFollowUp)).length,
    interested: enhancedLeads.filter((lead) => lead.status === "Interested").length, familySignals: enhancedLeads.filter((lead) => lead.familyOwnedLanguage || lead.founderNameInBusiness || lead.multipleGenerations).length
  }), [enhancedLeads]);
  const deal = useMemo(() => calcDeal(dealInputs), [dealInputs]);

  const updateLead = (id, key, value) => setLeads((prev) => prev.map((lead) => (lead.id === id ? { ...lead, [key]: value } : lead)));
  const removeLead = (id) => setLeads((prev) => prev.filter((lead) => lead.id !== id));
  const addLead = () => {
    if (!form.businessName.trim()) return;
    setLeads((prev) => [{ id: Date.now(), ...form, yearsInBusiness: Number(form.yearsInBusiness) || 0 }, ...prev]);
    setForm({ businessName: "", category: "", city: "", owner: "", phone: "", email: "", website: "", yearsInBusiness: 20, employees: "1-5", familyOwnedLanguage: false, founderNameInBusiness: false, multipleGenerations: false, outdatedWebsite: false, ownerAnswersPhone: false, boringBusiness: true, nicheBusiness: false, notes: "", lastContact: "", nextFollowUp: "", status: "New", outreachAngle: "", source: "Manual entry" });
    setView("pipeline");
  };
  const importCsvFile = async (file) => {
    const text = await file.text(); const imported = parseCsv(text);
    if (imported.length) { setLeads((prev) => [...imported, ...prev]); setView("pipeline"); }
  };
  const addFinderResult = (item) => {
    setLeads((prev) => [{ id: Date.now() + Math.random(), businessName: item.businessName, category: item.category, city: item.city, owner: "", phone: "", email: "", website: "", yearsInBusiness: item.yearsInBusiness || 0, employees: "1-5", familyOwnedLanguage: item.familyOwnedLanguage || false, founderNameInBusiness: item.founderNameInBusiness || false, multipleGenerations: item.multipleGenerations || false, outdatedWebsite: item.outdatedWebsite || false, ownerAnswersPhone: item.ownerAnswersPhone || false, boringBusiness: item.boringBusiness || false, nicheBusiness: item.nicheBusiness || false, notes: item.notes || "Imported from lead finder.", lastContact: "", nextFollowUp: "", status: "New", outreachAngle: "", source: `Lead finder: ${finderQuery}` }, ...prev]); setView("pipeline");
  };
  const runFinder = () => {
    const q = finderQuery.toLowerCase(); let results = starterFinderResults;
    if (q.includes("storage")) results = starterFinderResults.filter((x) => x.category === "Self Storage");
    else if (q.includes("laundry") || q.includes("laundromat")) results = starterFinderResults.filter((x) => ["Laundromat", "Dry Cleaning"].includes(x.category));
    else if (q.includes("appliance")) results = starterFinderResults.filter((x) => x.category === "Appliance Repair");
    setFinderResults(results);
  };

  const NavBtn = ({name, active}) => <button style={active ? darkButton : button} onClick={() => setView(name)}>{name[0].toUpperCase() + name.slice(1)}</button>;

  return (
    <div style={shell}>
      <div style={wrap}>
        <div style={{...card, display:"flex", gap:12, justifyContent:"space-between", alignItems:"center", flexWrap:"wrap"}}>
          <div><h1 style={{margin:0,fontSize:32}}>Family Business Finder Pro</h1><div style={{marginTop:6,color:"#64748b"}}>Lead finder, outreach tool, daily workflow, and deal analyzer in one mobile-friendly app.</div></div>
          <div style={{display:"flex", gap:8, flexWrap:"wrap"}}>
            <NavBtn name="dashboard" active={view==="dashboard"} />
            <NavBtn name="pipeline" active={view==="pipeline"} />
            <NavBtn name="finder" active={view==="finder"} />
            <NavBtn name="tasks" active={view==="tasks"} />
            <NavBtn name="analyzer" active={view==="analyzer"} />
            <NavBtn name="add" active={view==="add"} />
          </div>
        </div>

        <div style={{display:"grid", gap:12, gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))"}}>
          <Metric label="Total Leads" value={metrics.total} />
          <Metric label="High Probability" value={metrics.high} />
          <Metric label="Due Today" value={metrics.dueToday} />
          <Metric label="Interested" value={metrics.interested} />
          <Metric label="Family Signals" value={metrics.familySignals} />
        </div>

        {view === "dashboard" && <div style={{display:"grid", gap:16, gridTemplateColumns:"2fr 1fr"}}>
          <div style={card}>
            <h3 style={{marginTop:0}}>Today’s Best Leads</h3>
            <div style={{display:"grid", gap:12}}>
              {todayList.length === 0 ? <div style={{...card, boxShadow:"none"}}>Nothing due yet. Add a lead or set a follow-up date.</div> : todayList.map((lead) => (
                <div key={lead.id} style={{...card, boxShadow:"none"}}>
                  <div style={{display:"flex", justifyContent:"space-between", gap:12, flexWrap:"wrap"}}>
                    <div><div style={{fontWeight:700,fontSize:20}}>{lead.businessName}<span style={badge}>{lead.scoreTier} {lead.score}</span></div><div style={{marginTop:4,color:"#64748b"}}>{lead.category} • {lead.city}</div><div style={{marginTop:8}}>{lead.outreachAngle || lead.notes || "No outreach angle yet."}</div></div>
                    <div style={{display:"grid", gap:8, minWidth:220}}>
                      <button style={button} onClick={() => copyText(buildOutreach(lead))}>Copy Outreach</button>
                      <select style={inputStyle} value={lead.status} onChange={(e) => updateLead(lead.id, "status", e.target.value)}>{statusOptions.map((s) => <option key={s}>{s}</option>)}</select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{display:"grid", gap:16}}>
            <div style={card}>
              <h3 style={{marginTop:0}}>Import your spreadsheet</h3>
              <p style={{color:"#64748b"}}>Import a CSV from your Fargo-area lead sheets. The app scores and sorts them automatically.</p>
              <label style={{display:"block", border:"1px dashed #cbd5e1", borderRadius:16, padding:20, textAlign:"center", cursor:"pointer"}}>
                <input type="file" accept=".csv" style={{display:"none"}} onChange={(e) => e.target.files?.[0] && importCsvFile(e.target.files[0])} />
                Tap to upload CSV
              </label>
              <div style={{marginTop:12}}><button style={button} onClick={() => exportCsv(leads)}>Export Current Leads</button></div>
            </div>
          </div>
        </div>}

        {view === "finder" && <div style={{display:"grid", gap:16, gridTemplateColumns:"320px 1fr"}}>
          <div style={card}>
            <h3 style={{marginTop:0}}>Lead Finder</h3>
            <input style={inputStyle} value={finderQuery} onChange={(e)=>setFinderQuery(e.target.value)} placeholder="Try: Fargo laundromat" />
            <div style={{marginTop:12}}><button style={darkButton} onClick={runFinder}>Find Leads</button></div>
            <p style={{color:"#64748b"}}>Manual-first finder workflow. Search by type, review candidates, and add the best ones to your pipeline.</p>
          </div>
          <div style={{display:"grid", gap:12}}>
            {finderResults.map((item, idx) => {
              const score = scoreLead({ ...item, employees: "1-5" });
              return <div key={idx} style={card}>
                <div style={{display:"flex", justifyContent:"space-between", gap:12, flexWrap:"wrap"}}>
                  <div><div style={{fontWeight:700,fontSize:20}}>{item.businessName}<span style={badge}>{scoreLabel(score)} {score}</span></div><div style={{marginTop:4,color:"#64748b"}}>{item.category} • {item.city}</div><p>{item.notes}</p></div>
                  <button style={darkButton} onClick={() => addFinderResult(item)}>Add to Pipeline</button>
                </div>
              </div>;
            })}
          </div>
        </div>}

        {view === "tasks" && <div style={{display:"grid", gap:16, gridTemplateColumns:"320px 1fr"}}>
          <div style={card}>
            <h3 style={{marginTop:0}}>Today’s Tasks</h3>
            <div style={{display:"grid", gap:10}}>
              <div style={{...card, boxShadow:"none"}}>Goal: call or text 5–10 leads today.</div>
              <div style={{...card, boxShadow:"none"}}>After each contact, update status and set the next follow-up before moving on.</div>
              <div style={{...card, boxShadow:"none"}}>Nobody gets contacted once. Keep the pipeline alive with repeated follow-up.</div>
            </div>
          </div>
          <div style={{display:"grid", gap:12}}>
            {taskList.length === 0 ? <div style={card}>No tasks due. Add follow-up dates or new leads.</div> : taskList.map((lead) => (
              <div key={lead.id} style={card}>
                <div style={{display:"flex", justifyContent:"space-between", gap:12, flexWrap:"wrap"}}>
                  <div><div style={{fontWeight:700,fontSize:20}}>{lead.businessName}<span style={badge}>{lead.scoreTier} {lead.score}</span></div><div style={{marginTop:4,color:"#64748b"}}>{lead.category} • {lead.city}</div><div style={{marginTop:8}}>{lead.outreachAngle || buildOutreach(lead)}</div></div>
                  <div style={{display:"grid", gap:8, minWidth:220}}>
                    <button style={button} onClick={() => copyText(buildOutreach(lead))}>Copy First Message</button>
                    <select style={inputStyle} value={lead.status} onChange={(e) => updateLead(lead.id, "status", e.target.value)}>{statusOptions.map((s) => <option key={s}>{s}</option>)}</select>
                    <input type="date" style={inputStyle} value={lead.nextFollowUp} onChange={(e) => updateLead(lead.id, "nextFollowUp", e.target.value)} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>}

        {view === "analyzer" && <div style={{display:"grid", gap:16, gridTemplateColumns:"360px 1fr"}}>
          <div style={card}>
            <h3 style={{marginTop:0}}>Deal Analyzer</h3>
            {[
              ["askingPrice","Asking price"],["revenue","Annual revenue"],["sde","Annual SDE"],["downPayment","Down payment"],["interestRate","Interest rate %"],["termYears","Loan term years"],["monthlyOtherDebt","Monthly other debt"],["monthlyRent","Monthly rent"],["monthlyPayroll","Monthly payroll add-on"],["monthlyMisc","Monthly misc expenses"]
            ].map(([key,label]) => <div key={key} style={{marginBottom:10}}><input type="number" style={inputStyle} value={dealInputs[key]} onChange={(e) => setDealInputs((prev) => ({ ...prev, [key]: e.target.value }))} placeholder={label} /></div>)}
          </div>
          <div style={{display:"grid", gap:12, gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))"}}>
            <Metric label="Financed Amount" value={`$${Math.round(deal.financed).toLocaleString()}`} />
            <Metric label="Monthly Loan" value={`$${Math.round(deal.monthlyLoan).toLocaleString()}`} />
            <Metric label="Total Monthly Obligations" value={`$${Math.round(deal.totalMonthlyObligations).toLocaleString()}`} />
            <Metric label="Monthly Cash Left" value={`$${Math.round(deal.monthlyCashLeft).toLocaleString()}`} />
            <Metric label="DSCR" value={deal.dscr.toFixed(2)} />
            <Metric label="Verdict" value={deal.verdict} />
          </div>
        </div>}

        {view === "pipeline" && <div style={{display:"grid", gap:12}}>
          <div style={card}>
            <div style={{display:"grid", gap:10, gridTemplateColumns:"1fr 180px 160px"}}>
              <input style={inputStyle} placeholder="Search business, city, owner, notes..." value={query} onChange={(e)=>setQuery(e.target.value)} />
              <select style={inputStyle} value={statusFilter} onChange={(e)=>setStatusFilter(e.target.value)}><option>All</option>{statusOptions.map((s)=><option key={s}>{s}</option>)}</select>
              <select style={inputStyle} value={minScore} onChange={(e)=>setMinScore(Number(e.target.value))}><option value={0}>Any score</option><option value={45}>Medium+</option><option value={70}>High only</option></select>
            </div>
          </div>
          {filteredLeads.map((lead) => <div key={lead.id} style={card}>
            <div style={{display:"flex", justifyContent:"space-between", gap:12, flexWrap:"wrap"}}>
              <div>
                <div style={{fontWeight:700,fontSize:20}}>{lead.businessName}<span style={outlineBadge}>{lead.category || "Uncategorized"}</span><span style={badge}>{lead.scoreTier} {lead.score}</span></div>
                <div style={{marginTop:6,color:"#64748b"}}>{lead.city} • {lead.employees}{lead.phone ? ` • ${lead.phone}` : ""}{lead.email ? ` • ${lead.email}` : ""}</div>
                <div style={{marginTop:10}}><strong>Outreach angle:</strong> {lead.outreachAngle || "None yet"}</div>
                <div><strong>Notes:</strong> {lead.notes || "No notes yet."}</div>
              </div>
              <div style={{display:"grid", gap:8, minWidth:260}}>
                <button style={button} onClick={() => copyText(buildOutreach(lead))}>Copy Outreach</button>
                <select style={inputStyle} value={lead.status} onChange={(e)=>updateLead(lead.id, "status", e.target.value)}>{statusOptions.map((s)=><option key={s}>{s}</option>)}</select>
                <input style={inputStyle} value={lead.owner} onChange={(e)=>updateLead(lead.id, "owner", e.target.value)} placeholder="Owner name" />
                <textarea style={inputStyle} value={lead.outreachAngle} onChange={(e)=>updateLead(lead.id, "outreachAngle", e.target.value)} placeholder="Best approach for this seller" />
                <div style={{display:"grid", gap:8, gridTemplateColumns:"1fr 1fr"}}>
                  <input type="date" style={inputStyle} value={lead.lastContact} onChange={(e)=>updateLead(lead.id, "lastContact", e.target.value)} />
                  <input type="date" style={inputStyle} value={lead.nextFollowUp} onChange={(e)=>updateLead(lead.id, "nextFollowUp", e.target.value)} />
                </div>
                <button style={button} onClick={()=>removeLead(lead.id)}>Remove</button>
              </div>
            </div>
          </div>)}
        </div>}

        {view === "add" && <div style={{display:"grid", gap:16, gridTemplateColumns:"400px 1fr"}}>
          <div style={card}>
            <h3 style={{marginTop:0}}>Add Business</h3>
            <div style={{display:"grid", gap:10}}>
              <input style={inputStyle} placeholder="Business name" value={form.businessName} onChange={(e)=>setForm({...form, businessName:e.target.value})} />
              <div style={{display:"grid", gap:10, gridTemplateColumns:"1fr 1fr"}}>
                <input style={inputStyle} placeholder="Category" value={form.category} onChange={(e)=>setForm({...form, category:e.target.value})} />
                <input style={inputStyle} placeholder="City" value={form.city} onChange={(e)=>setForm({...form, city:e.target.value})} />
              </div>
              <div style={{display:"grid", gap:10, gridTemplateColumns:"1fr 1fr"}}>
                <input style={inputStyle} placeholder="Owner" value={form.owner} onChange={(e)=>setForm({...form, owner:e.target.value})} />
                <input style={inputStyle} placeholder="Phone" value={form.phone} onChange={(e)=>setForm({...form, phone:e.target.value})} />
              </div>
              <input style={inputStyle} placeholder="Email" value={form.email} onChange={(e)=>setForm({...form, email:e.target.value})} />
              <input style={inputStyle} placeholder="Website" value={form.website} onChange={(e)=>setForm({...form, website:e.target.value})} />
              <div style={{display:"grid", gap:10, gridTemplateColumns:"1fr 1fr"}}>
                <input type="number" style={inputStyle} placeholder="Years in business" value={form.yearsInBusiness} onChange={(e)=>setForm({...form, yearsInBusiness:e.target.value})} />
                <select style={inputStyle} value={form.employees} onChange={(e)=>setForm({...form, employees:e.target.value})}>{employeeOptions.map((size)=><option key={size}>{size}</option>)}</select>
              </div>
              <label><input type="checkbox" checked={form.familyOwnedLanguage} onChange={(e)=>setForm({...form, familyOwnedLanguage:e.target.checked})} /> Uses family-owned language</label>
              <label><input type="checkbox" checked={form.founderNameInBusiness} onChange={(e)=>setForm({...form, founderNameInBusiness:e.target.checked})} /> Founder name is in business name</label>
              <label><input type="checkbox" checked={form.multipleGenerations} onChange={(e)=>setForm({...form, multipleGenerations:e.target.checked})} /> Mentions multiple generations</label>
              <label><input type="checkbox" checked={form.outdatedWebsite} onChange={(e)=>setForm({...form, outdatedWebsite:e.target.checked})} /> Website looks outdated</label>
              <label><input type="checkbox" checked={form.ownerAnswersPhone} onChange={(e)=>setForm({...form, ownerAnswersPhone:e.target.checked})} /> Owner seems to answer the phone</label>
              <label><input type="checkbox" checked={form.boringBusiness} onChange={(e)=>setForm({...form, boringBusiness:e.target.checked})} /> Boring business</label>
              <label><input type="checkbox" checked={form.nicheBusiness} onChange={(e)=>setForm({...form, nicheBusiness:e.target.checked})} /> Niche business</label>
              <div style={{display:"grid", gap:10, gridTemplateColumns:"1fr 1fr"}}>
                <input type="date" style={inputStyle} value={form.lastContact} onChange={(e)=>setForm({...form, lastContact:e.target.value})} />
                <input type="date" style={inputStyle} value={form.nextFollowUp} onChange={(e)=>setForm({...form, nextFollowUp:e.target.value})} />
              </div>
              <select style={inputStyle} value={form.status} onChange={(e)=>setForm({...form, status:e.target.value})}>{statusOptions.map((s)=><option key={s}>{s}</option>)}</select>
              <input style={inputStyle} placeholder="Source" value={form.source} onChange={(e)=>setForm({...form, source:e.target.value})} />
              <textarea style={inputStyle} placeholder="Outreach angle" value={form.outreachAngle} onChange={(e)=>setForm({...form, outreachAngle:e.target.value})} />
              <textarea style={inputStyle} placeholder="Notes" value={form.notes} onChange={(e)=>setForm({...form, notes:e.target.value})} />
              <button style={darkButton} onClick={addLead}>Save Lead</button>
            </div>
          </div>
          <div style={card}><h3 style={{marginTop:0}}>Workflow</h3><p>1. Find lead. 2. Add to pipeline. 3. Copy outreach. 4. Set follow-up. 5. Analyze the deal if they engage.</p></div>
        </div>}
      </div>
    </div>
  );
}
