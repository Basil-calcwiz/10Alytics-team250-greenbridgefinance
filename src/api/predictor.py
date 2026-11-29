import joblib
import numpy as np
import pandas as pd
import shap

# Load trained model
financial_model = joblib.load("models/financial_inclusion_rf.pkl")

FEATURES = [
    "Account ownership",
    "Bank or similar financial institution account",
    "Borrowed from a formal bank or similar financial institution",
    "Saved at a bank or similar financial institution",
    "Used a card or mobile phone to make payments",
    "Applied for a loan using a mobile phone",
    "Accessed government services/info online in past three months",
    "Accessed online info to learn/train/educate in past three months",
]

# Initialise SHAP explainer once
explainer = shap.TreeExplainer(financial_model)


def get_confidence_label(confidence):

    if confidence >= 80:
        return "Very High"

    elif confidence >= 60:
        return "High"

    elif confidence >= 40:
        return "Moderate"

    return "Low"


def generate_recommendation(improvement_areas):

    recommendations = []

    feature_mapping = {
        "Borrowed from a formal bank or similar financial institution": "Increase access to formal borrowing products.",
        "Saved at a bank or similar financial institution": "Promote formal savings and financial planning.",
        "Applied for a loan using a mobile phone": "Encourage mobile lending and fintech adoption.",
        "Used a card or mobile phone to make payments": "Increase digital payment usage.",
        "Account ownership": "Expand account ownership and financial inclusion.",
        "Bank or similar financial institution account": "Increase participation in formal banking services.",
        "Accessed government services/info online in past three months": "Improve access to digital public services.",
        "Accessed online info to learn/train/educate in past three months": "Encourage digital learning and financial literacy.",
    }

    for area in improvement_areas:
        feature = area["feature"]

        if feature in feature_mapping:
            recommendations.append(feature_mapping[feature])

    return recommendations[:3]


def predict_financial_readiness(features):

    input_df = pd.DataFrame([features], columns=FEATURES)

    # Prediction
    prediction = financial_model.predict(input_df)[0]

    # Confidence score
    probabilities = financial_model.predict_proba(input_df)[0]

    confidence = round(float(max(probabilities) * 100), 1)

    # SHAP explanations
    shap_values = explainer.shap_values(input_df)

    predicted_class_index = financial_model.classes_.tolist().index(prediction)

    # Handle different SHAP formats
    if isinstance(shap_values, list):
        class_shap_values = shap_values[predicted_class_index][0]

    elif len(shap_values.shape) == 3:
        class_shap_values = shap_values[0, :, predicted_class_index]

    else:
        class_shap_values = shap_values[0]

    class_shap_values = np.asarray(class_shap_values).flatten()

    feature_impacts = pd.DataFrame(
        {
            "feature": FEATURES,
            "impact": class_shap_values,
        }
    )

    # Top drivers
    top_drivers = feature_impacts.sort_values("impact", ascending=False).head(3)

    # Lowest contributors
    improvement_areas = feature_impacts.sort_values("impact", ascending=True).head(3)

    top_drivers_json = [
        {"feature": row.feature, "impact": round(float(row.impact), 4)}
        for row in top_drivers.itertuples()
    ]

    improvement_json = [
        {"feature": row.feature, "impact": round(float(row.impact), 4)}
        for row in improvement_areas.itertuples()
    ]

    recommendations = generate_recommendation(improvement_json)
    summary = (
        f"The readiness level was classified as "
        f"{prediction} with {get_confidence_label(confidence).lower()} "
        f"confidence. The strongest contributors were "
        f"{top_drivers_json[0]['feature']}, "
        f"{top_drivers_json[1]['feature']} and "
        f"{top_drivers_json[2]['feature']}."
    )
    
    return {
        "summary": summary,
        "readiness_level": prediction,
        "confidence_score": confidence,
        "confidence_label": get_confidence_label(confidence),
        "top_drivers": top_drivers_json,
        "improvement_areas": improvement_json,
        "recommendations": recommendations,
    }


# Local testing
if __name__ == "__main__":
    test_features = [
        70,  # Account ownership
        65,  # Bank account
        40,  # Formal borrowing
        55,  # Formal savings
        80,  # Digital payments
        35,  # Mobile loan usage
        60,  # Government services
        50,  # Online learning
    ]

    result = predict_financial_readiness(test_features)

    print(result)
