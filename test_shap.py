from src.api.predictor import predict_financial_readiness

result = predict_financial_readiness(
    [
        70,  # Account ownership
        65,  # Bank account
        40,  # Formal borrowing
        55,  # Formal savings
        80,  # Digital payments
        35,  # Mobile loan
        60,  # Government services
        50,  # Online learning
    ]
)

print(result)
