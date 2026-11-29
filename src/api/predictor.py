import joblib

financial_model = joblib.load("models/financial_inclusion_rf.pkl")


def predict_financial_readiness(features):

    prediction = financial_model.predict([features])

    return prediction[0]
