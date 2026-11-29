import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split


def train_financial_model():

    greenfi = pd.read_csv("data/master/greenfi_master_2024.csv")

    greenfi["readiness_level"] = pd.qcut(
        greenfi["greenfi_score"], q=4, labels=["Low", "Moderate", "High", "Very High"]
    )

    X = greenfi[
        [
            "Account ownership",
            "Bank or similar financial institution account",
            "Borrowed from a formal bank or similar financial institution",
            "Saved at a bank or similar financial institution",
            "Used a card or mobile phone to make payments",
            "Applied for a loan using a mobile phone",
            "Accessed government services/info online in past three months",
            "Accessed online info to learn/train/educate in past three months",
        ]
    ]

    y = greenfi["readiness_level"]

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42,
        stratify=y,
    )

    rf = RandomForestClassifier(n_estimators=300, random_state=42)

    rf.fit(X_train, y_train)

    joblib.dump(rf, "models/financial_inclusion_rf.pkl")

    print("✅ Financial inclusion model saved")
