
GreenBridge Finance
An AI-powered financial inclusion and sustainable finance platform that helps identify readiness for formal financial services and sustainable investment opportunities.

Problem Statement
Millions of individuals and businesses remain financially excluded despite having the potential to contribute to sustainable economic growth.

GreenBridge Finance combines financial inclusion data, sustainability indicators and machine learning to help organisations identify readiness, improve access to financial services and encourage sustainable investment.

Project Architecture
Global Findex Dataset ↓ Financial Inclusion Engine ↓ Random Forest Model ↓ Readiness Classification

ESG Dataset ↓ Sustainability Engine ↓ Sustainability Scoring

Financial Inclusion + Sustainability

    ↓
GreenBridge Intelligence Engine

    ↓
Recommendations ↓ Green Growth Simulator ↓ Dashboard

Features
Financial Inclusion Engine
Uses Global Findex indicators to measure:

Account ownership
Banking participation
Savings behaviour
Borrowing behaviour
Digital financial adoption
Sustainability Engine
Uses ESG indicators to measure:

Environmental performance
Carbon emissions
Water usage
Energy consumption
Sustainability readiness
Green Growth Simulator
Allows users to simulate improvements and view the impact on readiness scores.

Recommendation Engine
Provides actionable recommendations based on AI-generated insights.

Machine Learning Models
Financial Inclusion Model
Model: Random Forest Classifier

Accuracy: 83.87%

Top Drivers:

Account Ownership
Formal Banking Participation
Digital Payments
Sustainability Model
Model: Random Forest Classifier

Top Drivers:

Revenue
Energy Consumption
Carbon Emissions
Water Usage
Project Structure
data/
models/
reports/
src/
notebooks/
frontend/
----------------------------------------------------------------------------------------
Pipeline

Run:

Shell
python src/pipeline.py

Pipeline Steps:

Create GreenFi dataset
Build readiness scores
Generate rankings
Train financial inclusion model
Train sustainability model
Save production artefacts
API Endpoints
Predict Readiness
HTTP
POST /predict-readiness
Recommendations
HTTP
POST /recommendations
Growth Simulation
HTTP
POST /simulate-growth
Dashboard Pages
Executive Dashboard
Country Rankings
Sustainability Dashboard
Green Growth Simulator
Team

10Alytics Team 250

GreenBridge Finance