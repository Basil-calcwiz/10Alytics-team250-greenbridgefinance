import pandas as pd


def classify(score):

    if score >= 55:
        return "Gold"

    elif score >= 30:
        return "Silver"

    return "Bronze"


def get_recommendation(row):

    if row["digital_readiness_score"] < 30:
        return "Increase digital payment adoption and online service access"

    elif row["financial_access_score"] < 40:
        return "Expand access to formal financial services"

    elif row["innovation_score"] < 30:
        return "Promote mobile and digital financial products"

    return "Ready for sustainable finance opportunities"


def build_scores():

    greenfi = pd.read_csv("data/processed/greenfi_2024.csv")

    greenfi["financial_access_score"] = (
        greenfi["Account ownership"] * 0.40
        + greenfi["Bank or similar financial institution account"] * 0.25
        + greenfi["Borrowed from a formal bank or similar financial institution"] * 0.20
        + greenfi["Saved at a bank or similar financial institution"] * 0.15
    )

    greenfi["digital_readiness_score"] = (
        greenfi["Used a card or mobile phone to make payments"] * 0.40
        + greenfi["Accessed government services/info online in past three months"]
        * 0.30
        + greenfi["Accessed online info to learn/train/educate in past three months"]
        * 0.30
    )

    greenfi["innovation_score"] = (
        greenfi["Applied for a loan using a mobile phone"] * 0.50
        + greenfi["Used a card or mobile phone to make payments"] * 0.50
    )

    greenfi["greenfi_score"] = (
        greenfi["financial_access_score"] * 0.50
        + greenfi["digital_readiness_score"] * 0.30
        + greenfi["innovation_score"] * 0.20
    )

    greenfi["tier"] = greenfi["greenfi_score"].apply(classify)

    greenfi["recommendation"] = greenfi.apply(get_recommendation, axis=1)

    greenfi.to_csv("data/master/greenfi_master_2024.csv", index=False)

    print("✅ GreenFi scores created")
