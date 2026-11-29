Recommended Frontend Architecture
Landing Page
Plain Text
Select User Type
 
[ Customer / SME ]
 
[ Bank ]
 
[ NGO / Government ]

After selection:

Plain Text
/dashboard/customer
 
/dashboard/bank
 
/dashboard/ngo
1. Customer / SME Dashboard

Question they ask:

How can I improve my eligibility for finance and sustainable investment?

Dashboard Cards
Plain Text
Readiness Score
 
Sustainability Score
 
Readiness Level
 
Top Recommendation
Green Growth Simulator

Sliders:

Plain Text
Digital Payment Adoption
 
Savings Behaviour
 
Energy Efficiency
 
Carbon Reduction

Output:

Plain Text
Current Score
 
Projected Score
 
Funding Readiness
Recommendations
Plain Text
✅ Increase digital payment usage
 
✅ Open formal savings account
 
✅ Improve energy efficiency
 
✅ Reduce emissions
2. Banker Dashboard

Question they ask:

Which countries, sectors or customers are investment-ready?

Dashboard Cards
Plain Text
Top Readiness Countries
 
Gold Countries
 
Average Financial Access Score
 
Average Sustainability Score
Heatmaps
Plain Text
High Opportunity Markets
 
Moderate Opportunity Markets
 
Emerging Markets
AI Insights

From your model:

Plain Text
Top Financial Drivers
 
1. Account Ownership
 
2. Banking Participation
 
3. Digital Payments
Risk Panel
Plain Text
Low Readiness
 
Low Sustainability
 
High Investment Potential
3. NGO / Government Dashboard

Question they ask:

Where should intervention resources be focused?

Dashboard Cards
Plain Text
Financially Excluded Countries
 
Countries Requiring Intervention
 
Average Readiness Score
Insights
Plain Text
Most Common Gap
 
Low Account Ownership
 
Most Common Gap
 
Low Digital Adoption
Impact Simulator

Example:

Plain Text
If Digital Readiness improves by 20%
 
How many countries move
Moderate → High?

This is incredibly powerful for judges.

Frontend Folder Structure
Plain Text
frontend/
│
├── pages/
│
│ ├── customer/
│ │ └── index.jsx
│
│ ├── bank/
│ │ └── index.jsx
│
│ ├── ngo/
│ │ └── index.jsx
│
│ └── index.jsx
│
├── components/
│
│ ├── KPIcard.jsx
│ ├── Simulator.jsx
│ ├── RecommendationPanel.jsx
│ ├── CountryTable.jsx
│ └── FeatureImportance.jsx
│
└── services/
└── api.js
APIs Already Support This
Customer
HTTP
POST /simulate-growth
 
POST /recommendations
Bank
HTTP
GET /countries
 
POST /predict-readiness
NGO
HTTP
GET /countries
 
GET /rankings
 
POST /simulate-growth