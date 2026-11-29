# backend/predictor.py

import joblib

financial_model = joblib.load("models/financial_inclusion_rf.pkl")

sustainability_model = joblib.load("models/sustainability_rf.pkl")

#prediction function for financial inclusion
def predict_financial_readiness(features):

    prediction = financial_model.predict([features])

    return prediction[0]

#prediction function for sustainability 
def predict_sustainability(features):

    prediction = sustainability_model.predict([features])

    return prediction[0]