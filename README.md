# GreenBridge Finance — SDG 12 Sustainable Financial Inclusion & Green Credit Platform

**10Alytics Global Hackathon 2026 — Matched Team 250 | Track 2: Finance (SDG 12: Responsible Consumption & Production)**

- **Live Web App (PWA):** https://greenbridgefinance.vercel.app/
- **Live Backend API (Render):** https://greenbridge-api-sfvy.onrender.com
- **Repository:** https://github.com/Basil-calcwiz/10Alytics-team250-greenbridgefinance

---

## Overview & Problem Solved

Millions of small businesses and individuals in emerging markets lack access to affordable formal finance—even when they run low-waste operations or want to invest in cost-cutting green upgrades (like solar/inverter power, cold storage, or eco-packaging). Meanwhile, traditional lenders rarely connect everyday financial data to resource efficiency or climate vulnerability.

**GreenBridge Finance** bridges that gap through a 3-portal Progressive Web App backed by PostgreSQL, Express, and Random Forest + SHAP explainable AI models trained on **World Bank Global Findex 2024 (152 countries)** and **11,000+ ESG organisation records**:

1. **Check My Score & Matched Green Offers (Small Businesses & Individuals):** Local-currency intake across 12+ markets → live Loan Readiness & Eco-Savings Scores → interactive **What-If Score Booster Simulator** (preview-only until explicitly re-scored) → **Matched Green Financing Offers** with a *Loan vs. Savings* cashflow calculator → one-click verified badge publishing & printable Green Credit Summary.
2. **My Progress (Recurring Personal & SME Utility):** Score trajectory over time + **Monthly Eco-Spend & Avoidable Waste Estimator** + **Green Upgrade Savings Goal Tracker**.
3. **Country & Lender Radar (Banks, Microfinance & NGOs):** Live macro benchmarks comparing **152 countries** from World Bank Global Findex 2024 (`9 Gold`, `92 Silver`, `51 Bronze`), head-to-head country gap analysis, **Random Forest / SHAP Feature Drivers**, and an illustrative **Lender Funding Impact Calculator**.
4. **Verified Green Directory (Public Transparency Feed):** Live PostgreSQL directory of verified low-waste businesses with search, filters, bookmarks, and interactive profile / funding-intro modals.

---

## Machine Learning & Data Validation (`/src`, `/data`, `/notebooks`, `/reports`)

- **Validated Global Findex Dataset ([data_validation_report.md](reports/validation/data_validation_report.md)):**
  - **152 countries / economies** analysed (`0` missing values, `0` duplicates)
  - GreenFi Readiness Index tiers: **9 Gold**, **92 Silver**, **51 Bronze**
- **Financial Inclusion Model ([financial_model_results.md](reports/model_reports/financial_model_results.md)):**
  - Algorithm: **Random Forest Classifier** with `shap.TreeExplainer` explainability (`src/api/predictor.py`)
  - Accuracy: **83.87%**
  - Top Feature Drivers: Account Ownership (**25.6%**), Formal Banking (**22.4%**), Digital Payments (**17.7%**), Formal Savings (**9.6%**), Formal Borrowing (**8.7%**)
- **Sustainability / ESG Model ([sustainability_model_results.md](reports/model_reports/sustainability_model_results.md)):**
  - Algorithm: **Random Forest Classifier** trained on **11,000+ organisations**
  - Top Feature Drivers: Revenue (**20.8%**), Energy Consumption (**16.7%**), Carbon Emissions (**16.1%**), Water Usage (**15.7%**), Market Cap (**15.4%**), Profit Margin (**15.4%**)

---

## System Architecture

```text
[ React (Vite) + Tailwind CSS PWA on Vercel (/frontend) ]
         │
         ├──► REST API: Node.js + Express + Supabase PostgreSQL on Render (/backend)
         │       • POST /api/assess
         │       • PATCH /api/directory/:id/publish
         │       • GET /api/directory (?country=&sector=)
         │       • GET /api/analytics
         │       • GET /api/health
         │
         └──► Data & ML Pipeline: Python + scikit-learn + SHAP (/src, /data, /notebooks, /reports)
                 • World Bank Global Findex 2024 (152 countries) + ESG Dataset (11,000+ orgs)
                 • Random Forest Financial Inclusion (83.87%) + ESG Models + SHAP Explainer
                 • GreenFi Readiness Index & Country Ranking Engine (Gold / Silver / Bronze)
```

---

## Team 250 Roles & Verified Contributions

| Member | GitHub Handle | Core Ownership |
| --- | --- | --- |
| **Basil Nyerhovwo** *(Team Lead)* | `@Basil-calcwiz` | Product architecture, `/frontend` React (Vite) + Tailwind PWA, Light/Dark/Auto theme system, local-currency adaptive intake, What-If Simulator, Matched Offers & Eco-Spend trackers, Vercel deployment, integration & pitch coordination |
| **Noble Ogbonna** | `@ogboNoble001` | `/backend` Node.js/Express REST API, Supabase PostgreSQL schema & seeding, Render deployment, scoring service & Global Findex analytics DB sync |
| **Ifeyinwa Nwabueze** | `@Chify16` | Data engineering & ML pipeline (`/src`, `/data`, `/notebooks`, `/reports`), Global Findex 2024 152-country GreenFi Readiness Index & Ranking Engine, Random Forest models (Financial Inclusion 83.87% & ESG), SHAP explainability & Python API logic |

---

## Judge Testing Instructions (2-Minute Walkthrough)

> No login wall is required in demo mode—all portals are unlocked so you can evaluate the entire workflow immediately.

1. **Open the Live App:** Visit https://greenbridgefinance.vercel.app/ (allow ~15–30s on first hit if Render's free tier is waking from sleep; check the green *System online* dot in the sidebar).
2. **Test Assessment, What-If Simulator & Matched Offers (`Check My Score`):**
   - Click **Ilorin Agro-Bakery** (or **London Eco-Cafe** / **Lagos Freelancer** under *Try a sample profile*) and note the local currency fields (`₦` / `£`).
   - Click **Check my score** to hit `POST /api/assess` on Render.
   - Check 1–2 boxes under **What if you improved?** to preview tier jumps & monthly savings without altering the saved score, then click **Apply upgrades & re-score live**.
   - Scroll down to **Matched Green Financing & Upgrade Offers** and slide the *Loan vs. Savings* calculator.
   - Click **List me in the Green Directory**, then click **View** to confirm the live PostgreSQL update.
3. **Explore Real 152-Country Data & ML Drivers (`Country Radar`):**
   - Switch between spotlight countries, compare any two countries head-to-head, inspect **Random Forest / SHAP Feature Drivers (83.87% Financial Inclusion & ESG models)**, and search or filter all **152 validated countries** (`9 Gold / 92 Silver / 51 Bronze`) in the **152-Country Global Findex Explorer**.
4. **Test Public Transparency & Recurring Utility (`Green Directory` & `My Progress`):**
   - Filter verified businesses by country/sector, bookmark a listing, and open **View profile** / **Funding intro**.
   - Switch to **My Progress** to inspect your saved score trajectory, **Monthly Eco-Spend Estimator**, and **Green Upgrade Savings Goal**.
   - Toggle **Light / Dark / Auto** themes in the sidebar footer.

---

## Local Development

```bash
# 1. Frontend (React + Vite + Tailwind PWA)
cd frontend
npm install
npm run dev

# 2. Backend (Node.js + Express + PostgreSQL)
cd backend
npm install
npm run dev

# 3. ML Pipeline (Python)
pip install -r requirements.txt
python src/pipeline.py
```
