# GreenBridge Finance - Backend API
**10Alytics Hackathon (Team 250)**  
**Developer:** Noble Ogbonna ([@ogboNoble001](https://github.com/ogboNoble001))  
**Live Base URL:** https://greenbridge-api-sfvy.onrender.com

GreenBridge Finance connects green SMEs and individuals across emerging and developed markets to concessionary green finance, credit scoring, and verified public badges based on ESG and Global Findex benchmarks.

---

## 🚀 Quick Start (Local)

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
The server will start on `http://localhost:5000` with **CORS enabled** for all frontend origins (set `DATABASE_URL` in your local `.env` to connect to PostgreSQL, or leave unset to run with seeded in-memory data).

---

## 📡 API Reference & Endpoints

### 1. Check Score (Screen 1)
- **Endpoint:** `POST /api/assess`
- **Description:** Takes financial and sustainability indicators from the user, computes scores, and saves to database.
- **Request Body:**
```json
{
  "business_name": "Lagos Agro Hub",
  "user_type": "SME",
  "country": "Nigeria",
  "sector": "Agriculture",
  "annual_revenue": 45000,
  "monthly_expenses": 2600,
  "existing_debt": 4000,
  "credit_history_years": 3,
  "renewable_energy_pct": 65,
  "waste_reduction_score": 70,
  "water_efficiency_score": 50,
  "carbon_offset_active": true
}
```
- **Response (`201 Created`):**
```json
{
  "id": "e4a78121-6dc3-4a11-82e4-966141a02b99",
  "business_name": "Lagos Agro Hub",
  "user_type": "SME",
  "country": "Nigeria",
  "sector": "Agriculture",
  "financial_score": 82,
  "green_score": 88,
  "financing_tier": "Tier 1 (Prime Green - 3.5% Concessionary Rate)",
  "impact_tag": "Climate-Smart Regenerative Agri",
  "recommendations": [
    "Implement a closed-loop recycling policy to cut local disposal costs by up to 18%."
  ],
  "is_published": false,
  "created_at": "2026-11-28T16:58:00.000Z"
}
```

---

### 2. Publish Verified Badge (Screen 1 -> Screen 3)
- **Endpoint:** `PATCH /api/directory/:id/publish`
- **Description:** Marks `is_published = true` so the business appears in the public directory with their verified badge.
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Business verified badge published to directory successfully",
  "assessment": {
    "id": "e4a78121-6dc3-4a11-82e4-966141a02b99",
    "business_name": "Lagos Agro Hub",
    "is_published": true
  }
}
```

---

### 3. Verified Green Directory (Screen 3)
- **Endpoint:** `GET /api/directory`
- **Optional Query Filters:**
  - `?country=Nigeria`
  - `?sector=Agriculture`
- **Response (`200 OK`):**
```json
{
  "count": 6,
  "businesses": [
    {
      "id": "e4a78121-6dc3-4a11-82e4-966141a02b03",
      "business_name": "Bristol BioThermal Energy",
      "user_type": "SME",
      "country": "UK",
      "sector": "Clean Energy",
      "financial_score": 91,
      "green_score": 95,
      "financing_tier": "Tier 1 (Prime Green)",
      "impact_tag": "Biomass District Heating",
      "is_published": true
    }
  ]
}
```

---

### 4. Country & Lender Radar Analytics (Screen 2)
- **Endpoint:** `GET /api/analytics`
- **Description:** Returns macroeconomic financial inclusion (Global Findex) and climate vulnerability benchmarks comparing Nigeria, UK, Kenya, Ghana, Rwanda.
- **Response (`200 OK`):**
```json
{
  "count": 5,
  "countries": [
    {
      "country": "Kenya",
      "country_code": "KEN",
      "financial_inclusion_pct": 79.2,
      "digital_payment_adoption_pct": 72.8,
      "climate_vulnerability_index": 68.2,
      "green_readiness_score": 69.4,
      "capital_deployment_score": 87.0,
      "active_green_smes_count": 2150
    }
  ]
}
```

---

### 5. Health Check
- **Endpoint:** `GET /api/health`
- **Response:** `{ "status": "ok", "db_status": "connected" }`
