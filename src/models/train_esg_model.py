import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split


def train_esg_model():

    esg = pd.read_csv("data/raw/esg/company_esg_financial_dataset.csv")

    esg["sustainability_score"] = (
        esg["ESG_Overall"] * 0.40
        + esg["ESG_Environmental"] * 0.30
        + esg["ESG_Social"] * 0.15
        + esg["ESG_Governance"] * 0.15
    )

    esg["sustainability_level"] = pd.qcut(
        esg["sustainability_score"],
        q=4,
        labels=["Low", "Moderate", "High", "Very High"],
    )

    X = esg[
        [
            "Revenue",
            "ProfitMargin",
            "MarketCap",
            "CarbonEmissions",
            "WaterUsage",
            "EnergyConsumption",
        ]
    ]

    y = esg["sustainability_level"]

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42,
        stratify=y,
    )

    rf = RandomForestClassifier(n_estimators=300, random_state=42)

    rf.fit(X_train, y_train)

    joblib.dump(rf, "models/sustainability_rf.pkl")

    print("✅ ESG model saved")
