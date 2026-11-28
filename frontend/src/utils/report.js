import { getCountryProfile, formatLocalFromUsd } from './localization';

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Opens a clean, printable "Green Credit Summary" the user can save as PDF. */
export function openReport(assessment, inputs) {
  const win = window.open('', '_blank');
  if (!win) return false;
  const prof = getCountryProfile(assessment.country);
  const recs = (assessment.recommendations || []).map((r) => `<li>${esc(r)}</li>`).join('');
  const date = new Date(assessment.created_at || Date.now()).toLocaleDateString();
  const money = (usd) => esc(formatLocalFromUsd(usd, assessment.country));

  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Green Credit Summary - ${esc(assessment.business_name)}</title>
<style>
 body{font-family:Inter,Segoe UI,Arial,sans-serif;color:#0f172a;max-width:720px;margin:32px auto;padding:0 20px}
 h1{margin:0;color:#065f46} .sub{color:#475569;font-size:13px;margin-top:4px}
 .grid{display:flex;gap:12px;margin:20px 0} .box{flex:1;border:1px solid #cbd5e1;border-radius:12px;padding:14px;text-align:center}
 .big{font-size:34px;font-weight:800;color:#065f46} .lbl{font-size:12px;color:#475569}
 .tier{background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:12px 14px;font-weight:700;color:#064e3b}
 table{width:100%;border-collapse:collapse;margin-top:16px;font-size:13px} td{padding:6px 0;border-bottom:1px solid #e2e8f0}
 li{margin:6px 0;font-size:13px} .foot{margin-top:28px;font-size:11px;color:#64748b}
 @media print{button{display:none}}
</style></head><body>
<h1>GreenBridge Finance - Green Credit Summary</h1>
<div class="sub">${esc(assessment.business_name)} &bull; ${esc(assessment.user_type)} &bull; ${esc(prof.label)} &bull; ${esc(assessment.sector)} &bull; ${esc(date)}</div>
<div class="grid">
 <div class="box"><div class="big">${esc(assessment.financial_score)}</div><div class="lbl">Loan Readiness (0-100)</div></div>
 <div class="box"><div class="big">${esc(assessment.green_score)}</div><div class="lbl">Eco-Savings Score (0-100)</div></div>
</div>
<div class="tier">Financing tier: ${esc(assessment.financing_tier)}</div>
<p class="lbl">Impact tag: ${esc(assessment.impact_tag)}</p>
<h3>Figures provided</h3>
<table>
 <tr><td>Yearly income / sales</td><td>${money(inputs?.annual_revenue)}</td></tr>
 <tr><td>Monthly costs</td><td>${money(inputs?.monthly_expenses)}</td></tr>
 <tr><td>Existing loans</td><td>${money(inputs?.existing_debt)}</td></tr>
 <tr><td>Renewable energy share</td><td>${esc(inputs?.renewable_energy_pct)}%</td></tr>
 <tr><td>Waste reduction score</td><td>${esc(inputs?.waste_reduction_score)}/100</td></tr>
 <tr><td>Water &amp; materials efficiency</td><td>${esc(inputs?.water_efficiency_score)}/100</td></tr>
</table>
<h3>Recommended next steps</h3><ul>${recs}</ul>
<div class="foot">Self-reported figures scored by GreenBridge Finance (SDG 12 - Responsible Consumption &amp; Production). Indicative only; not a lending offer. 10Alytics Global Hackathon 2026, Team 250.</div>
<p><button onclick="window.print()">Print / Save as PDF</button></p>
</body></html>`);
  win.document.close();
  return true;
}
